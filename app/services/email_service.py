"""
EmailService - Dịch vụ gửi Email OTP & Test Email bất đồng bộ cho Tarot Talk.

- Đọc cấu hình động tại runtime từ database.db (giải mã smtp_user_enc, smtp_password_enc, email_api_key_enc),
  fallback sang .env nếu DB chưa lưu.
- Hỗ trợ 3 driver: Gmail/Custom SMTP (STARTTLS 587 / SSL 465), Resend API, Brevo API.
"""

from __future__ import annotations

import asyncio
import html
import logging
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr
from typing import Dict, Optional

import httpx

from app.models.base_db import UserDB

logger = logging.getLogger("tarot.email")


def build_otp_email_html(
    otp_code: str,
    purpose: str,
    ttl_minutes: int = 10,
    language: str = "vi",
    brand_name: str = "Tarot Talk AI",
) -> tuple[str, str, str]:
    """Return (subject, plain_text, html_body) in VI or EN."""
    is_en = str(language or "vi").lower().startswith("en")
    is_reset = purpose == "reset_password"
    safe_brand = html.escape(brand_name or "Tarot Talk AI")
    safe_otp = html.escape(otp_code)

    if is_en:
        subject = (
            f"[{brand_name}] Password Reset OTP Code: {otp_code}"
            if is_reset
            else f"[{brand_name}] Verify Your Email OTP Code: {otp_code}"
        )
        heading = "Password Reset Verification" if is_reset else "Welcome to Tarot Talk"
        subtitle = (
            "Use the 6-digit verification code below to reset your password."
            if is_reset
            else "Enter the 6-digit verification code below to activate your account."
        )
        ttl_line = f"This code expires in <strong>{ttl_minutes} minutes</strong> and allows up to 5 attempts."
        warn_line = "For your security, never share this verification code with anyone—even Tarot Talk staff."
        plain_text = (
            f"{brand_name} - {heading}\n\n"
            f"Your OTP Code: {otp_code}\n"
            f"Valid for {ttl_minutes} minutes.\n"
            f"{warn_line}\n"
        )
    else:
        subject = (
            f"[{brand_name}] Mã OTP Khôi Phục Mật Khẩu: {otp_code}"
            if is_reset
            else f"[{brand_name}] Mã OTP Xác Thực Tài Khoản: {otp_code}"
        )
        heading = "Xác Thực Khôi Phục Mật Khẩu" if is_reset else "Chào Mừng Đến Với Tarot Talk"
        subtitle = (
            "Vui lòng nhập mã OTP 6 chữ số dưới đây để đặt lại mật khẩu mới cho tài khoản của bạn."
            if is_reset
            else "Vui lòng nhập mã OTP 6 chữ số dưới đây để kích hoạt hành trình chiêm nghiệm Tarot."
        )
        ttl_line = f"Mã có hiệu lực trong <strong>{ttl_minutes} phút</strong> (tối đa 5 lần nhập sai)."
        warn_line = "Tuyệt đối không chia sẻ mã xác thực này cho bất kỳ ai để bảo vệ tài khoản của bạn."
        plain_text = (
            f"{brand_name} - {heading}\n\n"
            f"Mã xác thực OTP của bạn: {otp_code}\n"
            f"Hiệu lực: {ttl_minutes} phút.\n"
            f"{warn_line}\n"
        )

    html_body = f"""<!DOCTYPE html>
<html lang="{'en' if is_en else 'vi'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px;background-color:#07060d;font-family:'Segoe UI',Arial,sans-serif;color:#f5f3ff;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#120f21;border:1px solid #d4af37;border-radius:18px;overflow:hidden;">
    <tr>
      <td style="padding:28px 28px 18px;text-align:center;background:linear-gradient(135deg,#1d1238 0%,#0f293a 100%);border-bottom:1px solid rgba(212,175,55,0.28);">
        <div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#fbbf24;font-weight:700;">{safe_brand}</div>
        <h1 style="margin:10px 0 6px;font-size:22px;color:#ffffff;font-weight:700;">{heading}</h1>
        <p style="margin:0;font-size:14px;line-height:1.5;color:#d6cde8;">{subtitle}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;text-align:center;">
        <div style="display:inline-block;padding:16px 28px;border-radius:14px;background:#090714;border:1px solid rgba(251,191,36,0.45);font-size:34px;font-weight:800;letter-spacing:10px;color:#fbbf24;font-family:Consolas,'Courier New',monospace;">
          {safe_otp}
        </div>
        <p style="margin:20px 0 8px;font-size:13px;line-height:1.5;color:#e2ddf0;">{ttl_line}</p>
        <p style="margin:0;font-size:12px;line-height:1.5;color:#fca5a5;background:rgba(127,29,29,0.28);border:1px solid rgba(248,113,113,0.25);padding:10px 14px;border-radius:10px;">
          {warn_line}
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 24px;text-align:center;font-size:11px;color:#9b8fb8;border-top:1px solid rgba(255,255,255,0.08);">
        © {safe_brand} • Mystic AI Guidance
      </td>
    </tr>
  </table>
</body>
</html>"""
    return subject, plain_text, html_body


def build_test_email_html(brand_name: str = "Tarot Talk AI", provider: str = "smtp") -> tuple[str, str, str]:
    """Return (subject, plain_text, html_body) for Admin SMTP connectivity verification."""
    safe_brand = html.escape(brand_name or "Tarot Talk AI")
    safe_provider = html.escape(provider.upper())
    subject = f"[{brand_name}] Kiểm tra kết nối gửi Email ({provider.upper()}) thành công"
    plain_text = (
        f"{brand_name} - Email Test Thanh Cong\n"
        f"Driver dang hoat dong: {provider.upper()}.\n"
        "He thong Email OTP da san sang phuc vu dang ky & khoi phuc mat khau."
    )
    html_body = f"""<!DOCTYPE html>
<html lang="vi">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px;background-color:#07060d;font-family:'Segoe UI',Arial,sans-serif;color:#f5f3ff;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#120f21;border:1px solid #d4af37;border-radius:18px;overflow:hidden;">
    <tr>
      <td style="padding:26px;text-align:center;background:linear-gradient(135deg,#1d1238 0%,#0f293a 100%);">
        <div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#fbbf24;font-weight:700;">{safe_brand}</div>
        <h2 style="margin:10px 0 6px;color:#34d399;">Kết Nối Email Thành Công</h2>
        <p style="margin:0;font-size:14px;color:#d6cde8;">
          Cấu hình driver <strong>{safe_provider}</strong> đang hoạt động ổn định và sẵn sàng gửi mã OTP.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>"""
    return subject, plain_text, html_body


def build_contact_notification_html(
    sender_name: str,
    sender_email: str,
    category: str,
    subject_line: str,
    message_text: str,
    ticket_id: int,
    brand_name: str = "Tarot Talk AI",
) -> tuple[str, str, str]:
    """Return (subject, plain_text, html_body) for Admin Contact/Complaint notification."""
    safe_brand = html.escape(brand_name or "Tarot Talk AI")
    safe_name = html.escape(sender_name or "")
    safe_email = html.escape(sender_email or "")
    safe_cat = html.escape(category or "question")
    safe_subj = html.escape(subject_line or "")
    safe_msg = html.escape(message_text or "").replace("\n", "<br>")

    cat_labels = {
        "complaint": "Khiếu nại dịch vụ / Thanh toán",
        "payment_support": "Hỗ trợ thanh toán SePay",
        "partnership": "Hợp tác & Góp ý",
        "question": "Thắc mắc hệ thống",
    }
    cat_label = html.escape(cat_labels.get(category, safe_cat))

    mail_subject = f"[{brand_name}] #{ticket_id} ({cat_labels.get(category, category)}): {subject_line[:80]}"
    plain_text = (
        f"Yeu cau moi #{ticket_id} tu Landing Page {brand_name}\n"
        f"Loai: {cat_labels.get(category, category)}\n"
        f"Nguoi gui: {sender_name} <{sender_email}>\n"
        f"Tieu de: {subject_line}\n\n"
        f"Noi dung:\n{message_text}\n"
    )
    html_body = f"""<!DOCTYPE html>
<html lang="vi">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px;background-color:#07060d;font-family:'Segoe UI',Arial,sans-serif;color:#f5f3ff;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#120f21;border:1px solid #d4af5a;border-radius:18px;overflow:hidden;">
    <tr>
      <td style="padding:24px 28px;background:linear-gradient(135deg,#1d1238 0%,#0f293a 100%);border-bottom:1px solid rgba(212,175,90,0.3);">
        <div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#d4af5a;font-weight:700;">{safe_brand} • Phiếu Liên Hệ #{ticket_id}</div>
        <h2 style="margin:8px 0 4px;font-size:20px;color:#ffffff;">{safe_subj}</h2>
        <div style="font-size:13px;color:#cbd5e1;">Phân loại: <strong style="color:#fbbf24;">{cat_label}</strong></div>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <p style="margin:0 0 10px;font-size:13px;color:#cbd5e1;"><strong>Người gửi:</strong> {safe_name} (&lt;{safe_email}&gt;)</p>
        <div style="padding:16px;border-radius:12px;background:#090714;border:1px solid rgba(255,255,255,0.1);font-size:14px;line-height:1.65;color:#f1f5f9;">
          {safe_msg}
        </div>
        <p style="margin:16px 0 0;font-size:12px;color:#94a3b8;">Bấm Reply trực tiếp email này để phản hồi tới {safe_email}.</p>
      </td>
    </tr>
  </table>
</body>
</html>"""
    return mail_subject, plain_text, html_body


class EmailService:
    """Async email dispatcher reading dynamic Fernet-encrypted config from SQLite."""

    @staticmethod
    def load_runtime_config(db: Optional[UserDB] = None) -> Dict[str, object]:
        own_db = db is None
        conn_db = db or UserDB()
        try:
            return conn_db.get_email_settings()
        finally:
            if own_db:
                conn_db.close()

    @staticmethod
    def _send_smtp_sync(
        host: str,
        port: int,
        username: str,
        password: str,
        from_name: str,
        to_email: str,
        subject: str,
        plain_text: str,
        html_body: str,
        reply_to: Optional[str] = None,
    ) -> None:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = formataddr((from_name or "Tarot Talk AI", username))
        msg["To"] = to_email
        if reply_to:
            msg["Reply-To"] = reply_to
        msg.set_content(plain_text)
        msg.add_alternative(html_body, subtype="html")

        context = ssl.create_default_context()
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=15, context=context) as server:
                server.login(username, password)
                server.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=15) as server:
                server.ehlo()
                server.starttls(context=context)
                server.ehlo()
                server.login(username, password)
                server.send_message(msg)

    @staticmethod
    async def _send_via_resend(
        api_key: str,
        from_email: str,
        from_name: str,
        to_email: str,
        subject: str,
        plain_text: str,
        html_body: str,
    ) -> None:
        sender = f"{from_name} <{from_email}>" if from_email else from_name
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={"from": sender, "to": [to_email], "subject": subject, "text": plain_text, "html": html_body},
            )
            if resp.status_code >= 400:
                raise RuntimeError(f"Resend API error ({resp.status_code}): {resp.text[:250]}")

    @staticmethod
    async def _send_via_brevo(
        api_key: str,
        from_email: str,
        from_name: str,
        to_email: str,
        subject: str,
        plain_text: str,
        html_body: str,
    ) -> None:
        if not from_email:
            raise ValueError("Thiếu tài khoản email gửi (smtp_user) cho Brevo API.")
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                "https://api.brevo.com/v3/smtp/email",
                headers={"api-key": api_key, "Content-Type": "application/json"},
                json={
                    "sender": {"name": from_name, "email": from_email},
                    "to": [{"email": to_email}],
                    "subject": subject,
                    "textContent": plain_text,
                    "htmlContent": html_body,
                },
            )
            if resp.status_code >= 400:
                raise RuntimeError(f"Brevo API error ({resp.status_code}): {resp.text[:250]}")

    @classmethod
    async def send_email(
        cls,
        to_email: str,
        subject: str,
        plain_text: str,
        html_body: str,
        db: Optional[UserDB] = None,
        reply_to: Optional[str] = None,
    ) -> str:
        cfg = cls.load_runtime_config(db)
        provider = str(cfg.get("email_provider") or "smtp").lower().strip()
        from_name = str(cfg.get("smtp_from_name") or "Tarot Talk AI").strip()
        smtp_user = str(cfg.get("smtp_user") or "").strip()

        if provider == "resend":
            api_key = str(cfg.get("email_api_key") or "").strip()
            if not api_key:
                raise ValueError("Chưa cấu hình Resend API Key.")
            await cls._send_via_resend(api_key, smtp_user, from_name, to_email, subject, plain_text, html_body)
            return "resend"

        if provider == "brevo":
            api_key = str(cfg.get("email_api_key") or "").strip()
            if not api_key:
                raise ValueError("Chưa cấu hình Brevo API Key.")
            await cls._send_via_brevo(api_key, smtp_user, from_name, to_email, subject, plain_text, html_body)
            return "brevo"

        smtp_host = str(cfg.get("smtp_host") or "smtp.gmail.com").strip()
        smtp_port = int(cfg.get("smtp_port") or 587)
        smtp_password = str(cfg.get("smtp_password") or "").strip()
        if not smtp_user or not smtp_password:
            raise ValueError("Chưa cấu hình tài khoản Email hoặc Mật khẩu ứng dụng SMTP.")

        await asyncio.to_thread(
            cls._send_smtp_sync,
            smtp_host,
            smtp_port,
            smtp_user,
            smtp_password,
            from_name,
            to_email,
            subject,
            plain_text,
            html_body,
            reply_to,
        )
        return "smtp"

    @classmethod
    async def send_otp_email(
        cls,
        to_email: str,
        otp_code: str,
        purpose: str,
        ttl_minutes: int = 10,
        language: str = "vi",
        db: Optional[UserDB] = None,
    ) -> str:
        cfg = cls.load_runtime_config(db)
        brand_name = str(cfg.get("smtp_from_name") or "Tarot Talk AI").strip()
        subject, plain_text, html_body = build_otp_email_html(
            otp_code=otp_code,
            purpose=purpose,
            ttl_minutes=ttl_minutes,
            language=language,
            brand_name=brand_name,
        )
        return await cls.send_email(to_email, subject, plain_text, html_body, db=db)

    @classmethod
    async def send_test_email(cls, to_email: str, db: Optional[UserDB] = None) -> str:
        cfg = cls.load_runtime_config(db)
        brand_name = str(cfg.get("smtp_from_name") or "Tarot Talk AI").strip()
        provider = str(cfg.get("email_provider") or "smtp").strip()
        subject, plain_text, html_body = build_test_email_html(brand_name=brand_name, provider=provider)
        return await cls.send_email(to_email, subject, plain_text, html_body, db=db)

    @classmethod
    async def send_contact_notification(
        cls,
        to_email: str,
        sender_name: str,
        sender_email: str,
        category: str,
        subject_line: str,
        message_text: str,
        ticket_id: int,
        db: Optional[UserDB] = None,
    ) -> str:
        cfg = cls.load_runtime_config(db)
        brand_name = str(cfg.get("smtp_from_name") or "Tarot Talk AI").strip()
        subject, plain_text, html_body = build_contact_notification_html(
            sender_name=sender_name,
            sender_email=sender_email,
            category=category,
            subject_line=subject_line,
            message_text=message_text,
            ticket_id=ticket_id,
            brand_name=brand_name,
        )
        return await cls.send_email(
            to_email,
            subject,
            plain_text,
            html_body,
            db=db,
            reply_to=sender_email,
        )

