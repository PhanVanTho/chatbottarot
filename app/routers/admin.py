from fastapi import APIRouter, HTTPException, Depends, Body, File, UploadFile
from app.models.base_db import UserDB
from app.security.security import get_current_admin
from pydantic import BaseModel
from typing import List, Optional, Any, Union
import html
import logging
import os
import shutil
import time
from uuid import uuid4
from app.config import settings
from app.security.crypto import encrypt_api_key, decrypt_api_key, mask_api_key, mask_secret
from app.services.email_service import EmailService
from chatbot.utils.key_manager import key_manager

logger = logging.getLogger("tarot.admin")
router = APIRouter(prefix="/admin", tags=["Admin"])

class UserUpdate(BaseModel):
    token_balance: float

class UserBalanceAdjust(BaseModel):
    type: str # 'in' or 'out'
    amount: float

class UpdateUserAdmin(BaseModel):
    full_name: Optional[str] = None
    password: Optional[str] = None
    token_balance: Optional[float] = None
    is_admin: Optional[int] = None # 0 or 1

class PackageCreate(BaseModel):
    name: str
    tokens: int
    amount_vnd: int

class SettingsUpdate(BaseModel):
    rate_per_1000: Optional[float] = None
    logo_url: Optional[str] = None
    site_title: Optional[str] = None
    seo_description: Optional[str] = None
    seo_keywords: Optional[str] = None
    seo_author: Optional[str] = None
    favicon_url: Optional[str] = None
    no_answer_fallback: Optional[str] = None
    signup_bonus_tokens: Optional[float] = None
    package_selector_hidden_by_default: Optional[bool] = None
    hide_packages_ui: Optional[bool] = None
    maintenance_banner_enabled: Optional[bool] = None
    maintenance_banner_text: Optional[str] = None
    google_auth_enabled: Optional[bool] = None
    google_client_id: Optional[str] = None
    google_client_secret: Optional[str] = None
    google_redirect_uri: Optional[str] = None
    sepay_enabled: Optional[bool] = None
    sepay_bank_brand: Optional[str] = None
    sepay_account_number: Optional[str] = None
    sepay_account_holder: Optional[str] = None
    sepay_api_key: Optional[str] = None
    email_otp_enabled: Optional[Union[bool, str]] = None
    email_provider: Optional[str] = None
    smtp_host: Optional[str] = None
    smtp_port: Optional[Union[int, str]] = None
    smtp_user: Optional[str] = None
    smtp_password: Optional[str] = None
    smtp_from_name: Optional[str] = None
    email_api_key: Optional[str] = None


class TestEmailRequest(BaseModel):
    to_email: str

class GoogleSettingsUpdate(BaseModel):
    enabled: Optional[bool] = None
    client_id: Optional[str] = None
    client_secret: Optional[str] = None
    redirect_uri: Optional[str] = None

class SepaySettingsUpdate(BaseModel):
    enabled: Optional[bool] = None
    bank_brand: Optional[str] = None
    account_number: Optional[str] = None
    account_holder: Optional[str] = None
    api_key: Optional[str] = None

class SepayConfigRequest(BaseModel):
    sepay_enabled: Optional[Any] = "1"
    sepay_bank_brand: Optional[str] = "MBBank"
    sepay_account_number: Optional[str] = ""
    sepay_account_holder: Optional[str] = ""
    sepay_api_key: Optional[str] = None  # Nếu gửi lên thì mã hóa lưu mới, nếu để trống thì giữ key cũ

    # Aliases without sepay_ prefix for backwards compatibility
    enabled: Optional[Any] = None
    bank_brand: Optional[str] = None
    account_number: Optional[str] = None
    account_holder: Optional[str] = None
    api_key: Optional[str] = None

class AiKeyCreate(BaseModel):
    provider: str = "gemini" # 'gemini' or 'openai'
    key_name: str
    api_key: str
    rpm_limit: Optional[int] = 10
    rpd_limit: Optional[int] = 1200
    is_active: Optional[bool] = True

class AiKeyUpdate(BaseModel):
    key_name: Optional[str] = None
    api_key: Optional[str] = None
    rpm_limit: Optional[int] = None
    rpd_limit: Optional[int] = None
    is_active: Optional[bool] = None

class AiModelConfigRequest(BaseModel):
    provider: str = "gemini" # 'gemini' or 'openai'
    model: str = "gemini-2.5-flash-lite"
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 4096

class AiModelTestRequest(BaseModel):
    provider: str = "gemini"
    model: str = "gemini-2.5-flash-lite"
    custom_api_key: Optional[str] = None

def update_index_html_seo(site_title: str, description: str, keywords: str, author: str, favicon_url: str, logo_url: str):
    import re
    index_path = os.path.join(settings.DIR_ROOT, "frontend", "index.html")
    if not os.path.exists(index_path):
        return

    with open(index_path, "r", encoding="utf-8") as f:
        content = f.read()
    
    original_content = content

    safe_title = html.escape(site_title or "", quote=True)
    safe_desc = html.escape(description or "", quote=True)
    safe_keywords = html.escape(keywords or "", quote=True)
    safe_author = html.escape(author or "", quote=True)
    safe_favicon = html.escape(favicon_url or "", quote=True)
    safe_logo = html.escape(logo_url or "", quote=True)

    # Helper to update meta tag by name or property
    def update_meta(html_content, key, value, is_property=False):
        attr_name = "property" if is_property else "name"
        # Match <meta ... attr="key" ... content="..." ...> or vice versa
        # We replace the whole tag to ensure consistency
        pattern = fr'<meta\s+[^>]*?{attr_name}=["\']{re.escape(key)}["\'][^>]*?>'
        new_tag = f'<meta {attr_name}="{key}" content="{value}">'
        
        if re.search(pattern, html_content, re.IGNORECASE | re.DOTALL):
            return re.sub(pattern, lambda _m: new_tag, html_content, flags=re.IGNORECASE | re.DOTALL)
        else:
            # If not found, insert before </head>
            return html_content.replace("</head>", f"    {new_tag}\n</head>")

    # Update Title
    content = re.sub(r"<title>.*?</title>", lambda _m: f"<title>{safe_title}</title>", content, flags=re.IGNORECASE | re.DOTALL)
    
    # Update Meta Tags
    content = update_meta(content, "description", safe_desc)
    content = update_meta(content, "keywords", safe_keywords)
    content = update_meta(content, "author", safe_author)
    content = update_meta(content, "og:title", safe_title, True)
    content = update_meta(content, "og:description", safe_desc, True)
    content = update_meta(content, "twitter:title", safe_title)
    content = update_meta(content, "twitter:description", safe_desc)
    
    if safe_logo:
        content = update_meta(content, "og:image", safe_logo, True)
        content = update_meta(content, "twitter:image", safe_logo)

    # Update Favicon
    favicon_pattern = r'<link\s+[^>]*?rel=["\']icon["\'][^>]*?>'
    new_favicon_tag = f'<link rel="icon" href="{safe_favicon}">'
    if re.search(favicon_pattern, content, re.IGNORECASE | re.DOTALL):
        content = re.sub(favicon_pattern, lambda _m: new_favicon_tag, content, flags=re.IGNORECASE | re.DOTALL)
    else:
        content = content.replace("</head>", f"    {new_favicon_tag}\n</head>")

    if content != original_content:
        with open(index_path, "w", encoding="utf-8") as f:
            f.write(content)

def extract_seo_from_index_html():
    import re
    index_path = os.path.join(settings.DIR_ROOT, "frontend", "index.html")
    if not os.path.exists(index_path):
        return {}

    try:
        with open(index_path, "r", encoding="utf-8") as f:
            content = f.read()

        res = {}
        # Title
        title_match = re.search(r"<title>(.*?)</title>", content, re.IGNORECASE | re.DOTALL)
        if title_match:
            res['site_title'] = title_match.group(1).strip()
            
        # Parse all meta tags
        meta_matches = re.findall(r'<meta\s+(.*?)>', content, re.IGNORECASE | re.DOTALL)
        for attrs in meta_matches:
            # Check for name="description"
            if re.search(r'name=["\']description["\']', attrs, re.IGNORECASE):
                c_match = re.search(r'content=["\'](.*?)["\']', attrs, re.IGNORECASE | re.DOTALL)
                if c_match: res['seo_description'] = c_match.group(1).strip()
            
            # Check for name="keywords"
            if re.search(r'name=["\']keywords["\']', attrs, re.IGNORECASE):
                c_match = re.search(r'content=["\'](.*?)["\']', attrs, re.IGNORECASE | re.DOTALL)
                if c_match: res['seo_keywords'] = c_match.group(1).strip()

            # Check for name="author"
            if re.search(r'name=["\']author["\']', attrs, re.IGNORECASE):
                c_match = re.search(r'content=["\'](.*?)["\']', attrs, re.IGNORECASE | re.DOTALL)
                if c_match: res['seo_author'] = c_match.group(1).strip()
                
        # Favicon
        favicon_match = re.search(r'<link\s+[^>]*?rel=["\']icon["\'][^>]*?href=["\'](.*?)["\']', content, re.IGNORECASE | re.DOTALL)
        if favicon_match:
            res['favicon_url'] = favicon_match.group(1).strip()
            
        return res
    except Exception as e:
        return {}

@router.get("/users")
async def get_all_users(admin: dict = Depends(get_current_admin)):
    db = UserDB()
    users = db.get_all()
    db.close()
    return {"users": users}

@router.post("/users/{user_id}/balance")
async def update_user_balance(
    user_id: int, 
    data: dict = Body(...), 
    admin: dict = Depends(get_current_admin)
):
    db = UserDB()
    user = next((u for u in db.get_all() if u['id'] == user_id), None)
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    
    # Check if it's incremental adjustment or absolute set
    if "type" in data and "amount" in data:
        # Incremental
        tx_type = data["type"]
        amount = float(data["amount"])
        action_text = "Cộng số dư" if tx_type == "in" else "Trừ số dư"
        db.change_token_balance(
            user_id=user_id,
            amount=amount,
            description=f"Hệ thống: {action_text} {amount:.2f} tokens (Admin {admin['username']} điều chỉnh)",
            tx_type=tx_type
        )
        new_balance = user['token_balance'] + (amount if tx_type == 'in' else -amount)
    else:
        # Absolute set (backward compatibility or direct set)
        target_balance = float(data.get("token_balance", 0))
        diff = target_balance - user['token_balance']
        if diff != 0:
            action_text = "Cộng số dư" if diff > 0 else "Trừ số dư"
            db.change_token_balance(
                user_id=user_id,
                amount=abs(diff),
                description=f"Hệ thống: {action_text} {abs(diff):.2f} tokens (Admin {admin['username']} điều chỉnh)",
                tx_type="in" if diff > 0 else "out"
            )
        new_balance = target_balance
    
    db.close()
    return {"message": "Cập nhật số dư thành công", "new_balance": new_balance}

@router.delete("/users/{user_id}")
async def delete_user(user_id: int, admin: dict = Depends(get_current_admin)):
    db = UserDB()
    try:
        db.cursor.execute("SELECT id, is_admin FROM users WHERE id = ?", (user_id,))
        row = db.cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
        if int(user_id) == int(admin["id"]):
            raise HTTPException(status_code=400, detail="Không thể tự xóa tài khoản đang đăng nhập")
        if row["is_admin"]:
            raise HTTPException(status_code=400, detail="Không thể xóa tài khoản Admin")

        db.delete_user(user_id)
        return {"message": "Đã xóa người dùng thành công"}
    finally:
        db.close()

@router.put("/users/{user_id}")
async def update_user_by_admin(
    user_id: int, 
    data: UpdateUserAdmin, 
    admin: dict = Depends(get_current_admin)
):
    from app.routers.auth import get_password_hash
    db = UserDB()
    
    # Update Full Name
    if data.full_name is not None:
        db.update_user_info(user_id, full_name=data.full_name)
    
    # Update Admin Status
    if data.is_admin is not None:
        db.update_user_info(user_id, is_admin=data.is_admin)
    
    # Update Password
    if data.password:
        hashed = get_password_hash(data.password)
        db.update_user_password(user_id, hashed)
        
    # Update Balance (reuse logic from existing post endpoint if needed, or just direct)
    if data.token_balance is not None:
        db.cursor.execute("SELECT token_balance FROM users WHERE id = ?", (user_id,))
        row = db.cursor.fetchone()
        if row:
            diff = data.token_balance - row['token_balance']
            if diff != 0:
                action_text = "Cộng số dư" if diff > 0 else "Trừ số dư"
                db.change_token_balance(
                    user_id=user_id,
                    amount=abs(diff),
                    description=f"Hệ thống: {action_text} {abs(diff):.2f} tokens (Admin {admin['username']} điều chỉnh)",
                    tx_type="in" if diff > 0 else "out"
                )
    
    db.close()
    return {"message": "Cập nhật người dùng thành công"}

@router.get("/users/{user_id}")
async def get_user_detail(user_id: int, admin: dict = Depends(get_current_admin)):
    db = UserDB()
    # Get user info
    db.cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = db.cursor.fetchone()
    if not row:
        db.close()
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    
    user = dict(row)
    # Remove sensitive data
    user.pop('password', None)
    
    # Get stats
    history = db.get_token_history(user_id)
    logs = db.get_user_chat_logs(user_id)
    
    db.close()
    return {
        "user": user,
        "token_history": history,
        "chat_logs": logs
    }

@router.get("/packages")
async def get_all_packages(admin: dict = Depends(get_current_admin)):
    db = UserDB()
    packages = db.get_packages()
    db.close()
    return {"packages": packages}

@router.post("/packages")
async def create_package(data: PackageCreate, admin: dict = Depends(get_current_admin)):
    db = UserDB()
    db.add_package(data.name, data.tokens, data.amount_vnd)
    db.close()
    return {"message": "Tạo gói nạp thành công"}

@router.delete("/packages/{package_id}")
async def delete_package(package_id: int, admin: dict = Depends(get_current_admin)):
    db = UserDB()
    db.delete_package(package_id)
    db.close()
    return {"message": "Đã xóa gói nạp thành công"}

@router.put("/packages/{package_id}")
async def update_package(package_id: int, data: PackageCreate, admin: dict = Depends(get_current_admin)):
    db = UserDB()
    db.update_package(package_id, data.name, data.tokens, data.amount_vnd)
    db.close()
    return {"message": "Cập nhật gói nạp thành công"}

@router.get("/token-history")
async def get_all_token_history(admin: dict = Depends(get_current_admin)):
    db = UserDB()
    history = db.get_all_token_history()
    db.close()
    return {"history": history}

@router.get("/payments")
async def get_all_payments(admin: dict = Depends(get_current_admin)):
    db = UserDB()
    payments = db.get_all_payments()
    db.close()
    return {"payments": payments}

@router.get("/chat-logs")
async def get_all_chat_logs(admin: dict = Depends(get_current_admin)):
    db = UserDB()
    logs = db.get_all_chat_logs()
    db.close()
    return {"logs": logs}

@router.get("/settings")
async def get_all_settings(admin: dict = Depends(get_current_admin)):
    db = UserDB()
    html_seo = extract_seo_from_index_html()
    
    rate = db.get_setting("rate_per_1000", "1.0")
    logo_url = db.get_setting("logo_url", "")
    
    # Use HTML values as default if DB doesn't have them
    site_title = db.get_setting("site_title", html_seo.get('site_title', "Tarot Talk"))
    seo_description = db.get_setting("seo_description", html_seo.get('seo_description', ""))
    seo_keywords = db.get_setting("seo_keywords", html_seo.get('seo_keywords', ""))
    seo_author = db.get_setting("seo_author", html_seo.get('seo_author', "Tarot Talk Team"))
    favicon_url = db.get_setting("favicon_url", html_seo.get('favicon_url', "/favicon.svg"))
    no_answer_fallback = db.get_setting("no_answer_fallback", "Rất tiếc, các lá bài hiện chưa cho thấy câu trả lời rõ ràng cho vấn đề này. Hãy thử hít thở sâu và đặt câu hỏi theo một cách khác để vũ trụ có thể dẫn lối cho bạn tốt hơn.")
    
    signup_bonus = db.get_effective_signup_bonus_tokens()
    package_selector_hidden = db.is_package_selector_hidden()
    maintenance_banner_enabled = db.get_setting("maintenance_banner_enabled", "0") == "1"
    maintenance_banner_text = db.get_setting("maintenance_banner_text", "")
    google_cfg = db.get_google_oauth_settings()
    sepay_cfg = db.get_sepay_settings()
    email_cfg = db.get_email_settings()

    db.close()
    return {
        "rate_per_1000": float(rate),
        "logo_url": logo_url,
        "site_title": site_title,
        "seo_description": seo_description,
        "seo_keywords": seo_keywords,
        "seo_author": seo_author,
        "favicon_url": favicon_url,
        "no_answer_fallback": no_answer_fallback,
        "signup_bonus_tokens": signup_bonus,
        "package_selector_hidden_by_default": package_selector_hidden,
        "hide_packages_ui": package_selector_hidden,
        "maintenance_banner_enabled": maintenance_banner_enabled,
        "maintenance_banner_text": maintenance_banner_text,
        "google_auth_enabled": google_cfg["enabled"],
        "google_client_id": google_cfg["client_id"],
        "google_client_secret_masked": mask_api_key(google_cfg["client_secret"]) if google_cfg["client_secret"] else "",
        "google_redirect_uri": google_cfg["redirect_uri"],
        "sepay_enabled": sepay_cfg["enabled"],
        "sepay_bank_brand": sepay_cfg["bank_brand"],
        "sepay_account_number": sepay_cfg["account_number"],
        "sepay_account_holder": sepay_cfg["account_holder"],
        "sepay_api_key_masked": mask_api_key(sepay_cfg["api_key"]) if sepay_cfg["api_key"] else "",
        "email_otp_enabled": email_cfg["email_otp_enabled"],
        "email_provider": email_cfg["email_provider"],
        "smtp_host": email_cfg["smtp_host"],
        "smtp_port": email_cfg["smtp_port"],
        "smtp_user": email_cfg["smtp_user"],
        "smtp_password_masked": mask_secret(email_cfg["smtp_password"]) if email_cfg["smtp_password"] else "",
        "has_smtp_password": email_cfg["has_smtp_password"],
        "smtp_from_name": email_cfg["smtp_from_name"],
        "email_api_key_masked": mask_secret(email_cfg["email_api_key"]) if email_cfg["email_api_key"] else "",
        "has_email_api_key": email_cfg["has_email_api_key"],
    }

@router.post("/settings")
@router.put("/settings")
async def update_settings(
    data: SettingsUpdate, 
    admin: dict = Depends(get_current_admin)
):
    db = UserDB()
    changed_any = False
    seo_changed = False

    # Check for Email / SMTP / OTP updates
    if (
        data.email_otp_enabled is not None
        or data.email_provider is not None
        or data.smtp_host is not None
        or data.smtp_port is not None
        or data.smtp_user is not None
        or data.smtp_password is not None
        or data.smtp_from_name is not None
        or data.email_api_key is not None
    ):
        db.save_email_settings(
            email_otp_enabled=data.email_otp_enabled,
            email_provider=data.email_provider,
            smtp_host=data.smtp_host,
            smtp_port=data.smtp_port,
            smtp_user=data.smtp_user,
            smtp_password=data.smtp_password,
            smtp_from_name=data.smtp_from_name,
            email_api_key=data.email_api_key,
        )
        changed_any = True

    # Check for Google OAuth updates
    if (data.google_auth_enabled is not None or 
        data.google_client_id is not None or 
        data.google_client_secret is not None or 
        data.google_redirect_uri is not None):
        db.save_google_oauth_settings(
            enabled=data.google_auth_enabled,
            client_id=data.google_client_id,
            client_secret=data.google_client_secret,
            redirect_uri=data.google_redirect_uri
        )
        changed_any = True

    # Check for SePay updates
    if (data.sepay_enabled is not None or 
        data.sepay_bank_brand is not None or 
        data.sepay_account_number is not None or 
        data.sepay_account_holder is not None or 
        data.sepay_api_key is not None):
        db.save_sepay_settings(
            enabled=data.sepay_enabled,
            bank_brand=data.sepay_bank_brand,
            account_number=data.sepay_account_number,
            account_holder=data.sepay_account_holder,
            api_key=data.sepay_api_key
        )
        changed_any = True

    pkg_hidden_toggle = (
        data.package_selector_hidden_by_default
        if data.package_selector_hidden_by_default is not None
        else data.hide_packages_ui
    )

    # Define fields to check
    fields = [
        ("rate_per_1000", data.rate_per_1000),
        ("logo_url", data.logo_url),
        ("site_title", data.site_title),
        ("seo_description", data.seo_description),
        ("seo_keywords", data.seo_keywords),
        ("seo_author", data.seo_author),
        ("favicon_url", data.favicon_url),
        ("no_answer_fallback", data.no_answer_fallback),
        ("signup_bonus_tokens", str(data.signup_bonus_tokens) if data.signup_bonus_tokens is not None else None),
        ("package_selector_hidden_by_default", "1" if pkg_hidden_toggle is True else ("0" if pkg_hidden_toggle is False else None)),
        ("maintenance_banner_enabled", "1" if data.maintenance_banner_enabled is True else ("0" if data.maintenance_banner_enabled is False else None)),
        ("maintenance_banner_text", data.maintenance_banner_text)
    ]

    for key, new_val in fields:
        if new_val is not None:
            current_val = db.get_setting(key, "")
            # Special case for rate_per_1000 as it's a float stored as string
            if key in ["rate_per_1000", "signup_bonus_tokens"]:
                try:
                    if float(current_val) != float(new_val):
                        db.set_setting(key, str(new_val))
                        changed_any = True
                except:
                    db.set_setting(key, str(new_val))
                    changed_any = True
            elif str(current_val) != str(new_val):
                db.set_setting(key, str(new_val))
                changed_any = True
                if key in ["site_title", "seo_description", "seo_keywords", "seo_author", "favicon_url", "logo_url"]:
                    seo_changed = True

    if seo_changed:
        current_title = db.get_setting("site_title", "Tarot Talk")
        current_desc = db.get_setting("seo_description", "")
        current_keys = db.get_setting("seo_keywords", "")
        current_author = db.get_setting("seo_author", "")
        current_favicon = db.get_setting("favicon_url", "/favicon.svg")
        current_logo = db.get_setting("logo_url", "")
        update_index_html_seo(current_title, current_desc, current_keys, current_author, current_favicon, current_logo)
    
    db.close()
    return {"message": "Cập nhật cấu hình thành công", "changed": changed_any}


@router.post("/settings/test-email")
async def test_email_connection(
    payload: TestEmailRequest,
    admin: dict = Depends(get_current_admin),
):
    """Gửi thử 1 email test bằng cấu hình SMTP / API hiện tại trong DB."""
    to_email = (payload.to_email or "").strip()
    if not to_email or "@" not in to_email:
        raise HTTPException(status_code=400, detail="Vui lòng nhập địa chỉ email nhận thử hợp lệ.")

    db = UserDB()
    try:
        driver = await EmailService.send_test_email(to_email, db=db)
        return {
            "status": "success",
            "provider": driver,
            "message": f"Đã gửi email kiểm tra thành công tới {to_email} qua {driver.upper()}.",
        }
    except Exception:
        logger.exception("[Admin] Gửi email thử thất bại")
        raise HTTPException(status_code=400, detail="Gửi email thử thất bại. Vui lòng kiểm tra lại cấu hình SMTP hoặc API Key.")
    finally:
        db.close()


@router.get("/settings/google")
async def get_google_settings(admin: dict = Depends(get_current_admin)):
    """Lấy cấu hình chi tiết Google OAuth 2.0 (mặt nạ secret an toàn)."""
    db = UserDB()
    cfg = db.get_google_oauth_settings()
    db.close()
    return {
        "enabled": cfg["enabled"],
        "client_id": cfg["client_id"],
        "client_secret_masked": mask_api_key(cfg["client_secret"]) if cfg["client_secret"] else "",
        "redirect_uri": cfg["redirect_uri"]
    }

@router.post("/settings/google")
async def update_google_settings(
    data: GoogleSettingsUpdate,
    admin: dict = Depends(get_current_admin)
):
    """Cập nhật cấu hình Google OAuth 2.0 (mã hóa Fernet AES-256 an toàn)."""
    db = UserDB()
    db.save_google_oauth_settings(
        enabled=data.enabled,
        client_id=data.client_id,
        client_secret=data.client_secret,
        redirect_uri=data.redirect_uri
    )
    updated_cfg = db.get_google_oauth_settings()
    db.close()
    return {
        "message": "Cấu hình Google OAuth 2.0 đã được cập nhật thành công",
        "settings": {
            "enabled": updated_cfg["enabled"],
            "client_id": updated_cfg["client_id"],
            "client_secret_masked": mask_api_key(updated_cfg["client_secret"]) if updated_cfg["client_secret"] else "",
            "redirect_uri": updated_cfg["redirect_uri"]
        }
    }

@router.get("/sepay-config")
@router.get("/settings/sepay")
def get_sepay_config(current_user: dict = Depends(get_current_admin)):
    """Lấy cấu hình SePay hiện tại từ bảng settings"""
    db = UserDB()
    enabled = db.get_setting("sepay_enabled") or "1"
    bank = db.get_setting("sepay_bank_brand") or settings.SEPAY_BANK_BRAND or "MBBank"
    acc = db.get_setting("sepay_account_number") or settings.SEPAY_ACCOUNT_NUMBER or ""
    holder = db.get_setting("sepay_account_holder") or "PHAN VAN THO"
    raw_key = db.get_setting("sepay_api_key") or ""
    
    if raw_key:
        try:
            real_key = decrypt_api_key(raw_key)
        except Exception:
            real_key = raw_key
    else:
        real_key = settings.SEPAY_API_KEY or ""

    masked = mask_api_key(real_key) if real_key else ""
    db.close()
    
    return {
        "sepay_enabled": enabled,
        "sepay_bank_brand": bank,
        "sepay_account_number": acc,
        "sepay_account_holder": holder,
        "sepay_api_key_masked": masked,
        "has_api_key": bool(real_key),
        # Also return aliases for backward compatibility
        "enabled": enabled != "0",
        "bank_brand": bank,
        "account_number": acc,
        "account_holder": holder,
        "api_key_masked": masked,
    }

@router.post("/sepay-config")
@router.post("/settings/sepay")
def save_sepay_config(request: SepayConfigRequest, current_user: dict = Depends(get_current_admin)):
    """Lưu cấu hình SePay vào bảng settings"""
    db = UserDB()
    
    # Resolve enabled flag
    enabled_val = request.sepay_enabled if request.sepay_enabled is not None else request.enabled
    if enabled_val is not None:
        if isinstance(enabled_val, bool):
            enabled_str = "1" if enabled_val else "0"
        else:
            enabled_str = "1" if str(enabled_val).strip() in ("1", "true", "True") else "0"
    else:
        enabled_str = "1"
        
    bank_val = (request.sepay_bank_brand or request.bank_brand or "MBBank").strip()
    acc_val = (request.sepay_account_number or request.account_number or "").strip()
    holder_val = (request.sepay_account_holder or request.account_holder or "").strip()
    key_val = request.sepay_api_key if request.sepay_api_key is not None else request.api_key

    db.set_setting("sepay_enabled", enabled_str)
    db.set_setting("sepay_bank_brand", bank_val)
    db.set_setting("sepay_account_number", acc_val)
    db.set_setting("sepay_account_holder", holder_val)
    
    if key_val and key_val.strip() and "••" not in key_val:
        encrypted = encrypt_api_key(key_val.strip())
        db.set_setting("sepay_api_key", encrypted)

    has_key = bool(db.get_setting("sepay_api_key"))
    db.close()

    return {
        "status": "success",
        "success": True,
        "message": "Đã lưu cấu hình thanh toán SePay thành công!",
        "settings": {
            "sepay_enabled": enabled_str,
            "sepay_bank_brand": bank_val,
            "sepay_account_number": acc_val,
            "sepay_account_holder": holder_val,
            "has_api_key": True if key_val else has_key
        }
    }

@router.post("/sepay-test")
@router.post("/settings/sepay-test")
async def test_sepay_connection(
    payload: Optional[SepayConfigRequest] = None,
    current_user: dict = Depends(get_current_admin)
):
    """Kiểm tra kết nối thực tế tới SePay API"""
    import httpx
    import time
    
    db = UserDB()
    encrypted_key = db.get_setting("sepay_api_key")
    db_bank = db.get_setting("sepay_bank_brand") or settings.SEPAY_BANK_BRAND or "MBBank"
    db_acc = db.get_setting("sepay_account_number") or settings.SEPAY_ACCOUNT_NUMBER or ""
    db.close()
    
    # Ưu tiên lấy key từ payload nếu admin đang test key vừa nhập trên form
    candidate_key = None
    if payload:
        candidate_key = payload.sepay_api_key or payload.api_key
        if candidate_key and "••" in candidate_key:
            candidate_key = None
            
    if candidate_key and candidate_key.strip():
        raw_key = candidate_key.strip()
    elif encrypted_key and encrypted_key.strip():
        try:
            raw_key = decrypt_api_key(encrypted_key.strip())
        except Exception:
            raw_key = encrypted_key.strip()
    else:
        raw_key = settings.SEPAY_API_KEY or ""
        
    if not raw_key:
        raise HTTPException(status_code=400, detail="Chưa cấu hình API Key SePay")

    url = "https://my.sepay.vn/userapi/transactions/list?limit=1"
    headers = {"Authorization": f"Bearer {raw_key}"}
    start_time = time.time()
    
    try:
        with httpx.Client(timeout=10.0) as client:
            resp = client.get(url, headers=headers)
            if resp.status_code == 401:
                # Thử lại với Apikey header nếu Bearer bị từ chối
                apikey_headers = {"Authorization": f"Apikey {raw_key}"}
                resp = client.get(url, headers=apikey_headers)

            latency_ms = int((time.time() - start_time) * 1000)
            
            if resp.status_code == 200:
                data = resp.json()
                if data.get("status") == 200 or "messages" in data or "transactions" in data:
                    return {
                        "status": "success",
                        "success": True,
                        "latency_ms": latency_ms,
                        "bank_brand": db_bank,
                        "account_number": db_acc,
                        "transactions_found": len(data.get("transactions", [])),
                        "message": f"Kết nối máy chủ SePay thành công 100%! (Phản hồi sau {latency_ms}ms)"
                    }
            elif resp.status_code == 401:
                return {
                    "status": "error",
                    "success": False,
                    "latency_ms": latency_ms,
                    "message": "SePay báo lỗi (401): API Key không chính xác hoặc hết hạn!"
                }
            return {
                "status": "error",
                "success": False,
                "latency_ms": latency_ms,
                "message": f"SePay báo lỗi ({resp.status_code}): {resp.text[:100]}"
            }
    except Exception as e:
        logger.warning(f"[Admin] Lỗi kết nối SePay test: {e}")
        latency_ms = int((time.time() - start_time) * 1000)
        return {
            "status": "error",
            "success": False,
            "latency_ms": latency_ms,
            "message": "Không thể kết nối tới SePay lúc này. Vui lòng kiểm tra cấu hình mạng hoặc API Key."
        }

@router.post("/upload-logo")
async def upload_logo(
    file: UploadFile = File(...),
    admin: dict = Depends(get_current_admin)
):
    from pathlib import Path
    from app.routers.file_upload import LOGO_IMAGE_MIME, MAX_LOGO_BYTES, read_validated_upload

    ext, content = await read_validated_upload(
        file,
        allowed_exts=set(LOGO_IMAGE_MIME.keys()),
        max_bytes=MAX_LOGO_BYTES,
    )
    unique_filename = f"logo_{uuid4().hex}{ext}"

    folder_path = (Path(settings.DIR_ROOT) / "utils" / "download").resolve()
    folder_path.mkdir(parents=True, exist_ok=True)
    file_path = folder_path / unique_filename
    file_path.write_bytes(content)

    view_url = f"/api/v1/upload-file/view/{unique_filename}"
    return {"logo_url": view_url}

@router.get("/active-users")
async def get_active_users(limit: int = 50, admin: dict = Depends(get_current_admin)):
    db = UserDB()
    logins = db.get_recent_logins(limit)
    db.close()
    return {"logins": logins}

@router.get("/payment-reports")
async def get_payment_reports(admin: dict = Depends(get_current_admin)):
    db = UserDB()
    reports = db.get_all_payment_reports()
    db.close()
    return {"reports": reports}

@router.get("/sync-from-html")
async def sync_from_html(admin: dict = Depends(get_current_admin)):
    html_seo = extract_seo_from_index_html()
    return html_seo

# ==========================================
# MODULE 1: DASHBOARD KPI OVERVIEW
# ==========================================
@router.get("/dashboard/stats")
async def get_dashboard_stats(admin: dict = Depends(get_current_admin)):
    """Lấy số liệu thống kê Dashboard tổng quan (KPIs, Biểu đồ 7 ngày, Phân bố lĩnh vực)."""
    db = UserDB()
    stats = db.get_dashboard_stats()
    db.close()
    return stats

# ==========================================
# MODULE 2: QUẢN LÝ AI KEYS MÃ HÓA & POOL
# ==========================================
@router.get("/ai-keys")
async def get_ai_keys(admin: dict = Depends(get_current_admin)):
    """
    Lấy danh sách AI Keys.
    BẢO MẬT: Key được che mặt nạ (masked_key) trước khi trả về, tuyệt đối không trả raw key hay ciphertext.
    Kèm telemetry RPM/RPD và trạng thái sức khỏe thời gian thực.
    """
    db = UserDB()
    rows = db.get_all_ai_keys()
    db.close()

    telemetry = key_manager.get_telemetry_dict()
    sanitized_keys = []
    for r in rows:
        key_id = r["id"]
        raw = decrypt_api_key(r.get("encrypted_key", ""))
        masked = mask_api_key(raw)
        
        # Lấy telemetry từ bộ nhớ RAM
        t = telemetry.get(f"id_{key_id}") or telemetry.get(raw) or {}
        
        sanitized_keys.append({
            "id": key_id,
            "provider": r.get("provider", "gemini"),
            "key_name": r.get("key_name", ""),
            "masked_key": masked,
            "is_active": bool(r.get("is_active", 1)),
            "rpm_limit": r.get("rpm_limit", 10),
            "rpd_limit": r.get("rpd_limit", 1200),
            "created_at": r.get("created_at"),
            "updated_at": r.get("updated_at"),
            # Telemetry thời gian thực
            "current_rpm": t.get("current_rpm", 0),
            "daily_count": t.get("daily_count", 0),
            "is_cooldown": t.get("is_cooldown", False),
            "cooldown_remaining_sec": t.get("cooldown_remaining_sec", 0),
            "total_success": t.get("total_success", 0),
            "total_errors": t.get("total_errors", 0),
        })

    return {"ai_keys": sanitized_keys}

@router.post("/ai-keys")
async def create_ai_key_endpoint(data: AiKeyCreate, admin: dict = Depends(get_current_admin)):
    """Thêm AI Key mới vào Database, tự động mã hóa Fernet (AES-256) và reload bộ nhớ RAM."""
    clean_key = data.api_key.strip()
    if not clean_key:
        raise HTTPException(status_code=400, detail="API Key không được để trống!")
    
    clean_name = data.key_name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Tên gợi nhớ không được để trống!")

    encrypted = encrypt_api_key(clean_key)
    db = UserDB()
    key_id = db.create_ai_key(
        provider=data.provider.strip().lower(),
        key_name=clean_name,
        encrypted_key=encrypted,
        is_active=1 if data.is_active else 0,
        rpm_limit=data.rpm_limit or 10,
        rpd_limit=data.rpd_limit or 1200
    )
    db.close()

    # Nạp ngay vào bộ nhớ RAM điều phối viên
    key_manager.reload_keys()

    return {
        "message": "Thêm AI Key thành công",
        "id": key_id,
        "masked_key": mask_api_key(clean_key)
    }

@router.put("/ai-keys/{key_id}")
async def update_ai_key_endpoint(key_id: int, data: AiKeyUpdate, admin: dict = Depends(get_current_admin)):
    """Cập nhật cấu hình key, đổi key mới hoặc bật/tắt is_active."""
    db = UserDB()
    existing = db.get_ai_key_by_id(key_id)
    if not existing:
        db.close()
        raise HTTPException(status_code=404, detail="Không tìm thấy AI Key này")

    encrypted = None
    if data.api_key is not None and data.api_key.strip():
        encrypted = encrypt_api_key(data.api_key.strip())

    db.update_ai_key(
        key_id=key_id,
        key_name=data.key_name.strip() if data.key_name else None,
        encrypted_key=encrypted,
        is_active=1 if data.is_active is True else (0 if data.is_active is False else None),
        rpm_limit=data.rpm_limit,
        rpd_limit=data.rpd_limit
    )
    db.close()

    # Nạp lại bộ nhớ RAM ngay lập tức
    key_manager.reload_keys()
    return {"message": "Cập nhật AI Key thành công"}

@router.delete("/ai-keys/{key_id}")
async def delete_ai_key_endpoint(key_id: int, admin: dict = Depends(get_current_admin)):
    """Xóa AI Key khỏi Database và loại khỏi bộ nhớ RAM."""
    db = UserDB()
    existing = db.get_ai_key_by_id(key_id)
    if not existing:
        db.close()
        raise HTTPException(status_code=404, detail="Không tìm thấy AI Key này")
    
    db.delete_ai_key(key_id)
    db.close()

    key_manager.reload_keys()
    return {"message": "Đã xóa AI Key thành công"}

@router.post("/ai-keys/{key_id}/test")
async def test_ai_key_endpoint(key_id: int, admin: dict = Depends(get_current_admin)):
    """Giải mã key và gửi request ping kiểm tra trạng thái sống/chết và độ trễ phản hồi."""
    db = UserDB()
    key_row = db.get_ai_key_by_id(key_id)
    db.close()
    if not key_row:
        raise HTTPException(status_code=404, detail="Không tìm thấy AI Key này")
    
    raw_key = decrypt_api_key(key_row["encrypted_key"])
    if not raw_key:
        return {"is_alive": False, "message": "Không thể giải mã API Key"}

    provider = key_row.get("provider", "gemini").lower()
    start_time = time.time()
    
    if provider == "gemini":
        try:
            import httpx
            # Sử dụng chuẩn model gemini-2.5-flash hoặc gemini-3.5-flash-lite tùy theo phân loại key
            test_models = ["gemini-3.5-flash-lite", "gemini-2.5-flash"] if raw_key.endswith("posA") else ["gemini-2.5-flash", "gemini-2.5-flash-lite"]
            last_err = ""
            last_status = 400
            for m in test_models:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={raw_key}"
                payload = {
                    "contents": [{"parts": [{"text": "Hi"}]}],
                    "generationConfig": {"maxOutputTokens": 5}
                }
                async with httpx.AsyncClient(timeout=10.0) as client:
                    res = await client.post(url, json=payload)
                    latency = round((time.time() - start_time) * 1000)
                    if res.status_code == 200:
                        return {
                            "is_alive": True,
                            "latency_ms": latency,
                            "model": m,
                            "message": f"Kết nối Gemini thành công ({m}, {latency}ms)"
                        }
                    else:
                        last_status = res.status_code
                        last_err = res.text
                        try:
                            last_err = res.json().get("error", {}).get("message", res.text)
                        except:
                            pass
            return {
                "is_alive": False,
                "latency_ms": round((time.time() - start_time) * 1000),
                "status_code": last_status,
                "message": f"Lỗi ({last_status}): {last_err[:120]}"
            }
        except Exception as e:
            logger.warning(f"[Admin] Lỗi kiểm tra Gemini key: {e}")
            latency = round((time.time() - start_time) * 1000)
            return {
                "is_alive": False,
                "latency_ms": latency,
                "message": "Không thể kết nối kiểm tra tới dịch vụ Gemini."
            }
    elif provider == "openai":
        try:
            import httpx
            url = "https://api.openai.com/v1/models"
            headers = {"Authorization": f"Bearer {raw_key}"}
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(url, headers=headers)
                latency = round((time.time() - start_time) * 1000)
                if res.status_code == 200:
                    return {
                        "is_alive": True,
                        "latency_ms": latency,
                        "model": "openai-models",
                        "message": f"Kết nối OpenAI thành công ({latency}ms)"
                    }
                else:
                    return {
                        "is_alive": False,
                        "latency_ms": latency,
                        "status_code": res.status_code,
                        "message": f"OpenAI trả về mã lỗi {res.status_code}"
                    }
        except Exception as e:
            logger.warning(f"[Admin] Lỗi kiểm tra OpenAI key: {e}")
            latency = round((time.time() - start_time) * 1000)
            return {
                "is_alive": False,
                "latency_ms": latency,
                "message": "Không thể kết nối kiểm tra tới dịch vụ OpenAI."
            }
    elif provider in ("deepseek", "deepseek-ai"):
        try:
            import httpx
            base_url = os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com").rstrip("/")
            url = f"{base_url}/models"
            headers = {"Authorization": f"Bearer {raw_key}"}
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(url, headers=headers)
                latency = round((time.time() - start_time) * 1000)
                if res.status_code == 200:
                    return {
                        "is_alive": True,
                        "latency_ms": latency,
                        "model": "deepseek-chat",
                        "message": f"Kết nối DeepSeek thành công ({latency}ms)"
                    }
                else:
                    return {
                        "is_alive": False,
                        "latency_ms": latency,
                        "status_code": res.status_code,
                        "message": f"DeepSeek trả về mã lỗi {res.status_code}"
                    }
        except Exception as e:
            logger.warning(f"[Admin] Lỗi kiểm tra DeepSeek key: {e}")
            latency = round((time.time() - start_time) * 1000)
            return {
                "is_alive": False,
                "latency_ms": latency,
                "message": "Không thể kết nối kiểm tra tới dịch vụ DeepSeek."
            }
    else:
        return {"is_alive": False, "message": f"Nhà cung cấp '{provider}' chưa hỗ trợ ping test"}

# ==========================================
# MODULE 2.1: DYNAMIC AI MODEL SWITCHER & GENERATION PARAMS (v2.7.0)
# ==========================================
@router.get("/ai/model-config")
async def get_ai_model_config_endpoint(admin: dict = Depends(get_current_admin)):
    """Lấy cấu hình Model AI hiện hành và danh sách các model khả dụng."""
    from chatbot.utils.ai_config_manager import ai_config_manager
    cfg = ai_config_manager.get_config()

    db = UserDB()
    keys = db.get_active_ai_keys()
    db.close()

    gemini_keys_count = sum(1 for k in keys if (k.get("provider") or "").lower() in ("gemini", "google"))
    openai_keys_count = sum(1 for k in keys if (k.get("provider") or "").lower() in ("openai", "gpt"))
    deepseek_keys_count = sum(1 for k in keys if (k.get("provider") or "").lower() in ("deepseek", "deepseek-ai"))

    return {
        "success": True,
        "provider": cfg["provider"],
        "model": cfg["model"],
        "temperature": cfg["temperature"],
        "max_tokens": cfg["max_tokens"],
        "available_models": {
            "gemini": [
                {"id": "gemini-2.5-flash-lite", "name": "Gemini 2.5 Flash Lite", "badge": "Khuyên dùng", "desc": "Siêu nhanh, phản hồi tức thì & tối ưu chi phí quota"},
                {"id": "gemini-2.5-flash", "name": "Gemini 2.5 Flash", "badge": "Cân bằng", "desc": "Cân bằng hoàn hảo giữa tốc độ và chiều sâu luận giải"},
                {"id": "gemini-2.5-pro", "name": "Gemini 2.5 Pro", "badge": "Chuyên sâu", "desc": "Suy luận triết học và phân tích biểu tượng Tarot sâu sắc nhất"},
                {"id": "gemini-3.5-flash-lite", "name": "Gemini 3.5 Flash Lite", "badge": "v3 Preview", "desc": "Bản thử nghiệm thế hệ v3 tiếp theo từ Google"}
            ],
            "openai": [
                {"id": "gpt-4o-mini", "name": "GPT-4o Mini", "badge": "Khuyên dùng", "desc": "Thông minh, tốc độ cao & tối ưu token"},
                {"id": "gpt-4o", "name": "GPT-4o Omnimodel", "badge": "Mạnh nhất", "desc": "Mô hình đa phương thức hàng đầu của OpenAI"},
                {"id": "gpt-4-turbo", "name": "GPT-4 Turbo", "badge": "Pro", "desc": "Khả năng xử lý ngữ cảnh văn bản lớn và ổn định"},
                {"id": "gpt-3.5-turbo", "name": "GPT-3.5 Turbo", "badge": "Tiêu chuẩn", "desc": "Mô hình cổ điển tiêu chuẩn"}
            ],
            "deepseek": [
                {"id": "deepseek-chat", "name": "DeepSeek Chat (V3)", "badge": "Khuyên dùng", "desc": "Tốc độ nhanh, chi phí rất thấp, diễn đạt tiếng Việt/Anh mượt mà"},
                {"id": "deepseek-reasoner", "name": "DeepSeek Reasoner (R1)", "badge": "Suy luận sâu", "desc": "Phân tích tâm lý chuyên sâu (trễ hơn; hệ thống tự lọc khối <think>)"}
            ]
        },
        "key_counts": {
            "gemini": gemini_keys_count,
            "openai": openai_keys_count,
            "deepseek": deepseek_keys_count
        }
    }

@router.post("/ai/model-config")
async def save_ai_model_config_endpoint(data: AiModelConfigRequest, admin: dict = Depends(get_current_admin)):
    """Lưu cấu hình Model AI và kích hoạt Live Reload tức thì trong bộ nhớ RAM."""
    from chatbot.utils.ai_config_manager import ai_config_manager
    db = UserDB()
    db.save_ai_model_config(
        provider=data.provider,
        model=data.model,
        temperature=data.temperature if data.temperature is not None else 0.7,
        max_tokens=data.max_tokens if data.max_tokens is not None else 4096
    )
    db.close()

    # Kích hoạt Live Reload ngay lập tức trong RAM
    ai_config_manager.reload()

    return {
        "success": True,
        "message": f"Đã áp dụng thành công Model '{data.model}' ({data.provider.upper()}) với cơ chế Live Reload!",
        "config": ai_config_manager.get_config()
    }

@router.post("/ai/model-config/test")
async def test_ai_model_endpoint(data: AiModelTestRequest, admin: dict = Depends(get_current_admin)):
    """Ping test kiểm tra độ sẵn sàng và độ trễ của model trước khi lưu cấu hình."""
    import time
    import httpx
    start_time = time.time()
    provider = data.provider.lower().strip()
    model = data.model.strip()

    if provider in ("gemini", "google"):
        raw_key = data.custom_api_key
        if not raw_key:
            from chatbot.utils.key_manager import key_manager
            raw_key, _ = key_manager.get_best_available_key()
        if not raw_key:
            return {"success": False, "is_alive": False, "message": "Không tìm thấy Gemini API Key khả dụng trong hồ chứa!"}

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={raw_key}"
        payload = {
            "contents": [{"parts": [{"text": "Hi"}]}],
            "generationConfig": {"maxOutputTokens": 5}
        }
        try:
            with httpx.Client(timeout=10.0) as client:
                res = client.post(url, json=payload)
                latency = round((time.time() - start_time) * 1000)
                if res.status_code == 200:
                    return {
                        "success": True,
                        "is_alive": True,
                        "latency_ms": latency,
                        "provider": "gemini",
                        "model": model,
                        "message": f"Kiểm tra model '{model}' thành công! Độ trễ phản hồi: {latency}ms."
                    }
                else:
                    err_msg = res.text[:150]
                    try:
                        err_json = res.json()
                        if "error" in err_json and "message" in err_json["error"]:
                            err_msg = err_json["error"]["message"]
                    except Exception:
                        pass
                    return {
                        "success": False,
                        "is_alive": False,
                        "latency_ms": latency,
                        "status_code": res.status_code,
                        "message": f"Google Gemini báo lỗi ({res.status_code}): {err_msg}"
                    }
        except Exception as e:
            logger.warning(f"[Admin] Lỗi ping model Gemini: {e}")
            latency = round((time.time() - start_time) * 1000)
            return {
                "success": False,
                "is_alive": False,
                "latency_ms": latency,
                "message": "Không thể kết nối tới dịch vụ Google Gemini lúc này."
            }

    elif provider in ("openai", "gpt"):
        raw_key = data.custom_api_key or os.environ.get("KEY_API_OPENAI")
        if not raw_key:
            db = UserDB()
            keys = db.get_active_ai_keys()
            db.close()
            for k in keys:
                if k.get("provider") == "openai":
                    from app.security.crypto import decrypt_api_key
                    raw_key = decrypt_api_key(k["encrypted_key"])
                    break
        if not raw_key:
            return {"success": False, "is_alive": False, "message": "Không tìm thấy OpenAI API Key trong hệ thống hoặc file .env!"}

        url = "https://api.openai.com/v1/chat/completions"
        headers = {"Authorization": f"Bearer {raw_key}", "Content-Type": "application/json"}
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": "Hi"}],
            "max_tokens": 5
        }
        try:
            with httpx.Client(timeout=10.0) as client:
                res = client.post(url, json=payload, headers=headers)
                latency = round((time.time() - start_time) * 1000)
                if res.status_code == 200:
                    return {
                        "success": True,
                        "is_alive": True,
                        "latency_ms": latency,
                        "provider": "openai",
                        "model": model,
                        "message": f"Kiểm tra model '{model}' thành công! Độ trễ phản hồi: {latency}ms."
                    }
                else:
                    err_msg = res.text[:150]
                    try:
                        err_json = res.json()
                        if "error" in err_json and "message" in err_json["error"]:
                            err_msg = err_json["error"]["message"]
                    except Exception:
                        pass
                    return {
                        "success": False,
                        "is_alive": False,
                        "latency_ms": latency,
                        "status_code": res.status_code,
                        "message": f"OpenAI báo lỗi ({res.status_code}): {err_msg}"
                    }
        except Exception as e:
            logger.warning(f"[Admin] Lỗi ping model OpenAI: {e}")
            latency = round((time.time() - start_time) * 1000)
            return {
                "success": False,
                "is_alive": False,
                "latency_ms": latency,
                "message": "Không thể kết nối tới dịch vụ OpenAI lúc này."
            }
    elif provider in ("deepseek", "deepseek-ai"):
        raw_key = data.custom_api_key or os.environ.get("DEEPSEEK_API_KEY") or os.environ.get("KEY_API_DEEPSEEK")
        if not raw_key:
            db = UserDB()
            keys = db.get_active_ai_keys()
            db.close()
            for k in keys:
                if (k.get("provider") or "").lower() in ("deepseek", "deepseek-ai"):
                    from app.security.crypto import decrypt_api_key
                    raw_key = decrypt_api_key(k["encrypted_key"])
                    if raw_key:
                        break
        if not raw_key:
            return {"success": False, "is_alive": False, "message": "Không tìm thấy DeepSeek API Key trong hồ chứa hoặc file .env!"}

        base_url = os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com").rstrip("/")
        url = f"{base_url}/chat/completions"
        headers = {"Authorization": f"Bearer {raw_key}", "Content-Type": "application/json"}
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": "Hi"}],
            "max_tokens": 16 if "reasoner" in model.lower() else 5
        }
        try:
            with httpx.Client(timeout=25.0 if "reasoner" in model.lower() else 12.0) as client:
                res = client.post(url, json=payload, headers=headers)
                latency = round((time.time() - start_time) * 1000)
                if res.status_code == 200:
                    return {
                        "success": True,
                        "is_alive": True,
                        "latency_ms": latency,
                        "provider": "deepseek",
                        "model": model,
                        "message": f"Kiểm tra model '{model}' thành công! Độ trễ phản hồi: {latency}ms."
                    }
                else:
                    err_msg = res.text[:150]
                    try:
                        err_json = res.json()
                        if "error" in err_json and "message" in err_json["error"]:
                            err_msg = err_json["error"]["message"]
                    except Exception:
                        pass
                    return {
                        "success": False,
                        "is_alive": False,
                        "latency_ms": latency,
                        "status_code": res.status_code,
                        "message": f"DeepSeek báo lỗi ({res.status_code}): {err_msg}"
                    }
        except Exception as e:
            logger.warning(f"[Admin] Lỗi ping model DeepSeek: {e}")
            latency = round((time.time() - start_time) * 1000)
            return {
                "success": False,
                "is_alive": False,
                "latency_ms": latency,
                "message": "Không thể kết nối tới dịch vụ DeepSeek lúc này."
            }
    else:
        return {"success": False, "is_alive": False, "message": f"Nhà cung cấp '{provider}' chưa hỗ trợ ping test."}

# ==========================================
# MODULE 3: TỐI ƯU QUẢN LÝ THANH TOÁN & DUYỆT ĐƠN 1-CHẠM
# ==========================================
@router.post("/payments/{payment_id}/manual-approve")
async def manual_approve_payment_endpoint(payment_id: int, admin: dict = Depends(get_current_admin)):
    """
    Thao tác 1-chạm duyệt nạp bù đơn hàng:
    - Kiểm tra đơn hàng chưa hoàn tất
    - Cập nhật status = 'completed'
    - Tự động cộng đúng số token của gói vào tài khoản người dùng
    - Ghi log vào token_history
    - Tự động chuyển báo cáo khiếu nại (payment_reports) thành 'resolved'
    - Đảm bảo Idempotency chống cộng trùng số dư
    """
    db = UserDB()
    result = db.manual_approve_payment(payment_id)
    db.close()
    if not result.get("success"):
        raise HTTPException(status_code=400, detail=result.get("message", "Lỗi duyệt đơn"))
    return result

# ==========================================
# MODULE 4: QUẢN TRỊ TRANG CHÍNH SÁCH PHÁP LÝ (CMS POLICIES)
# ==========================================
class PolicyUpdate(BaseModel):
    title_vi: str
    title_en: str
    content_vi: str
    content_en: str
    is_published: bool = True

@router.get("/policies")
def admin_get_policies(admin: dict = Depends(get_current_admin)):
    """Lấy danh sách tất cả các trang chính sách pháp lý kèm đầy đủ nội dung Markdown."""
    db = UserDB()
    policies = db.get_all_policies(published_only=False)
    db.close()
    return policies

@router.put("/policies/{slug}")
def admin_update_policy(slug: str, data: PolicyUpdate, admin: dict = Depends(get_current_admin)):
    """Admin cập nhật tiêu đề, nội dung Markdown song ngữ và trạng thái xuất bản của trang chính sách."""
    db = UserDB()
    success = db.update_policy(
        slug=slug,
        title_vi=data.title_vi,
        title_en=data.title_en,
        content_vi=data.content_vi,
        content_en=data.content_en,
        is_published=data.is_published
    )
    db.close()
    if not success:
        raise HTTPException(status_code=404, detail="POLICY_NOT_FOUND")
    return {"success": True, "message": f"Chính sách '{slug}' đã được cập nhật thành công!"}

@router.post("/policies/{slug}/reset")
def admin_reset_policy(slug: str, admin: dict = Depends(get_current_admin)):
    """Admin khôi phục nội dung chính sách về bản chuẩn mặc định."""
    db = UserDB()
    success = db.reset_policy_to_default(slug)
    db.close()
    if not success:
        raise HTTPException(status_code=404, detail="POLICY_NOT_FOUND")
    return {"success": True, "message": f"Chính sách '{slug}' đã được khôi phục về mặc định!"}


# ==========================================
# MODULE 5: QUẢN TRỊ LIÊN HỆ, KHIẾU NẠI & TRỢ LÝ HỖ TRỢ LANDING PAGE
# ==========================================
class ContactSupportUpdate(BaseModel):
    contact_admin_email: Optional[str] = None
    contact_support_email: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_address: Optional[str] = None
    contact_hours: Optional[str] = None
    contact_facebook: Optional[str] = None
    support_openai_key: Optional[str] = None
    support_openai_model: Optional[str] = None


class ContactStatusUpdate(BaseModel):
    status: str


@router.get("/contact-support")
def admin_get_contact_support(admin: dict = Depends(get_current_admin)):
    """Lấy cấu hình Liên Hệ, Email nhận khiếu nại và trạng thái OpenAI key trợ lý Landing."""
    db = UserDB()
    try:
        cfg = db.get_contact_and_support_settings()
        return {
            "contact_admin_email": cfg["contact_admin_email"],
            "contact_support_email": cfg["contact_support_email"],
            "contact_phone": cfg["contact_phone"],
            "contact_address": cfg["contact_address"],
            "contact_hours": cfg["contact_hours"],
            "contact_facebook": cfg["contact_facebook"],
            "has_support_openai_key": cfg["has_support_openai_key"],
            "support_openai_key_masked": mask_api_key(cfg["support_openai_key"]) if cfg["support_openai_key"] else "",
            "support_openai_model": cfg["support_openai_model"],
        }
    finally:
        db.close()


@router.put("/contact-support")
def admin_save_contact_support(
    payload: ContactSupportUpdate,
    admin: dict = Depends(get_current_admin),
):
    """Lưu cấu hình thông tin liên hệ, email nhận khiếu nại và OpenAI key mã hóa AES-256."""
    db = UserDB()
    try:
        db.save_contact_and_support_settings(
            contact_admin_email=payload.contact_admin_email,
            contact_support_email=payload.contact_support_email,
            contact_phone=payload.contact_phone,
            contact_address=payload.contact_address,
            contact_hours=payload.contact_hours,
            contact_facebook=payload.contact_facebook,
            support_openai_key=payload.support_openai_key,
            support_openai_model=payload.support_openai_model,
        )
        cfg = db.get_contact_and_support_settings()
        return {
            "success": True,
            "message": "Đã lưu cấu hình Liên Hệ & Trợ Lý Hỗ Trợ thành công.",
            "has_support_openai_key": cfg["has_support_openai_key"],
            "support_openai_key_masked": mask_api_key(cfg["support_openai_key"]) if cfg["support_openai_key"] else "",
        }
    finally:
        db.close()


@router.get("/contact-messages")
def admin_list_contact_messages(limit: int = 100, admin: dict = Depends(get_current_admin)):
    """Liệt kê danh sách khiếu nại / liên hệ người dùng gửi từ Landing Page."""
    db = UserDB()
    try:
        items = db.list_contact_messages(limit=min(max(limit, 1), 300))
        return {"messages": items}
    finally:
        db.close()


@router.patch("/contact-messages/{msg_id}")
def admin_update_contact_message_status(
    msg_id: int,
    payload: ContactStatusUpdate,
    admin: dict = Depends(get_current_admin),
):
    """Cập nhật trạng thái xử lý phiếu liên hệ / khiếu nại ('new' | 'in_progress' | 'resolved')."""
    db = UserDB()
    try:
        ok = db.update_contact_message_status(msg_id, payload.status)
        if not ok:
            raise HTTPException(status_code=400, detail="Không tìm thấy phiếu liên hệ hoặc trạng thái không hợp lệ.")
        return {"success": True}
    finally:
        db.close()


