---
name: security-owasp
description: "OWASP Top 10 (2021/2025) web application and API security audit methodology tailored for Tarot Talk (FastAPI, SQLite 3, JWT/Google OAuth, React 19 + TypeScript). Use when auditing endpoints for Broken Access Control (IDOR), SQL/Command Injection, XSS, CSRF, SSRF, File Upload, Rate Limiting, Security Headers, and Cryptographic Failures."
---

# OWASP Security Audit & Remediation (Tarot Talk Edition)

> **Nguồn gốc (Source):** `omer-metin/skills-for-antigravity` (`skills/security-owasp`) — chuẩn hóa cho Antigravity IDE và kiến trúc FastAPI + SQLite 3 + React 19 của Tarot Talk.

## Overview

Thực hiện kiểm toán bảo mật ứng dụng Web và REST API theo chuẩn **OWASP Top 10** và **OWASP ASVS Level 2**. Tập trung phát hiện và khắc phục tận gốc lỗ hổng thay vì chỉ cảnh báo bề mặt.

## Tài liệu tham chiếu chuyên sâu (References)
- [references/patterns.md](references/patterns.md): Các mẫu thiết kế an toàn (Authentication, Authorization, Input Validation, Parameterized Queries, Security Headers, Rate Limiting).
- [references/sharp_edges.md](references/sharp_edges.md): Các bẫy bảo mật phổ biến và lỗ hổng tinh vi thường bị bỏ sót.
- [references/validations.md](references/validations.md): Checklist xác thực và kiểm thử từng hạng mục OWASP.

---

## Core Security Principles

1. **Defense in Depth:** Kết hợp kiểm soát ở cả tầng Nginx (headers, rate limit, TLS), FastAPI middleware, Pydantic v2 validation, và SQLite parameterized queries.
2. **Fail Securely:** Mọi exception trong auth/webhook/OAuth đều phải trả về trạng thái từ chối (`401`/`403`/`400`), tuyệt đối không fail-open (bỏ qua kiểm tra khi thiếu biến môi trường hoặc lỗi parse).
3. **Least Privilege:** Admin endpoints (`admin_router`, CMS config, user management) phải xác thực role qua JWT + DB check ở backend, không bao giờ tin cậy `role` hoặc `user_id` gửi từ client payload.
4. **Never Trust Client Input:** Mọi query param, path param, JSON body, header, file upload, và callback URL đều phải qua validate nghiêm ngặt.

---

## OWASP Top 10 Audit Checklist cho Tarot Talk (FastAPI + SQLite + React 19)

### A01: Broken Access Control (IDOR, Privilege Escalation, CORS)
- **Kiểm tra IDOR:** Mọi endpoint đọc/xóa/xuất lịch sử trải bài (`/readings/{id}`, `/history/...`, `/profile/...`, `/admin/...`) phải kiểm tra `record.user_id == current_user.id` hoặc xác minh `current_user.role == "admin"`.
- **Admin CMS Guard:** Kiểm tra mọi route `/api/admin/*` đều bắt buộc `Depends(get_current_admin_user)` (xác minh từ database thay vì chỉ đọc claim JWT cũ nếu user vừa bị khóa/hạ quyền).
- **CORS Policy:** Không cấu hình `allow_origins=["*"]` kết hợp với `allow_credentials=True`. Giới hạn đúng domain production trong biến môi trường `ALLOWED_ORIGINS`.

### A02: Cryptographic Failures
- **Mật khẩu & Token:** Dùng `bcrypt`/`argon2` (qua `passlib` hoặc trực tiếp) với cost factor phù hợp; JWT ký bằng `HS256`/`RS256` với `SECRET_KEY` đủ mạnh (>= 32 bytes random, đọc từ env, không fallback hardcoded string).
- **Fernet AES-256 (SMTP & AI API Keys):** Key mã hóa `FERNET_KEY` phải đọc từ môi trường an toàn; không log plaintext API keys hoặc SMTP passwords ra console/stdout.
- **OTP & Reset Tokens:** Sinh bằng `secrets.randbelow` / `secrets.token_urlsafe`, có TTL ngắn (5–15 phút), giới hạn số lần nhập sai, vô hiệu hóa ngay sau khi sử dụng.

### A03: Injection (SQL Injection, XSS, Command Injection, Path Traversal)
- **SQLite 3 Injection:** Tuyệt đối dùng parameterized queries (`cursor.execute("SELECT ... WHERE id = ?", (item_id,))`) hoặc SQLAlchemy ORM binding. Cấm nối chuỗi f-string/`%`/`.format()` trong SQL (kể cả `ORDER BY`, `LIMIT`, hoặc dynamic table/column names — phải whitelist).
- **React 19 XSS:**
  - Cấm `dangerouslySetInnerHTML`, `eval()`, `innerHTML` trừ khi nội dung Markdown đã đi qua sanitizer an toàn (`DOMPurify` hoặc renderer không cho raw HTML như `react-markdown` không bật `rehype-raw`).
  - Kiểm tra URL link do user/AI sinh ra: chặn scheme `javascript:`, `data:text/html`, `vbscript:` trước khi gắn vào `href` hoặc `src`.
- **Upload & Path Traversal:** Khi phục vụ hoặc lưu file upload/avatar/assets, chuẩn hóa đường dẫn bằng `Path.resolve()` và kiểm tra `resolved.is_relative_to(BASE_DIR)`; kiểm tra magic bytes & MIME type + giới hạn dung lượng.

### A04: Insecure Design & Business Logic Abuse
- **Token Economy / Credit Balance:** Mọi thao tác trừ/cộng Token Tarot hoặc xác nhận thanh toán SePay phải chạy trong transaction nguyên tử (`BEGIN IMMEDIATE` trên SQLite hoặc `UPDATE ... WHERE tokens >= ?`), tránh race condition (double-spend) khi gửi song song nhiều request.
- **Daily Free Reading / OTP Spam:** Áp dụng rate limit theo user + IP cho `/auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/verify-otp`, và các endpoint AI streaming tốn chi phí API.

### A05: Security Misconfiguration
- **FastAPI Docs:** Tắt hoặc bảo vệ `/docs`, `/redoc`, `/openapi.json` trên môi trường production (`ENVIRONMENT=production` -> `docs_url=None, redoc_url=None`).
- **Debug & Error Handling:** Không trả stack trace Python, tên bảng SQLite, hoặc đường dẫn file hệ thống ra JSON response `500`. Trả thông báo lỗi chuẩn hóa, log chi tiết ở server (đã che secret).
- **Security Headers (Nginx / FastAPI):** Bắt buộc có `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (hoặc `SAMEORIGIN`), `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security` (khi chạy HTTPS), và `Content-Security-Policy` phù hợp với Vite build + Google OAuth.

### A07: Identification and Authentication Failures
- **JWT Storage & Expiry:** Access token có `exp` hợp lý; kiểm tra thuật toán verify rõ ràng (`algorithms=["HS256"]`) chống JWT `none` algorithm attack; kiểm tra `is_active` / `is_verified` khi xác thực user.
- **Google OAuth 2.0:** Xác minh chữ ký `id_token` chính thức qua `google.oauth2.id_token.verify_oauth2_token` với đúng `GOOGLE_CLIENT_ID` (`aud` check) và `iss` check, không decode JWT thủ công mà bỏ qua verify chữ ký.

### A10: Server-Side Request Forgery (SSRF)
- Kiểm tra mọi chỗ backend gọi HTTP ra ngoài (`httpx`, `requests`, custom AI base URL trong Admin CMS): chỉ cho phép HTTPS tới các domain hợp lệ hoặc từ chối dải IP nội bộ (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `172.16.0.0/12`, `192.168.0.0/16`, `::1`).

---

## Audit Output Format

Khi kiểm toán một file hoặc module, trình bày kết quả theo cấu trúc:
1. **Severity:** Critical / High / Medium / Low
2. **OWASP Category:** Mã nhóm OWASP (vd: A01:2021 Broken Access Control)
3. **Location:** Đường dẫn file & dòng code (`file_path:line`)
4. **Root Cause & Exploit Scenario:** Mô tả ngắn cách kẻ tấn công khai thác
5. **Remediation:** Đoạn sửa code cụ thể an toàn và kiểm thử xác nhận

