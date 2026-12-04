---
name: email-otp-security
description: Chuẩn mực triển khai hệ thống Email OTP (Đăng ký & Quên mật khẩu), mã hóa tài khoản/mật khẩu SMTP & API Key bằng Fernet AES-256 trong SQLite, chống brute-force/spam và template email HTML cho Tarot Talk.
---

# SKILL: Email OTP & Encrypted SMTP Security (Tarot Talk)

## 1. Skill Overview
Skill này quy chuẩn hóa kiến trúc bảo mật cho luồng xác thực **Email OTP 6 chữ số** (Đăng ký tài khoản mới và Quên mật khẩu / Reset Password), quản lý cấu hình **SMTP / Resend / Brevo** động trong `database.db` và hiển thị an toàn trên Admin CMS của **Tarot Talk**.

---

## 2. When to Use This Skill
- Khi xây dựng hoặc bảo trì `app/services/email_service.py` và các endpoint `/api/v1/auth/register`, `/verify-email-otp`, `/resend-otp`, `/forgot-password`, `/verify-reset-otp`, `/reset-password`.
- Khi lưu, giải mã, mask hoặc cập nhật thông tin nhạy cảm gửi mail (`smtp_user_enc`, `smtp_password_enc`, `email_api_key_enc`) trong bảng `settings` của `database.db`.
- Khi thiết kế giao diện OTP trên Web (`AuthView.tsx`, `AuthModal.tsx`), Admin CMS (`SettingsTab.tsx`) và Mobile Expo (`AuthScreen.tsx`).

---

## 3. Core Security Rules (Zero-Secret & Anti-Brute-Force)

### 3.1 Quy Tắc Sinh & Lưu Mã OTP (`email_otps`)
1. **Sinh mã chuẩn mật mã (`CSPRNG`):**
   - Bắt buộc dùng `f"{secrets.randbelow(1_000_000):06d}"` (`secrets` stdlib), **tuyệt đối không** dùng `random.randint`.
2. **Không lưu plaintext OTP trong DB:**
   - Hash bằng SHA-256 kết hợp ngữ cảnh: `sha256(f"{email_lower}:{purpose}:{otp}:{SECRET_KEY}")` và chỉ lưu `otp_hash`.
   - Đối chiếu khi verify bằng `hmac.compare_digest(expected_hash, stored_hash)` để chống timing attack.
3. **Vòng đời, Khóa sai & Chống Spam:**
   - **TTL:** 5–10 phút (mặc định `10` phút cho cả `register` và `reset_password`).
   - **Giới hạn thử sai:** `max_attempts = 5` lần nhập sai mỗi mã; vượt quá `>= 5` lần sai tự động vô hiệu hóa mã (`used = 1`) và trả `HTTP 429`/`400` yêu cầu xin mã mới.
   - **Cooldown gửi lại:** Tối thiểu **`60 giây`** giữa hai lần cấp OTP cho cùng `(email, purpose)`.
   - **Rate limit theo Email & IP:** Tối đa `5` yêu cầu gửi OTP mỗi `15 phút` theo email hoặc IP nguồn để chống spam mail bomb.
   - **Vô hiệu hóa mã cũ:** Khi cấp OTP mới hợp lệ, đánh dấu `used = 1` toàn bộ OTP chưa dùng trước đó của cùng `(email, purpose)`.

### 3.2 Mã Hóa Fernet AES-256 Cho Cả Tài Khoản & Mật Khẩu SMTP
1. **Zero-Secret Policy:** Tuyệt đối không hardcode email gửi thật, Gmail App Password, hay API Key vào code `.py`/`.ts`/`.tsx`, test file, hay `PROJECT_LOG.md`.
2. **Mã hóa đối xứng Fernet AES-256:**
   - Dẫn xuất key 32-byte bằng `SHA-256(SECRET_KEY)` -> `urlsafe_b64encode` (tái sử dụng `app/security/crypto.py`).
   - Lưu trong bảng `settings`:
     - `smtp_user_enc`: ciphertext Fernet của tài khoản gửi mail.
     - `smtp_password_enc`: ciphertext Fernet của App Password / SMTP Password.
     - `email_api_key_enc`: ciphertext Fernet của API Key (Resend / Brevo).
3. **Runtime Resolution & API Masking:**
   - Khi gửi mail: đọc cấu hình mới nhất trực tiếp từ `database.db` (không cache cứng đòi restart server), giải mã `smtp_user_enc`, `smtp_password_enc`, `email_api_key_enc`; nếu DB chưa có mới fallback sang `SMTP_USER` / `SMTP_PASSWORD` từ `.env`.
   - API `GET /api/v1/admin/settings`:
     - Giải mã `smtp_user_enc` -> trả `smtp_user` cho đúng Admin đã đăng nhập biết tài khoản đang hoạt động.
     - **Tuyệt đối không** trả plaintext `smtp_password` hay `email_api_key`; chỉ trả `smtp_password_masked` (dạng `••••••••••••abcd`), `has_smtp_password: bool`, `email_api_key_masked`, `has_email_api_key: bool`.
   - API `POST`/`PUT /api/v1/admin/settings`: Nếu `smtp_password` (hoặc `email_api_key`) rỗng hoặc khớp chuỗi mặt nạ (`•••`), giữ nguyên ciphertext cũ trong DB.

### 3.3 Chuẩn Gửi Mail & Template HTML Tarot Talk
- **Non-blocking I/O:** Gửi SMTP qua `asyncio.to_thread(smtplib...)` (`STARTTLS` port `587` hoặc `SMTP_SSL` port `465`), hoặc gọi Resend (`https://api.resend.com/emails`) / Brevo (`https://api.brevo.com/v3/smtp/email`) bằng `httpx.AsyncClient(timeout=15.0)`.
- **HTML Template Responsive:** Inline CSS bảng `max-width: 560px`, nền tối huyền bí `#0d0a18` + viền vàng đồng `#d4af37`, hiển thị nổi bật mã OTP 6 số (`letter-spacing: 8px`), thời hạn hiệu lực và cảnh báo không chia sẻ mã cho bất kỳ ai.

---

## 4. Verification Checklist
- [ ] `email_otps` chỉ lưu `otp_hash` SHA-256, tuyệt đối không lưu plaintext OTP.
- [ ] `database.db` lưu `smtp_user_enc`, `smtp_password_enc`, `email_api_key_enc` dạng Fernet (`gAAAA...`), không lưu plaintext.
- [ ] API Admin `GET /admin/settings` không bao giờ trả `smtp_password` / `email_api_key` gốc.
- [ ] Tài khoản đăng ký khi bật OTP (`email_verified = 0`) bị chặn đăng nhập cho đến khi xác thực OTP thành công; user cũ mặc định `email_verified = 1`.
- [ ] Unit test `tests/test_email_otp.py` mock hoàn toàn `EmailService` và chạy trên SQLite cô lập (`tmp_path`).

