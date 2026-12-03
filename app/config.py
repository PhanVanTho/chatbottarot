# File cấu hình chung cho ứng dụng

import json
import logging
import os
import secrets
from typing import List, Union
from dotenv import load_dotenv

# Load các biến môi trường từ file .env
load_dotenv()

_WEAK_SECRET_VALUES = {
    "",
    "default_secret_key",
    "tarottalk_default_fallback_secret_key_2026",
    "changeme",
    "secret",
    "your_super_secret_jwt_key_here",
    "change_this_to_a_super_strong_random_secret_key_minimum_32_chars",
}


def _parse_allow_origins(raw: Union[str, List[str], None]) -> List[str]:
    """Parse ALLOW_ORIGINS from JSON array string, CSV string, or list."""
    if raw is None:
        return ["*"]
    if isinstance(raw, list):
        origins = [str(item).strip() for item in raw if str(item).strip()]
        return origins or ["*"]

    text = str(raw).strip()
    if not text:
        return ["*"]

    if text.startswith("["):
        try:
            parsed = json.loads(text)
            if isinstance(parsed, list):
                origins = [str(item).strip() for item in parsed if str(item).strip()]
                return origins or ["*"]
        except (json.JSONDecodeError, TypeError):
            pass

    origins = [item.strip().strip('"').strip("'") for item in text.split(",") if item.strip()]
    return origins or ["*"]


def _resolve_secret_key(raw_key: str | None, environment: str) -> str:
    """Validate SECRET_KEY strength; fail-fast in production if missing or weak."""
    candidate = (raw_key or "").strip()
    env_norm = (environment or "development").strip().lower()
    is_weak = candidate.lower() in _WEAK_SECRET_VALUES or len(candidate) < 32

    if env_norm == "production":
        if is_weak:
            raise RuntimeError(
                "[Security] SECRET_KEY is missing, weak, or shorter than 32 characters in production environment."
            )
        return candidate

    if not candidate or candidate.lower() in _WEAK_SECRET_VALUES:
        logging.getLogger("tarot.config").warning(
            "[WARN] SECRET_KEY missing or weak in non-production; generated ephemeral runtime key."
        )
        return secrets.token_urlsafe(32)

    if len(candidate) < 32:
        logging.getLogger("tarot.config").warning(
            "[WARN] SECRET_KEY is shorter than 32 characters; rotate to a strong 32+ char secret before production."
        )
    return candidate


def resolve_db_path(raw_path: str | None, dir_root: str) -> str:
    """Resolve SQLite database path and ensure parent directory exists."""
    candidate = (raw_path or "database.db").strip() or "database.db"
    if candidate == ":memory:":
        return candidate
    resolved = os.path.normpath(candidate if os.path.isabs(candidate) else os.path.join(dir_root, candidate))
    parent = os.path.dirname(os.path.abspath(resolved))
    if parent:
        os.makedirs(parent, exist_ok=True)
    return resolved


class Settings:
    # SETTING
    DIR_ROOT = os.path.dirname(os.path.abspath(".env"))
    ENVIRONMENT = os.getenv("ENVIRONMENT", "development").strip().lower() or "development"

    # API KEY
    SECRET_KEY = _resolve_secret_key(os.getenv("SECRET_KEY"), ENVIRONMENT)

    # SECURITY
    ALLOW_ORIGINS = _parse_allow_origins(os.getenv("ALLOW_ORIGINS", "*"))

    # TITLE
    TITLE_APP = os.getenv("TITLE_APP", "Bloom API")
    VERSION_APP = os.getenv("VERSION_APP", "v1")
    APP_VERSION = (
        open(os.path.join(os.path.dirname(os.path.dirname(__file__)), "VERSION"), encoding="utf-8").read().strip()
        if os.path.exists(os.path.join(os.path.dirname(os.path.dirname(__file__)), "VERSION"))
        else "1.0.0"
    ) or "1.0.0"
    NAME_WEB = os.getenv("NAME_WEB", "BLOOM")
    
    # GOOGLE OAUTH
    GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
    GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
    GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI")
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

    # EMAIL SMTP / API (Fallback khi database.db chưa cấu hình)
    EMAIL_PROVIDER = os.getenv("EMAIL_PROVIDER", "smtp")
    SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT = int(os.getenv("SMTP_PORT", "587") or "587")
    SMTP_USER = os.getenv("SMTP_USER", "")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
    SMTP_FROM_NAME = os.getenv("SMTP_FROM_NAME", "Tarot Talk AI")
    EMAIL_API_KEY = os.getenv("EMAIL_API_KEY", "")

    # SEPAY
    SEPAY_API_KEY = os.getenv("SEPAY_API_KEY")
    SEPAY_WEBHOOK_API_KEY = os.getenv("SEPAY_WEBHOOK_API_KEY", "")
    SEPAY_ACCOUNT_NUMBER = os.getenv("SEPAY_ACCOUNT_NUMBER")
    SEPAY_BANK_BRAND = os.getenv("SEPAY_BANK_BRAND")

    # BILLING & FREE TRIAL DEFAULTS
    # Khảo sát 40 lượt luận giải thực tế: trung bình ~2,222 BPE tokens (~2.22 điểm ở rate_per_1000=1.0),
    # tối đa ~3,347 BPE tokens (~3.35 điểm). Mức 10.0 điểm đảm bảo đủ chi trả tối thiểu 3 lượt trải bài đầy đủ.
    FREE_READINGS_TRIAL_COUNT = max(1, int(os.getenv("FREE_READINGS_TRIAL_COUNT", "3") or "3"))
    DEFAULT_SIGNUP_BONUS_TOKENS = max(
        10.0,
        float(os.getenv("DEFAULT_SIGNUP_BONUS_TOKENS", "10.0") or "10.0"),
    )
    PACKAGE_SELECTOR_HIDDEN_BY_DEFAULT = (
        os.getenv("PACKAGE_SELECTOR_HIDDEN_BY_DEFAULT", "true").strip().lower()
        in ("1", "true", "yes", "on")
    )
    DEFAULT_TOPUP_PRICING_OPTIONS = (
        {"id": 1, "name": "Mức cơ bản", "tokens": 10, "amount_vnd": 15000},
        {"id": 2, "name": "Mức khởi đầu", "tokens": 50, "amount_vnd": 50000},
        {"id": 3, "name": "Mức phổ biến", "tokens": 150, "amount_vnd": 100000},
        {"id": 4, "name": "Mức nâng cao", "tokens": 500, "amount_vnd": 300000},
    )

    # DB (SQLite)
    DATABASE_PATH = os.getenv("DATABASE_PATH", "database.db").strip() or "database.db"
    DB_PATH = resolve_db_path(DATABASE_PATH, DIR_ROOT)


settings = Settings()
