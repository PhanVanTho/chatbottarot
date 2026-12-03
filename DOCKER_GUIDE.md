# HƯỚNG DẪN VẬN HÀNH DOCKER TOÀN DIỆN CHO TAROT TALK
## Production-Grade Containerization, Orchestration & Deployment Guide

---

## 1. TỔNG QUAN KIẾN TRÚC HỆ THỐNG

Dự án **Tarot Talk** được đóng gói theo mô hình phân tách kiến trúc (Decoupled Multi-Container Architecture) gồm 2 dịch vụ độc lập, giao tiếp thông qua mạng bridge nội bộ bảo mật (`tarot_network`).

```mermaid
graph TD
    User([Khách hàng / Client Browser]) -->|HTTP Port 80| Nginx[tarot_frontend: Nginx 1.27 Alpine]
    
    subgraph "Docker Internal Network (tarot_network)"
        Nginx -->|Static Assets| SPA[React 19 SPA dist/]
        Nginx -->|Reverse Proxy /api/*| FastAPI[tarot_backend: FastAPI Uvicorn :2643]
        Nginx -->|Reverse Proxy /tarot/*| FastAPI
        FastAPI -->|AI Query| LLM[OpenAI / Gemini / Ollama]
        FastAPI -->|Persistent Bind Mount| DB[(data/database.db SQLite3 WAL)]
        FastAPI -->|Uploads Bind Mount| Uploads[utils/download/]
        FastAPI -->|Static Assets Bind Mount| TarotDeck[Tarot_Deck/ :ro]
    end

    Admin([Developer / Admin]) -->|Via Nginx Internal Network| Nginx
    SePay([Hệ thống SePay Webhook]) -->|POST /api/v1/payment/webhook| Nginx
```

### Các thành phần chính:
| Thành phần | Image Base | Vai trò | Cổng nội bộ | Cổng Host (Mặc định) |
| :--- | :--- | :--- | :--- | :--- |
| **`frontend`** | `nginx:1.27-alpine` | Phục vụ React 19 SPA, Security Headers, nén Gzip, Reverse Proxy API, SSE Streaming | `80` | `80` |
| **`backend`** | `python:3.11-slim-bookworm` | FastAPI async engine, LangChain, Tiktoken, Non-root user (`tarotuser`) | `2643` | Nội bộ (`expose` trong `tarot_network`) |
| **`database`** | SQLite3 WAL Engine | Lưu trữ người dùng, token, lịch sử trải bài và giao dịch SePay | In-process | Bind mount thư mục `./data:/app/data` |

---

## 2. DANH SÁCH TỆP CẤU HÌNH DOCKER

- `Dockerfile.backend`: Dockerfile đa tầng tối ưu cho FastAPI, phân quyền non-root user `tarotuser` (UID 10001), cài sẵn `curl` cho healthcheck, tối ưu layer caching pip.
- `Dockerfile.frontend`: Multi-stage build (Stage 1: `node:20-alpine` build React 19; Stage 2: `nginx:1.27-alpine` siêu nhẹ phục vụ file tĩnh).
- `frontend/nginx.conf`: Cấu hình Nginx Production hỗ trợ SPA routing (`try_files`), Reverse proxy `/api/` với Header `X-Real-IP`, tắt buffering cho AI SSE streaming, hỗ trợ tải file 20MB.
- `docker-compose.yml`: File điều phối toàn bộ dịch vụ, mạng `tarot_network`, healthcheck phụ thuộc và bind mount bảo toàn dữ liệu.
- `.dockerignore`: Loại trừ tệp rác, `.git`, `.venv`, `.env` đảm bảo dung lượng image tối ưu và bảo mật mã nguồn.
- `.env.docker.example`: Mẫu biến môi trường sẵn sàng cho môi trường container.

---

## 3. YÊU CẦU TIÊN QUYẾT (PREREQUISITES)

Hệ thống cần cài đặt:
- **Docker Engine**: Phiên bản 20.10+ (Đã kiểm tra tương thích Docker 29.x).
- **Docker Compose**: Phiên bản v2.0+ (Lệnh `docker compose`).
- Hệ điều hành hỗ trợ:
  + Windows 10/11 (chạy Docker Desktop với WSL 2 backend).
  + Linux (Ubuntu 20.04/22.04/24.04 LTS, Debian 11/12).
  + macOS (Apple Silicon M1/M2/M3 hoặc Intel).

---

## 4. KHỞI CHẠY NHANH BẰNG 1 LỆNH (QUICK START)

### Bước 1: Chuẩn bị tệp cấu hình môi trường `.env`
Nếu bạn chưa có tệp `.env`, hãy sao chép từ tệp mẫu:
```bash
# Trên Linux / macOS:
cp .env.docker.example .env

# Trên Windows (PowerShell):
copy .env.docker.example .env
```
Mở tệp `.env` và cập nhật các khóa quan trọng:
- `SECRET_KEY`: Khóa bí mật JWT.
- `KEY_API_OPENAI` (hoặc `KEY_API_GOOGLE`): API Key cho trí tuệ nhân tạo.
- `SEPAY_API_KEY`: API Key thanh toán VietQR nếu sử dụng tính năng nạp token.

### Bước 1.5: Chuẩn bị thư mục dữ liệu SQLite WAL (`./data/database.db`)
> [!IMPORTANT]
> Docker mount toàn bộ thư mục `./data:/app/data` (thay vì mount file đơn) để SQLite WAL tự do tạo và đồng bộ các tệp `database.db-wal` và `database.db-shm`.
> Nếu bạn đã có dữ liệu từ môi trường local (`database.db` ở thư mục gốc), hãy copy vào `./data/` **trước khi** chạy `docker compose up`:
```bash
mkdir -p data
cp database.db data/database.db   # Bỏ qua nếu khởi tạo database mới tinh
```

### Bước 2: Khởi chạy toàn bộ hệ thống
Chạy lệnh duy nhất để build image và khởi động ngầm:
```bash
docker compose up -d --build
```

### Bước 3: Kiểm tra trạng thái
```bash
docker compose ps
```
Khi thấy cả 2 container `tarot_backend` và `tarot_frontend` ở trạng thái `Up (healthy)`, hệ thống đã sẵn sàng:
- **Giao diện Web & API qua Nginx Reverse Proxy**: Truy cập [http://localhost](http://localhost) (Port 80; cổng `2643` của Backend được cô lập nội bộ trong `tarot_network`).
- *(Lưu ý: Khi `ENVIRONMENT=production`, Swagger `/api/v1/docs` được tắt tự động để đảm bảo an toàn).*

---

## 5. QUẢN LÝ VẬN HÀNH THƯỜNG NHẬT

### 3 Lệnh Docker Thiết Yếu Nhất:
1. **Khởi chạy hệ thống**:
   ```bash
   docker compose up -d --build
   ```
2. **Kiểm tra logs thời gian thực**:
   ```bash
   docker compose logs -f
   ```
3. **Dừng hệ thống an toàn (Dữ liệu vẫn nguyên vẹn)**:
   ```bash
   docker compose down
   ```

### Các lệnh quản lý chuyên sâu:
- **Xem log riêng của Backend**:
  ```bash
  docker compose logs -f backend
  ```
- **Xem log riêng của Nginx Frontend**:
  ```bash
  docker compose logs -f frontend
  ```
- **Khởi động lại một dịch vụ cụ thể**:
  ```bash
  docker compose restart backend
  ```
- **Kiểm tra mức sử dụng CPU & RAM**:
  ```bash
  docker stats
  ```
- **Truy cập vào shell của Backend Container để debug**:
  ```bash
  docker compose exec backend bash
  ```

---

## 6. BẢO TOÀN DỮ LIỆU & QUY TRÌNH SAO LƯU (BACKUP & RESTORE)

### 6.1 Cơ chế Persistent Storage
Trong `docker-compose.yml`, các đường dẫn sau được bảo vệ bằng Persistent Bind Mount:
- `./data:/app/data`: Thư mục lưu trữ `database.db` cùng các tệp WAL (`database.db-wal`, `database.db-shm`) trực tiếp trên ổ cứng máy host.
- `./utils/download:/app/utils/download`: Lưu trữ các tệp tải lên của hệ thống.
- `./Tarot_Deck:/app/Tarot_Deck:ro`: Dữ liệu 78 lá bài được bảo vệ chế độ Chỉ Đọc (Read-Only).

> [!IMPORTANT]
> **Tuyệt đối an toàn**: Khi bạn chạy `docker compose down`, xóa images hay cập nhật code mới, thư mục `./data/` trên máy chủ của bạn **HOÀN TOÀN KHÔNG BỊ MẤT**.

### 6.2 Quy trình Sao lưu SQLite Database Trực tiếp (Hot Backup)
Do SQLite có thể đang có phiên ghi, sử dụng lệnh `sqlite3 .backup` để tạo bản snapshot an toàn nhất:

**Cách 1: Sao lưu qua Docker Exec (Không cần cài SQLite trên máy host)**:
```bash
docker compose exec backend python3 -c "
import sqlite3
src = sqlite3.connect('/app/data/database.db')
dst = sqlite3.connect('/app/data/database_backup.db')
src.backup(dst)
dst.close()
src.close()
print('Backup completed successfully.')
"
```

**Cách 2: Sao lưu trực tiếp trên máy chủ Linux/Windows Host**:
```bash
# Tạo thư mục lưu trữ bản sao lưu
mkdir -p backups

# Sao chép có gắn nhãn thời gian
cp data/database.db backups/database_$(date +%Y%m%d_%H%M%S).db
```

### 6.3 Phục hồi Database từ bản sao lưu (Restore)
1. Dừng backend:
   ```bash
   docker compose stop backend
   ```
2. Khôi phục file database (xóa tệp `-wal`/`-shm` cũ nếu có):
   ```bash
   rm -f data/database.db-wal data/database.db-shm
   cp backups/database_20261101_120000.db data/database.db
   ```
3. Khởi động lại backend:
   ```bash
   docker compose start backend
   ```

---

## 7. HƯỚNG DẪN TRIỂN KHAI LÊN PRODUCTION VPS (UBUNTU / DEBIAN)

### 7.1 Chuẩn bị trên máy chủ VPS
1. **Cập nhật hệ thống & cài Docker**:
   ```bash
   sudo apt update && sudo apt upgrade -y
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   ```
2. **Cấp quyền thư mục SQLite & Uploads trên Linux Host**:
   Container backend chạy với user không đặc quyền `tarotuser` (UID 10001). Cần đảm bảo thư mục `data` và `utils/download` có quyền ghi cho UID 10001:
   ```bash
   mkdir -p data utils/download
   sudo chown -R 10001:10001 data utils/download
   ```

### 7.2 Cấu hình Domain & Chứng chỉ SSL HTTPS (Let's Encrypt)
Trên môi trường Production, khuyến nghị sử dụng Nginx Host hoặc Cloudflare để bọc SSL:

#### Lựa chọn A: Sử dụng Cloudflare Proxy (Nhanh nhất)
1. Trỏ DNS Domain (A record) về địa chỉ IP của VPS.
2. Bật chế độ Proxy (Đám mây cam).
3. Đặt SSL/TLS mode thành **Full** hoặc **Flexible**.
4. Truy cập web trực tiếp qua `https://yourdomain.com`.

#### Lựa chọn B: Nginx Reverse Proxy trên Host kèm Certbot
Nếu bạn muốn quản lý SSL trực tiếp trên VPS:
1. Đổi cổng Frontend trong tệp `.env` thành cổng khác (ví dụ: `FRONTEND_PORT=8080`).
2. Khởi chạy Docker: `docker compose up -d`.
3. Cài Nginx trên host:
   ```bash
   sudo apt install nginx certbot python3-certbot-nginx -y
   ```
4. Cấu hình Nginx Host (`/etc/nginx/sites-available/tarottalk`):
   ```nginx
   server {
       server_name tarottalk.yourdomain.com;

       client_max_body_size 20M;

       location / {
           proxy_pass http://127.0.0.1:8080;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_buffering off;
       }
   }
   ```
5. Kích hoạt và cấp chứng chỉ SSL miễn phí:
   ```bash
   sudo ln -s /etc/nginx/sites-available/tarottalk /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d tarottalk.yourdomain.com
   ```

### 7.3 Cấu hình Webhook SePay trên Production
Vào bảng điều khiển SePay (https://my.sepay.vn):
- **URL Webhook**: `https://tarottalk.yourdomain.com/api/v1/payment/webhook`
- **Phương thức**: `POST`
- **Kiểu dữ liệu**: `JSON`

---

## 8. XỬ LÝ SỰ CỐ THƯỜNG GẶP (TROUBLESHOOTING)

| Vấn đề | Nguyên nhân | Cách khắc phục |
| :--- | :--- | :--- |
| `Bind for 0.0.0.0:80 failed: port is already allocated` | Cổng 80 trên host đang được dịch vụ khác (Apache, IIS, container khác) sử dụng. | Mở `.env`, đổi `FRONTEND_PORT=8080` hoặc `3005`, sau đó chạy lại `docker compose up -d`. |
| `sqlite3.OperationalError: attempt to write a readonly database` | Quyền sở hữu file `database.db` trên Linux host thuộc về `root` và thiếu quyền ghi cho user 10001. | Chạy lệnh trên Linux host: `chmod 666 database.db`. |
| `502 Bad Gateway` khi truy cập `/api/*` | Backend container đang khởi động hoặc gặp lỗi crash lúc nạp thư viện. | Kiểm tra log backend bằng `docker compose logs backend` để xác định nguyên nhân thiếu biến môi trường. |
| AI Chatbot không stream phản hồi mượt mà | Nginx proxy bật chế độ buffering dữ liệu. | Đảm bảo dòng `proxy_buffering off;` đã có trong cấu hình Nginx (Đã được cấu hình chuẩn trong `frontend/nginx.conf`). |
| IP đăng nhập trong `login_logs` luôn hiển thị IP nội bộ Docker | Nginx chưa chuyển tiếp header `X-Real-IP`. | Kiểm tra cấu hình `proxy_set_header X-Real-IP $remote_addr;` trong `nginx.conf` (Đã được tích hợp mặc định). |
