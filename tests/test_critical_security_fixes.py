"""
Automated security regression tests for Critical fixes (SEC-01 through SEC-04).

Runs in complete isolation against tmp_path SQLite DB and tmp_path upload directory.
Never touches production database.db or utils/download.
"""

from pathlib import Path

import pytest
from fastapi.middleware.cors import CORSMiddleware
from fastapi.testclient import TestClient

from app.config import _parse_allow_origins, _resolve_secret_key, settings
from app.main import app
from app.models.base_db import UserDB
from app.routers import file_upload
from app.security import crypto
from app.security.security import get_current_admin, get_current_user
from chatbot.utils import key_manager as key_manager_mod


VALID_PNG_BYTES = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32


@pytest.fixture()
def isolated_sec_env(tmp_path: Path, monkeypatch):
    """Provide isolated SQLite DB, isolated upload DIR_ROOT, and clean overrides."""
    test_db_file = str(tmp_path / "test_sec.db")

    monkeypatch.setattr(settings, "DB_PATH", test_db_file)
    monkeypatch.setattr(settings, "DIR_ROOT", str(tmp_path))
    monkeypatch.setattr(settings, "SECRET_KEY", "pytest_super_strong_secret_key_for_sec_audit_2026")

    orig_init = UserDB.__init__

    def _patched_init(self, db_path: str = test_db_file, timeout: float = 10.0):
        return orig_init(self, db_path=test_db_file, timeout=timeout)

    monkeypatch.setattr(UserDB, "__init__", _patched_init)

    db = UserDB()
    user_id = db.add("normal_seeker", "hashed_pw", "seeker@tarot.test", is_admin=0, bonus_tokens=1.0)
    admin_id = db.add("admin_sec", "hashed_pw", "admin@tarot.test", is_admin=1, bonus_tokens=10.0)
    db.close()

    with TestClient(app) as client:
        yield client, user_id, admin_id, tmp_path

    app.dependency_overrides.clear()


def test_sec01_tokens_transaction_endpoint_removed(isolated_sec_env):
    client, user_id, _, _ = isolated_sec_env

    app.dependency_overrides[get_current_user] = lambda: {
        "id": user_id,
        "username": "normal_seeker",
        "email": "seeker@tarot.test",
        "is_admin": False,
        "token_balance": 1.0,
    }

    res = client.post(
        "/api/v1/auth/tokens/transaction",
        data={"amount": "999999", "description": "Exploit", "tx_type": "in"},
    )
    assert res.status_code in (404, 405)

    db = UserDB()
    user = db.get_user_by_id(user_id)
    db.close()
    assert float(user["token_balance"]) == 1.0


def test_sec02_key_manager_has_no_hardcoded_keys(isolated_sec_env, monkeypatch):
    assert not hasattr(key_manager_mod, "DEFAULT_GEMINI_KEYS")

    km = key_manager_mod.key_manager
    saved_states = list(km.keys_state)
    try:
        monkeypatch.delenv("GEMINI_API_KEYS", raising=False)
        monkeypatch.delenv("KEY_API_GOOGLE", raising=False)

        km.reload_keys()
        assert km.keys_state == []

        with pytest.raises(RuntimeError):
            km.get_best_available_key()
    finally:
        with km._lock:
            km.keys_state = saved_states


def test_sec03_upload_validation_stored_xss_and_path_traversal(isolated_sec_env, monkeypatch):
    client, user_id, admin_id, tmp_path = isolated_sec_env

    # 1. Unauthenticated upload must be rejected with 401
    res_unauth = client.post(
        "/api/v1/upload-file/upload/",
        files={"file": ("avatar.png", VALID_PNG_BYTES, "image/png")},
    )
    assert res_unauth.status_code == 401

    app.dependency_overrides[get_current_user] = lambda: {
        "id": user_id,
        "username": "normal_seeker",
        "email": "seeker@tarot.test",
        "is_admin": False,
        "token_balance": 1.0,
    }
    app.dependency_overrides[get_current_admin] = lambda: {
        "id": admin_id,
        "username": "admin_sec",
        "email": "admin@tarot.test",
        "is_admin": True,
        "token_balance": 10.0,
    }

    # 2. Disallow .html and .svg uploads (Stored XSS prevention)
    res_html = client.post(
        "/api/v1/upload-file/upload/",
        files={"file": ("payload.html", b"<script>alert(1)</script>", "text/html")},
    )
    assert res_html.status_code == 415

    res_svg = client.post(
        "/api/v1/upload-file/upload/",
        files={"file": ("vector.svg", b'<svg onload="alert(1)"/>', "image/svg+xml")},
    )
    assert res_svg.status_code == 415

    # 3. Disallow spoofed .png with invalid magic bytes
    res_spoof = client.post(
        "/api/v1/upload-file/upload/",
        files={"file": ("fake.png", b"<html>not a png</html>", "image/png")},
    )
    assert res_spoof.status_code == 400

    # 4. Enforce max upload size (413)
    monkeypatch.setattr(file_upload, "MAX_UPLOAD_BYTES", 20)
    res_big = client.post(
        "/api/v1/upload-file/upload/",
        files={"file": ("big.png", VALID_PNG_BYTES, "image/png")},
    )
    assert res_big.status_code == 413
    monkeypatch.setattr(file_upload, "MAX_UPLOAD_BYTES", 5 * 1024 * 1024)

    # 5. Valid PNG upload succeeds & serves with X-Content-Type-Options: nosniff
    res_ok = client.post(
        "/api/v1/upload-file/upload/",
        files={"file": ("../../evil_name.png", VALID_PNG_BYTES, "image/png")},
    )
    assert res_ok.status_code == 200
    uploaded_name = res_ok.json()["filename"]
    assert uploaded_name.endswith(".png")
    assert "/" not in uploaded_name and "\\" not in uploaded_name

    res_view = client.get(f"/api/v1/upload-file/view/{uploaded_name}")
    assert res_view.status_code == 200
    assert res_view.headers.get("x-content-type-options") == "nosniff"
    assert res_view.headers.get("content-type", "").startswith("image/png")
    assert "inline" in res_view.headers.get("content-disposition", "")

    res_dl = client.get(f"/api/v1/upload-file/download/{uploaded_name}")
    assert res_dl.status_code == 200
    assert res_dl.headers.get("x-content-type-options") == "nosniff"
    assert "attachment" in res_dl.headers.get("content-disposition", "")

    # 6. Legacy non-image file in download folder must be forced to attachment (never inline HTML/SVG)
    legacy_file = tmp_path / "utils" / "download" / "legacy.html"
    legacy_file.write_text("<script>alert(1)</script>", encoding="utf-8")
    res_legacy = client.get("/api/v1/upload-file/view/legacy.html")
    assert res_legacy.status_code == 200
    assert "attachment" in res_legacy.headers.get("content-disposition", "")
    assert res_legacy.headers.get("x-content-type-options") == "nosniff"
    assert "text/html" not in res_legacy.headers.get("content-type", "")

    # 7. Path Traversal attempts blocked
    for traversal in ("..%2Fdatabase.db", "..%5Cdatabase.db", "..%2F..%2Fapp%2Fconfig.py"):
        res_trav = client.get(f"/api/v1/upload-file/view/{traversal}")
        assert res_trav.status_code in (400, 404)

    # 8. Admin upload-logo also rejects .svg and spoofed .png, accepts valid .png
    res_logo_svg = client.post(
        "/api/v1/admin/upload-logo",
        files={"file": ("logo.svg", b"<svg></svg>", "image/svg+xml")},
    )
    assert res_logo_svg.status_code == 415

    res_logo_fake = client.post(
        "/api/v1/admin/upload-logo",
        files={"file": ("logo.png", b"NOT_PNG", "image/png")},
    )
    assert res_logo_fake.status_code == 400

    res_logo_ok = client.post(
        "/api/v1/admin/upload-logo",
        files={"file": ("logo.png", VALID_PNG_BYTES, "image/png")},
    )
    assert res_logo_ok.status_code == 200
    assert res_logo_ok.json()["logo_url"].startswith("/api/v1/upload-file/view/logo_")


def test_sec04_secret_key_validation_and_cors_parsing(monkeypatch):
    # 1. ALLOW_ORIGINS parsing (JSON array, CSV, wildcard)
    assert _parse_allow_origins('["https://tarottalk.vn", "http://localhost:5173"]') == [
        "https://tarottalk.vn",
        "http://localhost:5173",
    ]
    assert _parse_allow_origins("https://tarottalk.vn, http://localhost:5173") == [
        "https://tarottalk.vn",
        "http://localhost:5173",
    ]
    assert _parse_allow_origins("*") == ["*"]

    # 2. Production fail-fast on missing, weak, or short SECRET_KEY
    for bad_key in ("", "default_secret_key", "tarottalk_default_fallback_secret_key_2026", "short_key_123"):
        with pytest.raises(RuntimeError):
            _resolve_secret_key(bad_key, "production")

    strong_key = "X9vK2mP8qR4tL7wZ1nB5cF3hJ6yD0sA9"
    assert _resolve_secret_key(strong_key, "production") == strong_key

    # 3. Development replaces weak fallback with random ephemeral secret (>= 32 chars)
    dev_ephemeral = _resolve_secret_key("default_secret_key", "development")
    assert dev_ephemeral != "default_secret_key"
    assert len(dev_ephemeral) >= 32

    # 4. crypto._get_fernet must fail-closed if SECRET_KEY is empty (no hardcoded fallback)
    monkeypatch.setattr(settings, "SECRET_KEY", "")
    with pytest.raises(RuntimeError):
        crypto._get_fernet()

    # 5. CORSMiddleware on FastAPI app uses list[str] and disables credentials if wildcard '*'
    cors_mw = [m for m in app.user_middleware if m.cls is CORSMiddleware]
    assert len(cors_mw) == 1
    opts = cors_mw[0].kwargs
    assert isinstance(opts["allow_origins"], list)
    if "*" in opts["allow_origins"]:
        assert opts["allow_credentials"] is False

