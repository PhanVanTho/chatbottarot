---
name: docker-containerization
description: "Production-grade Docker containerization, multi-stage builds, non-root execution, Nginx reverse proxy hardening, CORS/TLS/Security Headers, and volume permission management for Tarot Talk (FastAPI + SQLite WAL + React/Vite + Docker Compose)."
---

# Docker, Nginx & Production Hardening (Tarot Talk Edition)

> **Nguồn gốc (Source):** `omer-metin/skills-for-antigravity` (`skills/docker-containerization`) — chuẩn hóa cho Antigravity IDE và hạ tầng Docker + Nginx của Tarot Talk (`Dockerfile.backend`, `Dockerfile.frontend`, `docker-compose.yml`, `frontend/nginx.conf`).

## Overview

Hướng dẫn thiết kế, kiểm toán và gia cố (hardening) container Docker, cấu hình Nginx reverse proxy và triển khai production an toàn, gọn nhẹ, tránh lộ secret trong image layer và lỗi phân quyền volume SQLite.

## Tài liệu tham chiếu chuyên sâu (References)
- [references/patterns.md](references/patterns.md): Multi-stage builds, layer caching, non-root users, healthchecks, graceful shutdown.
- [references/sharp_edges.md](references/sharp_edges.md): Các lỗi phổ biến như chạy root trong container, `COPY . .` lộ `.env`/`.git`, zombie processes, image phình to.
- [references/validations.md](references/validations.md): Danh sách kiểm tra tự động và thủ công cho Dockerfile & Compose.

---

## Production Hardening Checklist cho Tarot Talk

### 1. Dockerfile Security (`Dockerfile.backend` & `Dockerfile.frontend`)
- **Non-Root User:** Container backend (Uvicorn/FastAPI) và frontend (Nginx unprivileged hoặc cấu hình user rõ ràng) KHÔNG được chạy bằng `root` nếu không bắt buộc. Tạo user riêng (`appuser` UID 10001) và `chown` đúng thư mục ghi dữ liệu.
- **Pin Base Image & Multi-Stage Build:**
  - Dùng base image cụ thể theo phiên bản (`python:3.11-slim`, `node:20-alpine`, `nginx:1.27-alpine`), tránh tag `:latest` trôi nổi.
  - Build frontend React/Vite ở stage builder (`npm ci && npm run build`), chỉ copy thư mục `dist/` sang image `nginx` cuối cùng để loại bỏ Node.js, devDependencies và source code TS khỏi production image.
- **`.dockerignore` Nghiêm Ngặt:** Bắt buộc chặn `.env`, `.env.*`, `.git/`, `*.db`, `*.sqlite*`, `.venv/`, `node_modules/`, `.agent/`, `scratch/`, `backups/` không bị lọt vào build context (`docker build`).
- **No Secrets in Build Args / ENV:** Tuyệt đối không dùng `ARG SECRET_KEY=...` hoặc `ENV OPENAI_API_KEY=...` hardcoded trong `Dockerfile` (vì bị lưu vĩnh viễn trong `docker history`). Truyền toàn bộ secret lúc runtime qua `env_file` hoặc secrets manager.
- **Healthcheck & Graceful Signal:** Cấu hình `HEALTHCHECK` thật (ví dụ probe `/api/health`) và dùng exec-form `CMD ["uvicorn", ...]` (không dùng shell-form) để Python nhận đúng `SIGTERM` khi restart container và đóng SQLite WAL connection sạch sẽ.

### 2. Docker Compose & SQLite WAL Persistence (`docker-compose.yml`)
- **Volume Mapping An Toàn:** File `database.db` (cùng `-wal`, `-shm`) phải nằm trong **thư mục volume riêng** (vd: `./data:/app/data`), không mount trực tiếp nguyên file đơn lẻ `database.db` vì SQLite WAL cần tạo/xóa các file phụ `database.db-wal` và `database.db-shm` trong cùng thư mục.
- **File & Folder Permissions:** Đảm bảo non-root user trong container có quyền `rwx` trên thư mục `/app/data` và `/app/uploads` (nếu có), còn mã nguồn `/app/app` chỉ cần quyền đọc (`read-only` nếu mount).
- **Network Isolation & Port Binding:**
  - Backend container không cần expose port `8000` trực tiếp ra public Internet (`0.0.0.0:8000`) nếu đi qua Nginx frontend/reverse proxy — chỉ dùng `expose: ["8000"]` trong Docker internal network (hoặc bind `127.0.0.1:8000:8000`).
  - Giới hạn tài nguyên (`mem_limit` / `deploy.resources.limits`) và cấu hình logging rotation (`max-size`, `max-file`) tránh đầy ổ cứng VPS.
- **Zero `privileged: true` & Capability Drop:** Drop capability không cần thiết (`cap_drop: [ALL]`), tắt `security_opt: [no-new-privileges:true]` nếu tương thích.

### 3. Nginx Reverse Proxy & Web Security (`frontend/nginx.conf`)
- **Ẩn Phiên Bản Server:** Bật `server_tokens off;` trong block `http` hoặc `server`.
- **Reverse Proxy Headers & SSE Streaming (Tarot AI):**
  - Chuyển tiếp đúng `Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`.
  - Với endpoint streaming SSE (`/api/tarot/stream` hoặc `/api/chat/...`): bắt buộc tắt buffering (`proxy_buffering off;`, `proxy_cache off;`, `chunked_transfer_encoding on;`, tăng `proxy_read_timeout`) để không bị nghẽn stream chữ AI.
- **Security Headers:**
  - `X-Content-Type-Options "nosniff"`
  - `X-Frame-Options "SAMEORIGIN"` (hoặc `"DENY"`)
  - `Referrer-Policy "strict-origin-when-cross-origin"`
  - `Permissions-Policy "camera=(), microphone=(), geolocation=()"`
  - Khi bật TLS/HTTPS: `Strict-Transport-Security "max-age=31536000; includeSubDomains"` và cấu hình TLS 1.2/1.3 hiện đại.
- **Upload Limits & Static Cache:**
  - Giới hạn `client_max_body_size` hợp lý (vd: `5M`–`10M`) tránh DoS bộ nhớ.
  - Chặn truy cập trực tiếp file ẩn (`location ~ /\. { deny all; }`), file backup/db (`location ~* \.(db|sqlite|env|log|bak)$ { deny all; }`).
  - Cache dài hạn cho `/assets/*` (hashed Vite files) nhưng `Cache-Control: no-cache` cho `index.html` để user luôn nhận bản build mới.

---

## Verification Commands (Kiểm Tra Trước Deploy)

```bash
# Kiểm tra cú pháp compose & config render (không chứa secret hardcoded)
docker compose config

# Kiểm tra lịch sử layer xem có lọt secret vào ENV/ARG không
docker history --no-trunc <image-name>

# Kiểm tra container đang chạy dưới user nào (kỳ vọng khác root)
docker exec <container-name> id

# Kiểm tra header bảo mật Nginx trả về
curl -I http://localhost/
```

