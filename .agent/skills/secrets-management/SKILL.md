---
name: secrets-management
description: "Secrets lifecycle management, encryption at rest, and Git/repository secret leakage scanning for Tarot Talk. Detects leaked OpenAI/Gemini/SePay API keys, JWT SECRET_KEY, Fernet keys, Google OAuth secrets, SMTP passwords, and hardcoded fallback credentials across current code and Git commit history."
---

# Secrets Management & Git Secret Leakage Scanner (Tarot Talk)

> **Nguồn gốc (Source):** Kết hợp `rmyndharis/antigravity-skills` (`skills/secrets-management`) và quy tắc phát hiện fallback secrets từ `trailofbits/skills` (`plugins/insecure-defaults/references/fallback-secrets.md`), bổ sung quy trình quét rò rỉ Git history chuyên cho Tarot Talk.

## Overview

Đảm bảo toàn bộ bí mật hệ thống (API keys, JWT secret, Fernet key, OAuth secret, SMTP credentials, webhook token) được quản lý tập trung, mã hóa đúng chuẩn, không bao giờ lọt vào source code, Dockerfile, bundle frontend, hay lịch sử commit Git.

---

## 1. Phân Loại Secret Trong Tarot Talk & Nơi Lưu Trữ Chuẩn

| Loại Secret | Nơi Lưu Trữ Đúng | Tuyệt Đối Cấm |
|---|---|---|
| `SECRET_KEY` (JWT), `FERNET_KEY` | `.env` (server runtime), Docker `env_file` | Hardcode fallback string trong `app/core/config.py`, commit `.env` lên Git |
| `GOOGLE_CLIENT_SECRET`, `SEPAY_API_KEY` | `.env` (backend only) | Đưa vào `frontend/` với tiền tố `VITE_*` |
| AI API Keys (OpenAI/Gemini) & SMTP Password (CMS) | SQLite table mã hóa bằng **Fernet AES-256** (hoặc `.env` fallback) | Log plaintext trong console/exception, trả plaintext API key về JSON response `/api/admin/*` |
| `VITE_GOOGLE_CLIENT_ID`, `VITE_COSMOS_UI` | `frontend/.env*` (chỉ biến public không nhạy cảm) | Bất kỳ private key hoặc secret nào mang tiền tố `VITE_` (sẽ bị nhúng công khai vào JS bundle) |

---

## 2. Phát Hiện Fallback Secrets & Insecure Defaults

Theo nguyên tắc bảo mật của Trail of Bits (`insecure-defaults`):
- **KHÔNG BAO GIỜ** viết fallback secret dạng `SECRET_KEY = os.getenv("SECRET_KEY", "super-secret-key-123")` hoặc `or "dev-jwt-secret"`.
- Nếu biến môi trường bị thiếu trên server production, kẻ tấn công chỉ cần đọc source code (hoặc đoán default) để tự ký JWT Admin hợp lệ.
- **Cách viết an toàn:**
  - Bắt buộc khai báo biến môi trường hoặc fail-fast khi khởi động nếu thiếu trong môi trường production (`ENVIRONMENT=production`).
  - Nếu cần giá trị tạm khi test/dev local, chỉ tạo key ngẫu nhiên trong runtime memory cho môi trường `test` (hoặc yêu cầu file `.env` local không track bởi Git), không dùng chuỗi cố định có thể tái tạo lặp lại ở production.

---

## 3. Quy Trình Quét Rò Rỉ Secret Trong Workspace & Lịch Sử Git

Chạy các lệnh sau **trước mọi đợt push code hoặc deploy production**:

### Bước 1: Kiểm Tra File Nhạy Cảm Đang Bị Track Trong Git
```powershell
# Liệt kê xem .env, .db, key/cert có vô tình nằm trong Git index không
git ls-files | Select-String -Pattern "\.env|\.db$|\.sqlite|\.pem$|\.key$|\.p12$|\.jks$|keystore"
```

### Bước 2: Quét Pattern API Keys & Credentials Trong Source Code Hiện Tại
```powershell
# Quét OpenAI (sk-), Gemini (AIzaSy / AQ.), GitHub (ghp_/gho_), AWS (AKIA), Private Keys
git grep -n -E "(sk-[A-Za-z0-9_-]{20,}|AIzaSy[0-9A-Za-z_-]{33}|AQ\.[A-Za-z0-9_-]{20,}|gh[po]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----)"

# Quét nghi ngờ hardcode password, token, secret key (loại trừ file mẫu .env.example / test)
git grep -n -i -E "(SEPAY_API_KEY|FERNET_KEY|SMTP_PASS|GOOGLE_CLIENT_SECRET|OPENAI_API_KEY|GEMINI_API_KEY)\s*=\s*[\"'][^\"']{8,}[\"']"
```

### Bước 3: Quét Lịch Sử Commit Git (Kể Cả Commit Đã Xóa File)
```powershell
# Tìm trong toàn bộ lịch sử commit các chuỗi nghi ngờ key thật từng bị commit nhầm
git log -p --all -S "AIzaSy"
git log -p --all -S "BEGIN PRIVATE KEY"
git log -p --all -G "(sk-proj-|sk-live-|AIzaSy[0-9A-Za-z_-]{33})"

# Kiểm tra xem có file .env hoặc *.db từng tồn tại trong lịch sử commit không
git log --all --full-history --stat -- "**/.env" "*.db" "*.sqlite*"
```

### Bước 4: Quét Chuyên Sâu Bằng Gitleaks / TruffleHog (Nếu Có Cài)
```bash
# Quét toàn repo + history với gitleaks
gitleaks detect --source . --verbose --redact

# Hoặc quét bản staged trước khi commit
gitleaks protect --staged --verbose --redact
```

### Bước 5: Kiểm Tra Bundle Frontend Sau Khi Build (`frontend/dist`)
Đảm bảo không có secret backend nào vô tình bị Vite đóng gói vào `frontend/dist/assets/*.js`:
```powershell
rg -n "(AIzaSy|sk-proj-|FERNET_KEY|SEPAY_API_KEY|GOOGLE_CLIENT_SECRET)" frontend/dist/
```

---

## 4. Quy Trình Ứng Phó Khi Phát Hiện Secret Bị Rò Rỉ

1. **Thu hồi & Xoay Vòng Ngay (Revoke & Rotate First):** Xóa git history không cứu được key đã lộ! Phải rotate ngay key trên OpenAI / Google Cloud / SePay / SMTP / `SECRET_KEY` trước tiên.
2. **Dọn Git History (Nếu Đã Commit Nhầm):** Dùng `git filter-repo` hoặc `BFG Repo-Cleaner` (chỉ thực hiện khi phối hợp nhóm và không force-push bừa bãi).
3. **Cập Nhật `.gitignore` & Pre-commit Hook:** Chặn vĩnh viễn file/pattern vừa lộ tái diễn.
4. **Cẩn Trọng Với Log & Tài Liệu:** Không bao giờ paste secret thật vào `PROJECT_LOG.md`, screenshot, hoặc prompt/error log; luôn mask dạng `sk-****...1234`.

