# Agent Skills Setup & Security Evaluation Report (Tarot Talk)

**Cập nhật lần cuối:** 2026-11-25  
**Nhánh hiện tại:** `PhanVanTho_fullstack` (v5.10.2)  
**Thư mục chuẩn:** `.agent/skills/` (được phản chiếu tự động qua Directory Junction `.agents/skills/`)

---

## 1. Tổng Quan (Overview)

Hệ thống Agent Skills trong workspace `d:\ChatbotTarot` được thiết kế để chuẩn hóa kiến trúc kỹ thuật, UI/UX đa nền tảng, và quy trình kiểm toán bảo mật DevSecOps cho Tarot Talk (**FastAPI + SQLite 3 WAL + React 19 + TypeScript + Vite + Tailwind CSS v4 + Docker + Nginx + Expo React Native**).

Trong đợt nâng cấp `v5.10.2`, hệ thống đã tìm kiếm, clone tạm thời, thẩm định nội dung an toàn (loại bỏ toàn bộ script lạ, skill trùng lặp) và tích hợp thêm **4 skill kiểm thử bảo mật & DevSecOps** từ các repository GitHub uy tín, nâng tổng số skill trong `.agent/skills/` từ **10 lên 14 skills**.

---

## 2. Nguồn Repository GitHub Đã Tham Khảo & Thẩm Định

| Repository GitHub | Nội Dung Nổi Bật | Kết Quả Chọn Lọc & Tích Hợp |
|---|---|---|
| `omer-metin/skills-for-antigravity` | Bộ skill theo cấu trúc `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Tuyển chọn **`security-owasp`** và **`docker-containerization`** (giữ nguyên toàn bộ `references/` thuần Markdown an toàn, chuẩn hóa YAML & mapping Tarot Talk). |
| `rmyndharis/antigravity-skills` | Thư viện skill Antigravity chuyên sâu về SAST, XSS, Secrets Management, Hardening | Tuyển chọn **`security-scanning-sast`** (kết hợp sink React XSS) và **`secrets-management`**, tinh gọn theo stack Python/React của dự án. |
| `trailofbits/skills` | Quy chuẩn phân tích bảo mật chuyên sâu (`insecure-defaults`, `fallback-secrets.md`, static analysis) | Tích hợp các quy tắc phát hiện *fail-open auth* và *hardcoded fallback secrets* trực tiếp vào `security-scanning-sast` và `secrets-management`. |

> **Cam kết an toàn:** Toàn bộ repository tải tạm trong `.tmp_github_skills/` đã được đọc kiểm tra thủ công (100% file được chọn là tài liệu Markdown, không cài bất kỳ script thực thi bên thứ ba chưa kiểm chứng nào) và đã xóa hoàn toàn thư mục `.tmp_github_skills/` sau khi cài đặt.

---

## 3. Danh Sách Kỹ Năng Đã Cài Đặt (14 Skills)

| STT | Tên Skill | Nhóm Chuyên Môn | Nguồn Gốc (Source) | Tài Nguyên Đính Kèm | Mục Đích Chính |
|---|---|---|---|---|---|
| 1 | **`fastapi-pro`** | Backend Architecture | Workspace Custom | `SKILL.md` | Async FastAPI, Pydantic v2, Dependency Injection, JWT & xử lý ngoại lệ |
| 2 | **`sqlite-wal-optimization`** | Database Performance | Workspace Custom | `SKILL.md` | Tối ưu SQLite WAL mode, PRAGMA tuning, `busy_timeout`, transaction safety |
| 3 | **`sepay-webhook-security`** | Payment Security | Workspace Custom | `SKILL.md` | Bảo mật SePay Webhook, xác thực header/key, giải mã XOR, chống race condition & idempotency |
| 4 | **`email-otp-security`** | Auth & Encryption | Workspace Custom | `SKILL.md` | Hệ thống Email OTP 6 số, mã hóa SMTP/API Key bằng Fernet AES-256, chống brute-force |
| 5 | **`react19-typescript`** | Frontend Web | Workspace Custom | `SKILL.md` | React 19, TypeScript strict mode, Tailwind CSS, hiệu ứng lật bài Tarot 3D & tối ưu asset |
| 6 | **`pytest-fastapi`** | Automated Testing | Workspace Custom | `SKILL.md` | Kiểm thử Pytest + HTTPX AsyncClient, cô lập test DB, mock AI LLM & SMTP |
| 7 | **`git-workflow-security`** | Git Governance | Workspace Custom | `SKILL.md` | Quy chuẩn nhánh Git, Zero-Secret Policy bảo vệ `.env`/`database.db`/keystore |
| 8 | **`react-native-expo-pro`** | Mobile App | Workspace Custom | `SKILL.md` | Kiến trúc React Native (Expo + TS) tương thích Expo Go, Reanimated 60 FPS, Haptics |
| 9 | **`cross-platform-responsive-ui`** | UI/UX System | Workspace Custom | `SKILL.md` | Quy chuẩn Responsive đa thiết bị (PC / Mobile Web / RN) theo theme Mystic Dark & Celestial Ivory |
| 10 | **`web-ui-ux-pro`** | UI/UX WebView | Workspace Custom | `SKILL.md` | Tối ưu Web & WebView Tailwind CSS v4 nội bộ (`100dvh`, Zero-CLS, Admin CMS) |
| 11 | **`security-owasp`** | **DevSecOps / Audit** | `omer-metin/skills-for-antigravity` *(chuẩn hóa Tarot Talk)* | `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Kiểm toán OWASP Top 10 cho FastAPI/SQLite/React 19: IDOR, Broken Auth, SQLi, XSS, SSRF, File Upload, Rate Limit |
| 12 | **`security-scanning-sast`** | **DevSecOps / SAST** | `rmyndharis/antigravity-skills` + `trailofbits/skills` *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Quét tĩnh SAST tìm dangerous sinks Python/React, DOM XSS, weak crypto, fail-open auth & insecure defaults |
| 13 | **`secrets-management`** | **DevSecOps / Secrets** | `rmyndharis/antigravity-skills` + `trailofbits/skills` *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Quản trị bí mật, phát hiện fallback secret & quét rò rỉ OpenAI/Gemini/SePay/JWT/SMTP trong code, dist và lịch sử Git |
| 14 | **`docker-containerization`** | **DevSecOps / Infra** | `omer-metin/skills-for-antigravity` *(chuẩn hóa Tarot Talk)* | `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Gia cố Docker non-root, multi-stage build, `.dockerignore`, Nginx reverse proxy, Security Headers, SSE streaming & SQLite WAL volumes |

---

## 4. Chi Tiết 4 Skill Bảo Mật Mới Tích Hợp

### 4.1. `security-owasp`
- **Bao phủ:** OWASP Top 10 (A01–A10) gắn trực tiếp vào các điểm nhạy cảm của Tarot Talk: kiểm tra IDOR trên `/readings/{id}` & lịch sử, kiểm tra guard DB role cho `/api/admin/*`, parameterized query cho SQLite 3, `verify_oauth2_token` cho Google OAuth, atomic transaction cho trừ/cộng Token Tarot, tắt `/docs` ở production và ngăn SSRF khi Admin CMS cấu hình custom AI base URL.
- **Tài nguyên kèm theo:** 3 file hướng dẫn chuyên sâu trong `.agent/skills/security-owasp/references/` (`patterns.md`, `sharp_edges.md`, `validations.md`).

### 4.2. `security-scanning-sast`
- **Bao phủ:** Kết hợp SAST Backend Python (`shell=True`, `eval`, `exec`, SQL f-string, `random` cho OTP, `verify=False`, `Path.resolve()` traversal) và Frontend React 19/TypeScript (`dangerouslySetInnerHTML`, `rehype-raw`, `javascript:` URL injection, tabnabbing, lưu secret trên storage trình duyệt).
- **Tích hợp Trail of Bits:** Bổ sung kiểm tra *fail-open authentication* và *insecure defaults*, đi kèm bộ lệnh `rg` cục bộ chạy ngay không phụ thuộc Internet lẫn lệnh `bandit`, `pip-audit`, `semgrep`, `npm audit`.

### 4.3. `secrets-management`
- **Bao phủ:** Phân tách rạch ròi secret backend (`.env`, Fernet AES-256 trong SQLite) với biến public frontend (`VITE_*`), quy tắc cấm hardcoded fallback secret (`os.getenv("SECRET_KEY", "...")`), cùng quy trình 5 bước quét rò rỉ trong Git index, source code hiện tại, lịch sử commit (`git log -S`/`-G`), `gitleaks`, và bundle `frontend/dist/`.

### 4.4. `docker-containerization`
- **Bao phủ:** Chuẩn hóa checklist gia cố hạ tầng deploy Web Tarot Talk (`Dockerfile.backend`, `Dockerfile.frontend`, `docker-compose.yml`, `frontend/nginx.conf`): non-root user, loại bỏ secret khỏi `ARG`/`ENV`/`docker history`, `.dockerignore` chặn `.env`/`*.db`, mount thư mục volume cho SQLite WAL (`-wal`/`-shm`), cấu hình Nginx `server_tokens off`, `proxy_buffering off` cho SSE Tarot streaming, Security Headers và chặn truy cập trực tiếp file ẩn/`.db`/`.env`.
- **Tài nguyên kèm theo:** 3 file hướng dẫn chuyên sâu trong `.agent/skills/docker-containerization/references/` (`patterns.md`, `sharp_edges.md`, `validations.md`).

---

## 5. Kết Quả Kiểm Chứng & Đồng Bộ (Validation)

- **Kiểm tra YAML Frontmatter (`yaml.safe_load`):** 14/14 file `.agent/skills/*/SKILL.md` đạt chuẩn YAML hợp lệ, trường `name` khớp chính xác 100% với tên thư mục và có `description` đầy đủ.
- **Kiểm tra Directory Junction (`.agents/skills/`):** Đồng bộ chính xác 14/14 thư mục skill (`MATCH=True`).
- **Dọn dẹp thư mục tạm:** Đã xóa hoàn toàn `.tmp_github_skills/` khỏi workspace.
- **Tuân thủ phạm vi:** Không thay đổi bất kỳ file mã nguồn ứng dụng (`app/`, `frontend/`, `mobile/`), cấu hình Docker/Nginx hay `database.db` trong bước cài đặt skill này.

---

## 6. Định Hướng Sử Dụng Tiếp Theo

Khi bước vào giai đoạn **Kiểm toán bảo mật Web trước deploy**, kích hoạt tuần tự 4 skill mới:
1. Dùng `secrets-management` rà soát `.env`, Git history, fallback secret và `frontend/dist/`.
2. Dùng `security-scanning-sast` quét static sinks trên `app/` và `frontend/src/`.
3. Dùng `security-owasp` kiểm toán logic phân quyền, IDOR, auth/JWT/OAuth, token transaction và upload/SSRF.
4. Dùng `docker-containerization` gia cố `Dockerfile.backend`, `Dockerfile.frontend`, `docker-compose.yml` và `frontend/nginx.conf`.
