"""
Automated test suite for v5.10.0: Encrypted Admin SMTP Settings, Email OTP Registration,
Anti-Brute-Force/Cooldown, and Forgot/Reset Password flows.

Runs completely isolated against tmp_path SQLite DB with EmailService mocked.
Never touches production database.db or stores real credentials.
"""

from datetime import datetime, timedelta, timezone
from pathlib import Path
import sqlite3
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.models.base_db import UserDB
from app.routers.auth import get_password_hash
from app.security.security import get_current_admin

DUMMY_SMTP_USER = "noreply-test@example.com"
DUMMY_SMTP_PASS = "test_app_pass_9876"
DUMMY_API_KEY = "re_test_key_secret_4321"


@pytest.fixture()
def isolated_otp_env(tmp_path: Path, monkeypatch):
    """Provide isolated SQLite DB, clean config, and admin dependency override."""
    test_db_file = str(tmp_path / "test_email_otp.db")

    monkeypatch.setattr(settings, "DB_PATH", test_db_file)
    monkeypatch.setattr(settings, "SECRET_KEY", "pytest_super_secret_fernet_key_2026")
    monkeypatch.setattr(settings, "SMTP_USER", "")
    monkeypatch.setattr(settings, "SMTP_PASSWORD", "")
    monkeypatch.setattr(settings, "EMAIL_API_KEY", "")
    monkeypatch.delenv("SMTP_USER", raising=False)
    monkeypatch.delenv("SMTP_PASSWORD", raising=False)
    monkeypatch.delenv("EMAIL_API_KEY", raising=False)

    orig_init = UserDB.__init__

    def _patched_init(self, db_path: str = test_db_file, timeout: float = 10.0):
        return orig_init(self, db_path=test_db_file, timeout=timeout)

    monkeypatch.setattr(UserDB, "__init__", _patched_init)

    db = UserDB()
    admin_id = db.add("admin_tester", get_password_hash("AdminPass123!"), "admin@example.com", is_admin=1)
    db.close()

    app.dependency_overrides[get_current_admin] = lambda: {
        "id": admin_id,
        "username": "admin_tester",
        "email": "admin@example.com",
        "is_admin": True,
    }

    with TestClient(app) as client:
        yield client, test_db_file

    app.dependency_overrides.clear()


def test_admin_smtp_settings_fernet_encryption_and_masking(isolated_otp_env):
    client, db_file = isolated_otp_env

    # 1. Save SMTP & API credentials via Admin PUT /settings
    res_put = client.put(
        "/api/v1/admin/settings",
        json={
            "email_otp_enabled": True,
            "email_provider": "smtp",
            "smtp_host": "smtp.gmail.com",
            "smtp_port": 587,
            "smtp_user": DUMMY_SMTP_USER,
            "smtp_password": DUMMY_SMTP_PASS,
            "smtp_from_name": "Tarot Talk Test",
            "email_api_key": DUMMY_API_KEY,
        },
    )
    assert res_put.status_code == 200

    # 2. Verify raw SQLite DB NEVER contains plaintext user/password/api_key
    conn = sqlite3.connect(db_file)
    rows = dict(conn.execute("SELECT key, value FROM settings").fetchall())
    conn.close()

    assert rows["email_otp_enabled"] == "true"
    assert rows["smtp_user_enc"].startswith("gAAAA")
    assert rows["smtp_password_enc"].startswith("gAAAA")
    assert rows["email_api_key_enc"].startswith("gAAAA")
    assert DUMMY_SMTP_USER not in rows["smtp_user_enc"]
    assert DUMMY_SMTP_PASS not in rows["smtp_password_enc"]
    assert DUMMY_API_KEY not in rows["email_api_key_enc"]

    # 3. Verify GET /admin/settings returns decrypted smtp_user for Admin, but masks secrets
    res_get = client.get("/api/v1/admin/settings")
    assert res_get.status_code == 200
    body = res_get.json()
    assert body["email_otp_enabled"] is True
    assert body["smtp_user"] == DUMMY_SMTP_USER
    assert "smtp_password" not in body
    assert "email_api_key" not in body
    assert body["has_smtp_password"] is True
    assert body["smtp_password_masked"] == "••••••••••••9876"
    assert body["has_email_api_key"] is True
    assert body["email_api_key_masked"] == "••••••••••••4321"

    # 4. Updating with empty or masked password keeps encrypted secret unchanged
    res_preserve = client.put(
        "/api/v1/admin/settings",
        json={
            "smtp_from_name": "Tarot Talk Updated",
            "smtp_password": "••••••••••••9876",
            "email_api_key": "",
        },
    )
    assert res_preserve.status_code == 200
    db = UserDB()
    runtime_cfg = db.get_email_settings()
    db.close()
    assert runtime_cfg["smtp_from_name"] == "Tarot Talk Updated"
    assert runtime_cfg["smtp_password"] == DUMMY_SMTP_PASS
    assert runtime_cfg["email_api_key"] == DUMMY_API_KEY

    # 5. Test /settings/test-email invokes EmailService
    with patch("app.routers.admin.EmailService.send_test_email", new=AsyncMock(return_value="smtp")) as mock_test:
        res_test = client.post("/api/v1/admin/settings/test-email", json={"to_email": "target@example.com"})
        assert res_test.status_code == 200
        assert res_test.json()["status"] == "success"
        mock_test.assert_awaited_once()


def test_register_with_otp_disabled_and_enabled(isolated_otp_env):
    client, db_file = isolated_otp_env

    # 1. With email_otp_enabled=false: fast signup and immediate login
    client.post("/api/v1/admin/settings", json={"email_otp_enabled": False})
    fast_res = client.post(
        "/api/v1/auth/register",
        data={"username": "fast_user", "password": "Password123!", "email": "fast@example.com"},
    )
    assert fast_res.status_code == 200
    assert fast_res.json()["requires_verification"] is False

    fast_login = client.post("/api/v1/auth/login", data={"username": "fast_user", "password": "Password123!"})
    assert fast_login.status_code == 200
    assert "access_token" in fast_login.json()

    # 2. With email_otp_enabled=true: requires OTP & blocks login before verify
    client.post("/api/v1/admin/settings", json={"email_otp_enabled": True})
    captured = {}

    async def _fake_send_otp(**kwargs):
        captured["otp"] = kwargs["otp_code"]
        captured["purpose"] = kwargs["purpose"]
        return "smtp"

    with patch("app.routers.auth.EmailService.send_otp_email", side_effect=_fake_send_otp):
        otp_reg = client.post(
            "/api/v1/auth/register",
            data={"username": "otp_user", "password": "Password123!", "email": "otpuser@example.com"},
        )
    assert otp_reg.status_code == 200
    assert otp_reg.json()["requires_verification"] is True
    assert len(captured["otp"]) == 6
    assert captured["purpose"] == "register"

    # Check DB stored only SHA-256 hash, never plaintext OTP
    conn = sqlite3.connect(db_file)
    otp_row = conn.execute("SELECT otp_hash FROM email_otps WHERE email = 'otpuser@example.com'").fetchone()
    conn.close()
    assert otp_row is not None
    assert otp_row[0] != captured["otp"] and len(otp_row[0]) == 64

    # Login blocked before OTP verification
    blocked = client.post("/api/v1/auth/login", data={"username": "otpuser@example.com", "password": "Password123!"})
    assert blocked.status_code == 403
    assert blocked.json()["detail"] == "EMAIL_NOT_VERIFIED"

    # Verify OTP -> returns JWT and unlocks login
    verified = client.post(
        "/api/v1/auth/verify-email-otp",
        json={"email": "otpuser@example.com", "otp": captured["otp"]},
    )
    assert verified.status_code == 200
    assert "access_token" in verified.json()
    assert verified.json()["user"]["email_verified"] is True

    allowed = client.post("/api/v1/auth/login", data={"username": "otp_user", "password": "Password123!"})
    assert allowed.status_code == 200


def test_otp_lockout_expiration_and_cooldown(isolated_otp_env):
    client, db_file = isolated_otp_env
    client.post("/api/v1/admin/settings", json={"email_otp_enabled": True})
    sent_codes = []

    async def _capture(**kwargs):
        sent_codes.append(kwargs["otp_code"])
        return "smtp"

    with patch("app.routers.auth.EmailService.send_otp_email", side_effect=_capture):
        res = client.post(
            "/api/v1/auth/register",
            data={"username": "lock_user", "password": "Password123!", "email": "lock@example.com"},
        )
        assert res.status_code == 200

        # Immediate resend within 60s blocked by cooldown (429)
        too_soon = client.post("/api/v1/auth/resend-otp", json={"email": "lock@example.com", "purpose": "register"})
        assert too_soon.status_code == 429

        # Fail 5 wrong OTP attempts -> locks the OTP
        wrong_otp = "000000" if sent_codes[0] != "000000" else "111111"
        for i in range(4):
            bad = client.post("/api/v1/auth/verify-email-otp", json={"email": "lock@example.com", "otp": wrong_otp})
            assert bad.status_code == 400
        locked = client.post("/api/v1/auth/verify-email-otp", json={"email": "lock@example.com", "otp": wrong_otp})
        assert locked.status_code == 429

        # Even real OTP now fails because code was invalidated
        real_after_lock = client.post(
            "/api/v1/auth/verify-email-otp", json={"email": "lock@example.com", "otp": sent_codes[0]}
        )
        assert real_after_lock.status_code == 400

        # Backdate previous OTP created_at > 65s so resend succeeds
        past_created = (datetime.now(timezone.utc) - timedelta(seconds=65)).strftime("%Y-%m-%d %H:%M:%S")
        conn = sqlite3.connect(db_file)
        conn.execute("UPDATE email_otps SET created_at = ? WHERE email = 'lock@example.com'", (past_created,))
        conn.commit()
        conn.close()

        resent = client.post("/api/v1/auth/resend-otp", json={"email": "lock@example.com", "purpose": "register"})
        assert resent.status_code == 200
        assert len(sent_codes) == 2

        # Force latest OTP expiration -> verify rejects as expired
        expired_iso = (datetime.now(timezone.utc) - timedelta(minutes=2)).isoformat()
        conn = sqlite3.connect(db_file)
        conn.execute(
            "UPDATE email_otps SET expires_at = ? WHERE id = (SELECT MAX(id) FROM email_otps WHERE email = 'lock@example.com')",
            (expired_iso,),
        )
        conn.commit()
        conn.close()

        expired_res = client.post(
            "/api/v1/auth/verify-email-otp", json={"email": "lock@example.com", "otp": sent_codes[1]}
        )
        assert expired_res.status_code == 400


def test_forgot_and_reset_password_flow(isolated_otp_env):
    client, _ = isolated_otp_env
    client.post("/api/v1/admin/settings", json={"email_otp_enabled": False})

    reg = client.post(
        "/api/v1/auth/register",
        data={"username": "reset_user", "password": "OldPassword1!", "email": "reset@example.com"},
    )
    assert reg.status_code == 200

    captured = {}

    async def _capture(**kwargs):
        captured["otp"] = kwargs["otp_code"]
        return "smtp"

    with patch("app.routers.auth.EmailService.send_otp_email", side_effect=_capture):
        forgot = client.post("/api/v1/auth/forgot-password", json={"email": "reset@example.com", "language": "vi"})
        assert forgot.status_code == 200
        assert len(captured["otp"]) == 6

    verify_reset = client.post(
        "/api/v1/auth/verify-reset-otp", json={"email": "reset@example.com", "otp": captured["otp"]}
    )
    assert verify_reset.status_code == 200
    reset_token = verify_reset.json()["reset_token"]
    assert reset_token

    reset_done = client.post(
        "/api/v1/auth/reset-password",
        json={"email": "reset@example.com", "reset_token": reset_token, "new_password": "NewPassword99!"},
    )
    assert reset_done.status_code == 200

    # Old password fails, new password succeeds
    old_login = client.post("/api/v1/auth/login", data={"username": "reset@example.com", "password": "OldPassword1!"})
    assert old_login.status_code == 400
    new_login = client.post("/api/v1/auth/login", data={"username": "reset@example.com", "password": "NewPassword99!"})
    assert new_login.status_code == 200
    assert "access_token" in new_login.json()


def test_admin_delete_user_cascades_foreign_keys(isolated_otp_env):
    client, db_file = isolated_otp_env
    db = UserDB()
    target_id = db.add("delete_target", get_password_hash("Pass123!"), "deleteme@example.com", is_admin=0)
    db.log_login(target_id, "127.0.0.1", "pytest-agent")
    db.save_chat_log(target_id, "Test question", "Test answer", 0.5)
    payment_id = db.create_payment(user_id=target_id, package_id=1, amount_vnd=15000, tokens=10)
    db.create_payment_report(target_id, payment_id, "Pending check")
    db.create_email_otp("deleteme@example.com", "register", "hash_dummy", "2099-01-01T00:00:00+00:00")
    db.close()

    res_del = client.delete(f"/api/v1/admin/users/{target_id}")
    assert res_del.status_code == 200
    assert "thành công" in res_del.json()["message"]

    conn = sqlite3.connect(db_file)
    assert conn.execute("SELECT COUNT(*) FROM users WHERE id = ?", (target_id,)).fetchone()[0] == 0
    assert conn.execute("SELECT COUNT(*) FROM token_history WHERE user_id = ?", (target_id,)).fetchone()[0] == 0
    assert conn.execute("SELECT COUNT(*) FROM login_logs WHERE user_id = ?", (target_id,)).fetchone()[0] == 0
    assert conn.execute("SELECT COUNT(*) FROM chat_logs WHERE user_id = ?", (target_id,)).fetchone()[0] == 0
    assert conn.execute("SELECT COUNT(*) FROM payments WHERE user_id = ?", (target_id,)).fetchone()[0] == 0
    assert conn.execute("SELECT COUNT(*) FROM payment_reports WHERE user_id = ?", (target_id,)).fetchone()[0] == 0
    assert conn.execute("SELECT COUNT(*) FROM email_otps WHERE email = 'deleteme@example.com'").fetchone()[0] == 0
    conn.close()

