import hashlib
import hmac
import logging
import re
import secrets
import threading
import time
from urllib.parse import urlencode
import httpx
from fastapi import APIRouter, HTTPException, Form, Depends, Query, Request
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from app.config import settings
from app.models.base_db import UserDB
from app.security.rate_limit import check_login_rate_limit
from app.security.security import get_current_user
from app.services.email_service import EmailService
from pydantic import BaseModel
from typing import Optional
import bcrypt


router = APIRouter(prefix="/auth", tags=["auth"])
logger = logging.getLogger("tarot.auth")

SECRET_KEY = settings.SECRET_KEY
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24
OTP_TTL_MINUTES = 10
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60
OTP_RATE_LIMIT_EMAIL_15M = 5
OTP_RATE_LIMIT_IP_15M = 15
OAUTH_STATE_TTL_MINUTES = 10
OAUTH_CODE_TTL_SECONDS = 60
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_SENSITIVE_USER_KEYS = {"password"}

_oauth_code_lock = threading.Lock()
_oauth_code_store: dict[str, dict] = {}


def _sanitize_user_payload(user: Optional[dict]) -> dict:
    """Loại bỏ trường mật khẩu và dữ liệu nhạy cảm khỏi object user trước khi trả client."""
    if not user:
        return {}
    return {k: v for k, v in user.items() if k not in _SENSITIVE_USER_KEYS}


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    picture_url: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None


class VerifyEmailOtpRequest(BaseModel):
    email: str
    otp: str


class ResendOtpRequest(BaseModel):
    email: str
    purpose: str = "register"
    language: Optional[str] = "vi"


class ForgotPasswordRequest(BaseModel):
    email: str
    language: Optional[str] = "vi"


class VerifyResetOtpRequest(BaseModel):
    email: str
    otp: str


class ResetPasswordRequest(BaseModel):
    email: str
    new_password: str
    otp: Optional[str] = None
    reset_token: Optional[str] = None


def verify_password(plain_password: str, hashed_password: str):
    # Trực tiếp sử dụng bcrypt để kiểm tra
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))


def get_password_hash(password: str):
    # Trực tiếp sử dụng bcrypt để hash
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=ALGORITHM)


def _create_google_oauth_state() -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=OAUTH_STATE_TTL_MINUTES)
    return jwt.encode(
        {
            "purpose": "google_oauth_state",
            "nonce": secrets.token_urlsafe(16),
            "exp": expire,
        },
        settings.SECRET_KEY,
        algorithm=ALGORITHM,
    )


def _verify_google_oauth_state(state: Optional[str]) -> dict:
    if not state or not str(state).strip():
        raise HTTPException(status_code=400, detail="Invalid or expired OAuth state")
    try:
        payload = jwt.decode(str(state).strip(), settings.SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid or expired OAuth state")
    if payload.get("purpose") != "google_oauth_state" or not payload.get("nonce"):
        raise HTTPException(status_code=400, detail="Invalid or expired OAuth state")
    return payload


def _cleanup_expired_oauth_codes(now_ts: float) -> None:
    expired = [k for k, v in _oauth_code_store.items() if v.get("expires_at", 0) <= now_ts]
    for k in expired:
        _oauth_code_store.pop(k, None)


def _store_oauth_exchange_code(auth_payload: dict) -> str:
    code = secrets.token_urlsafe(32)
    now_ts = time.time()
    with _oauth_code_lock:
        _cleanup_expired_oauth_codes(now_ts)
        _oauth_code_store[code] = {
            "payload": auth_payload,
            "expires_at": now_ts + OAUTH_CODE_TTL_SECONDS,
        }
    return code


def _pop_oauth_exchange_code(code: str) -> dict:
    clean_code = (code or "").strip()
    if not clean_code:
        raise HTTPException(status_code=400, detail="Mã xác thực OAuth không hợp lệ hoặc đã hết hạn.")
    now_ts = time.time()
    with _oauth_code_lock:
        _cleanup_expired_oauth_codes(now_ts)
        entry = _oauth_code_store.pop(clean_code, None)
    if not entry or entry.get("expires_at", 0) <= now_ts:
        raise HTTPException(status_code=400, detail="Mã xác thực OAuth không hợp lệ hoặc đã hết hạn.")
    return entry["payload"]


def _generate_otp_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def _hash_otp(email: str, purpose: str, otp: str) -> str:
    payload = f"{email.strip().lower()}:{purpose}:{otp.strip()}:{settings.SECRET_KEY}"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _create_reset_token(email: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=OTP_TTL_MINUTES)
    return jwt.encode(
        {"sub": email.strip().lower(), "purpose": "reset_password", "exp": expire},
        settings.SECRET_KEY,
        algorithm=ALGORITHM,
    )


def _decode_reset_token(token: str) -> str:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=400, detail="Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.")
    if payload.get("purpose") != "reset_password" or not payload.get("sub"):
        raise HTTPException(status_code=400, detail="Token đặt lại mật khẩu không hợp lệ.")
    return str(payload["sub"]).strip().lower()


def _parse_utc_timestamp(ts_str: str) -> Optional[datetime]:
    if not ts_str:
        return None
    raw = str(ts_str).strip()
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    except ValueError:
        pass
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M:%S.%f"):
        try:
            return datetime.strptime(raw, fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    return None


def _check_otp_spam_and_cooldown(
    user_db: UserDB,
    email: str,
    request_ip: str,
    purpose: str,
    enforce_cooldown: bool = True,
) -> None:
    email_count, ip_count = user_db.count_recent_otp_requests(email, request_ip, window_minutes=15)
    if email_count >= OTP_RATE_LIMIT_EMAIL_15M or (request_ip and ip_count >= OTP_RATE_LIMIT_IP_15M):
        raise HTTPException(
            status_code=429,
            detail="Bạn đã yêu cầu mã OTP quá nhiều lần. Vui lòng thử lại sau 15 phút.",
        )
    if enforce_cooldown:
        latest = user_db.get_latest_email_otp(email, purpose, unused_only=False)
        if latest and latest.get("created_at"):
            created_dt = _parse_utc_timestamp(str(latest["created_at"]))
            if created_dt is not None:
                elapsed = (datetime.now(timezone.utc) - created_dt).total_seconds()
                if 0 <= elapsed < OTP_RESEND_COOLDOWN_SECONDS:
                    wait_s = max(1, int(OTP_RESEND_COOLDOWN_SECONDS - elapsed))
                    raise HTTPException(
                        status_code=429,
                        detail=f"Vui lòng đợi {wait_s} giây trước khi gửi lại mã OTP.",
                    )


def _verify_otp_record(user_db: UserDB, email: str, purpose: str, otp: str, consume: bool = True) -> dict:
    clean_otp = (otp or "").strip()
    if not clean_otp.isdigit() or len(clean_otp) != 6:
        raise HTTPException(status_code=400, detail="Mã OTP phải gồm đúng 6 chữ số.")

    latest = user_db.get_latest_email_otp(email, purpose, unused_only=True)
    if not latest:
        raise HTTPException(
            status_code=400,
            detail="Mã OTP không tồn tại hoặc đã hết hiệu lực. Vui lòng yêu cầu mã mới.",
        )

    attempts = int(latest.get("attempts") or 0)
    max_attempts = int(latest.get("max_attempts") or OTP_MAX_ATTEMPTS)
    if attempts >= max_attempts:
        user_db.mark_otp_used(latest["id"])
        raise HTTPException(
            status_code=429,
            detail="Mã OTP đã bị khóa do nhập sai quá 5 lần. Vui lòng yêu cầu mã mới.",
        )

    expires_dt = _parse_utc_timestamp(str(latest.get("expires_at") or ""))
    if expires_dt is None or datetime.now(timezone.utc) > expires_dt:
        user_db.mark_otp_used(latest["id"])
        raise HTTPException(
            status_code=400,
            detail="Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.",
        )

    expected_hash = _hash_otp(email, purpose, clean_otp)
    if not hmac.compare_digest(expected_hash, str(latest["otp_hash"])):
        new_attempts, max_att = user_db.increment_otp_attempt(latest["id"])
        if new_attempts >= max_att:
            raise HTTPException(
                status_code=429,
                detail="Bạn đã nhập sai quá 5 lần. Mã OTP đã bị khóa, vui lòng gửi lại mã mới.",
            )
        remaining = max_att - new_attempts
        raise HTTPException(
            status_code=400,
            detail=f"Mã OTP không chính xác (còn {remaining} lần thử).",
        )

    if consume:
        user_db.mark_otp_used(latest["id"])
    return latest


@router.post("/register")
async def register(
    request: Request,
    username: str = Form(...),
    password: str = Form(...),
    email: str = Form(...),
    language: str = Form("vi"),
):
    clean_username = username.strip()
    clean_email = email.strip().lower()
    if not clean_username or len(clean_username) < 2:
        raise HTTPException(status_code=400, detail="Tên người dùng không hợp lệ!")
    if not EMAIL_REGEX.match(clean_email):
        raise HTTPException(status_code=400, detail="Địa chỉ Email không hợp lệ!")
    if len(password) < 8:
        raise HTTPException(status_code=400, detail="Mật khẩu phải có ít nhất 8 ký tự!")

    user_db = UserDB()
    try:
        email_cfg = user_db.get_email_settings()
        otp_enabled = bool(email_cfg.get("email_otp_enabled"))

        existing_email = user_db.get_by_email(clean_email)
        if existing_email:
            is_unverified = int(existing_email.get("email_verified") if existing_email.get("email_verified") is not None else 1) == 0
            if not (otp_enabled and is_unverified):
                raise HTTPException(status_code=400, detail="Email đã được sử dụng!")

        existing_user = user_db.get_by_username(clean_username)
        if existing_user and (not existing_email or existing_user["id"] != existing_email["id"]):
            raise HTTPException(status_code=400, detail="Tên người dùng đã tồn tại!")

        hashed_pw = get_password_hash(password)
        try:
            signup_bonus_tokens = user_db.get_effective_signup_bonus_tokens()
        except Exception:
            signup_bonus_tokens = float(settings.DEFAULT_SIGNUP_BONUS_TOKENS)

        if not otp_enabled:
            user_db.add(clean_username, hashed_pw, clean_email, bonus_tokens=signup_bonus_tokens, email_verified=1)
            return {"requires_verification": False, "message": "✅ Đăng ký thành công!"}

        client_ip = request.client.host if request.client else ""
        _check_otp_spam_and_cooldown(user_db, clean_email, client_ip, "register", enforce_cooldown=True)

        if existing_email:
            user_db.update_pending_unverified_user(existing_email["id"], clean_username, hashed_pw)
        else:
            user_db.add(clean_username, hashed_pw, clean_email, bonus_tokens=signup_bonus_tokens, email_verified=0)

        otp_code = _generate_otp_code()
        expires_at = (datetime.now(timezone.utc) + timedelta(minutes=OTP_TTL_MINUTES)).isoformat()
        user_db.create_email_otp(
            email=clean_email,
            purpose="register",
            otp_hash=_hash_otp(clean_email, "register", otp_code),
            expires_at=expires_at,
            max_attempts=OTP_MAX_ATTEMPTS,
            request_ip=client_ip,
        )

        try:
            await EmailService.send_otp_email(
                to_email=clean_email,
                otp_code=otp_code,
                purpose="register",
                ttl_minutes=OTP_TTL_MINUTES,
                language=language,
                db=user_db,
            )
        except Exception:
            logger.exception("[Auth] Lỗi gửi email OTP đăng ký")
            raise HTTPException(status_code=500, detail="Không thể gửi email OTP lúc này. Vui lòng thử lại sau.")

        return {
            "requires_verification": True,
            "email": clean_email,
            "cooldown_seconds": OTP_RESEND_COOLDOWN_SECONDS,
            "message": "Mã OTP 6 chữ số đã được gửi tới email của bạn. Vui lòng xác thực để hoàn tất đăng ký.",
        }
    finally:
        user_db.close()


@router.post("/verify-email-otp")
def verify_email_otp(request: Request, payload: VerifyEmailOtpRequest):
    clean_email = payload.email.strip().lower()
    user_db = UserDB()
    try:
        user = user_db.get_by_email(clean_email)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy tài khoản với email này.")

        _verify_otp_record(user_db, clean_email, "register", payload.otp, consume=True)
        user_db.mark_email_verified(clean_email)
        verified_user = user_db.get_by_email(clean_email)

        client_ip = request.client.host if request.client else "unknown"
        user_agent = request.headers.get("user-agent", "unknown")
        user_db.log_login(verified_user["id"], client_ip, user_agent)

        token = create_access_token({
            "id": verified_user["id"],
            "username": verified_user["username"],
            "email": verified_user["email"],
            "is_admin": bool(verified_user["is_admin"]),
            "token_balance": verified_user.get("token_balance", 0),
        })
        return {
            "message": "Xác thực Email thành công!",
            "access_token": token,
            "token_type": "bearer",
            "user": {
                **_sanitize_user_payload(verified_user),
                "is_admin": bool(verified_user["is_admin"]),
                "email_verified": True,
                "token_balance": verified_user.get("token_balance", 0),
                "has_password": bool(verified_user.get("password")),
                "auth_provider": "password",
            },
        }
    finally:
        user_db.close()


@router.post("/resend-otp")
async def resend_otp(request: Request, payload: ResendOtpRequest):
    clean_email = payload.email.strip().lower()
    purpose = (payload.purpose or "register").strip().lower()
    if purpose not in ("register", "reset_password"):
        raise HTTPException(status_code=400, detail="Mục đích OTP không hợp lệ.")

    user_db = UserDB()
    try:
        user = user_db.get_by_email(clean_email)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy tài khoản với email này.")
        if purpose == "register" and int(user.get("email_verified") if user.get("email_verified") is not None else 1) == 1:
            raise HTTPException(status_code=400, detail="Email này đã được xác thực trước đó.")

        client_ip = request.client.host if request.client else ""
        _check_otp_spam_and_cooldown(user_db, clean_email, client_ip, purpose, enforce_cooldown=True)

        otp_code = _generate_otp_code()
        expires_at = (datetime.now(timezone.utc) + timedelta(minutes=OTP_TTL_MINUTES)).isoformat()
        user_db.create_email_otp(
            email=clean_email,
            purpose=purpose,
            otp_hash=_hash_otp(clean_email, purpose, otp_code),
            expires_at=expires_at,
            max_attempts=OTP_MAX_ATTEMPTS,
            request_ip=client_ip,
        )

        try:
            await EmailService.send_otp_email(
                to_email=clean_email,
                otp_code=otp_code,
                purpose=purpose,
                ttl_minutes=OTP_TTL_MINUTES,
                language=payload.language or "vi",
                db=user_db,
            )
        except Exception:
            logger.exception("[Auth] Lỗi gửi lại email OTP")
            raise HTTPException(status_code=500, detail="Không thể gửi lại email OTP lúc này. Vui lòng thử lại sau.")

        return {
            "message": "Đã gửi lại mã OTP mới tới email của bạn.",
            "email": clean_email,
            "cooldown_seconds": OTP_RESEND_COOLDOWN_SECONDS,
        }
    finally:
        user_db.close()


@router.post("/forgot-password")
async def forgot_password(request: Request, payload: ForgotPasswordRequest):
    clean_email = payload.email.strip().lower()
    if not EMAIL_REGEX.match(clean_email):
        raise HTTPException(status_code=400, detail="Địa chỉ Email không hợp lệ.")

    generic_msg = "Nếu email tồn tại trong hệ thống, mã OTP khôi phục đã được gửi."
    user_db = UserDB()
    try:
        user = user_db.get_by_email(clean_email)
        if not user:
            return {
                "message": generic_msg,
                "email": clean_email,
                "cooldown_seconds": OTP_RESEND_COOLDOWN_SECONDS,
            }

        client_ip = request.client.host if request.client else ""
        _check_otp_spam_and_cooldown(user_db, clean_email, client_ip, "reset_password", enforce_cooldown=True)

        otp_code = _generate_otp_code()
        expires_at = (datetime.now(timezone.utc) + timedelta(minutes=OTP_TTL_MINUTES)).isoformat()
        user_db.create_email_otp(
            email=clean_email,
            purpose="reset_password",
            otp_hash=_hash_otp(clean_email, "reset_password", otp_code),
            expires_at=expires_at,
            max_attempts=OTP_MAX_ATTEMPTS,
            request_ip=client_ip,
        )

        try:
            await EmailService.send_otp_email(
                to_email=clean_email,
                otp_code=otp_code,
                purpose="reset_password",
                ttl_minutes=OTP_TTL_MINUTES,
                language=payload.language or "vi",
                db=user_db,
            )
        except Exception:
            logger.exception("[Auth] Lỗi gửi email OTP khôi phục mật khẩu")
            raise HTTPException(status_code=500, detail="Không thể gửi email OTP khôi phục lúc này. Vui lòng thử lại sau.")

        return {
            "message": generic_msg,
            "email": clean_email,
            "cooldown_seconds": OTP_RESEND_COOLDOWN_SECONDS,
        }
    finally:
        user_db.close()


@router.post("/verify-reset-otp")
def verify_reset_otp(payload: VerifyResetOtpRequest):
    clean_email = payload.email.strip().lower()
    user_db = UserDB()
    try:
        user = user_db.get_by_email(clean_email)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy tài khoản với email này.")
        _verify_otp_record(user_db, clean_email, "reset_password", payload.otp, consume=True)
        reset_token = _create_reset_token(clean_email)
        return {
            "message": "Xác thực OTP thành công. Vui lòng nhập mật khẩu mới.",
            "reset_token": reset_token,
        }
    finally:
        user_db.close()


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest):
    clean_email = payload.email.strip().lower()
    clean_new_pw = (payload.new_password or "").strip()
    if len(clean_new_pw) < 8:
        raise HTTPException(status_code=400, detail="Mật khẩu mới phải có ít nhất 8 ký tự.")

    user_db = UserDB()
    try:
        user = user_db.get_by_email(clean_email)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy tài khoản với email này.")

        if payload.reset_token:
            token_email = _decode_reset_token(payload.reset_token)
            if token_email != clean_email:
                raise HTTPException(status_code=400, detail="Token khôi phục không khớp với email.")
        elif payload.otp:
            _verify_otp_record(user_db, clean_email, "reset_password", payload.otp, consume=True)
        else:
            raise HTTPException(status_code=400, detail="Thiếu mã OTP hoặc reset_token xác thực.")

        hashed = get_password_hash(clean_new_pw)
        user_db.update_user_password(user["id"], hashed)
        if int(user.get("email_verified") if user.get("email_verified") is not None else 1) == 0:
            user_db.mark_email_verified(clean_email)
        return {"message": "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới."}
    finally:
        user_db.close()


@router.post("/login")
def login(request: Request, username: str = Form(...), password: str = Form(...)):
    client_ip = request.client.host if request.client else "unknown"
    check_login_rate_limit(client_ip, username)

    user_db = UserDB()
    user = user_db.get_by_username_or_email(username)

    if not user:
        user_db.close()
        raise HTTPException(status_code=404, detail="USER_NOT_FOUND")

    if not user.get("password") or not verify_password(password, user["password"]):
        user_db.close()
        raise HTTPException(status_code=400, detail="INCORRECT_PASSWORD")

    if int(user.get("email_verified") if user.get("email_verified") is not None else 1) == 0:
        user_db.close()
        raise HTTPException(status_code=403, detail="EMAIL_NOT_VERIFIED")
    
    # Log login
    user_agent = request.headers.get("user-agent", "unknown")
    user_db.log_login(user["id"], client_ip, user_agent)
    user_db.close()

    token = create_access_token({
        "id": user["id"],
        "username": user["username"],
        "email": user["email"],
        "is_admin": bool(user["is_admin"]),
        "token_balance": user.get("token_balance", 0)
    })
    return {
        "access_token": token, 
        "token_type": "bearer", 
        "user": {
            **_sanitize_user_payload(user),
            "is_admin": bool(user["is_admin"]),
            "email_verified": True,
            "token_balance": user.get("token_balance", 0),
            "has_password": True,
            "auth_provider": "password"
        }
    }


def get_effective_redirect_uri(request: Request, cfg: dict) -> str:
    """Tự động xác định redirect_uri phù hợp theo môi trường chạy (localhost vs production)."""
    configured_uri = (cfg.get("redirect_uri") or settings.GOOGLE_REDIRECT_URI or "").strip()
    host = request.headers.get("host", "")
    
    # Nếu đang chạy local (localhost hoặc 127.0.0.1)
    if "localhost" in host or "127.0.0.1" in host:
        if "localhost" in configured_uri or "127.0.0.1" in configured_uri:
            return configured_uri
        scheme = request.url.scheme or "http"
        return f"{scheme}://{host}/api/v1/auth/google/callback"
        
    return configured_uri


@router.get("/google/login")
async def google_login(request: Request):
    user_db = UserDB()
    cfg = user_db.get_google_oauth_settings()
    user_db.close()
    
    if not cfg.get("enabled", True):
        raise HTTPException(status_code=403, detail="Đăng nhập Google tạm thời bảo trì")
        
    client_id = cfg.get("client_id")
    redirect_uri = get_effective_redirect_uri(request, cfg)
    
    if not client_id:
        raise HTTPException(status_code=500, detail="Chưa cấu hình Google Client ID trên hệ thống")

    oauth_state = _create_google_oauth_state()
    params = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "offline",
        "prompt": "consent",
        "state": oauth_state,
    }
    query_string = urlencode(params)
    return {"auth_url": f"https://accounts.google.com/o/oauth2/v2/auth?{query_string}"}


@router.get("/google/callback")
async def google_callback(
    request: Request,
    code: str = Query(...),
    state: Optional[str] = Query(None),
):
    _verify_google_oauth_state(state)

    user_db = UserDB()
    try:
        cfg = user_db.get_google_oauth_settings()

        if not cfg.get("enabled", True):
            raise HTTPException(status_code=403, detail="Đăng nhập Google tạm thời bảo trì")

        client_id = cfg.get("client_id")
        client_secret = cfg.get("client_secret")
        redirect_uri = get_effective_redirect_uri(request, cfg)

        # 1. Trao đổi code lấy access_token từ Google (có timeout tường minh)
        async with httpx.AsyncClient(timeout=10.0) as client:
            token_url = "https://oauth2.googleapis.com/token"
            data = {
                "code": code,
                "client_id": client_id,
                "client_secret": client_secret,
                "redirect_uri": redirect_uri,
                "grant_type": "authorization_code",
            }
            resp = await client.post(token_url, data=data)
            if resp.status_code != 200:
                raise HTTPException(status_code=400, detail="Lỗi xác thực Google (Token Exchange)")

            token_data = resp.json()
            access_token = token_data.get("access_token")

            # 2. Lấy thông tin user (email, name, picture, email_verified) từ Google
            user_info_url = "https://www.googleapis.com/oauth2/v3/userinfo"
            headers = {"Authorization": f"Bearer {access_token}"}
            user_resp = await client.get(user_info_url, headers=headers)
            if user_resp.status_code != 200:
                raise HTTPException(status_code=400, detail="Lỗi lấy thông tin người dùng từ Google")

            google_user = user_resp.json()
            if google_user.get("email_verified") is not True:
                raise HTTPException(status_code=403, detail="Google account email is not verified")

            email = google_user.get("email")
            if not email:
                raise HTTPException(status_code=400, detail="Không lấy được địa chỉ email từ Google")
            name = google_user.get("name")
            picture = google_user.get("picture")

        # 3. Lưu/Cập nhật user vào Database (mặc định cấp đủ điểm cho 3 lượt miễn phí)
        try:
            signup_bonus_tokens = user_db.get_effective_signup_bonus_tokens()
        except Exception:
            signup_bonus_tokens = float(settings.DEFAULT_SIGNUP_BONUS_TOKENS)
        user = user_db.update_or_create_google_user(email, name, picture, bonus_tokens=signup_bonus_tokens)

        # 4. Ghi nhận nhật ký đăng nhập Google OAuth
        client_ip = request.client.host if request.client else "unknown"
        user_agent = request.headers.get("user-agent", "unknown")
        user_db.log_login(user["id"], client_ip, user_agent, auth_provider="google")
    finally:
        user_db.close()

    # 5. Tạo JWT token & gói vào One-Time Code TTL 60s (không để lộ JWT trên URL)
    token = create_access_token({
        "id": user["id"],
        "username": user["username"],
        "email": user["email"],
        "is_admin": bool(user.get("is_admin", 0)),
        "token_balance": user.get("token_balance", 0)
    })
    has_pwd = bool(user.get("password") and str(user.get("password")).strip())
    auth_payload = {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            **_sanitize_user_payload(user),
            "is_admin": bool(user.get("is_admin", 0)),
            "email_verified": True,
            "token_balance": user.get("token_balance", 0),
            "has_password": has_pwd,
            "auth_provider": "google",
        },
    }
    oauth_code = _store_oauth_exchange_code(auth_payload)

    # 6. Redirect về Frontend kèm oauth_code dùng 1 lần
    from fastapi.responses import RedirectResponse
    frontend_url = (settings.FRONTEND_URL or "http://localhost:5173").rstrip("/")
    host = request.headers.get("host", "")
    if "localhost" in host or "127.0.0.1" in host:
        frontend_url = "http://localhost:5173"
    return RedirectResponse(url=f"{frontend_url}/?oauth_code={oauth_code}")


@router.post("/google/exchange")
async def google_exchange(request: Request):
    """Đổi one-time oauth_code (TTL 60s) lấy JWT access_token và thông tin user đã loại bỏ mật khẩu."""
    code = ""
    content_type = (request.headers.get("content-type") or "").lower()
    if "application/json" in content_type:
        try:
            body = await request.json()
            if isinstance(body, dict):
                code = str(body.get("code") or "").strip()
        except Exception:
            code = ""
    else:
        try:
            form = await request.form()
            code = str(form.get("code") or "").strip()
        except Exception:
            code = ""
    return _pop_oauth_exchange_code(code)


@router.get("/tokens/history")
def get_tokens_history(user=Depends(get_current_user)):
    user_db = UserDB()
    history = user_db.get_token_history(user["id"])
    user_db.close()
    return {"history": history}


@router.put("/profile")
def update_profile(data: ProfileUpdate, user=Depends(get_current_user)):
    user_db = UserDB()
    db_user = user_db.get_by_email(user["email"])
    
    if not db_user:
        user_db.close()
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
        
    # Update full_name, picture_url
    if data.full_name is not None or data.picture_url is not None:
        user_db.update_user_info(db_user["id"], full_name=data.full_name, picture_url=data.picture_url)
        
    # Update password
    if data.new_password:
        clean_new_pass = data.new_password.strip()
        if len(clean_new_pass) < 8:
            user_db.close()
            raise HTTPException(status_code=400, detail="Mật khẩu mới phải có ít nhất 8 ký tự")

        # Nếu user đã có mật khẩu từ trước, bắt buộc kiểm tra mật khẩu cũ
        has_pwd = bool(db_user.get("password") and str(db_user.get("password")).strip())
        if has_pwd:
            if not data.current_password or not verify_password(data.current_password, db_user["password"]):
                user_db.close()
                raise HTTPException(status_code=400, detail="Mật khẩu hiện tại không chính xác")
        
        # Nếu user Google chưa có mật khẩu, cho phép thiết lập mật khẩu mới trực tiếp
        hashed = get_password_hash(clean_new_pass)
        user_db.update_user_password(db_user["id"], hashed)
        
    user_db.close()
    return {"message": "Cập nhật hồ sơ thành công"}

@router.get("/check")
def check_login(user=Depends(get_current_user)):
    user_db = UserDB()
    db_user = user_db.get_by_email(user["email"])
    user_db.close()
    has_pwd = bool(db_user and db_user.get("password") and str(db_user.get("password")).strip())
    return {
        "message": "✅ Token hợp lệ, người dùng đang đăng nhập!",
        "user": {
            **_sanitize_user_payload(user),
            "token_balance": db_user["token_balance"] if db_user else 0,
            "has_password": has_pwd,
            "auth_provider": "password" if has_pwd else "google"
        },
    }
