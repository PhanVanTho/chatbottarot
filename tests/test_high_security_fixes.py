"""
Automated security regression tests for High-severity fixes (SEC-05, SEC-07, SEC-08).

Runs completely isolated against tmp_path SQLite DB with external HTTP/LLM mocked.
Never touches production database.db.
"""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch
from urllib.parse import parse_qs, urlparse

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.models.base_db import UserDB
from app.routers import auth as auth_router
from app.security.rate_limit import reset_all_rate_limiters
from app.security.security import get_current_user


@pytest.fixture()
def isolated_high_env(tmp_path: Path, monkeypatch):
    """Provide isolated SQLite DB and reset rate limiters."""
    reset_all_rate_limiters()
    test_db_file = str(tmp_path / "test_high_sec.db")

    monkeypatch.setattr(settings, "DB_PATH", test_db_file)
    monkeypatch.setattr(settings, "FRONTEND_URL", "https://tarottalk.example.com")

    orig_init = UserDB.__init__

    def _patched_init(self, db_path: str = test_db_file, timeout: float = 10.0):
        return orig_init(self, db_path=test_db_file, timeout=timeout)

    monkeypatch.setattr(UserDB, "__init__", _patched_init)

    db = UserDB()
    db._create_tables()
    db.close()

    with TestClient(app) as client:
        yield client, test_db_file

    app.dependency_overrides.clear()
    reset_all_rate_limiters()


def test_sec05_no_password_hash_in_auth_responses(isolated_high_env):
    client, _ = isolated_high_env

    # 1. Register with OTP disabled -> Login -> verify no 'password' in user payload
    db = UserDB()
    db.save_email_settings(email_otp_enabled=False)
    db.close()

    reg = client.post(
        "/api/v1/auth/register",
        data={"username": "alice_tarot", "password": "StrongPass123!", "email": "alice@tarot.test"},
    )
    assert reg.status_code == 200

    login_res = client.post(
        "/api/v1/auth/login",
        data={"username": "alice_tarot", "password": "StrongPass123!"},
    )
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert "password" not in login_data["user"]
    token = login_data["access_token"]

    check_res = client.get("/api/v1/auth/check", headers={"Authorization": f"Bearer {token}"})
    assert check_res.status_code == 200
    assert "password" not in check_res.json()["user"]

    # 2. Register with OTP enabled -> verify-email-otp -> verify no 'password' in user payload
    db = UserDB()
    db.save_email_settings(email_otp_enabled=True)
    db.close()

    captured_otp = {}

    async def _fake_send_otp(to_email: str, otp_code: str, purpose: str, **kwargs):
        captured_otp["code"] = otp_code
        return "smtp"

    with patch("app.services.email_service.EmailService.send_otp_email", side_effect=_fake_send_otp):
        reg2 = client.post(
            "/api/v1/auth/register",
            data={"username": "bob_tarot", "password": "StrongPass123!", "email": "bob@tarot.test"},
        )
        assert reg2.status_code == 200

    verify_res = client.post(
        "/api/v1/auth/verify-email-otp",
        json={"email": "bob@tarot.test", "otp": captured_otp["code"]},
    )
    assert verify_res.status_code == 200
    assert "password" not in verify_res.json()["user"]


def test_sec07_google_oauth_state_email_verified_and_one_time_code(isolated_high_env):
    client, _ = isolated_high_env

    db = UserDB()
    db.save_google_oauth_settings(
        enabled=True,
        client_id="test_google_client_id",
        client_secret="test_google_client_secret",
        redirect_uri="http://testserver/api/v1/auth/google/callback",
    )
    db.close()

    # 1. /google/login returns auth_url containing signed state
    login_url_res = client.get("/api/v1/auth/google/login")
    assert login_url_res.status_code == 200
    auth_url = login_url_res.json()["auth_url"]
    parsed_qs = parse_qs(urlparse(auth_url).query)
    assert "state" in parsed_qs and len(parsed_qs["state"][0]) > 20
    valid_state = parsed_qs["state"][0]

    # 2. Callback missing state -> 400
    res_no_state = client.get("/api/v1/auth/google/callback?code=dummy_code", follow_redirects=False)
    assert res_no_state.status_code == 400

    # 3. Callback invalid/tampered state -> 400
    res_bad_state = client.get(
        "/api/v1/auth/google/callback?code=dummy_code&state=invalid.tampered.state",
        follow_redirects=False,
    )
    assert res_bad_state.status_code == 400

    def _make_mock_httpx(email_verified_value):
        token_resp = MagicMock()
        token_resp.status_code = 200
        token_resp.json.return_value = {"access_token": "google_access_tok"}

        userinfo_resp = MagicMock()
        userinfo_resp.status_code = 200
        userinfo_resp.json.return_value = {
            "email": "oauth_seeker@tarot.test",
            "name": "OAuth Seeker",
            "picture": "https://example.com/avatar.png",
            "email_verified": email_verified_value,
        }

        mock_client = AsyncMock()
        mock_client.post.return_value = token_resp
        mock_client.get.return_value = userinfo_resp
        mock_cm = AsyncMock()
        mock_cm.__aenter__.return_value = mock_client
        mock_cm.__aexit__.return_value = None
        return mock_cm

    # 4. Unverified Google email -> 403
    with patch("app.routers.auth.httpx.AsyncClient", return_value=_make_mock_httpx(False)):
        res_unverified = client.get(
            f"/api/v1/auth/google/callback?code=dummy_code&state={valid_state}",
            follow_redirects=False,
        )
        assert res_unverified.status_code == 403

    # 5. Valid Google OAuth -> Redirect with ?oauth_code=... (NO ?token=), exchangeable strictly once
    with patch("app.routers.auth.httpx.AsyncClient", return_value=_make_mock_httpx(True)):
        res_ok = client.get(
            f"/api/v1/auth/google/callback?code=dummy_code&state={valid_state}",
            follow_redirects=False,
        )
        assert res_ok.status_code in (302, 307)
        location = res_ok.headers["location"]
        assert "token=" not in location
        assert "oauth_code=" in location

    oauth_code = parse_qs(urlparse(location).query)["oauth_code"][0]

    # First exchange succeeds
    exch_1 = client.post("/api/v1/auth/google/exchange", json={"code": oauth_code})
    assert exch_1.status_code == 200
    body_1 = exch_1.json()
    assert "access_token" in body_1 and len(body_1["access_token"]) > 20
    assert body_1["user"]["email"] == "oauth_seeker@tarot.test"
    assert "password" not in body_1["user"]

    # Replay attempt fails with 400 (one-time code popped)
    exch_2 = client.post("/api/v1/auth/google/exchange", json={"code": oauth_code})
    assert exch_2.status_code == 400


def test_sec08_login_rate_limit_and_atomic_token_deduction(isolated_high_env):
    client, test_db_file = isolated_high_env

    # 1. Create test user
    db = UserDB()
    user_id = db.add("ratelimit_user", auth_router.get_password_hash("CorrectPass123!"), "rl@tarot.test", bonus_tokens=0.5)
    db.close()

    # 2. Brute-force /login: 10 failed attempts return 400, 11th returns 429
    for _ in range(10):
        r = client.post("/api/v1/auth/login", data={"username": "rl@tarot.test", "password": "WrongPassword"})
        assert r.status_code == 400

    r_blocked = client.post("/api/v1/auth/login", data={"username": "rl@tarot.test", "password": "WrongPassword"})
    assert r_blocked.status_code == 429
    assert "Retry-After" in r_blocked.headers

    # 3. Atomic token deduction prevents negative balance under sequential & concurrent load
    db = UserDB()
    ok1, bal1 = db.deduct_tokens_atomic(user_id, 0.3, "First charge")
    ok2, bal2 = db.deduct_tokens_atomic(user_id, 0.3, "Overdraft attempt")
    db.close()
    assert ok1 is True and bal1 == pytest.approx(0.2, abs=1e-6)
    assert ok2 is False and bal2 == pytest.approx(0.2, abs=1e-6)

    # Concurrent race simulation: reset balance to 0.5 and fire 8 parallel 0.3 deductions
    db = UserDB()
    db.cursor.execute("UPDATE users SET token_balance = 0.5 WHERE id = ?", (user_id,))
    db.conn.commit()
    db.close()

    def _worker(_idx: int) -> bool:
        worker_db = UserDB(db_path=test_db_file)
        try:
            ok, _ = worker_db.deduct_tokens_atomic(user_id, 0.3, "Concurrent charge")
            return ok
        finally:
            worker_db.close()

    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(_worker, range(8)))

    assert sum(1 for r in results if r) == 1
    db = UserDB()
    final_user = db.get_user_by_id(user_id)
    db.close()
    assert float(final_user["token_balance"]) == pytest.approx(0.2, abs=1e-6)
    assert float(final_user["token_balance"]) >= 0.0

    # 4. /chat endpoint atomic balance guard (402 if cost exceeds balance) & chat rate limit (429)
    reset_all_rate_limiters()
    app.dependency_overrides[get_current_user] = lambda: {
        "id": user_id,
        "username": "ratelimit_user",
        "email": "rl@tarot.test",
        "is_admin": False,
        "token_balance": 0.2,
    }

    with patch("chatbot.utils.llm.LLM.get_llm", return_value=MagicMock()), patch(
        "chatbot.services.tarot_agent.TarotChatAgent.generate_interpretation",
        return_value=" ".join(["word"] * 400),
    ):
        db = UserDB()
        db.set_setting("rate_per_1000", "2.0")  # Force cost > 0.2 remaining balance
        db.close()

        chat_over = client.post(
            "/api/v1/chat",
            json={"cards": ["The Fool", "The Star", "The Sun"], "field": "Tình cảm", "context": "Test race"},
        )
        assert chat_over.status_code == 402

    db = UserDB()
    u_after_chat = db.get_user_by_id(user_id)
    db.close()
    assert float(u_after_chat["token_balance"]) == pytest.approx(0.2, abs=1e-6)

    # 5. Chat rate limit (15 req/min per user -> 16th returns 429)
    reset_all_rate_limiters()
    with patch("chatbot.utils.llm.LLM.get_llm", return_value=MagicMock()), patch(
        "chatbot.services.tarot_agent.TarotChatAgent.generate_interpretation",
        return_value="Ngắn gọn.",
    ):
        for _ in range(15):
            ok_res = client.post(
                "/api/v1/chat",
                json={
                    "cards": ["The Fool", "The Star", "The Sun"],
                    "field": "Tình cảm",
                    "context": "BYOK",
                    "custom_key_type": "gemini",
                    "custom_api_key": "test_byok_key_placeholder",
                },
            )
            assert ok_res.status_code == 200

        blocked_chat = client.post(
            "/api/v1/chat",
            json={
                "cards": ["The Fool", "The Star", "The Sun"],
                "field": "Tình cảm",
                "context": "BYOK",
                "custom_key_type": "gemini",
                "custom_api_key": "test_byok_key_placeholder",
            },
        )
        assert blocked_chat.status_code == 429
