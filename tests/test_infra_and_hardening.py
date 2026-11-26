"""
Automated security tests for DevSecOps & Hardening fixes (SEC-09 through SEC-14).

Runs completely isolated without modifying production database.db.
"""

import os
import subprocess
import sys
from pathlib import Path

import pytest
import yaml
from fastapi.testclient import TestClient

from app.config import resolve_db_path, settings
from app.main import app
from app.models.base_db import UserDB
from app.routers.admin import update_index_html_seo
from app.security.rate_limit import reset_all_rate_limiters
from app.security.security import get_current_user


REPO_ROOT = Path(__file__).resolve().parent.parent


def test_sec09_database_path_creates_parent_dir_and_enables_wal(tmp_path: Path):
    target = resolve_db_path("nested_data/sub/tarot_wal.db", str(tmp_path))
    assert Path(target) == tmp_path / "nested_data" / "sub" / "tarot_wal.db"
    assert (tmp_path / "nested_data" / "sub").is_dir()

    db = UserDB(db_path=target)
    try:
        db.cursor.execute("PRAGMA journal_mode;")
        mode = str(db.cursor.fetchone()[0]).lower()
        assert mode == "wal"
    finally:
        db.close()


def test_sec11_production_disables_swagger_and_escapes_seo_html(tmp_path: Path, monkeypatch):
    # 1. Verify production mode disables /api/v1/docs, /redoc, /openapi.json and root routers
    env = os.environ.copy()
    env["ENVIRONMENT"] = "production"
    env["SECRET_KEY"] = "ProdStrongSecretKeyForTestingOnly_1234567890"
    env["ALLOW_ORIGINS"] = '["https://tarottalk.vn"]'
    env["DATABASE_PATH"] = str(tmp_path / "prod_boot.db")

    script = (
        "from fastapi.testclient import TestClient; "
        "from app.main import app; "
        "c = TestClient(app); "
        "assert c.get('/api/v1/docs').status_code == 404; "
        "assert c.get('/api/v1/redoc').status_code == 404; "
        "assert c.get('/api/v1/openapi.json').status_code == 404; "
        "assert c.get('/policies').status_code == 404; "
        "print('PROD_DOCS_DISABLED_OK')"
    )
    proc = subprocess.run(
        [sys.executable, "-c", script],
        cwd=str(REPO_ROOT),
        env=env,
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert proc.returncode == 0, f"stderr={proc.stderr}\nstdout={proc.stdout}"
    assert "PROD_DOCS_DISABLED_OK" in proc.stdout

    # 2. Verify update_index_html_seo escapes XSS payloads
    fe_dir = tmp_path / "frontend"
    fe_dir.mkdir(parents=True)
    index_file = fe_dir / "index.html"
    index_file.write_text(
        '<!doctype html><html><head><title>Old</title>'
        '<meta name="description" content="old">'
        '<link rel="icon" href="/favicon.ico"></head><body></body></html>',
        encoding="utf-8",
    )
    monkeypatch.setattr(settings, "DIR_ROOT", str(tmp_path))

    update_index_html_seo(
        site_title='Tarot</title><script>alert(1)</script>',
        description='Desc " onclick="alert(1)',
        keywords="<img src=x onerror=alert(1)>",
        author='Author"test',
        favicon_url='"/x.ico" onerror="alert(1)',
        logo_url='"/logo.png" onload="alert(1)',
    )
    rendered = index_file.read_text(encoding="utf-8")
    assert "<script>alert(1)</script>" not in rendered
    assert "&lt;script&gt;alert(1)&lt;/script&gt;" in rendered
    assert "&quot; onclick=&quot;alert(1)" in rendered


def test_sec13_password_min_8_and_forgot_password_anti_enumeration(tmp_path: Path, monkeypatch):
    reset_all_rate_limiters()
    test_db_file = str(tmp_path / "test_sec13.db")
    monkeypatch.setattr(settings, "DB_PATH", test_db_file)

    orig_init = UserDB.__init__

    def _patched_init(self, db_path: str = test_db_file, timeout: float = 10.0):
        return orig_init(self, db_path=test_db_file, timeout=timeout)

    monkeypatch.setattr(UserDB, "__init__", _patched_init)

    db = UserDB()
    db.save_email_settings(email_otp_enabled=False)
    uid = db.add("sec13user", "hashed_pw", "sec13@tarot.test", is_admin=0)
    db.close()

    with TestClient(app) as client:
        # 1. Register rejects 7-char password
        reg_short = client.post(
            "/api/v1/auth/register",
            data={"username": "shortpw", "password": "1234567", "email": "short@tarot.test"},
        )
        assert reg_short.status_code == 400

        # 2. Reset password rejects 7-char password
        rst_short = client.post(
            "/api/v1/auth/reset-password",
            json={"email": "sec13@tarot.test", "new_password": "1234567", "otp": "123456"},
        )
        assert rst_short.status_code == 400

        # 3. Profile password update rejects 7-char password
        app.dependency_overrides[get_current_user] = lambda: {
            "id": uid,
            "username": "sec13user",
            "email": "sec13@tarot.test",
            "is_admin": False,
        }
        prof_short = client.put("/api/v1/auth/profile", json={"new_password": "1234567"})
        assert prof_short.status_code == 400

        # 4. Forgot password returns identical 200 message for non-existent email (anti-enumeration)
        fp_unknown = client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "nobody_here@tarot.test", "language": "vi"},
        )
        assert fp_unknown.status_code == 200
        assert "Nếu email tồn tại trong hệ thống" in fp_unknown.json()["message"]

    app.dependency_overrides.clear()
    reset_all_rate_limiters()


def test_sec09_sec10_sec12_sec14_static_infra_and_hygiene():
    # 1. docker-compose.yml: backend uses expose (no public ports), ./data:/app/data volume, DATABASE_PATH
    compose = yaml.safe_load((REPO_ROOT / "docker-compose.yml").read_text(encoding="utf-8"))
    backend = compose["services"]["backend"]
    assert "ports" not in backend
    assert "2643" in [str(p) for p in backend.get("expose", [])]
    assert "./data:/app/data" in backend.get("volumes", [])
    assert "./database.db:/app/database.db" not in backend.get("volumes", [])
    assert any("DATABASE_PATH=/app/data/database.db" in str(e) for e in backend.get("environment", []))

    # 2. .dockerignore blocks DBs, tests, keystores, and .agent
    dockerignore = (REPO_ROOT / ".dockerignore").read_text(encoding="utf-8")
    for pattern in ("*.db", "*.db-wal", "*.db-shm", "*.sqlite*", "data/", "tests/", "*.keystore", ".agent/"):
        assert pattern in dockerignore

    # 3. Nginx config & security-headers.conf
    nginx_conf = (REPO_ROOT / "frontend" / "nginx.conf").read_text(encoding="utf-8")
    sec_headers = (REPO_ROOT / "frontend" / "security-headers.conf").read_text(encoding="utf-8")
    assert "server_tokens off;" in nginx_conf
    assert nginx_conf.count("include /etc/nginx/snippets/security-headers.conf;") >= 5
    assert "location ~ /\\.(?!well-known)" in nginx_conf
    assert "db|sqlite|sqlite3|env|bak|sql|log" in nginx_conf
    for hdr in ("X-Frame-Options", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy", "Content-Security-Policy"):
        assert hdr in sec_headers

    # 4. BYOK key stored in sessionStorage (not localStorage.setItem)
    for rel in ("frontend/components/chat/TarotReadingForm.tsx", "frontend/components/cosmos/CosmosReading.tsx"):
        txt = (REPO_ROOT / rel).read_text(encoding="utf-8")
        assert "localStorage.setItem('tarot_byok_key'" not in txt
        assert "sessionStorage.setItem('tarot_byok_key'" in txt

    # 5. start.sh no legacy /www/wwwroot path & chatbot.py uses secrets.choice
    start_sh = (REPO_ROOT / "start.sh").read_text(encoding="utf-8")
    assert "/www/wwwroot" not in start_sh
    chatbot_py = (REPO_ROOT / "app" / "routers" / "chatbot.py").read_text(encoding="utf-8")
    assert "secrets.choice(cards)" in chatbot_py
