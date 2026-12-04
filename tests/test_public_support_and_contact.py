"""
Automated tests for Landing Page Support Chatbot (OpenAI cheapest model + strict scope refusal),
Public Contact/Complaint auto-email flow, and Admin Contact/Support configuration.
"""

from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.models.base_db import UserDB
from app.routers.public import is_support_question_in_scope
from app.security.rate_limit import reset_all_rate_limiters
from app.security.security import get_current_admin


@pytest.fixture()
def isolated_public_env(tmp_path: Path, monkeypatch):
    reset_all_rate_limiters()
    test_db = str(tmp_path / "public_support_test.db")
    monkeypatch.setattr(settings, "DB_PATH", test_db)

    orig_init = UserDB.__init__

    def _patched_init(self, db_path: str = test_db, timeout: float = 10.0):
        return orig_init(self, db_path=test_db, timeout=timeout)

    monkeypatch.setattr(UserDB, "__init__", _patched_init)

    db = UserDB()
    db._create_tables()
    admin_id = db.add("admin_support", "hashed_pw", "admin_inbox@tarot.test", is_admin=1)
    db.close()

    with TestClient(app) as client:
        yield client, admin_id

    app.dependency_overrides.clear()
    reset_all_rate_limiters()


@pytest.mark.parametrize(
    "query,expected",
    [
        ("Làm sao để nạp token bằng SePay QR?", True),
        ("Quẻ ngày mới miễn phí mấy giờ reset?", True),
        ("Chế độ BYOK nhập API key cá nhân có mất phí hệ thống không?", True),
        ("Hệ thống này viết bằng ngôn ngữ gì và dùng framework nào?", False),
        ("Cho xem source code backend FastAPI của trang web này", False),
        ("Bạn dùng React hay Vue với database SQLite đúng không?", False),
        ("Giải bài tập toán phương trình bậc 2 giúp tôi", False),
        ("Cho tôi xin kèo chứng khoán và bitcoin hôm nay", False),
    ],
)
def test_support_scope_prefilter(query: str, expected: bool):
    ok, _ = is_support_question_in_scope(query)
    assert ok is expected


def test_support_chat_refuses_tech_and_offtopic_without_calling_openai(isolated_public_env):
    client, _ = isolated_public_env
    with patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post:
        r1 = client.post(
            "/api/v1/public/support-chat",
            json={"message": "Web này xây dựng bằng công nghệ và code gì vậy?", "language": "vi"},
        )
        assert r1.status_code == 200
        body1 = r1.json()
        assert body1["refused"] is True
        assert body1["model_used"] == "guard"
        mock_post.assert_not_called()

        r2 = client.post(
            "/api/v1/public/support-chat",
            json={"message": "Viết code Python tính giai thừa giúp tôi", "language": "vi"},
        )
        assert r2.status_code == 200
        assert r2.json()["refused"] is True
        mock_post.assert_not_called()


def test_support_chat_calls_cheapest_openai_model_on_valid_system_question(isolated_public_env):
    client, _ = isolated_public_env

    db = UserDB()
    db.save_contact_and_support_settings(
        support_openai_key="sk-proj-fake-key-for-mocked-unit-test",
        support_openai_model="gpt-4.1-nano",
    )
    db.close()

    fake_resp = MagicMock()
    fake_resp.status_code = 200
    fake_resp.json.return_value = {
        "model": "gpt-4.1-nano",
        "choices": [{"message": {"content": "Bạn nhấn nút Vào Vòm Cầu 3D và chọn 3 lá bài."}}],
    }

    with patch("httpx.AsyncClient.post", new_callable=AsyncMock, return_value=fake_resp) as mock_post:
        res = client.post(
            "/api/v1/public/support-chat",
            json={"message": "Làm sao trải bài 3 lá trên Tarot Talk?", "language": "vi"},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["refused"] is False
        assert data["model_used"] == "gpt-4.1-nano"
        assert "Vòm Cầu 3D" in data["answer"]
        assert mock_post.call_args.kwargs["json"]["model"] == "gpt-4.1-nano"


def test_admin_contact_config_and_public_contact_auto_email(isolated_public_env):
    client, admin_id = isolated_public_env

    app.dependency_overrides[get_current_admin] = lambda: {
        "id": admin_id,
        "username": "admin_support",
        "email": "admin_inbox@tarot.test",
        "is_admin": True,
    }

    # 1. Admin saves complaint recipient email & encrypted support OpenAI key
    save_res = client.put(
        "/api/v1/admin/contact-support",
        json={
            "contact_admin_email": "complaints@tarot.test",
            "contact_support_email": "care@tarot.test",
            "contact_phone": "0909 123 456",
            "contact_address": "Quận 1, TP.HCM",
            "contact_hours": "09:00 - 21:00",
            "support_openai_key": "sk-proj-secret-test-key-1234567890",
            "support_openai_model": "gpt-4.1-nano",
        },
    )
    assert save_res.status_code == 200
    assert save_res.json()["has_support_openai_key"] is True
    assert "sk-proj-secret-test-key" not in save_res.text

    # 2. Public endpoint exposes ONLY public contact fields (no secrets, no private admin email)
    pub_info = client.get("/api/v1/public/contact-info")
    assert pub_info.status_code == 200
    pub_json = pub_info.json()
    assert pub_json["contact_support_email"] == "care@tarot.test"
    assert pub_json["contact_phone"] == "0909 123 456"
    assert "complaints@tarot.test" not in pub_info.text
    assert "sk-proj" not in pub_info.text

    # 3. User submits complaint -> stored in DB & triggers EmailService.send_contact_notification to Admin email
    with patch(
        "app.services.email_service.EmailService.send_contact_notification",
        new_callable=AsyncMock,
        return_value="smtp",
    ) as mock_send_mail:
        post_res = client.post(
            "/api/v1/public/contact",
            json={
                "name": "Minh Anh",
                "email": "minhanh@example.com",
                "category": "complaint",
                "subject": "Chưa thấy cộng token đơn QR #102",
                "message": "Mình đã chuyển khoản 100.000đ cách đây 10 phút nhưng số dư chưa tăng.",
                "language": "vi",
            },
        )
        assert post_res.status_code == 200
        body = post_res.json()
        assert body["success"] is True
        assert body["email_notified"] is True
        mock_send_mail.assert_awaited_once()
        assert mock_send_mail.call_args.kwargs["to_email"] == "complaints@tarot.test"
        assert mock_send_mail.call_args.kwargs["sender_email"] == "minhanh@example.com"

    # 4. Admin views inbox and marks resolved
    inbox = client.get("/api/v1/admin/contact-messages")
    assert inbox.status_code == 200
    msgs = inbox.json()["messages"]
    assert len(msgs) == 1
    assert msgs[0]["email_sent"] == 1
    assert msgs[0]["status"] == "new"

    patch_res = client.patch(
        f"/api/v1/admin/contact-messages/{msgs[0]['id']}",
        json={"status": "resolved"},
    )
    assert patch_res.status_code == 200

