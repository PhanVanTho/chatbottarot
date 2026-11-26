"""
Crypto Module - Mã hóa và Bảo mật API Key
Sử dụng Fernet (AES-256 đối xứng chuẩn CBC với HMAC SHA-256)
Khóa giải mã được dẫn xuất an toàn từ SECRET_KEY của ứng dụng.
"""

import base64
import hashlib
import logging
from cryptography.fernet import Fernet
from app.config import settings

logger = logging.getLogger("tarot.crypto")


def _get_fernet() -> Fernet:
    """Tạo đối tượng Fernet với khóa dẫn xuất từ SECRET_KEY."""
    secret = (getattr(settings, "SECRET_KEY", None) or "").strip()
    if not secret:
        raise RuntimeError("[Crypto] SECRET_KEY is not configured.")
    # Dùng SHA-256 để có đúng 32 bytes ngẫu nhiên từ secret key
    key_32 = hashlib.sha256(secret.encode("utf-8")).digest()
    fernet_key = base64.urlsafe_b64encode(key_32)
    return Fernet(fernet_key)


def encrypt_secret(plain: str) -> str:
    """Mã hóa chuỗi bí mật (API Key, SMTP user/password) bằng Fernet AES-256."""
    if not plain or not plain.strip():
        return ""
    try:
        f = _get_fernet()
        ciphertext = f.encrypt(plain.strip().encode("utf-8"))
        return ciphertext.decode("utf-8")
    except Exception as e:
        logger.error(f"[Crypto] Lỗi mã hóa bí mật: {e}")
        raise ValueError("Không thể mã hóa dữ liệu bí mật!")


def decrypt_secret(token: str) -> str:
    """Giải mã chuỗi ciphertext Fernet từ Database trở lại plaintext trong RAM."""
    if not token or not token.strip():
        return ""
    try:
        f = _get_fernet()
        decrypted = f.decrypt(token.strip().encode("utf-8"))
        return decrypted.decode("utf-8")
    except Exception as e:
        logger.error(f"[Crypto] Lỗi giải mã bí mật: {e}")
        return ""


def mask_secret(raw: str) -> str:
    """Tạo chuỗi che bí mật chuẩn cho API Admin (ví dụ: ••••••••••••abcd)."""
    if not raw:
        return ""
    clean = raw.strip()
    if not clean:
        return ""
    if len(clean) <= 6:
        return "••••••••••••"
    return f"••••••••••••{clean[-4:]}"


def encrypt_api_key(plain_key: str) -> str:
    """Mã hóa chuỗi API key thành chuỗi ciphertext an toàn để lưu Database."""
    return encrypt_secret(plain_key)


def decrypt_api_key(encrypted_key: str) -> str:
    """Giải mã chuỗi ciphertext từ Database trở lại API key nguyên bản trong bộ nhớ RAM."""
    return decrypt_secret(encrypted_key)


def mask_api_key(raw_key: str) -> str:
    """
    Tạo chuỗi mặt nạ hiển thị trên giao diện Admin (ví dụ: AQ.Ab8••••••••posA).
    Tuyệt đối không để lộ toàn bộ chuỗi key ra ngoài giao diện.
    """
    if not raw_key:
        return "••••••••"
    clean = raw_key.strip()
    if len(clean) <= 10:
        return "••••••••"
    prefix = clean[:6]
    suffix = clean[-4:]
    return f"{prefix}••••••••{suffix}"
