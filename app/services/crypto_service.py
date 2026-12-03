"""
Crypto Service - Lớp helper bảo mật dùng chung cho Email SMTP, API Keys & Secrets.
Ủy quyền trực tiếp tới Fernet (AES-256) trong app.security.crypto.
"""

from app.security.crypto import decrypt_secret, encrypt_secret, mask_secret

__all__ = ["encrypt_secret", "decrypt_secret", "mask_secret"]

