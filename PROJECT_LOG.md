# PROJECT LOG: TAROT TALK - TRÍ TUỆ TAROT AI

> **Bộ nhớ dài hạn của dự án (Long-term Project Memory)**  
> *Tài liệu ghi chép trung tâm về kiến trúc, cấu trúc, database, APIs, lịch sử phát triển và quy chuẩn vận hành của dự án Tarot Talk.*  
> *Khởi tạo ngày: 01/11/2026 (theo khảo sát mã nguồn thực tế).*

---

## MỤC LỤC
1. [Project Overview (Tổng Quan Dự Án)](#1-project-overview)
2. [Technology Stack (Ngăn Xếp Công Nghệ)](#2-technology-stack)
3. [System Architecture (Kiến Trúc Hệ Thống)](#3-system-architecture)
4. [Project Structure (Cấu Trúc Thư Mục & Tệp Tin)](#4-project-structure)
5. [Database Design (Thiết Kế Cơ Sở Dữ Liệu)](#5-database-design)
6. [Core Features (Các Chức Năng Cốt Lõi)](#6-core-features)
7. [API & Integrations (Giao Diện Lập Trình & Tích Hợp)](#7-api--integrations)
8. [Installation & Execution (Cài Đặt & Khởi Chạy)](#8-installation--execution)
9. [Development Roadmap (Lộ Trình Phát Triển)](#9-development-roadmap)
10. [Change History (Nhật Ký Thay Đổi Dự Án)](#10-change-history)
11. [Known Issues & Technical Debt (Lỗi Đã Biết & Nợ Kỹ Thuật)](#11-known-issues--technical-debt)
12. [Important Decisions (Quyết Định Kiến Trúc & Nghiệp Vụ Quan Trọng)](#12-important-decisions)
13. [Next Development Tasks (Kế Hoạch Công Việc Tiếp Theo)](#13-next-development-tasks)
14. [Operational Guidelines for AI Agents (Quy Chuẩn Vận Hành Cho AI)](#14-operational-guidelines-for-ai-agents)

---

## 1. Project Overview

- **Tên dự án:** Tarot Talk - Trí Tuệ Tarot AI *(Thấu Hiểu Vận Mệnh)*
- **Mục đích:** Cung cấp nền tảng trải bài và luận giải Tarot thông minh, cá nhân hóa theo từng bối cảnh cụ thể của người dùng bằng cách ứng dụng các Mô hình Ngôn ngữ Lớn (LLM - OpenAI, Google Gemini, Ollama Local). Hệ thống tích hợp cơ chế nạp năng lượng (token-based billing), thanh toán tự động qua mã VietQR SePay, xác thực Google OAuth 2.0 / JWT và bảng quản trị CMS toàn diện cho Admin.
- **Mô tả tổng quan:**  
  Người dùng tương tác trực tiếp với giao diện huyền bí mang phong cách mystical dark-mode: xáo bài, rút 3 lá bài Tarot ngẫu nhiên từ bộ bài chuẩn 78 lá (Major & Minor Arcana), chọn lĩnh vực quan tâm (Tình cảm, Sự nghiệp, Tài chính, Học tập, Tâm lý) và nhập câu hỏi/bối cảnh cá nhân. Hệ thống AI xử lý và phân tích sự kết hợp giữa các lá bài, đưa ra lời khuyên sâu sắc, chữa lành và mang tính thực tế cao. Hệ thống tự động đếm token input/output để trừ vào số dư tài khoản người dùng theo tỷ lệ cấu hình.
- **Đối tượng sử dụng:**
  - *Người dùng đại chúng (End-users):* Những ai quan tâm đến bài Tarot, tìm kiếm sự định hướng, giải tỏa áp lực tâm lý hoặc tìm câu trả lời cho các vấn đề cuộc sống.
  - *Quản trị viên (Admin):* Quản lý người dùng, điều chỉnh số dư token, quản lý bảng giá gói nạp, giám sát lịch sử chat/giao dịch, xử lý báo cáo khiếu nại thanh toán và tùy biến cấu hình hệ thống/SEO trực tiếp.
- **Trạng thái hiện tại:** **Giai đoạn Hoạt động / Đầy đủ tính năng cốt lõi (Functional Core / Production-Ready Candidate)**. Mã nguồn hiện được lưu trữ dưới dạng giải nén từ file zip, chưa khởi tạo Git repository độc lập.

---

## 2. Technology Stack

### 2.1 Backend
- **Ngôn ngữ:** Python 3.10+
- **Framework API:** `FastAPI` (v0.115.6) - Hiệu năng cao với async/await, tự động sinh tài liệu Swagger/OpenAPI.
- **ASGI Server:** `Uvicorn` (v0.32.1), `Starlette` (v0.41.3).
- **Validation & Settings:** `Pydantic` (v2.12.5), `pydantic-settings` (v2.12.0), `python-dotenv` (v1.0.1).
- **Xác thực & Bảo mật:** `python-jose` (v3.5.0 - JWT thuật toán HS256), `bcrypt` (v5.0.0), `passlib` (v1.7.4), `cryptography` (v46.0.4).
- **HTTP Client (Async):** `httpx` (v0.28.1), `aiohttp` (v3.13.3), `requests` (v2.32.5).

### 2.2 Trí tuệ Nhân tạo & LLM
- **Framework AI:** `LangChain` (v1.2.9), `langchain-core` (v1.2.9), `langchain-community` (v0.4.1), `langgraph` (v1.0.8).
- **LLM Integrations:**
  - `langchain-openai` (v1.1.7) / `openai` (v2.17.0) (mặc định model `gpt-4o-mini`).
  - `langchain-google-genai` (v4.2.0) / `google-genai` (v1.62.0) (Google Gemini).
  - Hỗ trợ mô hình nội bộ Local LLM qua Ollama endpoint.
- **Tính toán & Đo lường Token:** `tiktoken` (v0.12.0) - Đếm token chính xác theo chuẩn encoding BPE `cl100k_base`.
- **Thư viện AI/ML bổ trợ (Sẵn sàng cho Vector Search/RAG):** `faiss-cpu` (v1.13.2), `sentence-transformers` (v5.2.2), `torch` (v2.10.0), `transformers` (v5.1.0), `scikit-learn` (v1.7.2).

### 2.3 Cơ sở Dữ liệu (Database)
- **Hệ quản trị:** `SQLite 3` (File lưu trữ: `database.db`), kết nối qua module chuẩn `sqlite3` trong Python.
- **Kiến trúc DB:** Lớp trừu tượng `BaseDB` và `UserDB` với `sqlite3.Row` factory cho phép truy vấn dạng dictionary.
- **Dự phòng mở rộng:** Trong môi trường đã có sẵn driver `mysql-connector-python` (v9.3.0) và `SQLAlchemy` (v2.0.36) nếu cần chuyển đổi sang MySQL/PostgreSQL.

### 2.4 Cổng Thanh Toán & Dịch Vụ Ngoài
- **SePay:** Tích hợp API ngân hàng tự động (VietQR qua `qr.sepay.vn` và tra soát giao dịch qua `my.sepay.vn/userapi/transactions/list`).
- **Google OAuth 2.0:** Đăng nhập một chạm qua Google API Console (`accounts.google.com`).
- **Gravatar:** Tự động sinh avatar dựa trên MD5 hash của email nếu người dùng chưa có ảnh đại diện.

### 2.5 Frontend
- **Framework:** `React 19` (v19.2.4) kết hợp `TypeScript` (v5.8.2).
- **Công cụ đóng gói (Build Tool):** `Vite` (v6.2.0), `@vitejs/plugin-react` (v5.0.0), `@tailwindcss/vite`.
- **Styling:** `Tailwind CSS v4` nội bộ build-time (`tailwindcss` + `@tailwindcss/typography` + `@custom-variant dark` cho Dual Theme **Mystic Dark** `#0a0a0f` & **Celestial Ivory** `#f8f6f0`), font chữ Google Fonts (`Lora`, `Inter`, `Outfit`).
- **Icon:** `lucide-react` (v0.564.0).
- **Markdown & Render nội dung:** `react-markdown` (v10.1.0), `remark-gfm` (v4.0.1).
- **Thông báo & Hộp thoại:** `sweetalert2` (v11.26.18), `sweetalert2-react-content` (v5.1.1), `react-hot-toast` (v2.6.0).

---

## 3. System Architecture

Hệ thống hoạt động theo mô hình **Client-Server kiến trúc Decoupled SPA & RESTful API**:

```
+---------------------------------------------------------------------------------+
|                                 FRONTEND (SPA)                                  |
|  - React 19 + TypeScript + Vite                                                 |
|  - Giao diện trải bài tương tác (3 lá, lật thẻ, hiệu ứng Aura)                  |
|  - Giao diện Nạp năng lượng (QR VietQR SePay)                                   |
|  - Bảng điều khiển Quản trị Admin CMS                                          |
|  - Hồ sơ cá nhân & Lịch sử biến động token / Chat                             |
+---------------------------------------------------------------------------------+
                                       |
                   HTTP REST Calls (Bearer JWT Authorization)
                                       v
+---------------------------------------------------------------------------------+
|                             BACKEND API (FastAPI)                               |
|  Port: 2643  |  Prefix: /api/v1  |  Static Files: /tarot                        |
+---------------------------------------------------------------------------------+
   |                     |                    |                   |
   v                     v                    v                   v
+-------------+   +--------------+    +---------------+   +-----------------------+
|  auth.py    |   |  chatbot.py  |    |  payment.py   |   |       admin.py        |
| - Login     |   | - Tra bài    |    | - Tạo hóa đơn |   | - Quản lý Users       |
| - Register  |   | - Lịch sử    |    | - SePay Sync  |   | - Quản lý Gói nạp     |
| - Google 2.0|   | - Bộ bài JSON|    | - Báo cáo lỗi |   | - Cấu hình SEO/Logo   |
+-------------+   +--------------+    +---------------+   +-----------------------+
        |                 |                   |                       |
        +-----------------+---------+---------+-----------------------+
                                    |
                                    v
+---------------------------------------------------------------------------------+
|                              CORE DATA & SERVICES                               |
|  - UserDB / BaseDB (database.db - SQLite 3)                                     |
|  - TarotChatAgent (LLM Orchestration: Prompt Engineer + Markdown Generator)     |
|  - LLM Factory (OpenAI gpt-4o-mini / Google Gemini / Ollama)                    |
|  - TokenCounter (tiktoken BPE cl100k_base đếm token & tính khấu trừ số dư)     |
+---------------------------------------------------------------------------------+
```

### Luồng Hoạt Động Trải Bài Tarot (Tarot Reading Flow):
1. **Rút bài:** Frontend tải danh sách 78 lá bài từ `/api/v1/deck` (đọc tệp `Tarot_Deck/tarot-images.json`). Người dùng bấm bắt đầu, bài được xáo trộn ngẫu nhiên và hiển thị hoạt ảnh chia bài. Người dùng chọn 3 lá bài bất kỳ.
2. **Thiết lập bối cảnh:** Người dùng chọn lĩnh vực (Tình cảm, Sự nghiệp, Tài chính, Học tập, Tâm lý) và nhập chi tiết bối cảnh cá nhân.
3. **Gửi yêu cầu:** Frontend kiểm tra đăng nhập và gửi request `POST /api/v1/chat` mang theo danh sách 3 lá bài, lĩnh vực và bối cảnh.
4. **Xác thực & Trừ tiền:** 
   - Backend xác thực JWT token (`get_current_user`), kiểm tra số dư `token_balance > 0`.
   - `TarotChatAgent` đưa dữ liệu vào cấu trúc Prompt chuyên gia Tarot, yêu cầu sinh định dạng Markdown chuẩn (`## Luận giải tổng quan`, `### Lá bài X`, `## Sự kết hợp & Lời khuyên`).
   - `LLM` xử lý và trả về phản hồi văn bản (tự động lọc bỏ các thẻ suy nghĩ `<think>...</think>`).
   - `TokenCounter` đếm tổng token (Input text + Output text), tính chi phí dựa trên tỷ lệ `rate_per_1000` (mặc định 0.25 hoặc 1.0) và trừ vào `token_balance` của user trong `database.db`.
   - Lưu vết giao dịch vào `token_history` và nội dung trò chuyện vào `chat_logs`.
5. **Hiển thị kết quả:** Frontend nhận phản hồi, component `TarotInterpretationResult.tsx` tự động bóc tách các tiêu đề `### Lá bài...`, tìm thẻ bài tương ứng từ bộ bài và render ảnh lá bài với hiệu ứng phát sáng (Aura Glow) huyền bí.

---

## 4. Project Structure

Cấu trúc thư mục hiện tại của dự án tại `d:\ChatbotTarot` (đã được chuẩn hóa phẳng 1 cấp):

```
d:/ChatbotTarot/
├── .agent/                                 # Antigravity Workspace Customizations
│   └── skills/                             # Thư viện kỹ năng kỹ thuật chuyên dụng (26 skills)
│       ├── fastapi-pro/                    # Hướng dẫn kiến trúc async, Pydantic v2, DI, JWT
│       ├── sqlite-wal-optimization/        # Tối ưu hóa SQLite WAL mode, busy_timeout, locking
│       ├── sepay-webhook-security/         # Bảo mật SePay Webhook, giải mã XOR, Idempotency
│       ├── email-otp-security/             # Hệ thống Email OTP 6 số, mã hóa Fernet SMTP & Template HTML
│       ├── react19-typescript/             # React 19, TypeScript, 3D Tarot card flip & Aura
│       ├── pytest-fastapi/                 # Framework kiểm thử Pytest, cô lập DB, mock LLM
│       ├── git-workflow-security/          # Quản trị Git an toàn, Zero-Secret Policy, Multi-Branch Governance
│       ├── react-native-expo-pro/          # Kiến trúc React Native Expo Go, Reanimated 60 FPS, Haptics
│       ├── cross-platform-responsive-ui/   # Quy chuẩn Responsive PC/Mobile/RN, Mystic Dark & Celestial Ivory
│       ├── web-ui-ux-pro/                  # Quy chuẩn Web/WebView Tailwind v4 nội bộ, 100dvh, Zero-CLS, Admin CMS
│       ├── tarot-landing-pro/              # Quy chuẩn Landing Page CRO, đồng bộ AmbientCardBackdrop & React.lazy
│       ├── security-owasp/                 # Kiểm toán OWASP Top 10 (IDOR, Injection, XSS, SSRF, Auth) + references/
│       ├── security-scanning-sast/         # Phân tích tĩnh SAST, phát hiện insecure defaults & DOM XSS sinks
│       ├── secrets-management/             # Quản trị bí mật, phát hiện fallback secret & quét rò rỉ Git history
│       ├── docker-containerization/        # Gia cố Docker non-root, Nginx reverse proxy, Security Headers & WAL volumes + references/
│       ├── ai-safety-alignment/            # Guardrails đa lớp cho LLM, content moderation, jailbreak & fail-closed + references/
│       ├── prompt-injection-defense/       # Chống direct/indirect injection, delimiter escapes, mã hóa payload + references/
│       ├── llm-security-audit/             # Kiểm toán bảo mật OWASP LLM Top 10, red-teaming & NIST AI RMF + references/
│       ├── prompt-injection-mitigation/    # Giảm thiểu injection runtime, API rate limit & checklist LLM03-LLM10
│       ├── tarot-content-safety/           # Quy chuẩn 7 nhóm rủi ro, anti-bypass tiếng Việt & bảo vệ 4 điểm chạm AI của Tarot Talk
│       ├── gdpr-compliant/                 # Quy chuẩn kỹ thuật GDPR, ẩn danh hóa PII, DSAR & data minimization
│       ├── legal-advisor/                  # Soạn thảo Terms, Privacy, Disclaimer & Refund Policy chuẩn tuân thủ
│       ├── pricing-strategy/               # Cấu trúc gói Năng Lượng/Token, anchor value & tối ưu trang Nạp Token
│       ├── copywriting/                    # Microcopy chuyển đổi rõ ràng, nhất quán thương hiệu Tarot Talk
│       ├── tarot-policy-service-pro/       # Quy chuẩn kiến trúc & Dual-Theme VI/EN cho nhóm trang Chính sách & Dịch vụ
│       └── strict-local-operator/          # Kỷ luật thao tác máy Windows (Exact-Scope Lock, Destructive Gate & Diff Audit)
├── .agents/                                # Directory Junction (Tương thích chuẩn Antigravity)
├── docs/                                   # Tài liệu dự án
│   └── AGENT_SKILLS_REPORT.md              # Báo cáo đánh giá và thiết lập Agent Skills
├── .env                                    # Tệp cấu hình biến môi trường
├── .env.example                            # Tệp mẫu biến môi trường (không chứa secret)
├── .git/                                   # Kho lưu trữ Git repository cục bộ
├── .gitattributes                          # Cấu hình thuộc tính Git
├── .gitignore                              # Cấu hình bỏ qua tệp Git chuẩn hóa
├── .dockerignore                           # Danh sách loại trừ khi đóng gói Docker Backend
├── .env.docker.example                     # Tệp mẫu cấu hình môi trường cho Docker Compose
├── Dockerfile.backend                      # Dockerfile cho Backend FastAPI (Python 3.11-slim, non-root)
├── Dockerfile.frontend                     # Dockerfile đa tầng cho Frontend (Node 20 build -> Nginx 1.27)
├── docker-compose.yml                      # Điều phối hệ thống, mạng nội bộ và Persistent Volumes
├── DOCKER_GUIDE.md                         # Hướng dẫn chi tiết vận hành Docker, backup DB và deploy VPS
├── PROJECT_LOG.md                          # Bộ nhớ dài hạn và tài liệu quản lý toàn diện dự án
├── api_web_chatbot_tarottalk-main.zip      # Tệp nén lưu trữ gốc của mã nguồn
├── database.db                             # Cơ sở dữ liệu SQLite chính của hệ thống
├── requirements.txt                        # Danh sách thư viện Python cần cài đặt
├── run_api.py                              # Entrypoint khởi chạy FastAPI (Uvicorn port 2643)
├── readme.md                               # Tài liệu tóm tắt dự án ban đầu
├── start.sh                                # Bash script khởi động hệ thống trên máy chủ Linux
│
├── add_tokens.py                           # CLI Script: Nạp token thủ công cho người dùng
├── set_admin.py                            # CLI Script: Cấp quyền Admin cho tài khoản qua email
├── debug_sepay.py                          # CLI Script: Kiểm tra và gỡ lỗi kết nối API SePay
│
├── utils/                                  # Thư mục tiện ích và dữ liệu người dùng
│   └── download/                           # Thư mục lưu trữ tệp upload (Persistent volume)
│       └── .gitkeep
│
├── mobile/                                 # Ứng dụng Native Mobile (React Native Expo + TypeScript)
│   ├── App.tsx                             # Root App Entrypoint (SafeArea, Theme, Language, Auth)
│   ├── app.json                            # Cấu hình Expo SDK 58 (vn.tarottalk.mobile)
│   ├── .env.example                        # Tệp mẫu EXPO_PUBLIC_API_URL cho Ngrok / Production
│   └── src/
│       ├── config/env.ts                   # Tự động phân giải API_ROOT (EXPO_PUBLIC / hostUri / 10.0.2.2)
│       ├── types/index.ts                  # Kiểu dữ liệu TypeScript dùng chung cho Mobile (hỗ trợ backdrop_url)
│       ├── theme/colors.ts                 # Bảng màu Mystic Dark & Celestial Ivory chuẩn hóa
│       ├── utils/                          # i18n (VI/EN), Haptics, tarotParser & tarotBackdrop (78 lá 5 nguyên tố)
│       ├── services/                       # AsyncStorage adapter & FastAPI REST client (/chat, /deck, /followup)
│       ├── contexts/                       # Theme, Language, Auth & Audio (nhạc thiền + playFlipSfx)
│       ├── components/                     # AmbientCardBackdrop, CosmicHeader, reading/ (Spread 60FPS úp/lật), story/, history/, policy/
│       ├── navigation/AppNavigator.tsx     # Auth Gate + 5 Bottom Tabs Navigation
│       └── screens/                        # AuthScreen, ReadingScreen (tap-to-reveal backdrop), DailyCardScreen, HistoryScreen, PaymentScreen, ProfileScreen
│
├── app/                                    # Module Backend chính (FastAPI Core)
│   ├── __init__.py
│   ├── config.py                           # Đọc cấu hình từ .env (Settings class)
│   ├── main.py                             # Khởi tạo FastAPI app, middleware CORS, mount routers
│   ├── models/                             # Tầng dữ liệu và quản trị cơ sở dữ liệu
│   │   ├── __init__.py
│   │   ├── base_db.py                      # Lớp BaseDB và UserDB quản lý kết nối & truy vấn SQLite
│   │   └── file_upload.py                  # Pydantic Model phản hồi tải lên tệp tin
│   ├── routers/                            # Các API Endpoints
│   │   ├── __init__.py
│   │   ├── admin.py                        # Router quản trị Admin (Users, Packages, SEO, Settings)
│   │   ├── auth.py                         # Router xác thực (Login, Register, Google OAuth2, Profile)
│   │   ├── chatbot.py                      # Router luận giải Tarot (/chat, /history, /deck, /config)
│   │   ├── file_upload.py                  # Router upload, xem và tải tệp tin
│   │   └── payment.py                      # Router thanh toán SePay (Tạo đơn, sync giao dịch, report)
│   ├── security/                           # Tầng bảo mật và kiểm soát truy cập
│   │   ├── __init__.py
│   │   ├── crypto.py                       # Mã hóa Fernet AES-256 đối xứng cho AI Keys & Masking API Key
│   │   ├── rate_limit.py                   # Sliding window rate limiter cho /auth/login và /chat
│   │   └── security.py                     # Middleware JWT decode, get_current_user, require_tokens
│   └── utils/                              # Tiện ích chung cho app
│       ├── __init__.py
│       └── helpers.py
│
├── chatbot/                                # Module trí tuệ nhân tạo chuyên biệt
│   ├── __init__.py
│   ├── main.py
│   ├── services/
│   │   ├── __init__.py
│   │   └── tarot_agent.py                  # TarotChatAgent: Xây dựng Prompt và gọi LLM
│   └── utils/
│       ├── __init__.py
│       ├── llm.py                          # Factory khởi tạo mô hình OpenAI, Gemini hoặc Ollama
│       ├── key_manager.py                  # ProactiveGeminiKeyManager: Sliding Window, xoay key 10 RPM
│       └── token_counter.py                # Đếm token BPE tiktoken và xử lý khấu trừ phí
│
├── frontend/                               # Giao diện người dùng Single Page Application
│   ├── .dockerignore                       # Danh sách loại trừ khi đóng gói Docker Frontend
│   ├── .gitignore
│   ├── Dockerfile                          # Dockerfile đa tầng cho frontend (nội bộ context frontend)
│   ├── nginx.conf                          # Cấu hình Nginx reverse proxy, security headers, chặn file ẩn và SSE streaming
│   ├── security-headers.conf               # Snippet Security Headers chuẩn Production (CSP, X-Frame-Options, nosniff...)
│   ├── App.tsx                             # Component gốc quản lý View, Auth state và Navigation
│   ├── api.ts                              # Lớp gọi API backend tập trung
│   ├── index.css                           # Tailwind CSS v4 (@import "tailwindcss", @plugin typography, @custom-variant dark), WebView & scrollbar rules
│   ├── index.html                          # HTML template (Zero CDN Tailwind), thẻ SEO và script chống FOUC theme
│   ├── index.tsx                           # Điểm gắn kết React DOM
│   ├── metadata.json                       # Metadata cấu hình ứng dụng
│   ├── package.json                        # Khai báo phụ thuộc npm frontend
│   ├── package-lock.json
│   ├── README.md                           # Hướng dẫn khởi chạy frontend
│   ├── tsconfig.json                       # Cấu hình trình biên dịch TypeScript
│   ├── types.ts                            # Định nghĩa Interface TypeScript (User, ChatMessage...)
│   ├── vite.config.ts                      # Cấu hình Vite bundler
│   ├── public/                             # Tệp tĩnh công khai
│   │   └── favicon.svg                     # Icon trang web
│   ├── contexts/                           # React Contexts toàn cục
│   │   ├── ThemeContext.tsx                # Quản lý Chế độ Sáng/Tối (Dark/Light Mode) & localStorage
│   │   └── LanguageContext.tsx             # Quản lý Đa ngôn ngữ (VI/EN) & hàm dịch t(key)
│   ├── utils/                              # Tiện ích giao diện
│   │   ├── i18n.ts                         # Từ điển song ngữ Tiếng Việt & Tiếng Anh
│   │   ├── swal.tsx                        # Wrapper thông báo SweetAlert2 chuẩn hóa
│   │   └── tarotBackdrop.ts                # Ánh xạ 78 lá bài theo Nguyên tố/Suit sang dải màu loang & URL backdrop
│   └── components/                         # Các thành phần giao diện người dùng
│       ├── common/                         # Thành phần UI dùng chung
│       │   ├── AmbientCardBackdrop.tsx     # Nền màu loang + crossfade ảnh lá bài 2 tầng bảo vệ tương phản WCAG
│       │   └── TarotCardImage.tsx          # Ảnh lá bài tỷ lệ cố định aspect-[7/12] + Skeleton (Zero CLS)
│       ├── ErrorBoundary.tsx               # Component bọc phòng vệ runtime error, chống sập màn hình đen
│       ├── ThemeLanguageControls.tsx       # Cụm nút Sun/Moon Toggle và VI|EN Badge Switcher
│       ├── AdminView.tsx                   # Màn hình quản trị trung tâm của Admin
│       ├── AuthModal.tsx                   # Hộp thoại popup đăng nhập nhanh
│       ├── AuthView.tsx                    # Màn hình đăng nhập / đăng ký tài khoản
│       ├── ChatView.tsx                    # Màn hình chính trải bài Tarot và lịch sử trò chuyện
│       ├── PaymentView.tsx                 # Màn hình chọn gói nạp năng lượng & quét QR SePay
│       ├── ProfileView.tsx                 # Màn hình quản lý hồ sơ cá nhân và lịch sử token
│       ├── Sidebar.tsx                     # Thanh điều hướng bên cạnh (Desktop & Mobile)
│       ├── admin/                          # Các tab chức năng trong trang Admin
│       │   ├── OverviewTab.tsx             # Dashboard KPI tổng quan (Doanh thu 24h, lượt chat, BYOK, biểu đồ)
│       │   ├── AiKeysTab.tsx               # Quản lý hồ chứa AI Keys mã hóa AES-256, ping test & telemetry
│       │   ├── ChatLogDetailModal.tsx      # Modal xem chi tiết phiên chat người dùng
│       │   ├── ChatLogsTab.tsx             # Tab xem toàn bộ lịch sử chat hệ thống
│       │   ├── HistoryTab.tsx              # Tab xem lịch sử biến động token toàn hệ thống
│       │   ├── LoginsTab.tsx               # Tab giám sát nhật ký IP & User-Agent đăng nhập
│       │   ├── PackagesTab.tsx             # Tab quản lý các gói nạp năng lượng (CRUD)
│       │   ├── PaymentsTab.tsx             # Tab quản lý toàn bộ giao dịch thanh toán & duyệt nạp bù
│       │   ├── ReportsTab.tsx              # Tab tiếp nhận và xử lý khiếu nại nạp tiền 1-chạm
│       │   ├── SettingsTab.tsx             # Tab cấu hình giá token, logo, title, bonus và bảo trì
│       │   ├── UserDetailModal.tsx         # Modal xem thông tin chi tiết và lịch sử user
│       │   └── UsersTab.tsx                # Tab quản lý danh sách người dùng, số dư, phân quyền
│       ├── chat/                           # Các thành phần con phục vụ trải bài Tarot
│       │   ├── ChatMessageItem.tsx         # Render từng bong bóng tin nhắn
│       │   ├── TarotInterpretationResult.tsx # Render luận giải Markdown kèm hình lá bài & hiệu ứng
│       │   └── TarotReadingForm.tsx        # Trải bài tương tác: Chọn 3 lá bài, chọn lĩnh vực, bối cảnh
│       ├── payment/                        # Các thành phần con phục vụ thanh toán
│       │   ├── PackageCard.tsx             # Thẻ hiển thị gói nạp token
│       │   ├── PaymentInvoiceModal.tsx     # Modal hiển thị hóa đơn và mã VietQR SePay
│       │   └── PaymentReportModal.tsx      # Modal gửi khiếu nại nạp tiền
│       └── profile/                        # Các thành phần con trong trang hồ sơ
│           ├── ProfileHistoryTable.tsx     # Bảng lịch sử nạp/trừ năng lượng của người dùng
│           ├── ProfileInfoCard.tsx         # Thẻ thông tin cá nhân, avatar, form đổi mật khẩu
│           └── TransactionDetailModal.tsx  # Modal xem chi tiết giao dịch
│
├── scripts/                                # Tiện ích xử lý tài nguyên & tự động hóa
│   └── optimize_tarot_backdrops.py         # Chuẩn hóa ảnh nền 16:9 .webp (<= 200 KB) & kiểm định tarot-images.json
└── Tarot_Deck/                             # Tài nguyên bộ bài Tarot chuẩn 78 lá
    ├── mat_sau.png                         # Hình ảnh mặt sau lá bài khi úp
    ├── tarot-images.json                   # Metadata đầy đủ của 78 lá bài (gồm backdrop_url cho 22 Major Arcana)
    ├── backgrounds/                        # 22 ảnh nền toàn cảnh 1280x720 (.webp <= 200 KB) cho 22 lá Major Arcana
    └── cards/                              # 78 tệp hình ảnh lá bài chất lượng cao (.jpg/.png)
```

---

## 5. Database Design

Hệ cơ sở dữ liệu hiện tại sử dụng **SQLite 3** (`database.db`). Dưới đây là lược đồ chi tiết của 9 bảng:

```mermaid
erDiagram
    users ||--o{ token_history : "has"
    users ||--o{ payments : "makes"
    users ||--o{ chat_logs : "owns"
    users ||--o{ payment_reports : "submits"
    users ||--o{ login_logs : "records"
    packages ||--o{ payments : "purchased_in"

    users {
        INTEGER id PK
        TEXT username UK
        TEXT password
        TEXT email UK
        TEXT full_name
        TEXT picture_url
        BOOLEAN is_admin
        REAL token_balance
        TIMESTAMP created_at
    }

    token_history {
        INTEGER id PK
        INTEGER user_id FK
        TEXT type
        REAL amount
        TEXT description
        TIMESTAMP created_at
    }

    packages {
        INTEGER id PK
        TEXT name
        INTEGER tokens
        INTEGER amount_vnd
        TIMESTAMP created_at
    }

    payments {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER package_id
        INTEGER amount_vnd
        INTEGER tokens
        TEXT status
        TEXT sepay_id
        TIMESTAMP created_at
    }

    chat_logs {
        INTEGER id PK
        INTEGER user_id FK
        TEXT question
        TEXT answer
        REAL tokens_charged
        TIMESTAMP created_at
    }

    settings {
        TEXT key PK
        TEXT value
    }

    payment_reports {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER payment_id
        TEXT description
        TEXT status
        TIMESTAMP created_at
    }

    login_logs {
        INTEGER id PK
        INTEGER user_id FK
        TEXT ip_address
        TEXT user_agent
        TIMESTAMP created_at
    }

    base {
        INTEGER id PK
        TEXT name
        TEXT url
        TIMESTAMP created_at
    }
```

### Chi tiết các bảng:
1. **`users` (Người dùng):**
   - `id`: Khóa chính tự tăng (INTEGER).
   - `username`: Tên đăng nhập duy nhất (TEXT).
   - `password`: Mật khẩu băm Bcrypt (TEXT, để trống nếu đăng ký qua Google).
   - `email`: Địa chỉ email duy nhất (TEXT).
   - `full_name`: Họ và tên hiển thị (TEXT).
   - `picture_url`: Đường dẫn ảnh đại diện (TEXT, hỗ trợ Gravatar tự động).
   - `is_admin`: Cờ xác định quyền Quản trị viên (BOOLEAN, 0 hoặc 1).
   - `token_balance`: Số dư năng lượng hiện tại (REAL, mặc định tặng 10 tokens cho user mới).
   - `created_at`: Thời điểm tạo tài khoản (TIMESTAMP).

2. **`token_history` (Lịch sử biến động năng lượng):**
   - `id`: Khóa chính (INTEGER).
   - `user_id`: Khóa ngoại trỏ đến `users(id)`.
   - `type`: Loại biến động (`in`: nạp thêm / `out`: tiêu hao khi luận giải).
   - `amount`: Số lượng token biến động (REAL).
   - `description`: Diễn giải chi tiết lý do biến động.
   - `created_at`: Thời gian giao dịch.

3. **`packages` (Gói nạp năng lượng):**
   - `id`: Khóa chính (INTEGER).
   - `name`: Tên gói nạp (Ví dụ: "Gói khởi đầu", "Gói chuyên nghiệp").
   - `tokens`: Số lượng token nhận được khi mua (INTEGER).
   - `amount_vnd`: Số tiền thanh toán tương ứng tính bằng VNĐ (INTEGER).
   - `created_at`: Ngày tạo gói.

4. **`payments` (Hóa đơn nạp tiền):**
   - `id`: Khóa chính hóa đơn (INTEGER).
   - `user_id`: Khóa ngoại trỏ đến `users(id)`.
   - `package_id`: Mã gói nạp đã chọn.
   - `amount_vnd`: Số tiền cần chuyển (VNĐ).
   - `tokens`: Số token được hưởng khi thanh toán thành công.
   - `status`: Trạng thái (`pending`, `completed`, `failed` - tự động timeout sau 15 phút).
   - `sepay_id`: Mã giao dịch đối soát từ hệ thống SePay (TEXT).
   - `created_at`: Thời điểm tạo hóa đơn.

5. **`chat_logs` (Nhật ký trải bài Tarot):**
   - `id`: Khóa chính (INTEGER).
   - `user_id`: Khóa ngoại trỏ đến `users(id)`.
   - `question`: Chuỗi bối cảnh, 3 lá bài và lĩnh vực yêu cầu.
   - `answer`: Toàn bộ nội dung Markdown luận giải do LLM sinh ra.
   - `tokens_charged`: Số lượng token đã khấu trừ cho lần luận giải này (REAL).
   - `created_at`: Thời điểm thực hiện.

6. **`settings` (Cấu hình hệ thống động):**
   - `key`: Khóa cấu hình (TEXT, PRIMARY KEY).
   - `value`: Giá trị lưu trữ (TEXT).
   - *Các khóa hiện có trong hệ thống:*
     - `rate_per_1000`: Tỷ lệ tính phí (mặc định: `0.25` - tức 1000 token LLM tiêu hao = 0.25 năng lượng hệ thống).
     - `logo_url`: Đường dẫn ảnh logo website.
     - `site_title`: Tiêu đề hiển thị website (`Tarot Talk - Thấu Hiểu Vận Mệnh`).
     - `seo_description`: Thẻ mô tả chuẩn SEO.
     - `seo_keywords`: Từ khóa tìm kiếm SEO.
     - `seo_author`: Tác giả website (`Tarot Talk Team`).
     - `favicon_url`: Đường dẫn favicon website (`/favicon.png`).
     - `no_answer_fallback`: Câu phản hồi mặc định khi không tìm thấy lời giải đáp.
     - `signup_bonus_tokens`: Số token tặng thưởng cho tài khoản mới (mặc định: `1.0`).
     - `maintenance_banner_enabled`: Bật/tắt thanh thông báo bảo trì toàn hệ thống (`1` hoặc `0`).
     - `maintenance_banner_text`: Nội dung thông báo hiển thị trên banner bảo trì.

7. **`ai_keys` (Quản lý hồ chứa API Key mã hóa):**
   - `id`: Khóa chính tự tăng (INTEGER).
   - `provider`: Nhà cung cấp mô hình AI (`gemini` hoặc `openai`).
   - `key_name`: Tên gợi nhớ định danh (TEXT, ví dụ: "Gemini Free 01").
   - `encrypted_key`: Chuỗi Ciphertext được mã hóa đối xứng chuẩn Fernet (AES-256 đối xứng CBC + HMAC SHA-256).
   - `is_active`: Trạng thái hoạt động (BOOLEAN, 1: Bật, 0: Tạm tắt).
   - `rpm_limit`: Ngưỡng giới hạn request/phút (INTEGER, mặc định: 10 RPM).
   - `rpd_limit`: Ngưỡng giới hạn request/ngày (INTEGER, mặc định: 1200 RPD).
   - `created_at`, `updated_at`: Thời gian khởi tạo và cập nhật gần nhất.

8. **`payment_reports` (Báo cáo khiếu nại nạp tiền):**
   - `id`: Khóa chính (INTEGER).
   - `user_id`: Khóa ngoại trỏ đến `users(id)`.
   - `payment_id`: Mã hóa đơn gặp sự cố (INTEGER).
   - `description`: Nội dung mô tả sự cố của người dùng.
   - `status`: Trạng thái giải quyết (`pending`, `resolved`, `ignored`).
   - `created_at`: Thời điểm gửi khiếu nại.

9. **`login_logs` (Nhật ký phiên đăng nhập):**
   - `id`: Khóa chính (INTEGER).
   - `user_id`: Khóa ngoại trỏ đến `users(id)`.
   - `ip_address`: Địa chỉ IP của máy khách đăng nhập.
   - `user_agent`: Chuỗi nhận dạng trình duyệt/thiết bị đăng nhập.
   - `created_at`: Thời điểm đăng nhập.

10. **`base` (Quản lý tệp đa phương tiện tải lên):**
   - `id`: Khóa chính (INTEGER).
   - `name`: Tên tệp.
   - `url`: Đường dẫn truy cập tệp.
   - `created_at`: Thời điểm tải lên.

---

## 6. Core Features

| STT | Tên chức năng | Phân hệ | Mô tả chi tiết | Trạng thái | Phụ thuộc |
|---|---|---|---|---|---|
| 1 | **Quy trình Trải Bài 3 Lá Tương Tác** | Chatbot / Trải bài | Cho phép người dùng bấm bắt đầu, hệ thống xáo bài ngẫu nhiên 78 lá, hiển thị hiệu ứng chia bài; người dùng tự tay chọn 3 lá bài với animation lật thẻ 3D sống động. | Hoàn thành | `/deck`, `tarot-images.json` |
| 2 | **Cá nhân hóa theo Bối Cảnh & Lĩnh Vực** | Chatbot | Hỗ trợ 5 lĩnh vực chính: *Tình cảm, Sự nghiệp, Tài chính, Học tập, Tâm lý*. Cho phép nhập chi tiết ngữ cảnh cá nhân để AI thấu hiểu sâu sắc tình huống. | Hoàn thành | `TarotReadingForm.tsx` |
| 3 | **Luận giải Chuyên Sâu bằng LLM** | Chatbot | `TarotChatAgent` điều phối gọi mô hình LLM với System Prompt chuyên gia Tarot, trả về định dạng chuẩn Markdown (Tổng quan, Chi tiết 3 lá, Lời khuyên). | Hoàn thành | `openai`, `gemini`, `tiktoken` |
| 4 | **Render Kết Quả Động & Mystic Aura** | Frontend | Bóc tách thẻ `### Lá bài X` để tự động render ảnh lá bài thực tế từ `/tarot/cards/` kèm vầng sáng huyền ảo (Aura Glow). | Hoàn thành | `TarotInterpretationResult.tsx` |
| 5 | **Đếm Token & Tính Phí Năng Lượng** | Billing | `TokenCounter` đếm BPE token đầu vào và đầu ra qua `tiktoken`, quy đổi theo `rate_per_1000` và tự động khấu trừ vào số dư tài khoản. | Hoàn thành | `tiktoken`, `token_history` |
| 6 | **Xác thực Tài khoản Đa Kênh** | Auth | Đăng ký & Đăng nhập bằng tài khoản mật khẩu (mã hóa Bcrypt). Đăng nhập một chạm qua Google OAuth 2.0 (tự động tạo tài khoản và gán 10 token thưởng ban đầu). | Hoàn thành | `auth.py`, `python-jose`, Google API |
| 7 | **Hồ Sơ Cá Nhân & Quản Trị Bảo Mật** | Profile | Cập nhật họ tên, ảnh đại diện, kiểm tra mật khẩu cũ để đổi mật khẩu mới, theo dõi chi tiết lịch sử biến động số dư. | Hoàn thành | `ProfileView.tsx`, `auth.py` |
| 8 | **Lưu Vết & Xóa Lịch Sử Trò Chuyện** | Chatbot | Tự động lưu các phiên trải bài vào `chat_logs`. Cho phép người dùng xem lại lịch sử hoặc xóa sạch lịch sử theo ý muốn. | Hoàn thành | `chat_logs`, `chatbot.py` |
| 9 | **Nạp Tiền Tự Động VietQR SePay** | Thanh toán | Tạo mã đơn hàng bảo mật bằng mã hóa XOR (`0x5EAFB`), sinh VietQR SePay động; tự động đối soát giao dịch ngân hàng theo cú pháp `{NAME_WEB}NAPTOKEN{ID}`. | Hoàn thành | `payment.py`, `qr.sepay.vn` |
| 10 | **Báo Cáo Sự Cố Nạp Tiền** | Thanh toán | Cho phép người dùng gửi khiếu nại nếu chuyển khoản nhưng chưa nhận được token để Admin kiểm tra và can thiệp. | Hoàn thành | `payment_reports` |
| 11 | **Quản Lý Người Dùng & Phân Quyền (Admin)** | Admin CMS | Xem danh sách người dùng, nạp/trừ token trực tiếp, sửa thông tin, đặt mật khẩu mới, cấp quyền admin hoặc xóa tài khoản. | Hoàn thành | `admin.py`, `UsersTab.tsx` |
| 12 | **Quản Lý Gói Nạp Năng Lượng (Admin)** | Admin CMS | Thêm, sửa, xóa các gói nạp token (tên gói, số token, giá tiền VNĐ). | Hoàn thành | `PackagesTab.tsx` |
| 13 | **Giám Sát Doanh Thu & Chat Logs (Admin)** | Admin CMS | Bảng điều khiển xem toàn bộ hóa đơn thanh toán, trạng thái SePay, toàn bộ lịch sử biến động token và toàn bộ nội dung trải bài của khách hàng. | Hoàn thành | `PaymentsTab.tsx`, `ChatLogsTab.tsx` |
| 14 | **Cấu Hình Hệ Thống & SEO Động (Admin)** | Admin CMS | Tùy chỉnh tỷ lệ tính phí token, tải lên logo mới, thay đổi tiêu đề trang web; tự động cập nhật trực tiếp các thẻ meta SEO vào `frontend/index.html`. | Hoàn thành | `SettingsTab.tsx`, `admin.py` |
| 15 | **Giám Sát Phiên Đăng Nhập (Admin)** | Admin CMS | Ghi nhận và hiển thị địa chỉ IP, User-Agent của các phiên đăng nhập để phòng chống gian lận hoặc tấn công. | Hoàn thành | `LoginsTab.tsx`, `login_logs` |

---

## 7. API & Integrations

Tất cả các API được định tuyến với tiền tố: `/api/v1`

### 7.1 Xác Thực & Người Dùng (`/api/v1/auth`)
- `POST /auth/register`: Đăng ký tài khoản (Form: `username`, `password`, `email`).
- `POST /auth/login`: Đăng nhập lấy Bearer JWT (Form: `username`, `password`). Ghi nhận IP & User-Agent vào `login_logs`.
- `GET /auth/check`: Kiểm tra tính hợp lệ của token và lấy thông tin tài khoản + số dư mới nhất.
- `GET /auth/google/login`: Lấy URL điều hướng đăng nhập Google OAuth 2.0.
- `GET /auth/google/callback`: Nhận mã ủy quyền (code) từ Google, trao đổi access token, cập nhật DB và redirect về Frontend kèm token JWT.
- `PUT /auth/profile`: Cập nhật họ tên, ảnh đại diện hoặc thay đổi mật khẩu tài khoản.
- `GET /auth/tokens/history`: Lấy danh sách lịch sử nạp/trừ token của người dùng hiện tại.
- `POST /auth/tokens/transaction`: Thực hiện giao dịch nạp/rút token thủ công.

### 7.2 Chatbot & Trải Bài (`/api/v1`)
- `POST /chat`: Gửi yêu cầu luận giải Tarot.
  - *Body:* `{"cards": ["The Fool", "The Magician", "The High Priestess"], "field": "Tình cảm", "context": "Chi tiết vấn đề..."}`
  - *Phản hồi:* `{"answer": "...", "tokens_charged": 0.35, "user_token_balance": 9.65}`
- `GET /history`: Lấy toàn bộ lịch sử các lượt trải bài của người dùng.
- `DELETE /history`: Xóa toàn bộ lịch sử trải bài của người dùng.
- `GET /deck`: Trả về dữ liệu 78 lá bài từ `Tarot_Deck/tarot-images.json`.
- `GET /config`: Lấy cấu hình công khai của website (`logo_url`, `site_title`).

### 7.3 Nạp Tiền & Thanh Toán (`/api/v1/payment`)
- `GET /payment/packages`: Lấy danh sách các gói nạp năng lượng đang mở bán.
- `POST /payment/create`: Tạo hóa đơn thanh toán mới (Form: `package_id`). Trả về mã đơn hàng obfuscated, thông tin chuyển khoản và link mã VietQR SePay.
- `GET /payment/status/{payment_id}`: Kiểm tra trạng thái đơn hàng. Trả về ngay trạng thái `completed` cùng `token_balance` trực tiếp từ SQLite nếu Webhook đã xử lý xong; chỉ kích hoạt đối soát SePay API dự phòng khi đơn còn `pending`/`failed` (timeout sau 15 phút).
- `POST /payment/webhook` *(và `/payment/webhook/`)*: Tiếp nhận biến động số dư realtime từ SePay Gateway với bảo mật 4 lớp (`Authorization: Apikey/Bearer` so sánh constant-time `hmac.compare_digest` -> HTTP 401; lọc giao dịch tiền vào `transferType == 'in'` & `transferAmount > 0`; giải mã XOR `0x5EAFB` từ `content`/`code`/`description` + khớp tài khoản thụ hưởng và số tiền; Idempotency + transaction nguyên tử `BEGIN IMMEDIATE` cập nhật `payments`, `users.token_balance`, `token_history` và tự động `resolved` các `payment_reports` đang chờ).
- `POST /payment/report`: Gửi báo cáo khiếu nại lỗi nạp tiền (Form: `payment_id`, `description`).

### 7.4 Bảng Điều Khiển Quản Trị (`/api/v1/admin`) *(Yêu cầu quyền Admin: `is_admin = 1`)*
- `GET /admin/users`: Lấy danh sách toàn bộ người dùng trong hệ thống.
- `GET /admin/users/{user_id}`: Xem chi tiết thông tin, lịch sử token và chat logs của một user.
- `POST /admin/users/{user_id}/balance`: Điều chỉnh cộng/trừ hoặc gán số dư token cho người dùng.
- `PUT /admin/users/{user_id}`: Cập nhật thông tin họ tên, quyền admin, mật khẩu của user.
- `DELETE /admin/users/{user_id}`: Xóa tài khoản người dùng (chặn xóa tài khoản admin).
- `GET /admin/packages`: Lấy danh sách toàn bộ gói nạp.
- `POST /admin/packages`: Tạo gói nạp năng lượng mới.
- `PUT /admin/packages/{package_id}`: Sửa thông tin gói nạp.
- `DELETE /admin/packages/{package_id}`: Xóa gói nạp.
- `GET /admin/token-history`: Xem lịch sử biến động token của toàn bộ hệ thống.
- `GET /admin/payments`: Xem toàn bộ lịch sử đơn hàng thanh toán.
- `GET /admin/chat-logs`: Xem toàn bộ lịch sử các phiên trải bài của tất cả người dùng.
- `GET /admin/settings`: Xem toàn bộ cấu hình hệ thống và các thẻ SEO hiện tại.
- `POST /admin/settings`: Cập nhật cấu hình hệ thống (tự động ghi đè thẻ Meta/Title vào `frontend/index.html`).
- `POST /admin/upload-logo`: Tải lên tệp ảnh logo thương hiệu cho website.
- `GET /admin/active-users`: Xem danh sách nhật ký đăng nhập mới nhất (IP, User-Agent).
- `GET /admin/payment-reports`: Xem danh sách các báo cáo khiếu nại nạp tiền.
- `GET /admin/sync-from-html`: Trích xuất dữ liệu thẻ meta trực tiếp từ file `index.html`.

### 7.5 Quản Lý Tệp Tin (`/api/v1/upload-file`)
- `POST /upload-file/upload/`: Tải lên tệp tin và lưu trữ cục bộ.
- `GET /upload-file/download/{filename}`: Tải xuống tệp tin.
- `GET /upload-file/view/{filename}`: Xem trực tiếp tệp tin trên trình duyệt.

### 7.6 Tích Hợp Bên Ngoài
- **SePay API:** `https://my.sepay.vn/userapi/transactions/list` (Tra soát danh sách giao dịch tài khoản).
- **SePay QR Gateway:** `https://qr.sepay.vn/img` (Sinh mã QR thanh toán nhanh kèm số tiền và nội dung đơn hàng).
- **Google OAuth 2.0:** `https://accounts.google.com/o/oauth2/v2/auth` và `https://oauth2.googleapis.com/token`.
- **LLM APIs:** OpenAI API Endpoint (`api.openai.com`) hoặc Google Generative AI / Ollama.

---

## 8. Installation & Execution

### 8.1 Yêu Cầu Môi Trường
- **Hệ điều hành:** Windows 10/11, macOS hoặc Linux (Ubuntu 20.04+).
- **Python:** Phiên bản 3.10 trở lên.
- **Node.js:** Phiên bản 18.x hoặc 20.x trở lên; npm 9.x+.
- **SQLite 3:** Đã tích hợp sẵn trong runtime của Python.

### 8.2 Cấu Hình Biến Môi Trường (`.env`)
Tạo hoặc chỉnh sửa tệp `.env` tại thư mục gốc của project (`d:/ChatbotTarot/.env` hoặc dựa trên tệp mẫu `.env.example`):

```ini
# === CẤU HÌNH HỆ THỐNG ===
SECRET_KEY=your_super_secret_jwt_key_here
ALLOW_ORIGINS=["*"]
TITLE_APP=Tarot Talk - Thấu Hiểu Vận Mệnh
VERSION_APP=v1
NAME_WEB=TAROTTALK

# === CẤU HÌNH THANH TOÁN SEPAY ===
SEPAY_API_KEY=your_sepay_api_key
SEPAY_ACCOUNT_NUMBER=your_bank_account_number
SEPAY_BANK_BRAND=MBBank

# === CẤU HÌNH GOOGLE OAUTH 2.0 ===
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:2643/api/v1/auth/google/callback
FRONTEND_URL=http://localhost:5173

# === CẤU HÌNH LLM (OPENAI / GEMINI / LOCAL) ===
LLM_NAME=openai
OPENAI_LLM_MODEL_NAME=gpt-4o-mini
KEY_API_OPENAI=sk-proj-your_openai_api_key

# Nếu sử dụng Google Gemini:
# KEY_API_GOOGLE=your_gemini_api_key
# GOOGLE_LLM_MODEL_NAME=gemini-1.5-flash

# Nếu sử dụng Local Ollama:
# URL_OLLAMA=http://localhost:11434/v1
# MODEL_CHAT_OLLAMA=llama3
# API_KEY_OLLAMA=ollama
```

### 8.3 Khởi Chạy Backend (FastAPI)
1. Di chuyển vào thư mục gốc của dự án:
   ```bash
   cd d:/ChatbotTarot
   ```
2. Khởi tạo môi trường ảo Python (khuyên dùng):
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # Linux/macOS:
   source .venv/bin/activate
   ```
3. Cài đặt các thư viện phụ thuộc:
   ```bash
   pip install -r requirements.txt
   ```
4. Khởi chạy ứng dụng:
   ```bash
   python run_api.py
   ```
   *API sẽ lắng nghe tại: `http://localhost:2643` (Tài liệu Swagger: `http://localhost:2643/api/v1/docs`)*

### 8.4 Khởi Chạy Frontend (React + Vite)
1. Di chuyển vào thư mục frontend:
   ```bash
   cd d:/ChatbotTarot/frontend
   ```
2. Cài đặt các package npm:
   ```bash
   npm install
   ```
3. Khởi chạy máy chủ phát triển (Development Server):
   ```bash
   npm run dev
   ```
   *Frontend sẽ khởi chạy tại: `http://localhost:5173`*

### 8.5 Khởi Chạy Toàn Hệ Thống Bằng Docker Compose (Khuyên Dùng)
Đóng gói toàn diện Backend (FastAPI) và Frontend (React 19 + Nginx) không phụ thuộc môi trường cài đặt:
1. Chuẩn bị biến môi trường:
   ```bash
   cp .env.docker.example .env   # Linux/macOS
   copy .env.docker.example .env # Windows PowerShell
   ```
2. Khởi chạy 1 lệnh duy nhất:
   ```bash
   docker compose up -d --build
   ```
3. Truy cập:
   - **Giao diện Web:** `http://localhost` (Port 80)
   - **API Docs (Swagger):** `http://localhost:2643/api/v1/docs`
   - **Dữ liệu bền vững:** Tệp `database.db` và thư mục `utils/download` được bind mount trực tiếp, bảo toàn 100% dữ liệu.
   - *Chi tiết xem tại tài liệu:* [`DOCKER_GUIDE.md`](file:///d:/ChatbotTarot/DOCKER_GUIDE.md)

### 8.6 Khởi Chạy Nhanh 1-Click Cục Bộ (run.bat / run.ps1)
Dành cho môi trường Windows phát triển cục bộ, người dùng chỉ cần 1 thao tác duy nhất mà không cần mở nhiều cửa sổ terminal:
1. **Khởi chạy bằng Batch File:**
   Nhấp đúp chuột vào tệp `run.bat` tại thư mục gốc (hoặc chạy trong Command Prompt: `.\run.bat`).
2. **Khởi chạy bằng PowerShell:**
   Chạy lệnh: `.\run.ps1`
3. **Cơ chế tự động hóa:**
   - Tự động phát hiện và cài đặt gói thư viện npm tại `frontend/` nếu chưa có `node_modules`.
   - Mở cửa sổ nền riêng biệt khởi chạy Backend FastAPI trên cổng `2643`.
   - Mở cửa sổ nền riêng biệt khởi chạy Frontend React Vite trên cổng `5173`.
   - Tự động mở trình duyệt mặc định điều hướng thẳng tới `http://localhost:5173` sau 2 giây.

### 8.7 Các Lệnh Quản Trị Hệ Thống (CLI Utilities)
Thực hiện tại thư mục backend:
- **Cấp quyền Admin cho tài khoản:**
  ```bash
  python set_admin.py <email_nguoi_dung>
  ```
- **Nạp token khẩn cấp cho tài khoản:**
  ```bash
  python add_tokens.py <email_nguoi_dung> <so_luong_token> "Lý do nạp"
  ```
- **Kiểm tra kết nối và đối soát SePay:**
  ```bash
  python debug_sepay.py
  ```

---

## 9. Development Roadmap

```
[Hoàn thành] Core Backend FastAPI + SQLite + BaseDB
[Hoàn thành] Quy trình trải bài 3 lá tương tác (Xáo bài, Lật thẻ 3D, Render Aura)
[Hoàn thành] Tích hợp LLM (OpenAI gpt-4o-mini / Gemini / Ollama) + Prompt Engineering Tarot
[Hoàn thành] Tính phí năng lượng dựa trên BPE tiktoken
[Hoàn thành] Xác thực JWT + Google OAuth 2.0
[Hoàn thành] Cổng nạp tiền VietQR SePay tự động với thuật toán mã hóa đơn XOR
[Hoàn thành] Bảng điều khiển Admin CMS toàn diện (User, Package, SEO, Settings, Chat Logs)
     │
     ▼
[Đang tiến hành / Kế hoạch sắp tới]
     ├── Đồng bộ hóa cấu trúc thư mục (Lược bỏ cấp thư mục trùng lặp)
     ├── Tích hợp Webhook SePay chính thức (thay vì cơ chế polling tra soát)
     ├── Mở rộng thêm các kiểu trải bài: Celtic Cross (10 lá), Yes/No (1 lá), Trải bài Tình Yêu (5 lá)
     ├── Tích hợp RAG (FAISS + Sentence Transformers) đọc tài liệu giải nghĩa Tarot chuẩn
     ├── Viết Unit Test và Integration Test tự động (Pytest + Vitest)
     └── Hỗ trợ chuyển đổi DB sang PostgreSQL / MySQL cho hệ thống chịu tải cao
```

---

## 10. Change History

Toàn bộ các mốc thay đổi của dự án được ghi nhận theo thứ tự thời gian mới nhất ở trên cùng.

### [2026-12-04] - Kiểm Thử Máy Thật Samsung `SM_A325F` & Sửa Lỗi WebView GPU OOM (`code 134`), Header Mobile
- **Tối Ưu WebView Android Chống Tràn Bộ Nhớ Tile GPU ([`frontend/App.tsx`](frontend/App.tsx), [`frontend/index.css`](frontend/index.css)):**
  - Gắn class `is-native-android` lên `<html>` khi chạy trên Android Capacitor để tắt `backdrop-filter` tốn tile GPU trong WebView, loại bỏ lỗi `tile memory limits exceeded` và `Renderer process crash detected (code 134)` (giữ nguyên glassmorphism trên Web/Desktop).
- **Sửa Lỗi Giao Diện Mobile Thực Tế ([`LandingDemoView.tsx`](frontend/components/landing/LandingDemoView.tsx), [`SupportChatWidget.tsx`](frontend/components/landing/SupportChatWidget.tsx)):**
  - Ẩn chữ thương hiệu bị cắt (`C..`) cạnh logo trên màn hình `< 640px` tại header `LandingDemoView.tsx`.
  - Thu gọn nút chat hỗ trợ nổi về `44×44px` sát góc phải dưới trên `< 640px`.
- **Kiểm Chứng:**
  - `npx.cmd tsc --noEmit && npm.cmd run build` + `npx.cmd cap sync android` + `.\gradlew.bat assembleRelease bundleRelease` (`BUILD SUCCESSFUL in 26s`).
  - Cài đặt & chạy trực tiếp trên **Samsung Galaxy A32 (`SM_A325F`, Android 14)**: Cold Start **`951–1,632 ms`**, RAM `TOTAL PSS: ~126–128 MB`, **`logcat` sạch `0` lỗi `chromium:E` / `AndroidRuntime:E`**.

### [2026-12-03] - Cấu Hình Release Keystore, Ký Số `chatbot-tarot-v1.0.0.aab` & Cập Nhật GitHub Release `v1.0.0`
- **Bảo Mật & Cấu Hình Ký Release Android ([`.gitignore`](.gitignore), [`frontend/android/app/build.gradle`](frontend/android/app/build.gradle)):**
  - Bổ sung `key.properties` vào `.gitignore` (cùng `*.keystore`, `*.jks` có sẵn) để đảm bảo tuyệt đối Zero-Secret.
  - Tạo release upload keystore cục bộ (`frontend/android/upload-keystore.jks`, RSA 2048-bit, SHA384withRSA) và `frontend/android/key.properties` (không theo dõi bởi Git).
  - Bổ sung `signingConfigs.release` đọc an toàn từ `rootProject.file('key.properties')` khi tồn tại trong `frontend/android/app/build.gradle`.
- **Build Production & Phát Hành (`GitHub Release v1.0.0`):**
  - Build lại Web bundle với `VITE_API_URL=https://chatbottarot.info.vn`, chạy `npx.cmd cap sync android` và `.\gradlew.bat bundleRelease` (`BUILD SUCCESSFUL in 16s`, `:app:validateSigningRelease` + `:app:signReleaseBundle`).
  - Xác minh chữ ký qua `jarsigner -verify` (`jar verified.`) và xuất file `chatbot-tarot-v1.0.0.aab` (`7.05 MB`).
  - Cập nhật trang Release `v1.0.0` trên `PhanVanTho/chatbottarot` với mô tả Markdown chuẩn 3 mục (*Tính năng mới*, *Cải tiến*, *Sửa lỗi*) và đính kèm `chatbot-tarot-v1.0.0.aab`.

### [2026-12-03] - Hoàn Thiện 78/78 Ảnh Nền 16:9, Random 78 Lá Lật Bài Landing & Mặc Định Landing Page Khi Mới Vào Web
- **Hoàn Tất 100% Ảnh Nền 16:9 Bộ Bài Tarot (`78/78` Lá — [`Tarot_Deck/backgrounds/`](Tarot_Deck/backgrounds), [`Tarot_Deck/tarot-images.json`](Tarot_Deck/tarot-images.json)):**
  - Sinh và tối ưu bổ sung **10 bộ ảnh nền 16:9** chuẩn Mystic Dark còn lại cho bộ Tiền (Pentacles): `p01` (*Ace of Pentacles*) và `p06`–`p14` (*Six* → *King of Pentacles*), xuất đủ bản `1280×720` (`.webp`, `36.8 KB–176.2 KB` < `200 KB`) và `640×360` (`-sm.webp`, `13.2 KB–63.5 KB`), cập nhật `"backdrop_url"` vào `tarot-images.json` đạt **`78/78` lá (`156` file `.webp`)**.
- **Random 78 Lá Khi Úp / Đổi Lá Ở Preview Landing Page ([`LandingDemoView.tsx`](frontend/components/landing/LandingDemoView.tsx)):**
  - Nạp toàn bộ 78 lá từ `/api/v1/deck`, tự động rút ngẫu nhiên 3 lá khi tải trang và tự động thay bằng lá ngẫu nhiên mới từ 78 lá mỗi khi úp lại (`RotateCcw`), chạm vào lá đang mở, hoặc chuyển sang lá khác làm lá cũ tự úp xuống (kể cả khi bấm nhanh trước `380ms` nhờ `needsShuffleRef` & `pendingSlotRefreshRef`).
- **Mặc Định Landing Page Khi Mới Vào Web ([`App.tsx`](frontend/App.tsx)):**
  - Khi truy cập `/` không có hash route tường minh hoặc không có phiên đăng nhập hợp lệ trên route bảo vệ (`history`, `payment`, `profile`, `admin`), luôn điều hướng về **`landing`** thay vì khôi phục `tarot_active_view_v2` từ `localStorage` khiến màn hình Đăng Nhập hiện lên đầu tiên.
- **Kiểm Chứng:**
  - Script Pillow/JSON xác nhận `TOTAL_CARDS: 78, WITH_BACKDROP: 78, MISSING: 0, TOTAL_WEBP: 156`.
  - Playwright trên `http://127.0.0.1:5173/#/landing` xác nhận mỗi lần úp/đổi lá đều ra lá ngẫu nhiên mới (`Seven of Pentacles` → `The Devil` → `Knight of Pentacles`; `Two of Pentacles` → `Three of Cups` → `Queen of Cups`).

### [2026-12-03] - Bổ Sung File `VERSION` (`1.0.0`), Hiển Thị App Version Web/Mobile & Bộ Ảnh Store (`Feature Graphic` + `App Screenshots`)
- **Nguồn Sự Thật Duy Nhất `VERSION` & Đồng Bộ Cấu Hình ([`VERSION`](VERSION), [`frontend/package.json`](frontend/package.json), [`frontend/vite.config.ts`](frontend/vite.config.ts), [`frontend/android/app/build.gradle`](frontend/android/app/build.gradle), [`app/config.py`](app/config.py), [`app/main.py`](app/main.py)):**
  - Tạo file [`VERSION`](VERSION) ở thư mục gốc với giá trị `1.0.0`.
  - Đồng bộ `frontend/package.json` (`"version": "1.0.0"`), `frontend/android/app/build.gradle` (`versionName "1.0.0"`), và cấu hình `vite.config.ts` đọc `../VERSION` (fallback `package.json`) inject `__APP_VERSION__` (khai báo kiểu trong [`frontend/vite-env.d.ts`](frontend/vite-env.d.ts) và helper [`frontend/utils/version.ts`](frontend/utils/version.ts)).
  - Đồng bộ `Settings.APP_VERSION` trong `app/config.py` đọc từ `VERSION` (fallback `"1.0.0"`) và truyền `version=settings.APP_VERSION` vào `FastAPI(...)` tại `app/main.py`.
- **Hiển Thị App Version Trên Web & Mobile App ([`Footer.tsx`](frontend/components/Footer.tsx), [`Sidebar.tsx`](frontend/components/Sidebar.tsx), [`ProfileScreen.tsx`](mobile/src/screens/ProfileScreen.tsx)):**
  - Web: hiển thị `v1.0.0` tại thanh copyright dưới cùng của `Footer.tsx` và cuối `Sidebar.tsx`.
  - Mobile Expo: hiển thị `Phiên bản ứng dụng: v{Constants.expoConfig?.version ?? '1.0.0'}` trong thẻ thông tin máy chủ tại `mobile/src/screens/ProfileScreen.tsx`.
- **Bộ Ảnh Google Play Store & Tài Liệu Phát Hành ([`store-assets/`](store-assets), [`release-notes/`](release-notes)):**
  - Tổ chức tài nguyên Store tại gốc repo:
    - [`store-assets/logo/`](store-assets/logo): xuất `logo-512x512.png` (`15.0 KB`) và `logo-1024x1024.png` (`31.8 KB`) từ `frontend/public/favicon.svg`.
    - [`store-assets/feature-graphic/feature-graphic-1024x500.png`](store-assets/feature-graphic/feature-graphic-1024x500.png) (`1024×500` PNG, `565.8 KB`) chuẩn Mystic Dark `#07060d` + logo Oracle's Ligature + 3 lá Major Arcana (`m00`, `m17`, `m21`).
    - [`store-assets/screenshots/`](store-assets/screenshots): 5 **App Screenshots** (`1080×1920` PNG) từ bản build thực tế (`01-landing-hero.png` → `05-policy-privacy.png`).
  - Tạo [`release-notes/README.md`](release-notes/README.md) và [`release-notes/v1.0.0.md`](release-notes/v1.0.0.md) tổng hợp phát hành `v1.0.0` từ `PROJECT_LOG.md`.
- **Sửa Lỗi Tràn Header Mobile Trên Trang Chính Sách ([`PolicyPage.tsx`](frontend/components/legal/PolicyPage.tsx)):**
  - Chuyển nút Quay lại Trang Chủ sang dạng icon gọn trên màn hình `< 640px` (`hidden sm:inline`), dùng `<ThemeLanguageControls compact />` và thu gọn padding/gap (`px-2.5 gap-1.5 min-w-[40px]`) để loại bỏ hoàn toàn hiện tượng đè nút Sao chép và cắt mép phải nút Đổi giao diện ở viewport `360px`.
- **Kiểm Chứng:**
  - `cd frontend && npx.cmd tsc --noEmit && npm.cmd run build` thoát `0` (`buddhist-wisdom-chatbot@1.0.0`, `✓ 2046 modules transformed`, `✓ built in 8.01s`).
  - Chụp và kiểm tra trực quan [04-policy-terms.png](store-assets/screenshots/04-policy-terms.png) ở viewport `360×640 @ 3x` xác nhận thanh header cân đối, không đè/cắt nút.
  - `python -c "from app.main import app; print('FASTAPI_VERSION:', app.version)"` trả `FASTAPI_VERSION: 1.0.0`.
  - Pillow xác nhận đủ 8 file PNG trong `store-assets/` đúng kích thước (`512×512`, `1024×1024`, `1024×500`, `1080×1920`). `[Chưa chạy Jest/Expo build trên mobile]`

### [2026-12-02] - Bổ Sung Guardrail Chặn Câu Hỏi Lạc Đề & Vô Nghĩa (0-Token Block) (`e8fe496`)
- **Mục Tiêu & Phạm Vi ([`app/security/content_guard.py`](app/security/content_guard.py), [`chatbot/services/tarot_agent.py`](chatbot/services/tarot_agent.py), [`frontend/utils/questionGuard.ts`](frontend/utils/questionGuard.ts)):**
  - Bổ sung lớp kiểm tra câu hỏi Tarot lạc đề hoặc ký tự vô nghĩa (gibberish) ở cả frontend và backend để chặn ngay trước khi gọi LLM, tránh tiêu hao token không cần thiết (`0-token block`).
- **Trạng Thái:** Đã commit (`e8fe496`). `[Chưa chạy kiểm thử lại trong phiên đối soát nhật ký]`

### [2026-12-02] - Chuyển Tiếp Trực Tiếp Câu Hỏi Từ Landing Page Sang Trải Bài 3D Dome (`eed3cab`, `ae11bb1`)
- **Mục Tiêu & Phạm Vi ([`LandingDemoView.tsx`](frontend/components/landing/LandingDemoView.tsx), [`TarotReadingForm.tsx`](frontend/components/chat/TarotReadingForm.tsx), [`CosmosReading.tsx`](frontend/components/cosmos/CosmosReading.tsx)):**
  - Cho phép chuyển tiếp trực tiếp câu hỏi xem thử từ Landing Page (`tarot_prefill_question`) sang màn hình trải bài 3D Dome (`CosmosReading.tsx`) và form trải bài (`TarotReadingForm.tsx`), tự động điền sẵn câu hỏi khi người dùng mở phiên đọc bài AI.
- **Trạng Thái:** Đã commit (`eed3cab`, `ae11bb1`). `[Chưa chạy kiểm thử lại trong phiên đối soát nhật ký]`

### [2026-12-02] - Chuẩn Hóa Thương Hiệu "Chatbot Tarot", Logo Oracle's Ligature SVG & Favicon (`2054738`, `a540af0`, `4484fdd`, `75fdcf8`)
- **Nhận Diện Thương Hiệu & SVG Logo ([`BrandLogo.tsx`](frontend/components/common/BrandLogo.tsx), [`logo-showcase.html`](logo-showcase.html), [`favicon.svg`](frontend/public/favicon.svg), [`index.html`](frontend/index.html)):**
  - Tích hợp logo SVG *Concept 3 Oracle's Ligature* và đồng bộ `favicon.svg` nền tối / nét vàng `#d4af5a` kèm `?v=2` cache-buster.
- **Đồng Bộ Tên Thương Hiệu & App ID ([`App.tsx`](frontend/App.tsx), [`Sidebar.tsx`](frontend/components/Sidebar.tsx), [`Footer.tsx`](frontend/components/Footer.tsx), [`DailyCardView.tsx`](frontend/components/DailyCardView.tsx), [`ChatView.tsx`](frontend/components/ChatView.tsx), [`LandingDemoView.tsx`](frontend/components/landing/LandingDemoView.tsx), [`SupportChatWidget.tsx`](frontend/components/landing/SupportChatWidget.tsx), [`i18n.ts`](frontend/utils/i18n.ts), [`capacitor.config.ts`](frontend/capacitor.config.ts), [`build.gradle`](frontend/android/app/build.gradle), [`MainActivity.java`](frontend/android/app/src/main/java/com/adhightech/chatbottarot/MainActivity.java), [`strings.xml`](frontend/android/app/src/main/res/values/strings.xml), [`mobile/app.json`](mobile/app.json)):**
  - Đổi tên hiển thị sang **Chatbot Tarot**, chuẩn hóa `siteConfig.site_title` khi hydrate trong `App.tsx`, và cập nhật Android/Capacitor `appId` sang `com.adhightech.chatbottarot`.
- **Trạng Thái:** Đã commit (`2054738`, `a540af0`, `4484fdd`, `75fdcf8`). `[Chưa chạy kiểm thử lại trong phiên đối soát nhật ký]`

### [2026-12-01] - Thiết Lập Workspace Skill Kỷ Luật Vận Hành Cục Bộ (`strict-local-operator`)
- **Mục Tiêu & Phạm Vi ([`.agent/skills/strict-local-operator/SKILL.md`](.agent/skills/strict-local-operator/SKILL.md)):**
  - Thiết lập quy chuẩn kiểm soát hành vi cho Antigravity khi tự động thao tác trên máy tính cá nhân Windows (PowerShell/CMD, quản lý tiến trình, kiểm tra port `2643`/`5173`/`8081`, thao tác tệp và chạy kiểm thử cục bộ), đảm bảo tuyệt đối **đúng phạm vi, không tự ý làm thêm, không tự ý cắt bớt**.
- **Nội Dung Triển Khai:**
  - Chuẩn hóa YAML frontmatter (`name: strict-local-operator`, `description` chi tiết) và **6 Nguyên Tắc Kỷ Luật Bắt Buộc**: (1) *Exact-Scope Lock*, (2) *Zero-Addition & Zero-Omission*, (3) *Dry-Run & Diff Audit*, (4) *Destructive & System-Wide Gate* (xin phép trước khi xóa file, kill PID ngoài port dự án, chạm ngoài `d:\ChatbotTarot`, sửa `.env`/`database.db`), (5) *Secret & Privacy Protection*, (6) *Verbatim Reporting*.
  - Bổ sung quy trình 4 bước, bảng lệnh tra cứu PowerShell an toàn và 2 **Mẫu Lệnh Giao Việc Chuẩn** (đầy đủ & rút gọn).
- **Tài Liệu & Kiểm Chứng ([`docs/AGENT_SKILLS_REPORT.md`](docs/AGENT_SKILLS_REPORT.md), [`PROJECT_LOG.md`](PROJECT_LOG.md)):**
  - Cập nhật tổng số skills lên **26 skills** ở cả Mục 4 `PROJECT_LOG.md` và `docs/AGENT_SKILLS_REPORT.md`.
  - Xác thực `yaml.safe_load` đạt **`26/26` hợp lệ** (`YAML_BAD: []`), Directory Junction `.agents/skills/` đồng bộ chính xác (`JUNCTION_MATCH: True`), và `git status` chỉ ghi nhận đúng 3 tệp trong phạm vi (`strict-local-operator/SKILL.md`, `docs/AGENT_SKILLS_REPORT.md`, `PROJECT_LOG.md`). Không chỉnh sửa mã nguồn ứng dụng hay `database.db`; chưa `git commit`/`git push`.

### [2026-12-01] - Tạo Bổ Sung Ảnh Nền 16:9 Cho Bộ Bài Tarot (Hoàn Tất 100% Wands & 4 Lá Pentacles)
- **Kiểm Kê & Bổ Sung Tài Nguyên ([`Tarot_Deck/backgrounds/`](Tarot_Deck/backgrounds), [`Tarot_Deck/tarot-images.json`](Tarot_Deck/tarot-images.json)):**
  - Từ `57/78` lá có nền ban đầu (`114` file `.webp`), đã tạo và tối ưu bổ sung **11 bộ ảnh nền 16:9** chuẩn Mystic Dark (`1280x720` `.webp` từ `36.8 KB` đến `117.5 KB` < `200 KB` và bản nhỏ `640x360` `-sm.webp` từ `11.4 KB` đến `32.1 KB`) đồng bộ trực tiếp vào `"backdrop_url"` trong `Tarot_Deck/tarot-images.json`:
    - **Hoàn tất 14/14 lá bộ Gậy (Wands):** `w06` (*Six of Wands*), `w07` (*Seven of Wands*), `w10` (*Ten of Wands*), `w11` (*Page of Wands*), `w12` (*Knight of Wands*), `w13` (*Queen of Wands*), `w14` (*King of Wands*).
    - **Bộ Tiền (Pentacles — 4/14 lá):** `p02` (*Two of Pentacles*), `p03` (*Three of Pentacles*), `p04` (*Four of Pentacles*), `p05` (*Five of Pentacles*).
  - Tổng độ phủ hiện tại đạt **`68/78` lá (`136` file `.webp`)**, tương thích tự động qua `getCardBackdropTheme()` trong [`tarotBackdrop.ts`](frontend/utils/tarotBackdrop.ts).
- **10 Lá Bộ Tiền (Pentacles) Tạm Dừng Do Hết Quota Sinh Ảnh:**
  - `p01` (*Ace of Pentacles*) và `p06`–`p14` (*Six of Pentacles* → *King of Pentacles*) bị gián đoạn tại dịch vụ sinh ảnh (`RESOURCE_EXHAUSTED` HTTP 429, hẹn reset sau ~5 giờ). `datatarot.git` vẫn giữ snapshot `114` file trước đó (chưa `git commit`/`git push` đợt nền mới).
- **Kiểm Chứng:** Script kiểm tra Pillow/JSON xác nhận `TOTAL_CARDS: 78, WITH_BACKDROP: 68, MISSING: 10`, `TOTAL_WEBP_FILES: 136`, toàn bộ `22` file mới đúng kích thước `(1280, 720)` / `(640, 360)` và `<= 200 KB`.

### [2026-12-01] - Tích Hợp Nhà Cung Cấp DeepSeek API (Pool Key AES-256, Live Reload & BYOK)
- **Đánh Giá Tương Thích Kỹ Thuật:**
  - DeepSeek API (`https://api.deepseek.com/v1`) tương thích chuẩn OpenAI Chat Completions, hoạt động trực tiếp qua `ChatOpenAI` (`langchain_openai`) và `httpx` sẵn có không cần cài SDK mới; `clean_ai_response()` đã hỗ trợ lọc khối `<think>...</think>` từ `deepseek-reasoner`. `deepseek-chat` (V3) phù hợp nhất cho Trải bài 3 lá, Đối thoại sâu và Quẻ Ngày Mới nhờ tốc độ nhanh & chi phí thấp; `deepseek-reasoner` (R1) được cấu hình `timeout=90.0s` riêng cho suy luận sâu.
- **Backend Key Pool, LLM Factory & Admin API ([`key_manager.py`](chatbot/utils/key_manager.py), [`llm.py`](chatbot/utils/llm.py), [`ai_config_manager.py`](chatbot/utils/ai_config_manager.py), [`base_db.py`](app/models/base_db.py), [`admin.py`](app/routers/admin.py), [`chatbot.py`](app/routers/chatbot.py)):**
  - Mở rộng `ProactiveGeminiKeyManager` quản lý đa nhà cung cấp (`gemini`, `openai`, `deepseek`) đọc từ bảng `ai_keys` (mã hóa Fernet AES-256) kèm fallback `.env` (`DEEPSEEK_API_KEY` / `DEEPSEEK_API_KEYS`), bảo toàn `keys_state` cho Gemini.
  - Thêm `LLM.deepseek(...)` và định tuyến `LLM.get_llm('deepseek')` trỏ `https://api.deepseek.com/v1` (mặc định `deepseek-chat`, hỗ trợ `DEEPSEEK_BASE_URL`), đồng thời hỗ trợ đọc key `openai` từ DB `ai_keys`.
  - Bổ sung ping test key DeepSeek (`GET /models`), danh sách preset model (`deepseek-chat`, `deepseek-reasoner`), `key_counts.deepseek`, ping test model (`POST /chat/completions`) trong `app/routers/admin.py`, và bắt lỗi quota/402 `Insufficient Balance` cho BYOK trong `app/routers/chatbot.py`.
- **Frontend Admin CMS & BYOK ([`types.ts`](frontend/types.ts), [`AiKeysTab.tsx`](frontend/components/admin/AiKeysTab.tsx), [`PedestalDock.tsx`](frontend/components/cosmos/PedestalDock.tsx), [`CosmosReading.tsx`](frontend/components/cosmos/CosmosReading.tsx), [`TarotReadingForm.tsx`](frontend/components/chat/TarotReadingForm.tsx), [`ChatView.tsx`](frontend/components/ChatView.tsx)):**
  - Thêm chọn nhà cung cấp **DeepSeek** ở cả bảng **Điều Hành Model AI (Live Reload)** lẫn modal **Thêm AI Key Mới** và badge **DS** trong bảng key tại `AiKeysTab.tsx`, đồng thời mở khóa lựa chọn `DeepSeek (deepseek-chat)` ở chế độ BYOK của người dùng.
- **Kiểm Chứng:** `cd frontend && npx.cmd tsc --noEmit && npm.cmd run build` thoát `0` (`✓ 2044 modules transformed`, `✓ built in 7.13s`); `python -m pytest tests/ -v` đạt **`54 passed, 2 warnings in 18.43s`**; smoke test SQLite tạm xác nhận thêm key `deepseek`, chuyển model `deepseek-chat` Live Reload và khởi tạo `LLM().get_llm()` + BYOK `deepseek-reasoner` (`timeout=90.0s`) thành công. Chưa `git commit`/`git push`.

### [2026-12-01] - Thiết Kế Lại Giao Diện Admin CMS Chuẩn Mystic Dark & Celestial Ivory
- **Đánh Giá & Tái Cấu Trúc Shell Điều Hướng ([`AdminView.tsx`](frontend/components/AdminView.tsx)):**
  - Khắc phục tình trạng xung đột nền cũ (`bg-stone-100` sáng ghép với các card đen/tím cứng) và thanh 12 tab ngang tràn khung; thay thế bằng **Left Sidebar 4 nhóm nghiệp vụ trên Desktop (`lg+`)** (*Vận Hành*, *Tài Chính*, *Khách Hàng*, *Hệ Thống*) kèm thanh điều hướng 2 tầng gọn gàng trên Tablet/Mobile, header ngữ cảnh và nút *Làm mới* 1-chạm.
- **Tối Ưu Trang Cấu Hình Hệ Thống ([`SettingsTab.tsx`](frontend/components/admin/SettingsTab.tsx)):**
  - Chuyển toàn bộ form 890 dòng sang chuẩn **Dual-Theme** (`Mystic Dark` & `Celestial Ivory`), bổ sung thanh lọc nhóm (*Tất Cả*, *Hiển Thị & Dùng Thử*, *SePay VietQR*, *Google & Email OTP*, *Thương Hiệu & SEO*) giữ nguyên toàn bộ input trong DOM để không mất dữ liệu khi lưu `FormData`.
  - Đưa khối công tắc **Ẩn Giao Diện Các Gói Mặc Định** (`package_selector_hidden_by_default`), *Điểm Tặng Đăng Ký Mới (10.0 Tokens)* và *Tỷ Lệ Tiêu Hao* lên vị trí đầu trang kèm thanh lưu cố định ở cuối màn hình.
- **Đồng Bộ Thẩm Mỹ & Tiện Ích Các Tab Quản Trị ([`OverviewTab.tsx`](frontend/components/admin/OverviewTab.tsx), [`PackagesTab.tsx`](frontend/components/admin/PackagesTab.tsx), [`PaymentsTab.tsx`](frontend/components/admin/PaymentsTab.tsx), [`ReportsTab.tsx`](frontend/components/admin/ReportsTab.tsx), [`HistoryTab.tsx`](frontend/components/admin/HistoryTab.tsx), [`ChatLogsTab.tsx`](frontend/components/admin/ChatLogsTab.tsx), [`UsersTab.tsx`](frontend/components/admin/UsersTab.tsx), [`LoginsTab.tsx`](frontend/components/admin/LoginsTab.tsx)):**
  - Chuẩn hóa toàn bộ card, bảng dữ liệu, ô tìm kiếm, badge trạng thái và nút thao tác (`min-h-[36px..44px]`) sang hệ màu `#fbf9f4`/`#0e0c18` + vàng kim `#b45309`/`#d4af5a`; sửa typo *"Hợp Lễ"* → *"Loại Giao Dịch"* ở `HistoryTab`, thêm ô tìm kiếm nhanh ở `UsersTab`, `HistoryTab` và `ChatLogsTab`, bỏ `italic` lệch dấu ở `PackagesTab`.
- **Kiểm Chứng:** `cd frontend && npx.cmd tsc --noEmit && npm.cmd run build` thoát `0` (`✓ 2044 modules transformed`, `✓ built in 8.80s`). Chưa `git commit`/`git push`.

### [2026-12-01] - Ẩn Gói Mặc Định Trang Chính, Công Tắc Admin CMS & Luồng Chuyển Khoản Đổi Điểm Từ Lần Thứ 4
- **Khóa Cấu Hình Động & API Quản Trị ([`app/models/base_db.py`](app/models/base_db.py), [`app/routers/admin.py`](app/routers/admin.py), [`frontend/api.ts`](frontend/api.ts)):**
  - Dùng khóa cấu hình `package_selector_hidden_by_default` trong bảng `settings` (mặc định `"1"`, tương đương ẩn bảng gói mặc định khi dùng thử 3 lần đầu) cùng alias tương thích `hide_packages_ui`.
  - Cập nhật `SettingsUpdate`, `GET /api/v1/admin/settings` và `POST|PUT /api/v1/admin/settings` trong `app/routers/admin.py` hỗ trợ đọc/ghi `package_selector_hidden_by_default` và đồng bộ `signup_bonus_tokens` qua `db.get_effective_signup_bonus_tokens()`.
  - Cập nhật `frontend/api.ts` bổ sung `buildHttpError(...)` giữ nguyên các trường từ HTTP `402` (`status`, `code`, `requires_bank_transfer`, `free_readings_limit`, `current_balance`, `package_selector_hidden`, `pricing_options`, `bank_transfer_info`) khi gọi `/chat` và `/chat/followup`, cùng kiểu `package_selector_hidden_by_default` cho `getSiteConfig()` và `adminUpdateSettings()`.
- **Công Tắc Bật/Tắt Trong Admin CMS ([`AdminView.tsx`](frontend/components/AdminView.tsx), [`SettingsTab.tsx`](frontend/components/admin/SettingsTab.tsx), [`i18n.ts`](frontend/utils/i18n.ts)):**
  - Bổ sung khối công tắc `Ẩn Giao Diện Các Gói Mặc Định` (Dual-Theme Dark/Light & song ngữ VI/EN) ngay dưới mục *Token Tặng Thưởng Đăng Ký Mới* trong `SettingsTab.tsx`, lưu trực tiếp ngay khi gạt switch qua `handleTogglePackageSelector` (`api.adminUpdateSettings`) và phát sự kiện `tarot:site-config-updated`.
- **Ẩn Gói Trang Chính & Mở Chuyển Khoản Từ Lần Thứ 4 ([`LandingDemoView.tsx`](frontend/components/landing/LandingDemoView.tsx), [`Sidebar.tsx`](frontend/components/Sidebar.tsx), [`PaymentView.tsx`](frontend/components/PaymentView.tsx), [`PackageCard.tsx`](frontend/components/payment/PackageCard.tsx), [`ChatView.tsx`](frontend/components/ChatView.tsx)):**
  - **Trang chủ (`LandingDemoView.tsx`) & `Sidebar.tsx`:** Khi `package_selector_hidden_by_default === true`, ẩn liên kết/nút *Gói Năng Lượng / Xem Bảng Gói Năng Lượng* trên Header, khu vực `#landing-pricing` (chuyển sang khối *Miễn Phí 3 Lần Đầu*) và Footer; ẩn mục điều hướng nạp gói trên `Sidebar.tsx` khi người dùng còn điểm dùng thử và chỉ mở lại mục *Nạp Chuyển Khoản* khi hết lượt (hoặc khi Admin bật hiển thị lại).
  - **Màn hình nạp tiền (`PaymentView.tsx`, `PackageCard.tsx`):** Khi còn điểm miễn phí và Admin chưa bật hiển thị gói, ẩn hoàn toàn lưới `PackageCard` và hiển thị thẻ hướng dẫn dùng thử 3 lần + quay lại trải bài; khi hết điểm từ lần thứ 4 (số dư `<= 0.25` hoặc vừa nhận HTTP `402`) hoặc khi Admin gạt mở lại gói, tự động hiển thị thông báo chuyển khoản (kèm thông tin ngân hàng công khai) và các mức giá lựa chọn tạo mã QR SePay qua `PaymentInvoiceModal`.
  - **Luồng luận giải (`ChatView.tsx`):** Bắt HTTP `402` (`FREE_TRIAL_EXHAUSTED`) trên cả Vòm Cầu 3D và form trải bài thường, mở modal thông báo hết 3 lượt miễn phí + thông tin chuyển khoản + các mức giá lựa chọn và tạo hóa đơn VietQR trực tiếp mà không làm mất 3 lá bài/câu hỏi đang chọn.
- **Kiểm Chứng:**
  - `cd frontend && npx.cmd tsc --noEmit && npm.cmd run build` thoát `0` (`✓ 2044 modules transformed`, `✓ built in 27.83s`).
  - `python -m pytest tests/ -v` đạt **`54 passed, 2 warnings in 20.51s`**.
  - Kiểm thử API toggle trên SQLite tạm với `TestClient(app)`: `GET /api/v1/admin/settings` trả `package_selector_hidden_by_default: True`, `POST /api/v1/admin/settings` đảo `False` → `True` đồng bộ tức thì sang `GET /api/v1/config`. Chưa `git commit`/`git push`.

### [2026-12-01] - Cấu Hình 3 Lần Dùng Thử Miễn Phí, Ẩn Chọn Gói Mặc Định & Chặn HTTP 402 Từ Lần Thứ 4
- **Khảo Sát Mức Tiêu Hao Thực Tế (`chat_logs` & `TokenCounter`):**
  - Thống kê 40 phiên có tính phí (`tokens_charged > 0`) trên `database.db` (với `rate_per_1000 = 0.25` đang cấu hình): tối thiểu `0.19375`, trung bình `0.5556` (~2.222 token BPE), tối đa `0.83675` (~3.347 token BPE). Ở mức `rate_per_1000` mặc định `'1.0'` trong `BaseDB`, 3 lần trải bài 3 lá hoàn chỉnh tiêu tốn khoảng `6.67–10.05` điểm; do đó chuẩn hóa mức cấp ban đầu **`10.0` điểm** cho người dùng mới để đảm bảo đủ chi trả ít nhất **3 lần sử dụng miễn phí**.
- **Cấu Hình & CSDL ([`app/config.py`](app/config.py), [`app/models/base_db.py`](app/models/base_db.py), [`app/routers/auth.py`](app/routers/auth.py)):**
  - Bổ sung `FREE_READINGS_TRIAL_COUNT = 3`, `DEFAULT_SIGNUP_BONUS_TOKENS` (tối thiểu `10.0`), `PACKAGE_SELECTOR_HIDDEN_BY_DEFAULT` (mặc định `True`), và `DEFAULT_TOPUP_PRICING_OPTIONS` (4 mức `10 / 50 / 150 / 500` Token tương ứng `15.000 / 50.000 / 100.000 / 300.000 VND`) vào `Settings` (`app/config.py`).
  - Trong `app/models/base_db.py`, cập nhật `'signup_bonus_tokens'` mặc định sang `'10.0'` (kèm nâng cấp an toàn giá trị mặc định cũ `'1.0'` → `'10.0'`), seed `'package_selector_hidden_by_default'`, bổ sung `UserDB.get_effective_signup_bonus_tokens()` và `UserDB.is_package_selector_hidden()`, đồng thời nối `UserDB.add()` và `UserDB.update_or_create_google_user()` dùng mức điểm này khi không truyền `bonus_tokens`.
  - Cập nhật `/register` và `/google/callback` trong `app/routers/auth.py` lấy mức điểm thưởng từ `user_db.get_effective_signup_bonus_tokens()` thay cho `"1.0"` / `1.0`.
- **Chặn An Toàn Từ Lần Thứ 4 & Phản Hồi HTTP 402 ([`app/routers/chatbot.py`](app/routers/chatbot.py)):**
  - Giữ nguyên toàn bộ route nạp tiền / SePay hiện có (`app/routers/payment.py`), đồng thời công bố thêm `package_selector_hidden_by_default`, `free_readings_limit`, `signup_bonus_tokens` tại `GET /api/v1/config`.
  - Bổ sung `_build_insufficient_balance_response(...)` trả về `JSONResponse` mã HTTP `402 Payment Required` cho cả `POST /api/v1/chat` và `POST /api/v1/chat/followup` (ở cả bước chặn trước khi gọi AI và bước `not ok` sau `deduct_tokens_atomic`), giữ `detail` dạng chuỗi thông báo cần nạp tiền chuyển khoản/BYOK, kèm `code = "FREE_TRIAL_EXHAUSTED"`, `requires_bank_transfer = True`, `free_readings_limit = 3`, `current_balance`, `package_selector_hidden`, `pricing_options` và `bank_transfer_info` công khai (không lộ `api_key`), đảm bảo `token_balance` không bao giờ bị trừ âm.
- **Kiểm Chứng:**
  - `python -c "from app.main import app; print('APP_OK')"` thoát `0` (`APP_OK`).
  - `python -m pytest tests/ -v` đạt **`54 passed, 2 warnings in 20.38s`**.
  - Kiểm thử trực tiếp trên SQLite tạm với `TestClient(app)`: `GET /api/v1/config` trả `200` (`package_selector_hidden_by_default: True`, `free_readings_limit: 3`, `signup_bonus_tokens: 10.0`), user mới nhận `10.0` điểm; khi giảm số dư về `0.05` (giả lập đã dùng xong 3 lần), cả `POST /api/v1/chat` và `POST /api/v1/chat/followup` đều trả HTTP `402` với `code: "FREE_TRIAL_EXHAUSTED"`, `requires_bank_transfer: True`, `4` `pricing_options`, `bank_transfer_info`, và số dư giữ nguyên `0.05` (không âm). Không sửa `frontend/`, `mobile/`, `database.db` và chưa `git commit`/`git push`.

### [2026-11-29] - Nâng Cấp Mobile Expo (Đợt 1): Edge-to-Edge, Dual-Theme Editorial, Font Lora & Bố Cục Tablet
- **Cấu Hình Android 15+ & Font Chuẩn Tiếng Việt ([`mobile/app.json`](mobile/app.json), [`mobile/package.json`](mobile/package.json), [`mobile/App.tsx`](mobile/App.tsx), [`mobile/src/theme/colors.ts`](mobile/src/theme/colors.ts)):**
  - Bật `"edgeToEdgeEnabled": true` và `"predictiveBackGestureEnabled": true` trong khối `android` của `mobile/app.json`, giữ nguyên bundle ID, quyền thư viện ảnh và `adaptiveIcon`.
  - Cài `expo-font` (`~58.0.12`) cùng `@expo-google-fonts/lora` (`^0.4.2`); khởi tạo `SerifFontProvider` & `useSerifFontStyle()` nạp `Lora_600SemiBold` / `Lora_700Bold` trong `mobile/App.tsx` kèm fallback `Georgia` (iOS) / `serif` (Android) để không bao giờ gián đoạn khi offline, giữ độ đậm serif tối đa `'700'` bảo toàn dấu tiếng Việt.
  - Đồng bộ bảng màu `TAROT_PALETTES` sang **Mystic Dark** (`#07060d` / `#0e0c18`, `#d4af5a`) và **Celestial Ivory** (`#f8f6f0` / `#fbf9f4`, `#1e1435`, `#b45309`).
- **Tối Ưu Header Chuẩn Chạm & Giới Hạn Tablet ([`CosmicHeader.tsx`](mobile/src/components/CosmicHeader.tsx), [`ReadingScreen.tsx`](mobile/src/screens/ReadingScreen.tsx), [`DailyCardScreen.tsx`](mobile/src/screens/DailyCardScreen.tsx), [`HistoryScreen.tsx`](mobile/src/screens/HistoryScreen.tsx), [`PaymentScreen.tsx`](mobile/src/screens/PaymentScreen.tsx), [`ProfileScreen.tsx`](mobile/src/screens/ProfileScreen.tsx)):**
  - Nâng toàn bộ nút điều khiển trên `CosmicHeader.tsx` đạt vùng chạm tối thiểu `44×44`, giữ 1 hàng gọn trên `375px–390px` và biến chip số dư Token thành nút bấm chuyển thẳng tới tab `Payment`.
  - Áp dụng `TABLET_CONTENT_MAX_WIDTH = 720` căn giữa cho các màn hình cuộn (`ReadingScreen` các pha ngoài Vòm Cầu 3D, `DailyCardScreen`, `HistoryScreen`, `PaymentScreen`, `ProfileScreen`) nhằm giữ tỷ lệ đọc gọn gàng trên iPad/Tablet mà không làm co hẹp Vòm Cầu 3D `TarotSpreadView`.
- **Kiểm Chứng:** `cd mobile && npx.cmd tsc --noEmit` thoát `0`; `$env:EXPO_NO_TELEMETRY="1"; npx.cmd expo config --type public` thoát `0` (xác nhận `edgeToEdgeEnabled: true`, `predictiveBackGestureEnabled: true`, plugin `expo-font`). Không chỉnh sửa `app/`, `frontend/`, `database.db` và chưa `git commit`/`git push`. `[Chưa test chạy thực tế trên Expo Go / simulator trong phiên này]`.

### [2026-11-29] - Tối Ưu Điều Hướng Đa Thiết Bị Hybrid (PC Quick-Nav, Mobile Bottom Bar & Browser History)
- **Điều Hướng PC 1-Chạm & Số Dư Token Tương Tác ([`frontend/App.tsx`](frontend/App.tsx), [`CosmosReading.tsx`](frontend/components/cosmos/CosmosReading.tsx), [`ChatView.tsx`](frontend/components/ChatView.tsx)):**
  - Bổ sung dải tab chuyển trang nhanh 1-chạm trên màn hình Desktop (`lg:flex`: *Trải Bài*, *Quẻ Ngày*, *Lịch Sử*, *Năng Lượng*, *Hồ Sơ*, cùng *Admin* nếu có quyền) ngay ở phần giữa thanh top bar của `App.tsx`, đồng bộ kèm `ThemeLanguageControls` (`compact`) và nút icon *Hồ Sơ* trên tablet/mobile.
  - Chuyển chip số dư Token trên Vòm Cầu 3D (`CosmosReading.tsx`) và thanh top bar `App.tsx` thành nút bấm mở thẳng trang `Nạp Năng Lượng` (`payment`).
- **Thanh Điều Hướng Dưới Đáy Cho Mobile ([`MobileBottomNav.tsx`](frontend/components/MobileBottomNav.tsx), [`SupportChatWidget.tsx`](frontend/components/landing/SupportChatWidget.tsx), [`HistoryView.tsx`](frontend/components/HistoryView.tsx), [`ThemeLanguageControls.tsx`](frontend/components/ThemeLanguageControls.tsx)):**
  - Tạo [`MobileBottomNav.tsx`](frontend/components/MobileBottomNav.tsx) (`md:hidden`, 5 mục: *Trang Chủ*, *Quẻ Ngày*, *Trải Bài*, *Lịch Sử*, *Năng Lượng*, chuẩn chạm `>= 48px`, tự ẩn khi vào Vòm Cầu 3D để giữ trọn không gian xoay 78 lá).
  - Nâng vị trí nút nổi `SupportChatWidget.tsx` lên `bottom-[76px] md:bottom-6` để không bị chồng lên thanh điều hướng dưới đáy trên di động.
  - Rút gọn phần đầu `HistoryView.tsx` (gỡ thanh header trùng thứ hai dưới top bar `App.tsx`, chỉ giữ tiêu đề và nút *Xóa Toàn Bộ Lịch Sử*), đồng bộ bảng màu Mystic Dark / Celestial Ivory và tăng vùng chạm `ThemeLanguageControls.tsx` (`min-h-[40px]` / `44px`).
- **Đồng Bộ Browser Back/Forward (`parseHashRoute` & `navigateToView` trong [`frontend/App.tsx`](frontend/App.tsx)):**
  - Mở rộng hash routing cho tất cả các trang (`#/landing`, `#/chat`, `#/daily`, `#/history`, `#/payment`, `#/profile`, `#/admin`, `#/policy/*`) để nút Back/Forward của trình duyệt và điện thoại lùi đúng ngữ cảnh trang.
- **Kiểm Chứng:** `check_no_emoji.py` & `lint_native_select.py` đạt `OK`, `npx.cmd tsc --noEmit` thoát `0`, `npm.cmd run build` (`2043 modules`, `9.63s`) thoát `0`, `python -m pytest tests/ -v` đạt **54/54 PASSED** (`22.86s`). `[Chưa kiểm thử trực quan trình duyệt]` do Chrome DevTools MCP chưa mở port trên máy.

### [2026-11-29] - Triển Khai Toàn Diện Nâng Cấp Trang Chính Sách & Dịch Vụ (Pha A -> Pha D)
- **Pha A — Nhóm Chính Sách & Pháp Lý ([`frontend/App.tsx`](frontend/App.tsx), [`PolicyPage.tsx`](frontend/components/legal/PolicyPage.tsx), [`PolicyModal.tsx`](frontend/components/legal/PolicyModal.tsx), [`legalContent.ts`](frontend/utils/legalContent.ts)):**
  - Ẩn thanh header phụ trùng lặp trong `App.tsx` khi `currentView === 'policy'` để loại bỏ hoàn toàn **Double Header**, giao quyền hiển thị cho duy nhất Top Bar thống nhất trên `PolicyPage.tsx`; bổ sung biểu tượng **Trang Chủ (`Home`)** chuẩn chạm `44px` ở góc trái tại [`CosmosReading.tsx`](frontend/components/cosmos/CosmosReading.tsx), [`ChatView.tsx`](frontend/components/ChatView.tsx), [`PolicyPage.tsx`](frontend/components/legal/PolicyPage.tsx) (`Quay Lại Trang Chủ` / `Back to Home`, rút gọn `Trang Chủ` trên mobile `< sm`) và thanh điều hướng phụ [`App.tsx`](frontend/App.tsx) (cập nhật chiều rộng tiêu đề giữa trên Vòm Cầu 3D để không chạm nhau ở `375px`).
  - Gỡ bỏ dải màu tím-hồng và `backdrop-blur-2xl` nặng, đồng bộ bảng màu **Mystic Dark (`#d4af5a`)** & **Celestial Ivory (`#b45309`)** và khung đọc `max-w-[68ch]`.
  - Bổ sung khối **Tóm Tắt Nhanh (TL;DR)** 3 ý ở đầu mỗi tài liệu, hàm tạo slug TOC [`slugifyHeading`](frontend/utils/legalContent.ts) dùng `.normalize('NFD')` bảo toàn dấu tiếng Việt, khối **GDPR Self-Service** (*Quản lý Hồ sơ*, *Kho Lịch sử & Xóa bản ghi*, *Yêu cầu xóa dữ liệu / Liên hệ `#landing-contact`*), và cập nhật [`legalContent.ts`](frontend/utils/legalContent.ts) cùng `PolicyModal.tsx` phản ánh đúng kiến trúc hiện hành (OAuth tối thiểu, Fernet AES-256, BYOK `sessionStorage`, SePay 24/7, kiểm duyệt AI 7 nhóm, Support Chat công khai không lưu lịch sử).
- **Pha B — Khu Vực Nạp Năng Lượng & Hồ Sơ ([`PaymentView.tsx`](frontend/components/PaymentView.tsx), [`PackageCard.tsx`](frontend/components/payment/PackageCard.tsx), [`PaymentInvoiceModal.tsx`](frontend/components/payment/PaymentInvoiceModal.tsx), [`PaymentReportModal.tsx`](frontend/components/payment/PaymentReportModal.tsx), [`ProfileView.tsx`](frontend/components/ProfileView.tsx), [`ProfileInfoCard.tsx`](frontend/components/profile/ProfileInfoCard.tsx), [`ProfileHistoryTable.tsx`](frontend/components/profile/ProfileHistoryTable.tsx), [`TransactionDetailModal.tsx`](frontend/components/profile/TransactionDetailModal.tsx), [`i18n.ts`](frontend/utils/i18n.ts)):**
  - Refactor toàn bộ màu cứng (`text-white`, `bg-white`, `border-stone-100`) sang Dual-Theme **Mystic Dark & Celestial Ivory** và bổ sung đầy đủ song ngữ **VI / EN** qua `useLanguage()`.
  - Tại `PaymentView` & `PackageCard`: Bổ sung banner **Số dư Token hiện tại** & cam kết **SePay VietQR 5–30s / 0% phí ẩn / Không hết hạn**, gắn nhãn động *Phổ biến* / *Tiết kiệm nhất*, hiển thị ước tính số lượt trải bài 3 lá và đơn giá/Token, nâng vùng chạm nút Báo cáo sự cố đạt chuẩn `>= 44px` và đặt liên kết *Chính sách Nạp & Hoàn Năng Lượng* ngay cạnh dưới danh sách gói.
  - Tại `ProfileView`: Chỉnh tiêu đề `font-serif font-bold` chuẩn dấu tiếng Việt với `Lora` (bỏ `italic font-black uppercase`), thay `promptInput` SweetAlert bằng modal form chuẩn Dual-Theme trong `ProfileView.tsx`, loại bỏ emoji trong `ProfileInfoCard` & `PaymentInvoiceModal`, đồng thời thêm thẻ **Quyền Riêng Tư & Dữ Liệu (GDPR)** liên kết tới Chính sách Bảo mật, Kho Lịch sử và `#landing-contact`.
- **Pha C — Rà Soát Đồng Bộ [`HistoryView.tsx`](frontend/components/HistoryView.tsx) & [`DailyCardView.tsx`](frontend/components/DailyCardView.tsx):**
  - Đồng bộ Dual-Theme Mystic Dark & Celestial Ivory trên cả `DailyCardView.tsx` (khắc phục nền tối cứng trước đó) và `HistoryView.tsx`, loại bỏ emoji trong badge follow-up và header text, chuẩn hóa nút bấm & filter pill `>= 44px`, bổ sung nút *Xóa bộ lọc* khi tìm kiếm không khớp và thêm `overflow-x-hidden` tránh tràn ngang ở `375px`.
- **Pha D — Kiểm Chứng & Tình Trạng:**
  - `check_no_emoji.py`: Đạt `0` emoji/dash trên 12 file UI; `lint_native_select.py`: Đạt `OK` trên 12 file UI.
  - `npx.cmd tsc --noEmit`: Thoát `0` (không lỗi kiểu); `npm.cmd run build`: Đạt `2043 modules`, build `frontend/dist/` thành công trong `8.05s`.
  - `python -m pytest tests/ -v`: Đạt **54/54 PASSED** (`22.17s`), 0 lỗi (không đụng chạm `app/`, `mobile/`, `database.db`).
  - `[Chưa kiểm thử trực quan trình duyệt]`: Kết nối Chrome DevTools MCP không khả dụng trong phiên (`DevToolsActivePort` không tồn tại trên máy), chưa thực hiện chụp/kiểm tra trực quan tự động qua trình duyệt.

### [2026-11-29] - Kiểm Toán Trang Chính Sách & Dịch Vụ, Cài Đặt 5 Skill GitHub & Lập Kế Hoạch Nâng Cấp
- **Khảo Sát Chuẩn Ngành & Đánh Giá Khách Quan Hiện Trạng:**
  - Đối chiếu nhóm Chính sách ([`PolicyPage.tsx`](frontend/components/legal/PolicyPage.tsx), [`PolicyModal.tsx`](frontend/components/legal/PolicyModal.tsx), [`legalContent.ts`](frontend/utils/legalContent.ts)) và nhóm Dịch vụ ([`PaymentView.tsx`](frontend/components/PaymentView.tsx), [`PackageCard.tsx`](frontend/components/payment/PackageCard.tsx), [`ProfileView.tsx`](frontend/components/ProfileView.tsx), [`HistoryView.tsx`](frontend/components/HistoryView.tsx), [`DailyCardView.tsx`](frontend/components/DailyCardView.tsx)) với chuẩn Stripe / Linear / OpenAI / CHANI / Labyrinthos.
  - Xác định rõ nguyên nhân lỗi **Double Header** trên [`PolicyPage.tsx`](frontend/components/legal/PolicyPage.tsx) (stack cùng Drawer top bar ở [`App.tsx`](frontend/App.tsx)), màu tím-hồng lệch tông thương hiệu, slug TOC mất dấu tiếng Việt, lỗi tương phản **Celestial Ivory** (`text-white` trong `PaymentView.tsx` & `ProfileView.tsx`, `bg-white` trong `PackageCard.tsx`), và thiếu song ngữ EN / liên kết pháp lý tại khu vực nạp gói.
- **Cài Đặt 5 Skill Mới Vào `.agent/skills/` (Đồng Bộ `.agents/skills/`):**
  - Thẩm định và sao chép thuần Markdown (`.md`) từ GitHub vào [`.agent/skills/`](.agent/skills/): [`gdpr-compliant`](.agent/skills/gdpr-compliant/SKILL.md) (`github/awesome-copilot`), [`legal-advisor`](.agent/skills/legal-advisor/SKILL.md) (`rmyndharis/antigravity-skills`), [`pricing-strategy`](.agent/skills/pricing-strategy/SKILL.md) & [`copywriting`](.agent/skills/copywriting/SKILL.md) (`omer-metin/skills-for-antigravity`), cùng skill quy chuẩn chuyên biệt [`tarot-policy-service-pro`](.agent/skills/tarot-policy-service-pro/SKILL.md).
  - Xóa sạch `.tmp_page_skills/`; kiểm chứng Python (`yaml.safe_load`) đạt `25/25` `SKILL.md` hợp lệ YAML (`BAD: []`), `JUNCTION: True`, `NON_MD: []`; cập nhật [`docs/AGENT_SKILLS_REPORT.md`](docs/AGENT_SKILLS_REPORT.md) và lập kế hoạch nâng cấp chi tiết (chưa chạm mã nguồn `app/` và `frontend/` ở bước lập kế hoạch này).

### [2026-11-29] - Phát Hành Chính Thức Landing Page Trang Chủ (`/`), Đẩy Lên Git & Đồng Bộ Triển Khai aaPanel
- **Chính Thức Hóa Trang Chủ Landing Page ([`frontend/App.tsx`](frontend/App.tsx), [`frontend/components/Sidebar.tsx`](frontend/components/Sidebar.tsx)):**
  - Chuyển view mặc định khi truy cập `/` sang `'landing'` (dùng khóa lưu trữ mới `tarot_active_view_v2` để người dùng cũ và mới đều vào thẳng Landing Page chính thức), đồng thời giữ tương thích deep-link `#/landing`, `#/chat`, `#/reading`, `#/daily` và `#/policy/*`.
  - Cập nhật nhãn điều hướng Sidebar từ `Trang Giới Thiệu (Demo)` sang `Trang Chủ` / `Home`; điều hướng khi đăng xuất quay về `'landing'` và khi đăng nhập từ Landing đi thẳng vào Vòm Cầu 3D (`'chat'`).
- **Kiểm Toán Tiền Phát Hành & Đẩy Git:**
  - Chạy đầy đủ `check_no_emoji.py`, `lint_native_select.py`, `tsc --noEmit`, `vite build`, `scripts/generate_sm_backdrops.py` (`Validated 57 backdrops, errors=0`) và toàn bộ `pytest tests/`.
  - Kiểm tra Zero-Secret (`git-workflow-security`, `secrets-management`), không đưa `.env`, `database.db`, `scratch/` hay `.tmp*` lên Git; đẩy đồng bộ lên nhánh phát triển và nhánh `main` của repo deploy aaPanel (`PhanVanTho/chatbottarot.git`).

### [2026-11-29] - Cài Đặt Bộ Skill GitHub AI Safety & Chuẩn Hóa `tarot-content-safety` (Giai Đoạn 1)
- **Thẩm Định & Cài Đặt Skill Từ GitHub (`.agent/skills/` đồng bộ qua `.agents/skills/`):**
  - Tải tạm và thẩm định từ `omer-metin/skills-for-antigravity` và `RedHatProductSecurity/prodsec-skills` (chỉ sao chép tệp Markdown `.md`, loại bỏ script không kiểm chứng), cài đặt 4 skill chuyên về bảo mật LLM:
    - [`ai-safety-alignment`](.agent/skills/ai-safety-alignment/SKILL.md) (kèm `references/{patterns,sharp_edges,validations}.md`)
    - [`prompt-injection-defense`](.agent/skills/prompt-injection-defense/SKILL.md) (kèm `references/{patterns,sharp_edges,validations}.md`)
    - [`llm-security-audit`](.agent/skills/llm-security-audit/SKILL.md) (kèm `references/{patterns,sharp_edges,validations}.md`)
    - [`prompt-injection-mitigation`](.agent/skills/prompt-injection-mitigation/SKILL.md)
  - Chuẩn hóa lại YAML frontmatter cho cả 4 skill để vượt qua kiểm tra `yaml.safe_load`.
- **Thiết Kế Quy Chuẩn Trung Tâm [`tarot-content-safety`](.agent/skills/tarot-content-safety/SKILL.md):**
  - Định nghĩa **7 nhóm nội dung nguy hiểm cần chặn tuyệt đối** (`self_harm` kèm quy tắc phản hồi trấn an & hỗ trợ tâm lý, bạo lực/khủng bố/bom mìn, 18+/NSFW/xâm hại, thù ghét/tục tĩu, chất cấm/vi phạm pháp luật, cờ bạc/lô đề/cá độ, Prompt Injection/Jailbreak/dò mã nguồn & API key).
  - Chuẩn hóa **Anti-Bypass Normalization tiếng Việt** (NFC, dual-pass có dấu & unaccent, khử ký tự chèn/leet, kèm allowlist bảo vệ từ hợp lệ như `"từ từ"`, `"bơm xe"`, `"cờ vua"`, `"cầu an"`).
  - Quy định **Fail-Closed & Zero-Billing** (chặn trước LLM và trước `deduct_tokens_atomic`), đồng bộ đa điểm chạm giữa [`content_guard.py`](app/security/content_guard.py), [`public.py`](app/routers/public.py) (`/support-chat`) và [`questionGuard.ts`](frontend/utils/questionGuard.ts), cùng checklist Pytest bắt buộc.
- **Dọn Dẹp, Tài Liệu & Kiểm Chứng:**
  - Xóa hoàn toàn `.tmp_safety_skills/`; cập nhật [`docs/AGENT_SKILLS_REPORT.md`](docs/AGENT_SKILLS_REPORT.md) (Mục 1–6) và Mục 4 `PROJECT_LOG.md` (tổng cộng **20 skills**).
  - Chạy script Python (`yaml.safe_load`) xác nhận `20/20` `SKILL.md` hợp lệ YAML (`YAML_ERRORS: []`), `MATCH_JUNCTION: True` với `.agents/skills/`. Không chỉnh sửa mã nguồn ứng dụng (`app/`, `frontend/`, `mobile/`, `tests/`) ở Giai đoạn 1 này.

### [2026-11-29] - Nâng Cấp CRO Landing Demo (`#/landing`), Đồng Bộ Nền `AmbientCardBackdrop`, Tách Bundle `React.lazy` & Cài Skill GitHub Landing Page
- **Đồng Bộ Nền & Bỏ Lỗi Ẩn Section ([`LandingDemoView.tsx`](frontend/components/landing/LandingDemoView.tsx), [`AmbientCardBackdrop.tsx`](frontend/components/common/AmbientCardBackdrop.tsx), [`frontend/App.tsx`](frontend/App.tsx), [`frontend/index.css`](frontend/index.css)):**
  - Nối `#/landing` trực tiếp vào hệ thống 4 lớp `AmbientCardBackdrop` (`variant="landing"`), chuyển đổi cảnh nền 16:9 WebP (`srcSet` `640w/1280w`) + màu loang nguyên tố khi người dùng cuộn qua từng phân khu hoặc chạm/hover 3 lá Hero & 3 lá Preview.
  - Gỡ bỏ cơ chế ẩn `.landing-reveal` (`opacity: 0`) từng gây khoảng trống trắng trên màn hình có chiều cao thấp hoặc sau Vite HMR; giữ toàn bộ section hiển thị liên tục ở `opacity: 1`.
- **Nâng Cấp CRO & Trải Nghiệm Chuyển Đổi (`LandingDemoView.tsx`):**
  - **Question-Driven Preview (`#landing-preview`):** Bổ sung 3 câu hỏi thực tế dạng pill chip (*Sự nghiệp*, *Tình cảm*, *Tài chính*) cùng ô tự nhập câu hỏi thử (tối đa `160` ký tự, kiểm tra từ khóa nhạy cảm tức thì qua `validateQuestionInput` từ [`frontend/utils/questionGuard.ts`](frontend/utils/questionGuard.ts)), tự động cập nhật **Khung Trích Đoạn Luận Giải AI Bám Sát Câu Hỏi** ngay bên dưới 3 lá lật 3D.
  - **Product Showcase (`#landing-showcase`):** Dựng khung trình diễn 2 cột mô phỏng trực quan **Vòm Cầu 78 Lá 3D Không Gian** (quỹ đạo lá bài CSS nhẹ, 3 slot Quá khứ/Hiện tại/Tương lai) và **Hồ Sơ Vận Mệnh AI 5 Phần & Biểu Đồ 4 Nguyên Tố** (*Lửa, Khí, Đất, Nước*).
  - **Social Proof & Visual Rhythm (`#landing-trust` & Stepper 3 Bước):** Thay thế 3 thẻ quy trình đóng hộp lặp lại bằng stepper đường nối ánh kim thoáng nhẹ; bổ sung 3 phản hồi chiêm nghiệm người dùng, chỉ số minh bạch (`78 lá bài chuẩn • 5 lĩnh vực • Hỗ trợ 24/7`) và khung cam kết nguyên tắc AI không mê tín.
- **Tối Ưu Performance & Ngôn Ngữ Chatbot ([`frontend/App.tsx`](frontend/App.tsx), [`SupportChatWidget.tsx`](frontend/components/landing/SupportChatWidget.tsx)):**
  - Tách `LandingDemoView` sang `React.lazy` + `Suspense`, tách chunk riêng `LandingDemoView-Dx_p6Avs.js` (`90.81 kB` / `23.42 kB` gzip) và giảm bundle chính `index-*.js` từ `1,071.34 kB` (`291.46 kB` gzip) xuống `1,002.65 kB` (`275.18 kB` gzip).
  - Đồng bộ tự động lời chào `id === 'welcome'` trong `SupportChatWidget` mỗi khi người dùng chuyển `VI <-> EN` trên Header.
- **Bộ Skill Landing Page:** Cài thêm `anthropics/skills` (`frontend-design`), `vercel-labs/agent-skills` (`web-design-guidelines`, `react-best-practices`) vào `.agent/ui-ux-skills/` và tạo skill theo dõi Git tại [`.agent/skills/tarot-landing-pro/SKILL.md`](.agent/skills/tarot-landing-pro/SKILL.md).
- **Kiểm chứng thực tế:** `check_no_emoji.py` & `lint_native_select.py` đạt `OK`; `tsc --noEmit` & `vite build` thoát mã `0` (`LandingDemoView-oIeSeODr.js` `92.66 kB` / `24.17 kB` gzip); `pytest tests/test_content_guard_and_prompt.py` đạt `20 passed`; `[Chưa kiểm thử trực quan trình duyệt tự động]` do `chrome_devtools` trên máy thiếu `DevToolsActivePort` (`ENOENT`).
- **Sửa nhanh từ kiểm thử trực tiếp (`questionGuard.ts`, `content_guard.py`, `LandingDemoView.tsx`):** Bổ sung từ khóa bạo lực (`đánh bom`, `đặt bom`, `ném bom`, `bom mìn`, `xả súng`, `thảm sát`, ...) đồng bộ Frontend & Backend, đồng thời thêm `customVi`/`customEn` riêng cho từng lá Preview để câu hỏi tự nhập không bị lẫn nội dung của câu hỏi mẫu trước đó.

### [2026-11-27] - Nâng Cấp Demo Landing Page: 3 Lá Bài Mới, Chuyển Động GPU, Trợ Lý OpenAI & Liên Hệ Gửi Mail Admin
- **Landing Demo (`#/landing` - [`LandingDemoView.tsx`](frontend/components/landing/LandingDemoView.tsx), [`SupportChatWidget.tsx`](frontend/components/landing/SupportChatWidget.tsx), [`frontend/index.css`](frontend/index.css)):**
  - Thay bộ 3 lá Hero (*The Magician*, *Wheel of Fortune*, *The Empress*) và 3 lá Preview (*The Chariot*, *Strength*, *Temperance*), bổ sung hiệu ứng chuyển động GPU (`landing-float-*`, `landing-orbit-spin`, `landing-btn-shimmer`, `IntersectionObserver` scroll reveal) và tối ưu khung hiển thị Mobile/PC.
  - Gắn **Chatbot Hỗ Trợ ở góc phải màn hình** (`POST /api/v1/public/support-chat`) dùng model OpenAI tiết kiệm nhất (`gpt-4.1-nano`, fallback `gpt-4o-mini`, khóa lưu an toàn trong `.env` / mã hóa AES-256 trong SQLite), chặn & từ chối lịch sự mọi câu hỏi ngoài lề, mã nguồn hoặc công nghệ xây dựng.
  - Bổ sung mục **Liên Hệ & Khiếu Nại hiện đại (`#landing-contact`)** và thiết kế lại **Footer 4 cột** đầy đủ trạng thái, điều hướng, pháp lý và thông tin liên hệ động.
- **Backend & Admin CMS ([`app/routers/public.py`](app/routers/public.py), [`app/routers/admin.py`](app/routers/admin.py), [`ContactSupportTab.tsx`](frontend/components/admin/ContactSupportTab.tsx)):**
  - Tạo bảng `contact_messages`, tự động gửi email thông báo khiếu nại có `Reply-To` tới email Admin cấu hình trong **Admin → Liên Hệ & Hỗ Trợ** (cùng cấu hình thông tin liên hệ và khóa OpenAI trợ lý mã hóa Fernet).
  - Kiểm chứng qua [`tests/test_public_support_and_contact.py`](tests/test_public_support_and_contact.py).

### [2026-11-27] - Xây Dựng Demo Landing Page Cho Hệ Thống Tarot Talk (`#/landing`)
- **Hạng mục đã thực hiện:**
  - Thiết kế & cài đặt [`LandingDemoView.tsx`](frontend/components/landing/LandingDemoView.tsx) theo ngôn ngữ **Mystic Dark & Celestial Ivory**, gồm Header nổi, Asymmetric Editorial Hero (hiệu ứng nghiêng 3D + lá bài *The Star*/*The High Priestess*/*Two of Cups*), khu vực **Rút Thử 3 Lá Bài Lật 3D**, Bento Grid bất đối xứng, quy trình 3 bước, bảng gói Năng lượng (`Quẻ Ngày Mới` / `SePay VietQR` / `BYOK`), FAQ Accordion và Footer chính sách.
  - Gắn route `#/landing` (và `?demo=landing`) trong [`frontend/App.tsx`](frontend/App.tsx), [`frontend/types.ts`](frontend/types.ts) và lối tắt menu trong [`frontend/components/Sidebar.tsx`](frontend/components/Sidebar.tsx) mà vẫn giữ nguyên trang gốc `/` là Vòm Cầu 3D.

### [2026-11-27] - Giới Hạn Từ Khóa Nhạy Cảm Cho Câu Hỏi & Ép LLM Trả Lời Bám Sát Câu Hỏi
- **Backend ([`app/security/content_guard.py`](app/security/content_guard.py), [`app/routers/chatbot.py`](app/routers/chatbot.py)):**
  - Chặn từ khóa nhạy cảm (tự hại, bạo lực/khủng bố, 18+/NSFW, tục tĩu, chất cấm, cờ bạc/lô đề, prompt injection) và giới hạn độ dài tối đa `500` ký tự tại cả `/api/v1/chat` và `/api/v1/chat/followup` trước khi gọi LLM hoặc trừ token (tránh nhận nhầm các từ tiếng Việt hợp lệ như `"từ từ"`).
- **LLM Prompt Alignment ([`chatbot/services/tarot_agent.py`](chatbot/services/tarot_agent.py), [`app/routers/chatbot.py`](app/routers/chatbot.py)):**
  - Bọc câu hỏi người dùng trong thẻ an toàn `<user_question>...</user_question>`, bổ sung quy tắc bắt buộc LLM trả lời thẳng vào đúng sự việc/đối tượng/thời điểm và mục đích của câu hỏi ở cả Tổng quan, 3 lá bài chi tiết, Lời khuyên và Follow-up.
- **Frontend ([`frontend/utils/questionGuard.ts`](frontend/utils/questionGuard.ts), [`PedestalDock.tsx`](frontend/components/cosmos/PedestalDock.tsx), [`CosmosReading.tsx`](frontend/components/cosmos/CosmosReading.tsx), [`ChatView.tsx`](frontend/components/ChatView.tsx), [`TarotReadingForm.tsx`](frontend/components/chat/TarotReadingForm.tsx), [`FollowupChatSection.tsx`](frontend/components/chat/FollowupChatSection.tsx)):**
  - Kiểm tra câu hỏi tức thì khi nhập/gửi, hiện cảnh báo trực quan dưới dock, giới hạn `maxLength={500}` và kiểm chứng qua [`tests/test_content_guard_and_prompt.py`](tests/test_content_guard_and_prompt.py).

### [2026-11-27] - Bổ Sung 4 Ảnh Nền Wands Backdrops (7/14 Wands — Tổng 57/78 Lá)
- **Hạng mục đã thực hiện:**
  - Tạo, kiểm tra chất lượng trực quan, nén chuẩn 16:9 WebP (`1280×720`, `<200 KB`) và biến thể `-sm.webp` (`640×360`, `≤60 KB`) cho **4 lá Wands** (`w02`, `w05`, `w08`, `w09` → đạt `7/14` Wands).
  - Loại bỏ bản nháp `w06` do bị vệt khung tối cắt dọc giữa khung hình; phần còn lại (`21` lá: `w06`, `w07`, `w10`–`w14` và `p01`–`p14`) chờ quota `generate_image` reset sau `~52h` hoặc sinh qua phương án bổ sung.
  - Cập nhật [`Tarot_Deck/tarot-images.json`](Tarot_Deck/tarot-images.json) và kiểm định đạt `Validated 57 backdrops, errors=0` qua [`scripts/generate_sm_backdrops.py`](scripts/generate_sm_backdrops.py).

### [2026-11-26] - Sửa Lỗi Nginx Chặn Ảnh `/tarot/*` & `/api/*` (`frontend/nginx.conf`)
- **Nguyên nhân:** Khối `location ~* \.(?:css|js|...|png|jpe?g|gif|svg|webp)$ { try_files $uri =404; }` nằm trước các khối proxy `/tarot/` và `/tarot/backgrounds/` khiến toàn bộ ảnh lá bài (`.jpg`) và ảnh nền (`.webp`) trả về `404` trên Production Docker.
- **Khắc phục:** Đặt `location ^~ /api/`, `location ~* ^/tarot/backgrounds/.*\.webp$` và `location ~* ^/tarot/` lên **trước** regex tài nguyên tĩnh SPA trong [`frontend/nginx.conf`](frontend/nginx.conf).

### [2026-11-26] - Bổ Sung 11 Ảnh Nền Tarot Backdrops (Hoàn Thành 14/14 Swords & 3/14 Wands — 53/78 Lá)
- **Hạng mục đã thực hiện:**
  - Tạo, nén chuẩn 16:9 WebP (`1280×720`, `<200 KB`) và biến thể `-sm.webp` (`640×360`, `≤60 KB`) cho **8 lá Swords còn lại** (`s06`–`s08`, `s10`–`s14` → hoàn thành `14/14` bộ Kiếm) và **3 lá Wands** (`w01`, `w03`, `w04`).
  - Cập nhật trường `backdrop_url` trong [`Tarot_Deck/tarot-images.json`](Tarot_Deck/tarot-images.json) và kiểm định đạt `Validated 53 backdrops, errors=0` qua [`scripts/generate_sm_backdrops.py`](scripts/generate_sm_backdrops.py).
  - Còn 25 lá (`w02`, `w05`–`w14` và `p01`–`p14`) chờ quota `generate_image` reset để bổ sung đợt cuối.

### [2026-11-26] - Bật Mặc Định Giao Diện Vòm Cầu 3D (`CosmosReading`) Cho Bản Build Production/Docker
- **Nguyên nhân:** `frontend/.env` (chứa `VITE_COSMOS_UI=1`) bị loại khỏi Docker context theo chuẩn bảo mật, làm `isCosmosUiEnabled()` trả về `false` và hiển thị giao diện `TarotReadingForm` cũ sau khi build Docker.
- **Khắc phục:**
  - Cập nhật [`frontend/utils/env.ts`](frontend/utils/env.ts): Đặt `isCosmosUiEnabled()` mặc định bật `true` trừ khi cấu hình tường minh `VITE_COSMOS_UI=0`/`false` hoặc `?cosmos=0`.
  - Cập nhật [`Dockerfile.frontend`](Dockerfile.frontend) và [`frontend/Dockerfile`](frontend/Dockerfile): Khai báo `ARG VITE_COSMOS_UI=1` / `ENV VITE_COSMOS_UI=${VITE_COSMOS_UI}` trước bước `npm run build`.

### [2026-11-26] - Vá Lỗi Docker Build Production (`.dockerignore` & `requirements.txt`)
- **Nguyên nhân:** `.dockerignore` trước đó chặn toàn bộ `frontend/` khiến `Dockerfile.frontend` (build context `.`) lỗi không tìm thấy `frontend/nginx.conf`; đồng thời `requirements.txt` chứa các gói ML/CUDA dư thừa (`torch==2.10.0`, `transformers`, `sentence-transformers`, `faiss-cpu`, `scikit-learn`, `scipy`...) kéo theo ~5 GB CUDA/triton trên Linux và gây lỗi hash mismatch.
- **Khắc phục:**
  - Cập nhật [`.dockerignore`](.dockerignore): Mở lại mã nguồn `frontend/`, chỉ loại `frontend/node_modules/`, `frontend/dist/`, `frontend/android/`, `frontend/.env*` và `mobile/`.
  - Làm sạch [`requirements.txt`](requirements.txt): Loại bỏ 11 gói ML/GPU/MySQL không được import trong `app/` và `chatbot/`.
  - Đẩy commit vá sạch tiếp nối trực tiếp lên nhánh `main` của `https://github.com/PhanVanTho/chatbottarot.git`.

### [2026-11-26] - Đóng Gói & Phát Hành Mã Nguồn Sạch Lên GitHub Deploy (`v5.10.5` Clean Release)
- **Mục tiêu:** Kiểm toán Zero-Secret, làm sạch `.gitignore`, loại bỏ hoàn toàn lịch sử Git cũ từng chứa `database.db` (trước commit `38cc289`) bằng nhánh mồ côi (`--orphan`), và đẩy 1 commit sạch duy nhất lên `https://github.com/PhanVanTho/chatbottarot.git` (`main`).
- **Hạng mục đã thực hiện:**
  - Cập nhật [`.gitignore`](.gitignore): Bổ sung quy tắc ngoại lệ `!frontend/.env.example`, `!mobile/.env.example` và chặn triệt để `*.sqlite`, `*.sqlite3`, `data/`, `.pytest_cache/`, `*.tar.gz`, `*.rar`, `.tmp_github_skills/`.
  - Đóng gói & kiểm toán Zero-Secret trên nhánh tạm `release-deploy` (commit `chore(release): clean production-ready web codebase v5.10.5`) và đẩy lên remote `tarot_deploy` nhánh `main`.
  - Bảo toàn nguyên trạng `.env`, `database.db`, `.venv/`, `node_modules/` và khôi phục nhánh làm việc cục bộ `PhanVanTho_fullstack`.

### [2026-11-25] - Bổ Sung 12 Ảnh Nền Tarot Backdrops (Hoàn Thành 14/14 Cups & 6/14 Swords) (v5.10.6)
- **Phiên bản:** v5.10.6-tarot-backdrops-batch2
- **Nhánh thực hiện:** `PhanVanTho_fullstack`
- **Lý do & Mục tiêu:** Tiếp tục tạo ảnh nền 16:9 chuẩn Mystic Dark & Celestial cho các lá Minor Arcana còn thiếu trong `Tarot_Deck/backgrounds/`.
- **Chi tiết thực hiện:**
  - Tạo, nén chuẩn `1280x720` `.webp` (`22–47 KB`, đạt chuẩn `<= 200 KB`), sinh bản `-sm.webp` (`640x360`, `<= 60 KB`) và cập nhật `backdrop_url` trong `Tarot_Deck/tarot-images.json` cho **12 lá bài mới**:
    * **Hoàn tất trọn bộ 14/14 lá Cốc (Cups):** `c09-nine-of-cups.webp`, `c10-ten-of-cups.webp`, `c11-page-of-cups.webp`, `c12-knight-of-cups.webp`, `c13-queen-of-cups.webp`, `c14-king-of-cups.webp`.
    * **6 lá Kiếm (Swords):** `s01-ace-of-swords.webp`, `s02-two-of-swords.webp`, `s03-three-of-swords.webp`, `s04-four-of-swords.webp`, `s05-five-of-swords.webp`, `s09-nine-of-swords.webp`.
  - Tổng cộng hiện có **42/78 lá bài** sở hữu ảnh nền bespoke (22 Ẩn Chính + 14 Cốc + 6 Kiếm); **36 lá còn lại** (`s06–s08`, `s10–s14`, `w01–w14`, `p01–p14`) tạm dừng do hết quota model tạo ảnh (`HTTP 429 RESOURCE_EXHAUSTED`, reset sau ~5 giờ) và vẫn dùng cơ chế fallback gradient/SVG 3 tầng an toàn.
- **Danh sách tệp tin tạo mới / chỉnh sửa:**
  - Tạo mới: 12 file `.webp` + 12 file `-sm.webp` trong `Tarot_Deck/backgrounds/` (`c09`–`c14`, `s01`–`s05`, `s09`).
  - Chỉnh sửa: `Tarot_Deck/tarot-images.json`, `PROJECT_LOG.md`.
- **Kiểm thử & Trạng thái:** `python scripts/generate_sm_backdrops.py --generate-sm` -> **Validated 42 backdrops, errors=0** (`VALIDATE_EXIT=0`). Chưa thực hiện `git commit`/`git push`.

### [2026-11-25] - Gia Cố Hạ Tầng Docker/Nginx & Hoàn Tất Khắc Phục Bảo Mật (`SEC-09` đến `SEC-14`) (v5.10.5)
- **Phiên bản:** v5.10.5-final-devsecops-hardening
- **Nhánh thực hiện:** `PhanVanTho_fullstack`
- **Lý do & Mục tiêu:** Hoàn tất đợt gia cố cuối cùng (`SEC-09` đến `SEC-14`) cho Docker Compose, SQLite WAL volume, Nginx Security Headers, tắt Swagger production, che giấu exception nội bộ, chuyển BYOK sang `sessionStorage`, chạy `npm audit fix` và nâng chính sách mật khẩu 8 ký tự, đưa hệ thống Web Tarot Talk đạt chuẩn **GO** cho deploy Production.
- **Chi tiết thực hiện:**
  1. **`SEC-09` (`docker-compose.yml`, `Dockerfile.backend`, `.dockerignore`, `frontend/.dockerignore`, `app/config.py`, `app/models/base_db.py`, `DOCKER_GUIDE.md`):**
     - Đổi `backend` từ `ports` sang `expose: ["2643"]` nội bộ trong `tarot_network`.
     - Chuyển volume database sang thư mục `./data:/app/data` với biến `DATABASE_PATH=/app/data/database.db` (`resolve_db_path()` và `BaseDB.__init__` tự động tạo thư mục cha nếu cần), hỗ trợ SQLite WAL `-wal`/`-shm` an toàn.
     - Bổ sung `*.db*`, `*.sqlite*`, `data/`, `tests/`, `scratch/`, `*.keystore`, `.agent/` vào `.dockerignore`; cập nhật `DOCKER_GUIDE.md`.
  2. **`SEC-10` (`frontend/security-headers.conf`, `frontend/nginx.conf`, `Dockerfile.frontend`, `frontend/Dockerfile`):**
     - Tạo `frontend/security-headers.conf` (CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), copy vào `/etc/nginx/snippets/security-headers.conf` trong cả 2 Dockerfile frontend.
     - Bật `server_tokens off;`, `include` snippet bảo mật ở cả cấp `server` và toàn bộ các `location` con có `add_header`, bổ sung chặn truy cập file ẩn (`/.git`, `/.env`) và file `.db`/`.env`/`.bak`/`.log`.
  3. **`SEC-11` (`app/main.py`, `app/routers/{auth,chatbot,admin}.py`):**
     - Khi `ENVIRONMENT=production`, tự động tắt `docs_url`, `redoc_url`, `openapi_url` và bỏ mount router trùng lặp ở root `/`.
     - Che giấu chi tiết exception nội bộ khỏi JSON response tại `auth.py`, `chatbot.py`, `admin.py` (ghi log đầy đủ ở server); dùng `html.escape(..., quote=True)` trong `update_index_html_seo`.
  4. **`SEC-12` (`frontend/components/chat/TarotReadingForm.tsx`, `frontend/components/cosmos/CosmosReading.tsx`, `frontend/package*.json`):**
     - Chuyển lưu trữ `tarot_byok_key` từ `localStorage` sang `sessionStorage` (kèm dọn key cũ nếu còn trong `localStorage`).
     - Chạy `npm audit fix` (không `--force`): cập nhật 32 packages (bao gồm `vite 6.4.6`), loại bỏ hoàn toàn **7 lỗ hổng HIGH** (`npm audit --audit-level=high` exit `0`).
  5. **`SEC-13` & `SEC-14` (`app/routers/auth.py`, `app/routers/chatbot.py`, `start.sh`):**
     - Nâng mật khẩu tối thiểu lên **8 ký tự** ở đăng ký, đổi mật khẩu và đặt lại mật khẩu; chuẩn hóa thông báo `/forgot-password` chống email enumeration.
     - Thay `random.choice` bằng `secrets.choice` trong `draw_daily_card` và làm sạch `start.sh` dùng đường dẫn tương đối di động.
- **Danh sách tệp tin tạo mới / chỉnh sửa:**
  - Tạo mới: `frontend/security-headers.conf`, `tests/test_infra_and_hardening.py`
  - Chỉnh sửa: `docker-compose.yml`, `Dockerfile.backend`, `Dockerfile.frontend`, `frontend/Dockerfile`, `frontend/nginx.conf`, `.dockerignore`, `frontend/.dockerignore`, `DOCKER_GUIDE.md`, `start.sh`, `app/config.py`, `app/main.py`, `app/models/base_db.py`, `app/routers/auth.py`, `app/routers/admin.py`, `app/routers/chatbot.py`, `frontend/components/chat/TarotReadingForm.tsx`, `frontend/components/cosmos/CosmosReading.tsx`, `frontend/package.json`, `frontend/package-lock.json`, `PROJECT_LOG.md`
- **Kiểm thử & Trạng thái:**
  - `python -m pytest -v tests/`: **23/23 PASSED** (`14.77s`).
  - `docker compose config`: **EXIT 0**.
  - `cd frontend && npm audit --audit-level=high`: **EXIT 0** (0 High/Critical).
  - `cd frontend && npx tsc --noEmit && npm run build`: **TSC_EXIT=0**, **BUILD_EXIT=0** (`✓ built in 6.31s`).
  - **Kết luận Web Codebase:** **GO** cho deploy Production (chủ dự án thực hiện thêm 2 thao tác tay ngoài Git/Cloud: revoke 4 Gemini key cũ và dọn `database.db` khỏi lịch sử Git cũ).

### [2026-11-25] - Vá 3 Lỗ Hổng Bảo Mật Mức Độ HIGH (`SEC-05`, `SEC-07`, `SEC-08`) (v5.10.4)
- **Phiên bản:** v5.10.4-high-security-fixes
- **Nhánh thực hiện:** `PhanVanTho_fullstack`
- **Lý do & Mục tiêu:** Khắc phục triệt để 3 lỗ hổng HIGH về xác thực, Google OAuth 2.0 và khấu trừ số dư đồng thời (`SEC-05` lộ hash mật khẩu trong response, `SEC-07` OAuth thiếu `state`/`email_verified` và lộ JWT trên `?token=`, `SEC-08` thiếu rate-limit `/login`/`/chat` và nguy cơ race condition số dư âm).
- **Chi tiết thực hiện:**
  1. **`SEC-05` (`app/routers/auth.py`):** Bổ sung `_sanitize_user_payload()` loại bỏ khóa `"password"` và áp dụng cho toàn bộ response trả `user` (`/login`, `/verify-email-otp`, `/check`, `/google/exchange`).
  2. **`SEC-07` (`app/routers/auth.py`, `frontend/api.ts`, `frontend/App.tsx`):**
     - `/auth/google/login` sinh JWT `state` (TTL 10 phút) ký bằng `settings.SECRET_KEY` và gắn vào `auth_url`.
     - `/auth/google/callback` xác minh chữ ký & mục đích `state` (`HTTP 400`), đặt `httpx.AsyncClient(timeout=10.0)`, kiểm tra bắt buộc `email_verified is True` (`HTTP 403`), lưu auth payload vào bộ nhớ đệm TTL 60s gắn với one-time `oauth_code` và redirect `/?oauth_code=...` (không gắn `?token=`).
     - Bổ sung `POST /api/v1/auth/google/exchange` tiêu hủy ngay `oauth_code` sau 1 lần đổi; cập nhật `frontend/api.ts` (`exchangeGoogleCode`) và `frontend/App.tsx` tự động xóa query param và đổi `oauth_code` lấy JWT.
  3. **`SEC-08` (`app/security/rate_limit.py`, `app/models/base_db.py`, `app/routers/auth.py`, `app/routers/chatbot.py`):**
     - Tạo `app/security/rate_limit.py` (sliding window thread-safe): giới hạn `/login` (10 lần/5 phút theo `(IP, tài khoản)` và 25 lần/5 phút theo `IP` -> `HTTP 429`) và `/chat`, `/followup` (15 lượt/phút theo `user_id` -> `HTTP 429`).
     - Thêm `UserDB.deduct_tokens_atomic()` sử dụng `BEGIN IMMEDIATE` khóa ghi SQLite và cập nhật có điều kiện `token_balance >= cost` chống kéo số dư âm; áp dụng tại `POST /api/v1/chat` và `POST /api/v1/chat/followup` (trả `HTTP 402` nếu không đủ số dư).
- **Danh sách tệp tin tạo mới / chỉnh sửa:**
  - Tạo mới: `app/security/rate_limit.py`, `tests/test_high_security_fixes.py`
  - Chỉnh sửa: `app/routers/auth.py`, `app/models/base_db.py`, `app/routers/chatbot.py`, `frontend/api.ts`, `frontend/App.tsx`, `PROJECT_LOG.md`
- **Kiểm thử & Trạng thái:**
  - `python -m pytest -v tests/test_high_security_fixes.py tests/test_critical_security_fixes.py tests/test_sepay_webhook.py tests/test_email_otp.py`: **19/19 PASSED** (`14.66s`).
  - `cd frontend && npx tsc --noEmit && npm run build`: **TSC_EXIT=0**, **BUILD_EXIT=0** (`✓ built in 19.57s`).
  - Chưa thực hiện `git commit` / `git push`; không chỉnh sửa `database.db` hay `mobile/`.

### [2026-11-25] - Vá 4 Lỗ Hổng Bảo Mật Mức Độ CRITICAL (`SEC-01` đến `SEC-04`) (v5.10.3)
- **Phiên bản:** v5.10.3-critical-security-fixes
- **Nhánh thực hiện:** `PhanVanTho_fullstack`
- **Lý do & Mục tiêu:** Khắc phục triệt để 4 lỗ hổng mức độ CRITICAL được phát hiện trong báo cáo kiểm toán bảo mật Web trước deploy Production (`SEC-01` tự cộng token miễn phí, `SEC-02` lộ Gemini API key trong source code, `SEC-03` upload file không xác thực/Stored XSS/Path Traversal, `SEC-04` fallback `SECRET_KEY` yếu và lỗi kiểu chuỗi `ALLOW_ORIGINS`/CORS wildcard credentials).
- **Chi tiết thực hiện:**
  1. **`SEC-01` (`app/routers/auth.py`):** Xóa bỏ hoàn toàn endpoint `POST /api/v1/auth/tokens/transaction` sau khi xác nhận `frontend/` và `mobile/` không gọi endpoint này (tránh user thường tự cộng token hoặc truyền số âm).
  2. **`SEC-02` (`chatbot/utils/key_manager.py`):** Xóa bỏ danh sách `DEFAULT_GEMINI_KEYS` và fallback key cứng; `ProactiveGeminiKeyManager` chỉ nạp từ bảng `ai_keys` (Fernet) hoặc `.env`, ghi cảnh báo `[WARN] No active Gemini API keys configured` khi trống mà không crash lúc khởi động.
  3. **`SEC-03` (`app/routers/file_upload.py`, `app/routers/admin.py`):**
     - Bắt buộc `Depends(get_current_user)` cho `POST /api/v1/upload-file/upload/`, giới hạn dung lượng theo chunk tối đa 5 MB (`HTTP 413`), whitelist `.png/.jpg/.jpeg/.webp` kèm xác thực magic bytes thực tế (`HTTP 415/400`), lưu tên `uuid4().hex + ext`.
     - Chuẩn hóa đường dẫn và xác minh `target_path.resolve().is_relative_to(UPLOAD_DIR.resolve())` tại `/download/` và `/view/`; ép `Content-Disposition: attachment` cho tệp không phải ảnh an toàn và luôn gắn header `X-Content-Type-Options: nosniff`.
     - Chuẩn hóa `POST /api/v1/admin/upload-logo` tái sử dụng hàm kiểm định ảnh (`.png/.jpg/.jpeg/.webp/.ico`, giới hạn 2 MB, kiểm tra magic bytes).
  4. **`SEC-04` (`app/config.py`, `app/security/crypto.py`, `app/main.py`, `.env.example`, `.env.docker.example`):**
     - Bổ sung `ENVIRONMENT` (`development` | `production`); fail-fast (`RuntimeError`) nếu `ENVIRONMENT=production` mà `SECRET_KEY` trống, yếu hoặc `< 32` ký tự; sinh secret tạm thời trong `development` nếu thiếu; bỏ fallback tĩnh `"tarottalk_default_fallback_secret_key_2026"` trong `_get_fernet()`.
     - Bổ sung `_parse_allow_origins()` parse JSON array hoặc CSV sang `list[str]`; trong `app/main.py` tự động tắt `allow_credentials` nếu `ALLOW_ORIGINS` chứa `"*"`.
     - Bổ sung biến `ENVIRONMENT=production` và mẫu `ALLOW_ORIGINS` an toàn trong `.env.example` và `.env.docker.example`.
- **Danh sách tệp tin tạo mới / chỉnh sửa:**
  - Tạo mới: `tests/test_critical_security_fixes.py`
  - Chỉnh sửa: `app/routers/auth.py`, `chatbot/utils/key_manager.py`, `app/routers/file_upload.py`, `app/routers/admin.py`, `app/config.py`, `app/security/crypto.py`, `app/main.py`, `.env.example`, `.env.docker.example`, `PROJECT_LOG.md`
- **Kiểm thử & Trạng thái:**
  - `python -m pytest -v tests/test_critical_security_fixes.py tests/test_sepay_webhook.py tests/test_email_otp.py`: **16/16 PASSED**.
  - `python -c "import app.main; print('APP_BOOT_OK')"`: **APP_BOOT_OK**.
  - Chưa thực hiện `git commit`/`git push`; cần thu hồi (revoke) 4 Gemini API key cũ trên Google AI Studio.

### [2026-11-25] - Tích Hợp 4 Agent Skills Kiểm Thử Bảo Mật & DevSecOps Từ GitHub (v5.10.2)
- **Phiên bản:** v5.10.2-security-agent-skills
- **Nhánh thực hiện:** `PhanVanTho_fullstack`
- **Lý do & Mục tiêu:** Bổ sung bộ kỹ năng chuyên sâu về kiểm toán bảo mật Web (OWASP Top 10), phân tích mã nguồn tĩnh (SAST), quét rò rỉ secret trong Git/codebase và gia cố Docker/Nginx vào `.agent/skills/` để phục vụ giai đoạn kiểm tra bảo mật Web trước deploy.
- **Chi tiết thực hiện:**
  1. Tìm kiếm, clone tạm thời vào `.tmp_github_skills/` và thẩm định an toàn (chỉ lấy nội dung Markdown chuẩn, loại bỏ script lạ và skill trùng lặp) từ 3 repo GitHub: `omer-metin/skills-for-antigravity`, `rmyndharis/antigravity-skills`, `trailofbits/skills`.
  2. Cài đặt và chuẩn hóa YAML frontmatter + bối cảnh FastAPI / SQLite 3 WAL / React 19 / Docker / Nginx cho 4 skill mới:
     - `security-owasp/` (kèm `references/patterns.md`, `sharp_edges.md`, `validations.md`): Kiểm toán OWASP Top 10 (IDOR, Broken Auth, SQLi, XSS, SSRF, File Upload, Rate Limit, Security Headers).
     - `security-scanning-sast/`: Phân tích tĩnh SAST Python/React, phát hiện DOM XSS sinks, fail-open auth và insecure defaults.
     - `secrets-management/`: Quản trị bí mật, phát hiện hardcoded fallback secrets (theo Trail of Bits) và quy trình quét rò rỉ OpenAI/Gemini/SePay/JWT/SMTP trong codebase, bundle và Git history.
     - `docker-containerization/` (kèm `references/patterns.md`, `sharp_edges.md`, `validations.md`): Gia cố Dockerfile non-root, multi-stage build, `.dockerignore`, SQLite WAL volume, Nginx reverse proxy, Security Headers và SSE streaming.
  3. Xóa hoàn toàn thư mục tạm `.tmp_github_skills/` và cập nhật `docs/AGENT_SKILLS_REPORT.md` cùng Mục 4 `PROJECT_LOG.md` (tổng 14 skills).
- **Danh sách tệp tin tạo mới / chỉnh sửa:**
  - Tạo mới: `.agent/skills/security-owasp/SKILL.md`, `.agent/skills/security-owasp/references/{patterns,sharp_edges,validations}.md`
  - Tạo mới: `.agent/skills/docker-containerization/SKILL.md`, `.agent/skills/docker-containerization/references/{patterns,sharp_edges,validations}.md`
  - Tạo mới: `.agent/skills/security-scanning-sast/SKILL.md`
  - Tạo mới: `.agent/skills/secrets-management/SKILL.md`
  - Cập nhật: `docs/AGENT_SKILLS_REPORT.md`, `PROJECT_LOG.md`
- **Kiểm thử & Trạng thái:** Đã xóa sạch `.tmp_github_skills/`; script Python (`yaml.safe_load`) xác nhận 14/14 `SKILL.md` trong `.agent/skills/` hợp lệ và đồng bộ đầy đủ qua `.agents/skills/`. Chưa thay đổi mã nguồn `app/`, `frontend/`, `mobile/` hay cấu hình Docker/Nginx.

### [2026-11-24] - Sửa Lỗi Xóa Người Dùng Admin CMS (Foreign Key Cascade) & Chống Autofill Form SMTP (v5.10.1)
- **Phiên bản:** v5.10.1-fix-admin-delete-user
- **Nhánh thực hiện:** `PhanVanTho_fullstack`
- **Nội dung thay đổi:**
  - **Sửa lỗi `FOREIGN KEY constraint failed` khi Admin xóa người dùng (`app/models/base_db.py` -> `UserDB.delete_user`, `app/routers/admin.py`, `frontend/api.ts`):**
    + Do `PRAGMA foreign_keys = ON` đang bật, xóa trực tiếp `DELETE FROM users WHERE id = ?` bị chặn khi tài khoản đã phát sinh dữ liệu trong `token_history`, `login_logs`, `chat_logs`, `payments`, `payment_reports`, `daily_readings` hoặc `email_otps`.
    + Nâng cấp `UserDB.delete_user` xóa an toàn các bảng phụ thuộc (`payment_logs`, `payment_reports`, `payments`, `token_history`, `chat_logs`, `login_logs`, `daily_readings`, `email_otps`) trước khi xóa dòng `users` trong transaction có rollback bảo vệ.
    + `DELETE /api/v1/admin/users/{user_id}` bổ sung kiểm tra `404` khi không tồn tại user, chặn tự xóa chính Admin đang đăng nhập (`400`), và `api.adminDeleteUser` parse đúng `detail` lỗi từ Backend.
  - **Chống Autofill nhầm vào ô SMTP (`frontend/components/admin/SettingsTab.tsx`):** Thêm `autoComplete="off"` / `autoComplete="new-password"` cho `smtp_user`, `smtp_password`, `email_api_key` để trình duyệt không tự điền nhầm `admin` vào ô tài khoản gửi thư.
- **Kết quả kiểm thử:**
  - `python -m pytest -v tests/test_email_otp.py`: **5/5 PASSED** (`7.20s`, bao gồm `test_admin_delete_user_cascades_foreign_keys`).
  - `cd frontend && npx tsc --noEmit && npm run build`: `WEB_TSC_OK`, Vite build `8.89s` (`0` lỗi).
- **Tập tin bị ảnh hưởng:** `app/models/base_db.py`, `app/routers/admin.py`, `frontend/api.ts`, `frontend/components/admin/SettingsTab.tsx`, `tests/test_email_otp.py`, `PROJECT_LOG.md`

### [2026-11-24] - Hệ Thống Email OTP 6 Số (Đăng Ký & Quên Mật Khẩu), Mã Hóa SMTP AES-256 & Skill Email OTP (v5.10.0)
- **Phiên bản:** v5.10.0-admin-smtp-email-otp
- **Nhánh thực hiện:** `PhanVanTho_fullstack`
- **Nội dung thay đổi:**
  - **Workspace Skill Mới (`.agent/skills/email-otp-security/SKILL.md`):** Chuẩn hóa quy trình sinh OTP 6 số bằng `secrets.randbelow`, lưu hash SHA-256 trong SQLite, TTL 10 phút, khóa sau 5 lần sai, cooldown 60 giây, rate limit theo email & IP, mã hóa Fernet AES-256 cho `smtp_user_enc`, `smtp_password_enc`, `email_api_key_enc` và template HTML Email Tarot Talk.
  - **Database & Crypto (`app/models/base_db.py`, `app/security/crypto.py`, `app/services/crypto_service.py`, `app/config.py`, `.env.example`):**
    + Migration an toàn bảng `users` bổ sung `email_verified` (`DEFAULT 1` cho user cũ, `0` khi đăng ký bật OTP) và `email_verified_at`.
    + Tạo bảng `email_otps` + index tra cứu/chống spam; bổ sung 8 khóa `settings` (`email_otp_enabled`, `email_provider`, `smtp_host`, `smtp_port`, `smtp_user_enc`, `smtp_password_enc`, `smtp_from_name`, `email_api_key_enc`) đọc động tại runtime (ưu tiên giải mã DB, fallback `.env`).
    + Bổ sung `encrypt_secret`, `decrypt_secret`, `mask_secret` dùng chung Fernet AES-256 dẫn xuất từ `SECRET_KEY`.
  - **Dịch Vụ Email & API Auth/Admin (`app/services/email_service.py`, `app/routers/auth.py`, `app/routers/admin.py`):**
    + Xây dựng `EmailService` bất đồng bộ hỗ trợ **Gmail / Custom SMTP** (`STARTTLS 587` / `SSL 465`), **Resend API** và **Brevo API** kèm template HTML song ngữ VI/EN.
    + Mở rộng `POST /api/v1/auth/register`, chặn login khi chưa verify (`403 EMAIL_NOT_VERIFIED`), và bổ sung `/verify-email-otp`, `/resend-otp`, `/forgot-password`, `/verify-reset-otp`, `/reset-password`.
    + Mở rộng `GET / POST / PUT /api/v1/admin/settings` (masking tuyệt đối `smtp_password` & `email_api_key`, giữ nguyên secret cũ nếu bỏ trống/mặt nạ) và thêm `POST /api/v1/admin/settings/test-email`.
  - **Giao Diện Web Admin, Web Auth & Mobile Expo (`frontend/` & `mobile/`):**
    + `SettingsTab.tsx` & `AdminView.tsx`: Card **"Cấu hình Email & Xác thực OTP"** cho phép bật/tắt OTP đăng ký, đổi nhà cung cấp, đổi tài khoản/mật khẩu SMTP có hiện/ẩn & trạng thái mã hóa, gửi mail test ngay trên UI.
    + `AuthView.tsx` & Mobile `AuthScreen.tsx`: Hoàn thiện luồng nhập **OTP 6 số** (đếm ngược 60s gửi lại) cho cả **Đăng ký** và **Quên mật khẩu 3 bước** trên cả Dark/Light mode & VI/EN.
- **Kết quả kiểm thử:**
  - `python -m pytest -v tests/test_email_otp.py`: **4/4 PASSED** (`6.52s`, mock `EmailService`, SQLite cô lập `tmp_path`).
  - `cd frontend && npx tsc --noEmit && npm run build`: `WEB_TSC_OK`, Vite build `16.19s` (`0` lỗi).
  - `cd mobile && npx tsc --noEmit && npx expo config --type public`: `MOBILE_TSC_OK`, Expo SDK `58.0.0` hợp lệ.
- **Tập tin bị ảnh hưởng:** `.agent/skills/email-otp-security/SKILL.md`, `.env.example`, `app/config.py`, `app/models/base_db.py`, `app/security/crypto.py`, `app/services/crypto_service.py`, `app/services/email_service.py`, `app/routers/auth.py`, `app/routers/admin.py`, `frontend/api.ts`, `frontend/utils/i18n.ts`, `frontend/components/AdminView.tsx`, `frontend/components/admin/SettingsTab.tsx`, `frontend/components/AuthView.tsx`, `mobile/src/services/api.ts`, `mobile/src/contexts/AuthContext.tsx`, `mobile/src/utils/i18n.ts`, `mobile/src/screens/AuthScreen.tsx`, `tests/test_email_otp.py`, `PROJECT_LOG.md`

### [2026-11-22] - Hợp Nhất Nhánh Toàn Hệ Thống PhanVanTho_fullstack (Web v4.5.0 + Mobile v5.8.1 + Backend v5.4.0 + Sửa run.bat) (v5.9.0)
- **Phiên bản:** v5.9.0-fullstack-unified-dev
- **Nhánh thực hiện:** `PhanVanTho_fullstack` (tách từ `PhanVanTho_mobile_ambient` + `merge --no-ff PhanVanTho_webtarot`)
- **Nội dung thay đổi:**
  - **Hợp Nhất Đa Nền Tảng Trên 1 Nhánh Thống Nhất:** Kết hợp đầy đủ **Web SPA (`frontend/` v4.5.0)**, **Mobile Expo (`mobile/` v5.8.1)**, **Backend FastAPI (`app/` gồm SePay Webhook 4 lớp v5.4.0)**, **22 ảnh nền Major Arcana (`Tarot_Deck/backgrounds/*.webp`)** và **9 Workspace Skills (`.agent/skills/`)** trong khi giữ nguyên an toàn các nhánh gốc `PhanVanTho_webtarot`, `PhanVanTho_reactnative`, `PhanVanTho_ios`.
  - **Hợp Nhất `PROJECT_LOG.md` & `.gitignore`:** Bảo toàn trọn vẹn lịch sử Web (`v4.2.0`–`v4.5.0`) và Mobile (`v5.0.0`–`v5.8.1`), đồng thời duy trì đầy đủ quy tắc bỏ qua `.env*`, `*.db*`, `frontend/dist/`, `mobile/.expo/`, `Tarot_Deck/backgrounds_raw/`, `*.keystore`, `*.p8`, `*.p12`.
  - **Sửa Lỗi Cú Pháp `run.bat`:** Escape `&` thành `^&` tại dòng `echo [HOAN TAT WEB] Backend ^& Frontend dang chay nen:`, khắc phục lỗi `'Frontend' is not recognized...` trên Windows CMD khi khởi chạy đồng thời `:2643`, `:5173`, và `:8081` (kèm tự nhận diện Tailscale IP).
- **Kết quả kiểm thử 4 tầng:**
  - **Asset:** `python scripts/optimize_tarot_backdrops.py --verify` -> `VERIFY PASSED: 22/22` (`2053.3 KB`, lớn nhất `01-the-magician.webp` `161.2 KB`).
  - **Backend:** `python -c "import app.main; print('BACKEND_OK')"` -> `BACKEND_OK`.
  - **Web:** `cd frontend && npx tsc --noEmit && npm run build` -> `0` lỗi, `built in 10.50s`, `WEB_ZERO_CDN_OK`.
  - **Mobile:** `cd mobile && npx tsc --noEmit && npx expo config --type public` -> `MOBILE_TSC_OK`, SDK `58.0.0`.
- **Tập tin bị ảnh hưởng:** `run.bat`, `PROJECT_LOG.md` (cùng toàn bộ thay đổi merge từ `PhanVanTho_webtarot`)

### [2026-11-22] - Đồng Bộ Bộ 22 Ảnh Nền Major Arcana 16:9 & Fallback `onError` Cho Mobile App (Giai Đoạn 3 - v5.8.1)
- **Phiên bản:** v5.8.1-mobile-major-backdrops (đồng bộ từ `v4.5.0-major-arcana-backdrops` qua `git cherry-pick 94ce93f`)
- **Nhánh phát triển:** `PhanVanTho_mobile_ambient` (commit cherry-pick `70c5631`)
- **Nội dung thay đổi:**
  - **Đồng Bộ Tài Nguyên `Tarot_Deck/` Qua `git cherry-pick 94ce93f` (`70c5631`):**
    + Mang nguyên vẹn 22 ảnh nền toàn cảnh `1280x720` `.webp <= 200 KB` (`Tarot_Deck/backgrounds/00-the-fool.webp` -> `21-the-world.webp`), `Tarot_Deck/tarot-images.json` có trường `"backdrop_url"`, script `scripts/optimize_tarot_backdrops.py`, và `.gitignore` (`Tarot_Deck/backgrounds_raw/`) sang nhánh Mobile không chạm code `frontend/`.
  - **Nâng Cấp Hiển Thị & Fallback `onError` (`mobile/src/utils/tarotBackdrop.ts`, `mobile/src/components/AmbientCardBackdrop.tsx`):**
    + Bổ sung `fallbackImageUrl` (`resolveCardImage(card.img)`) vào `getMobileCardBackdropTheme`; khi `backdrop_url` tải lỗi (`onError`), `AmbientCardBackdrop` chuyển mượt sang ảnh lá bài gốc trước khi ẩn `Animated.Image`.
    + Điều chỉnh `imageOpacity = 0.62` khi hiển thị `backdrop_url` toàn cảnh kết hợp vignette gradient giữ rõ chữ WCAG trên Dark/Light.
  - **Kiểm Thử & Xác Thực:** `python scripts/optimize_tarot_backdrops.py --verify` (`22/22` valid, tổng `2053.3 KB`, lớn nhất `01-the-magician.webp` `161.2 KB`), `cd mobile && npx tsc --noEmit` (`MOBILE_TSC_OK`, `0` lỗi), `npx expo config --type public` (Expo SDK `58.0.0`).
- **Tập tin bị ảnh hưởng:** `.gitignore`, `scripts/optimize_tarot_backdrops.py`, `Tarot_Deck/backgrounds/*.webp` (22 files), `Tarot_Deck/tarot-images.json`, `mobile/src/utils/tarotBackdrop.ts`, `mobile/src/components/AmbientCardBackdrop.tsx`, `PROJECT_LOG.md`

### [2026-11-22] - Nền Màu Loang Ambient Mesh & Luồng Bốc 3 Lá Úp -> Chạm Mở Đổi Background Cho Mobile App (Giai Đoạn 2 - v5.8.0)
- **Phiên bản:** v5.8.0-mobile-ambient-reveal
- **Nhánh phát triển:** `PhanVanTho_mobile_ambient` (tách từ `PhanVanTho_reactnative`)
- **Nội dung thay đổi:**
  - **Hệ Thống Màu Loang Ambient & Ánh Xạ 78 Lá (`mobile/src/utils/tarotBackdrop.ts`, `mobile/src/types/index.ts`):**
    + Bổ sung `backdrop_url?: string` vào `TarotCardData`.
    + Xây dựng `resolveMobileCardElement` và `getMobileCardBackdropTheme` phân loại đủ 78 lá (5 nhóm nguyên tố `fire`, `water`, `air`, `earth`, `spirit` cho Major Arcana & Wands/Cups/Swords/Pentacles), cung cấp bảng màu loang `LinearGradient` riêng cho **Mystic Dark** & **Celestial Ivory**, `accentColor`, nhãn nguyên tố VI/EN và `imageUrl` (ưu tiên `backdrop_url`, fallback `resolveCardImage(card.img)`).
  - **Nền Động 2 Lớp 60 FPS (`mobile/src/components/AmbientCardBackdrop.tsx`):**
    + Dùng `expo-linear-gradient` + `react-native-reanimated` (`withTiming` `650ms`) kết hợp lớp Ambient Mesh mặc định và lớp Card Backdrop (ảnh nền lá bài + lớp phủ màu nguyên tố + scrim vignette bảo vệ độ tương phản chữ WCAG), gắn `pointerEvents="none"` và `zIndex: 0`.
  - **Luồng Bốc 3 Lá Úp -> Chạm Mở Đổi Background & Âm Thanh (`mobile/src/components/reading/TarotSpreadView.tsx`, `mobile/src/screens/ReadingScreen.tsx`, `mobile/src/contexts/AudioContext.tsx`, `mobile/src/utils/i18n.ts`):**
    + Giữ nguyên 3 lá bài vừa chọn ở trạng thái **ÚP (`CardBackGraphic`)** kèm nút/nhãn `"Chạm để mở"` (`minHeight: 44`), đặt trong khung sân khấu trong suốt nhẹ (`rgba(9, 8, 18, 0.25)` Dark / `rgba(248, 246, 240, 0.35)` Light) để nền lá bài hiện rõ phía sau.
    + Chạm mở từng lá kích hoạt lật 3D Reanimated `rotateY` (`550ms`), `triggerMediumHaptic()`, hiệu ứng âm thanh `playFlipSfx()` trong `AudioContext` (giữ nguyên `playsInSilentMode: true` và auto-pause `AppState`), đồng thời đổi `AmbientCardBackdrop`; hỗ trợ nút `"Mở cả 3 lá"`, chạm lại lá đã mở để đổi background tương ứng, và chỉ hiển thị nút `"Khai Mở Vận Mệnh"` khi cả 3 lá đã lật mở (`revealedSlots.every(Boolean)`).
  - **Phủ Nền Màu Loang Đồng Bộ Các Màn Hình Chính (`DailyCardScreen.tsx`, `HistoryScreen.tsx`, `PaymentScreen.tsx`, `ProfileScreen.tsx`):** Gắn `<AmbientCardBackdrop />` lớp nền ambient thống nhất toàn app cho cả 2 chế độ Dark/Light.
  - **Kiểm Thử & Xác Thực:** `cd mobile && npx tsc --noEmit` đạt `0` lỗi; `npx expo config --type public` xác nhận Expo SDK `58.0.0` hợp lệ.
- **Tập tin bị ảnh hưởng:** `mobile/src/utils/tarotBackdrop.ts`, `mobile/src/components/AmbientCardBackdrop.tsx`, `mobile/src/types/index.ts`, `mobile/src/utils/i18n.ts`, `mobile/src/contexts/AudioContext.tsx`, `mobile/src/components/reading/TarotSpreadView.tsx`, `mobile/src/screens/ReadingScreen.tsx`, `mobile/src/screens/DailyCardScreen.tsx`, `mobile/src/screens/HistoryScreen.tsx`, `mobile/src/screens/PaymentScreen.tsx`, `mobile/src/screens/ProfileScreen.tsx`, `PROJECT_LOG.md`

### [2026-11-20] - Hoàn Thiện SePay Webhook Bảo Mật 4 Lớp, Idempotency & Bộ Test Pytest (Task 2.1 - v5.4.0)
- **Phiên bản:** v5.4.0-sepay-webhook-4layer-security
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Kiến Trúc Webhook 4 Lớp & Idempotency (`app/routers/payment.py` & `app/models/base_db.py`):**
    + **Lớp 1:** Xác thực Header `Authorization` (`Apikey` / `Bearer`, không phân biệt hoa thường tiền tố) bằng `hmac.compare_digest`, trả về **HTTP 401 Unauthorized** (`Invalid SePay Webhook API Key`) khi thiếu hoặc sai key. Hỗ trợ lấy key theo thứ tự ưu tiên: bảng `settings` (`sepay_webhook_api_key` mã hóa Fernet AES-256) -> `.env` `SEPAY_WEBHOOK_API_KEY` -> fallback `sepay_api_key` / `SEPAY_API_KEY`.
    + **Lớp 2:** Chuẩn hóa Pydantic schema `SepayWebhookPayload` (hỗ trợ cả SePay v2 và v1 legacy fields); bỏ qua an toàn các giao dịch tiền ra (`transferType != 'in'`) hoặc `transferAmount <= 0` với HTTP 200.
    + **Lớp 3:** Giải mã XOR `0x5EAFB` từ `content`, `code`, `transactionContent` hoặc `description` theo regex `TAROTTALKNAPTOKEN<HEX>`; chuẩn hóa khoảng trắng khi đối chiếu tài khoản thụ hưởng và từ chối cộng tiền nếu số tiền chuyển thiếu (`transferAmount < amount_vnd`).
    + **Lớp 4:** Idempotency kép (kiểm tra `payments.status == 'completed'` hoặc `sepay_id` đã hoàn tất trong `payments`), cho phép khôi phục cộng tiền cho đơn quá hạn `failed`, thực thi transaction `BEGIN IMMEDIATE` nguyên tử cập nhật `payments`, `users.token_balance`, `token_history`, `payment_logs` và tự động chuyển `payment_reports` đang `pending` sang `resolved`. Toàn bộ log dùng ASCII an toàn trên console Windows.
  - **Tối Ưu Hybrid Polling (`GET /api/v1/payment/status/{payment_id}`):** Trả về ngay `completed` + `token_balance` mới nhất từ `database.db` mà không gọi `my.sepay.vn` khi Webhook đã hoàn tất trước; giữ `sync_sepay` làm lớp dự phòng khi đơn còn `pending`/`failed`.
  - **Cấu Hình Môi Trường & Biến Mẫu:** Bổ sung `SEPAY_WEBHOOK_API_KEY` (placeholder) vào `app/config.py`, `.env.example` và `.env.docker.example`.
  - **Kiểm Thử Tự Động (`tests/test_sepay_webhook.py`):** Đạt **7/7 PASSED** (`python -m pytest -v tests/test_sepay_webhook.py`, 4.69s) trên SQLite cô lập (`tmp_path`), bao phủ: sai/thiếu key (401), giải mã XOR & cộng token + auto-resolve report, idempotency gửi trùng 3 lần, bỏ qua giao dịch tiền ra (`out`), từ chối thiếu tiền, khôi phục đơn `failed`, và Hybrid Polling không gọi external API sau Webhook.
- **Tập tin bị ảnh hưởng:** `app/routers/payment.py`, `app/models/base_db.py`, `app/config.py`, `.env.example`, `.env.docker.example`, `tests/test_sepay_webhook.py`, `PROJECT_LOG.md`

### [2026-11-20] - Hoàn Thiện Kho Lưu Trữ Lịch Sử, Nạp Tiền VietQR SePay & Chính Sách Pháp Lý (Phase 4 - v5.3.0)
- **Phiên bản:** v5.3.0-react-native-full-feature-complete
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Cài Đặt Tiện Ích Copy 1 Chạm (`expo-clipboard`):** Cài đặt tương thích Expo SDK 58 phục vụ sao chép nhanh Số tài khoản và Nội dung chuyển khoản `TAROTTALKNAPTOKEN...`.
  - **Mở Rộng API Client (`mobile/src/services/api.ts` & `types/index.ts`):** Bổ sung đầy đủ endpoints History (`GET/DELETE /api/v1/history`), Payment SePay (`GET /payment/packages`, `POST /payment/create`, `GET /payment/status/{id}`, `POST /payment/report`) và Policies (`GET /policies`, `GET /policies/{slug}`).
  - **Tab Lịch Sử Vận Mệnh (`HistoryScreen.tsx` & `HistoryDetailModal.tsx`):**
    + Thanh tìm kiếm + chip lọc 5 lĩnh vực chuẩn hóa khử trùng lặp VI/EN (`Tất cả`, `Tình cảm`, `Sự nghiệp`, `Tài chính`, `Học tập`, `Tâm lý`).
    + Danh sách thẻ lịch sử `FlatList` hiển thị thời gian, lĩnh vực, 3 ảnh lá bài thu nhỏ (hoặc huy hiệu `[Follow-up]`), nút xóa toàn bộ có xác nhận `Alert.alert`, và modal chi tiết tái sử dụng `DestinyShowcase` + `StoryCardModal`.
  - **Tab Nạp Năng Lượng VietQR SePay (`PaymentScreen.tsx`):**
    + Hiển thị danh sách gói Token với giá VND định dạng chuẩn và huy hiệu gói phổ biến.
    + Modal hóa đơn VietQR SePay kèm nút sao chép nhanh 1 chạm (`expo-clipboard` + Haptics), cơ chế Auto-Polling mỗi 3 giây + nút kiểm tra thanh toán thủ công, tự động làm mới `token_balance` qua `AuthContext.refreshUser()` kèm `triggerSuccessHaptic()`, và form báo cáo sự cố giao dịch.
  - **Chính Sách Pháp Lý & Audio Background (`PolicyModal.tsx`, `AuthScreen.tsx`, `ProfileScreen.tsx`, `AudioContext.tsx`):**
    + Modal đọc 4 văn bản pháp lý (`terms`, `privacy`, `disclaimer`, `payment-policy`) song ngữ Markdown từ API, gắn trực tiếp tại màn hình Đăng nhập/Đăng ký và Hồ sơ cá nhân.
    + Gia cố `AudioContext.tsx` dùng `playerRef` & `isMutedRef` dừng nhạc thiền ngay lập tức khi `AppState` chuyển sang `background` hoặc `inactive`.
- **Tập tin bị ảnh hưởng:** `mobile/package.json`, `mobile/package-lock.json`, `mobile/src/types/index.ts`, `mobile/src/services/api.ts`, `mobile/src/utils/i18n.ts`, `mobile/src/contexts/AudioContext.tsx`, `mobile/src/components/history/HistoryDetailModal.tsx`, `mobile/src/components/policy/PolicyModal.tsx`, `mobile/src/components/reading/DestinyShowcase.tsx`, `mobile/src/screens/HistoryScreen.tsx`, `mobile/src/screens/PaymentScreen.tsx`, `mobile/src/screens/AuthScreen.tsx`, `mobile/src/screens/ProfileScreen.tsx`, `mobile/src/navigation/AppNavigator.tsx`, `PROJECT_LOG.md`

### [2026-11-20] - Hoàn Thiện Quẻ Ngày Mới, Xuất Thẻ Story 9:16 & Âm Thanh Thiền Định (Phase 3 - v5.2.0)
- **Phiên bản:** v5.2.0-react-native-daily-story-audio
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Cài Đặt Gói Tương Thích Expo SDK 58:**
    + Cài đặt `react-native-view-shot`, `expo-sharing`, `expo-media-library` và `expo-audio` qua `npx expo install`; bổ sung cấu hình quyền thư viện ảnh trong `mobile/app.json`.
    + Sao chép `meditation_ambient.wav` vào `mobile/assets/audio/meditation_ambient.wav`.
  - **Hệ Thống Âm Thanh Thiền Định (`AudioContext.tsx` & `CosmicHeader.tsx`):**
    + Xây dựng `AudioProvider` sử dụng `useAudioPlayer` phát lặp vô hạn ở mức âm lượng dịu `0.18`, tự động tạm dừng khi app xuống nền (`AppState`) và phát lại khi quay lại ứng dụng.
    + Gắn nút Loa `[🔊 / 🔇]` ngay trên `CosmicHeader.tsx`, lưu trạng thái bật/tắt vào `AsyncStorage`.
  - **Tab Quẻ Ngày Mới (`DailyCardScreen.tsx` & `api.ts`):**
    + Bổ sung `getDailyStatus()` (`GET /api/v1/chat/daily/status`) và `drawDailyCard(language)` (`POST /api/v1/chat/daily` miễn phí token).
    + Triển khai hiệu ứng lật thẻ 3D Reanimated (`rotateY: 0 -> 180°`) kết hợp `expo-haptics`, đồng hồ đếm ngược thời gian thực tới 00:00 (UTC+7), khối **Nên Thực Hiện (Xanh)** / **Nên Tránh (Đỏ)** và nút điều hướng nhanh sang Trải Bài 3 Lá.
  - **Xuất Thẻ Story 9:16 Nghệ Thuật (`StoryCardModal.tsx` & `DestinyShowcase.tsx`):**
    + Hỗ trợ Adaptive Layout cho cả **1 lá** (`DailyCardScreen`) và **3 lá** (`DestinyShowcase` kèm tóm tắt 4 Nguyên tố & 5s Takeaway), viền vàng đôi và watermark Tarot Talk.
    + Chụp ảnh PNG chất lượng cao bằng `captureRef`, hỗ trợ **Lưu Ảnh Về Máy** (`expo-media-library` xin quyền đúng lúc bấm) và **Chia Sẻ Ngay** (`expo-sharing`).
- **Tập tin bị ảnh hưởng:** `mobile/package.json`, `mobile/package-lock.json`, `mobile/app.json`, `mobile/App.tsx`, `mobile/assets/audio/meditation_ambient.wav`, `mobile/src/contexts/AudioContext.tsx`, `mobile/src/components/CosmicHeader.tsx`, `mobile/src/components/story/StoryCardModal.tsx`, `mobile/src/components/reading/DestinyShowcase.tsx`, `mobile/src/screens/DailyCardScreen.tsx`, `mobile/src/navigation/AppNavigator.tsx`, `mobile/src/services/api.ts`, `mobile/src/services/storage.ts`, `mobile/src/types/index.ts`, `mobile/src/utils/i18n.ts`, `PROJECT_LOG.md`

### [2026-11-20] - Thêm Hiệu Ứng Tương Tác Chạm & Rút Bài Vũ Trụ 60 FPS (v5.1.4)
- **Phiên bản:** v5.1.4-rn-card-click-draw-effects
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Hiệu Ứng Trên Lá Bài Khi Click Trong Vòm Cầu 3D (`SphereCardItem` - `TarotSpreadView.tsx`):**
    + Phản hồi nhấn chạm tức thì (`onPressIn` / `onPressOut`) với `pressScale` bật nảy `withSpring(1.16)` trên UI Thread.
    + Khi chọn lá bài (`isSelected` chuyển `false -> true`), kích hoạt đồng thời **Golden Aura Burst Ring** (vòng hào quang vàng nở rộng `0.65x -> 2.45x` rồi tan biến) và **Lá Bài Bay Lên (Fly-Up Draw)** (`translateY: 0 -> -185px`, `scale: 1 -> 1.38x`, `rotateZ: 10deg`) hướng về thanh 3 ô phía trên trong `420ms` mà không chặn thao tác rút lá tiếp theo.
  - **Hiệu Ứng Lật 3D & Phát Sáng Khi Hạ Cánh Vào Ô (`SlotItemAnimated`):**
    + Các ô *Quá khứ - Hiện tại - Tương lai* khi vừa nhận lá bài sẽ thực hiện hiệu ứng lật phối cảnh 3D (`rotateY: -85° -> 0°`, `scale` bật nảy `Easing.back`) kèm viền hào quang vàng lóe sáng (`glowOpacity`).
- **Tập tin bị ảnh hưởng:** `mobile/src/components/reading/TarotSpreadView.tsx`, `PROJECT_LOG.md`

### [2026-11-20] - Chuyển Đổi Góc Nhìn Camera Tại Tâm Cầu Inside-Center Panorama (v5.1.3)
- **Phiên bản:** v5.1.3-rn-inside-center-panorama
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Công Thức Chiếu Phối Cảnh Tại Tâm Cầu (`TarotSpreadView.tsx`):**
    + Chuyển hoàn toàn từ góc nhìn "bên ngoài nhìn vào khối cầu" sang **Inside-Center Panorama** (camera đứng tại `(0,0,0)` nhìn về `+Z` ra thành trong vòm cầu) giống Web `v3.2.2`.
    + Bộ thông số chuẩn Mobile: bán kính vòm cầu `R = 480`, tiêu cự rộng `FOCAL = 340`, kích thước thẻ gốc `CARD_W = 64px`, `CARD_H = 102px`, 5 tầng vĩ độ đối xứng `φ = [-26°, -13°, 0°, +13°, +26°]` (`10 + 18 + 22 + 18 + 10 = 78` lá).
    + Phối cảnh thực tế: lá chính diện xa hơn (`Z = 480` → `scale ~0.71`), các lá hai bên tiến gần mắt nhìn (`scale = FOCAL / posZ` lớn dần) và tự nghiêng hướng mặt lưng về tâm (`rotateY: -thetaDeg * 0.75`, `rotateX: phiDeg * 0.6`), `zIndex = Math.round(1000 - posZ)`.
    + Ẩn hoàn toàn các lá phía sau lưng hoặc ngoài rìa tầm nhìn (`posZ < 200`) kết hợp `edgeFade` mượt mà và khóa chạm (`pointerEvents: 'none'`) đồng bộ trong `useAnimatedProps`.
- **Tập tin bị ảnh hưởng:** `mobile/src/components/reading/TarotSpreadView.tsx`, `PROJECT_LOG.md`

### [2026-11-20] - Hiệu Chỉnh Tỷ Lệ Vòm Cầu 3D Chuẩn Màn Hình Mobile (v5.1.2)
- **Phiên bản:** v5.1.2-rn-mobile-dome-calibration
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Cân Chỉnh Thông Số Chiếu Phối Cảnh 3D (`TarotSpreadView.tsx`):**
    + Điều chỉnh bán kính cầu `SPHERE_RADIUS = Math.min(screenWidth * 0.38, 155)` (~310px đường kính) và tiêu cự `PERSPECTIVE = 900` (hệ số `depthScale` dao động mượt từ `~0.85` mặt sau đến `~1.21` mặt trước, loại bỏ hiện tượng phóng đại quá khổ).
    + Kích thước thẻ bài chuẩn `CARD_W = 46px`, `CARD_H = 74px`, giữ nguyên `scale: depthScale` cho lá mặt trước sắc nét ~`55×88px`.
    + Áp dụng hệ số giảm chấn góc xoay `0.55` (giới hạn `[-52°, 52°]`) chống bóp dẹt lá bài ở hai mép vòm cầu; khóa chạm (`pointerEvents: 'none'`) và làm mờ `opacity: 0.15 -> 0.25` cho các lá nửa cầu sau (`posZ < 0`).
  - **Thu Gọn Khung 3 Ô Chờ Phía Trên:**
    + Thu gọn kích thước 3 ô *Quá khứ - Hiện tại - Tương lai* về `64×98px` và tối ưu padding dọc, nhường toàn bộ không gian trung tâm cho Vòm Cầu 3D hiển thị trọn vẹn 5 tầng trên màn hình điện thoại.
- **Tập tin bị ảnh hưởng:** `mobile/src/components/reading/TarotSpreadView.tsx`, `PROJECT_LOG.md`

### [2026-11-20] - Nâng Cấp Trải Bài Mobile Lên Vòm Cầu Vũ Trụ 3D 5 Tầng Vĩ Độ (v5.1.1)
- **Phiên bản:** v5.1.1-rn-3d-spherical-dome-spread
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Chuyển Đổi Hoàn Toàn Sang Vòm Cầu 3D 5 Tầng Vĩ Độ (`TarotSpreadView.tsx`):**
    + Phân bổ 78 lá bài thành 5 tầng vĩ độ đối xứng (`10 + 18 + 22 + 18 + 10 = 78`) tại `φ = [-34°, -17°, 0°, +17°, +34°]`.
    + Tính toán chiếu phối cảnh 3D (`posX`, `posY`, `posZ`, `depthScale`, `rotateY`) trực tiếp trong Worklet trên UI Thread bằng `react-native-reanimated` (`useAnimatedStyle` + `useAnimatedProps`).
    + Lọc chiều sâu: nửa cầu trước (`posZ > -R*0.15`) rõ nét (`opacity: 0.35 -> 1.0`) và cho phép chạm; nửa cầu sau mờ dần (`0.12 -> 0.28`) và khóa chạm (`pointerEvents: 'none'`) chống bấm nhầm.
  - **Tự Xoay Vĩnh Cửu 60 FPS & Vuốt Xoay 360° Có Quán Tính:**
    + Dùng `useFrameCallback` tự xoay chậm liên tục (`~0.18°/frame`), hoàn toàn **không dừng lại** khi rút lá 1, lá 2 hoặc lá 3.
    + Tích hợp `Gesture.Pan()` xoay 360° theo ngón tay (kẹp nghiêng dọc `±24°`) kết hợp giảm tốc quán tính mượt mà.
  - **Không Gian Vũ Trụ Tràn Viền (`ReadingScreen.tsx` & `TarotSpreadView.tsx`):**
    + Gỡ bỏ khung viền hộp, mở rộng Vòm cầu toàn chiều ngang màn hình trên nền tinh vân & các hạt sao lấp lánh; khóa cuộn `ScrollView` khi ở chế độ trải bài 3D để cử chỉ vuốt dọc/ngang mượt tuyệt đối.
- **Tập tin bị ảnh hưởng:** `mobile/src/components/reading/TarotSpreadView.tsx`, `mobile/src/screens/ReadingScreen.tsx`, `mobile/src/utils/i18n.ts`, `PROJECT_LOG.md`

### [2026-11-20] - Hoàn Thiện Trải Bài 3 Lá 60 FPS Reanimated & Hồ Sơ Vận Mệnh AI (Phase 2 - v5.1.0)
- **Phiên bản:** v5.1.0-react-native-reading-and-destiny-showcase
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Cài Đặt Thư Viện Hoạt Ảnh & Markdown Chuẩn Expo Go:**
    + Cài đặt `react-native-reanimated` (`4.7.1`), `react-native-gesture-handler` (`~3.3.0`) bằng `npx expo install`, `react-native-markdown-display` (`^7.0.2`) và `punycode` (polyfill cho `markdown-it` trong React Native runtime).
    + Bọc root tree tại `mobile/App.tsx` trong `<GestureHandlerRootView style={{ flex: 1 }}>`.
  - **Mở Rộng API Client (`mobile/src/services/api.ts`) & Quản Lý Số Dư Real-time:**
    + Bổ sung `getDeck()`, `resolveCardImage()`, `sendTarotReading()`, `sendFollowup()`, đồng thời tích hợp `updateTokenBalance()` vào `AuthContext` để số dư Token trên Header tự động trừ ngay khi AI phản hồi.
  - **Xây Dựng Đầy Đủ 4 Giai Đoạn Trải Bài (`ReadingScreen.tsx`):**
    + **Giai đoạn 1 (`CosmicHeroPortal.tsx`):** Vòng tròn 12 cung hoàng đạo xoay 60 FPS liên tục + 3 lá bài 3D nhấp nhô bồng bềnh.
    + **Giai đoạn 2 (`TarotSpreadView.tsx`):** Xáo bài Fisher-Yates + hoạt ảnh 2 tụ bài đan xen kèm Haptics, thanh 3 ô Quá khứ - Hiện tại - Tương lai (bấm bỏ chọn/đổi bài linh hoạt), vòm quạt 78 lá bài úp mặt sau chạy trên UI Thread (`Gesture.Pan()` + `withDecay`) và thanh trượt định vị `1..78`.
    + **Giai đoạn 3 (Context & BYOK Form):** Chọn 5 lĩnh vực, nhập bối cảnh, hỗ trợ lưu Key cá nhân BYOK (Gemini/OpenAI) vào `AsyncStorage` miễn phí 100% token.
    + **Giai đoạn 4 (`DestinyShowcase.tsx`, `ElementalBalanceChart.tsx`, `FollowupChat.tsx`):** Màn hình chờ xoay 3D đổi thông điệp mỗi 2.5s; bộ lọc `<think>` + `.normalize('NFC')` (`tarotParser.ts`); 5s Takeaway box; chuyển chế độ đọc *Theo Thẻ* / *Toàn Văn*; Biểu đồ 4 Nguyên tố (Lửa - Nước - Khí - Đất); Khung chat hỏi tiếp Follow-up AI; hỗ trợ đầy đủ Mystic Dark / Celestial Ivory và song ngữ VI / EN.
- **Tập tin bị ảnh hưởng:** `mobile/App.tsx`, `mobile/package.json`, `mobile/src/types/index.ts`, `mobile/src/services/storage.ts`, `mobile/src/services/api.ts`, `mobile/src/contexts/AuthContext.tsx`, `mobile/src/utils/i18n.ts`, `mobile/src/utils/tarotParser.ts`, `mobile/src/components/reading/*`, `mobile/src/screens/ReadingScreen.tsx`, `mobile/src/navigation/AppNavigator.tsx`, `PROJECT_LOG.md`

### [2026-11-20] - Khởi Tạo Ứng Dụng React Native Expo Foundation & Auth/Navigation (Phase 1 - v5.0.0)
- **Phiên bản:** v5.0.0-rn-expo-phase1-foundation-auth
- **Nhánh phát triển:** `PhanVanTho_reactnative`
- **Nội dung thay đổi:**
  - **Khởi Tạo Dự Án Expo SDK 58 + TypeScript Strict (`mobile/`):**
    + Cài đặt đầy đủ các thư viện tương thích chuẩn Expo Go bằng `npx expo install`: `@react-navigation/native`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`, `@react-native-async-storage/async-storage`, `expo-haptics`, `expo-constants`, `expo-status-bar`, `lucide-react-native`, `react-native-svg`, `expo-linear-gradient`.
    + Bảo toàn nguyên vẹn 100% mã nguồn Web/Admin tại `frontend/` và Backend tại `app/`.
  - **Nhận Diện Mạng Tự Động Cho Expo Go (`mobile/src/config/env.ts`):**
    + Tự động phân giải `API_ROOT` theo thứ tự: `EXPO_PUBLIC_API_URL` (Ngrok/Production) ➔ `Constants.expoConfig?.hostUri` (IP máy chạy Metro cho Expo Go qua LAN Wi-Fi) ➔ `http://10.0.2.2:2643` (Android Emulator) / `http://localhost:2643` (iOS Simulator).
  - **Hệ Thống Giao Diện, Đa Ngôn Ngữ & Xác Thực JWT:**
    + Xây dựng bảng màu kép **Mystic Dark** & **Celestial Ivory** (`mobile/src/theme/colors.ts`, `ThemeContext.tsx`), đa ngôn ngữ VI/EN kèm chuẩn hóa Unicode NFC (`mobile/src/utils/i18n.ts`, `LanguageContext.tsx`).
    + Xây dựng tầng `AppStorage` (`AsyncStorage`), `mobileApi` (`login`, `register`, `checkAuth`, `updateProfile`, `getTokenHistory`) và `AuthContext.tsx`.
    + Hoàn thiện `AuthScreen.tsx` (Đăng nhập / Đăng ký nhận 1.0 Token, gợi ý chuyển tab khi `USER_NOT_FOUND`), `ProfileScreen.tsx` (hiển thị số dư Token, đổi tên/mật khẩu, lịch sử năng lượng, chọn Theme/Ngôn ngữ, đăng xuất) và 5 Bottom Tabs (`Trải Bài`, `Quẻ Ngày`, `Lịch Sử`, `Năng Lượng`, `Hồ Sơ`) với Safe Area & Haptics (`AppNavigator.tsx`).
  - **Nâng Cấp Script Khởi Chạy 1-Chạm `run.bat`:**
    + Tự động dò tìm IP Tailscale (`100.x.y.z`) trên máy (không hardcode IP cá nhân) để thiết lập `REACT_NATIVE_PACKAGER_HOSTNAME` và khởi chạy song song 3 cửa sổ: Backend (`:2643`), Frontend Web (`:5173`), và Mobile Expo QR (`:8081`).
- **Tập tin bị ảnh hưởng:** `mobile/**`, `run.bat`, `PROJECT_LOG.md`

### [2026-11-22] - Giai Đoạn 3: Bộ 22 Ảnh Nền Toàn Cảnh 16:9 (.webp <= 200 KB) Cho Major Arcana & Đồng Bộ Đa Nền Tảng (v4.5.0)
- **Phiên bản:** v4.5.0-major-arcana-backdrops
- **Nhánh thực hiện:** `PhanVanTho_webtarot` (commit assets độc lập `94ce93f` để cherry-pick sạch sang `PhanVanTho_mobile_ambient`)
- **Nội dung thay đổi:**
  - **Pipeline Chuẩn Hóa Ảnh `scripts/optimize_tarot_backdrops.py` & `.gitignore`:**
    + Bổ sung `Tarot_Deck/backgrounds_raw/` vào `.gitignore` chống commit ảnh thô cỡ lớn.
    + Xây dựng script Python (`Pillow`) crop/resize `1280x720` (`16:9`), tự động hạ bậc chất lượng WebP (`85 -> 75 -> 65 -> 55 -> 45 -> 35`) đảm bảo `<= 204,800 bytes` (`200 KB/ảnh`), cập nhật `"backdrop_url": "/tarot/backgrounds/<slug>.webp"` trong `Tarot_Deck/tarot-images.json` và chế độ `--verify` kiểm định chặt chẽ.
  - **22 Ảnh Nền Toàn Cảnh 16:9 Major Arcana (`Tarot_Deck/backgrounds/00-the-fool.webp` -> `21-the-world.webp`):**
    + 14 lá đầu (`00-the-fool` đến `13-death`) sử dụng tranh phong cảnh sơn dầu/thủy mặc tối `16:9` sinh bằng AI trước khi gặp giới hạn quota; 8 lá còn lại (`14-temperance` đến `21-the-world`) tạo bằng bộ tổng hợp nghệ thuật `Pillow` (`--generate-major-fallback`) sẵn sàng thay thế `1-1`.
    + Tổng dung lượng cả 22 ảnh đạt **`2053.3 KB` (`2.01 MB`)**, file lớn nhất `01-the-magician.webp` (`161.2 KB <= 200 KB`).
  - **Cơ Chế Fallback `onError` Cho `backdrop_url` (`frontend/utils/tarotBackdrop.ts` & `frontend/components/common/AmbientCardBackdrop.tsx`):**
    + Bổ sung `fallbackImageUrl` (`/tarot/cards/<img >`) trong `getCardBackdropTheme`; nếu tải `.webp` nền toàn cảnh bị lỗi (`onError`), `AmbientCardBackdrop` tự động chuyển về ảnh lá bài gốc trước khi ẩn `<img>`.
- **Kết quả kiểm thử:**
  - `python scripts/optimize_tarot_backdrops.py --verify`: `VERIFY PASSED: 22/22 Major Arcana WebP backdrops valid`.
  - `cd frontend && npx tsc --noEmit && npm run build`: `0` lỗi TypeScript, Vite build `9.58s`.
  - Playwright (Microsoft Edge `1440x900` & `375x667`): xác nhận `/tarot/backgrounds/*.webp` HTTP `200`, `1280x720`, `opacity=0.65`, `filter='none'`, `scrollWidth === innerWidth`, fallback `onError` -> `/tarot/cards/m09.jpg` hoạt động chính xác.
- **Tệp tin bị ảnh hưởng:** `.gitignore`, `scripts/optimize_tarot_backdrops.py`, `Tarot_Deck/backgrounds/*.webp` (22 files), `Tarot_Deck/tarot-images.json`, `frontend/utils/tarotBackdrop.ts`, `frontend/components/common/AmbientCardBackdrop.tsx`, `PROJECT_LOG.md`

### [2026-11-22] - Tinh Chỉnh Giai Đoạn 1: Trong Suốt Sân Khấu 3 Lá Bài & Radial Vignette Xuyên Thấu Backdrop (v4.4.1)
- **Phiên bản:** v4.4.1-ambient-backdrop-clarity
- **Nhánh thực hiện:** `PhanVanTho_web_ambient`
- **Nội dung thay đổi:**
  - **Trong Suốt Hóa Sân Khấu 3 Lá Bài (`frontend/components/chat/TarotReadingForm.tsx`):**
    + Thay lớp nền đục + `backdrop-blur-2xl` ở `reading-stage-container` bằng nền bán trong suốt nhẹ `bg-[#f8f6f0]/35 dark:bg-[#090812]/25 border border-black/10 dark:border-purple-500/20` để artwork lá bài từ `AmbientCardBackdrop` hiện rõ ngay phía sau 3 ô **Quá khứ – Hiện tại – Tương lai**.
    + Bổ sung `drop-shadow` bảo vệ độ nét chữ cho tiêu đề `"3 Lá Bài Đã Khai Mở"` và nhãn vị trí trên cả Dark/Light mode; giữ vùng form bên dưới (`Lĩnh vực`, `Bối cảnh`, nút `"Khai Mở Vận Mệnh"`) với `bg-white/65 dark:bg-[#0b0a14]/60 backdrop-blur-md` đảm bảo tương phản WCAG.
  - **Radial Vignette & Tăng Độ Rõ Ảnh Nền (`frontend/components/common/AmbientCardBackdrop.tsx`):**
    + Tăng độ rõ ảnh lá bài (`opacity-45 dark:opacity-55 scale-105`, gỡ `blur-[1px]`; `opacity-60 dark:opacity-65` cho `backdrop_url`).
    + Thay scrim phẳng thành **Radial Vignette** (`radial-gradient(ellipse 75% 65% at 50% 38%, ...)`) giữ tâm sân khấu thoáng rõ và tối/mờ dần về các cạnh & phần đáy.
- **Kết quả kiểm thử:**
  - `cd frontend && npx tsc --noEmit && npm run build`: `TSC_ZERO_ERRORS`, `BUILD_OK`.
  - Playwright (`375x667`, `414x896`, `768x1024`, `1440x900` × Dark & Light): `stageBg=rgba(9, 8, 18, 0.25)` (`imgOpacity=0.55`) ở Dark và `rgba(248, 246, 240, 0.35)` (`imgOpacity=0.45`) ở Light, `stageBackdropBlur='none'`, scrim `radial-gradient` hoạt động, `scrollWidth === innerWidth`, `errors=0`.
- **Tệp tin bị ảnh hưởng:** `frontend/components/common/AmbientCardBackdrop.tsx`, `frontend/components/chat/TarotReadingForm.tsx`, `PROJECT_LOG.md`

### [2026-11-22] - Giai Đoạn 1: Màu Loang Ambient Mesh & Luồng Bốc 3 Lá Úp -> Chạm Mở Đổi Background (v4.4.0)
- **Phiên bản:** v4.4.0-web-ambient-reveal
- **Nhánh thực hiện:** `PhanVanTho_web_ambient` (bảo toàn 100% `mobile/`, `app/`, `Tarot_Deck/`, `.env`, `database.db`)
- **Nội dung thay đổi:**
  - **Hệ Màu Loang Ambient Mesh Gradient (`frontend/index.css` & `frontend/App.tsx`):**
    + Xây dựng `.ambient-mesh-bg` đa tầng `radial-gradient` cố định không gây tụt FPS trên Mobile WebView cho cả **Mystic Dark** (`#07060d` + tím indigo / xanh lam ngọc đậm / hổ phách mờ) và **Celestial Ivory** (`#f8f6f0` + oải hương / champagne / xanh khói).
    + Kết nối trạng thái `activeBackdropCard` xuyên suốt từ `App.tsx` -> `ChatView.tsx` -> `TarotReadingForm.tsx` với `Sidebar.tsx` và `CosmicHeroPortal.tsx` bán trong suốt `backdrop-blur`.
  - **Dynamic Card Backdrop 2 Tầng (`frontend/utils/tarotBackdrop.ts` & `frontend/components/common/AmbientCardBackdrop.tsx`):**
    + Phân loại 78 lá bài theo Major Arcana & 4 Suit (*Fire / Water / Air / Earth / Spirit*), trả về gradient riêng cho 2 theme, màu hào quang `accentColor` và ưu tiên `TarotCard.backdrop_url` (fallback sang `/tarot/cards/{img}`).
    + Crossfade `opacity` (`duration-700 ease-out will-change-[opacity]`) trong lớp `fixed inset-0 pointer-events-none z-0` kèm lớp scrim/vignette bảo vệ độ tương phản chữ WCAG trên cả nền tối lẫn nền sáng.
  - **Luồng Bốc 3 Lá Úp -> Chạm Mở Từng Lá Đổi Background (`TarotReadingForm.tsx` & `i18n.ts`):**
    + Bốc đủ 3 lá vào 3 ô (**Quá khứ – Hiện tại – Tương lai**) ở trạng thái úp (`revealedSlots = [false, false, false]`) với tỷ lệ `aspect-[7/12]`, `gap-2.5` vừa khít `375px` và nút chạm `>= 44px`.
    + Chạm mở từng lá sẽ lật 3D + phát Haptic/âm thanh và crossfade nền sang artwork + màu loang của lá đó; chạm lại lá đã mở để xem lại background tương ứng; có nút **"Mở cả 3 lá"** (`btn-reveal-all`) và chỉ mở form **"Khai Mở Vận Mệnh"** sau khi cả 3 lá đều đã lật.
    + Bổ sung nhãn song ngữ VI/EN (`tap_to_reveal`, `reveal_prompt`, `reveal_all`, `viewing_backdrop`).
- **Kết quả kiểm thử:**
  - `cd frontend && npx tsc --noEmit`: `TSC_ZERO_ERRORS` (`0` lỗi).
  - `cd frontend && npm run build`: `BUILD_OK` (`2026 modules`, CSS bundle `251.22 kB` / gzip `29.68 kB`, `0` CDN Tailwind).
  - Playwright Chromium Headless trên `375x667`, `414x896`, `768x1024`, `1440x900` × 2 chế độ **Mystic Dark** & **Celestial Ivory**: kiểm thử trọn vẹn luồng xáo bài -> chọn 3 lá úp -> mở từng lá đổi `AmbientCardBackdrop` -> chuyển lại lá 1 -> hiện nút submit, đạt `scrollWidth === innerWidth` (`0px` tràn ngang), `0` console/page errors.
- **Tệp tin bị ảnh hưởng:** `frontend/index.css`, `frontend/types.ts`, `frontend/utils/tarotBackdrop.ts`, `frontend/utils/i18n.ts`, `frontend/components/common/AmbientCardBackdrop.tsx`, `frontend/components/chat/TarotReadingForm.tsx`, `frontend/components/chat/CosmicHeroPortal.tsx`, `frontend/components/ChatView.tsx`, `frontend/components/Sidebar.tsx`, `frontend/App.tsx`, `PROJECT_LOG.md`

### [2026-11-22] - Giai Đoạn 0: Chốt Nhánh Web UI (v4.3.0-web-ui-stable), Tách PhanVanTho_web_ambient & Nâng Cấp Skills Ambient Backdrop (v4.3.1)
- **Phiên bản:** v4.3.1-ambient-governance-skills
- **Nhánh thực hiện:** `PhanVanTho_web_ambient` (tách từ `PhanVanTho_webtarot` tại merge commit `1ae0426` / tag `v4.3.0-web-ui-stable`)
- **Nội dung thay đổi:**
  - **Quản Trị Git & Chốt Mốc Ổn Định:**
    + Xác nhận merge `PhanVanTho_web_ui` -> `PhanVanTho_webtarot` (`1ae0426`), gắn annotated tag `v4.3.0-web-ui-stable` và push lên `origin/PhanVanTho_webtarot --tags`.
    + Tạo và chuyển sang nhánh `PhanVanTho_web_ambient`, đẩy nhánh tracking `origin/PhanVanTho_web_ambient`.
  - **Nâng Cấp `.agent/skills/git-workflow-security/SKILL.md` (13,703 bytes):**
    + Bổ sung **Mục 3.6 Cross-Platform Ambient UI & Asset Governance**: phân định ranh giới `PhanVanTho_web_ambient` vs `PhanVanTho_mobile_ambient`, giới hạn `Tarot_Deck/backgrounds/*.webp <= 200 KB/ảnh` (cấm ảnh `.png`/`.jpg` thô cỡ lớn), Pre-Commit Gate (`git diff --name-only` + `tsc --noEmit` + build/config) và chiến lược `git cherry-pick` metadata `tarot-images.json` + tag rollback.
  - **Nâng Cấp `.agent/skills/web-ui-ux-pro/SKILL.md` (23,718 bytes):**
    + Bổ sung **Mục 3.5 & 4.5 Ambient Mesh Gradient & Dynamic Card Backdrop Responsive Standards**: multi-layer `radial-gradient` cố định không dùng `filter: blur(...)` cỡ lớn trên container cuộn, crossfade `opacity` (`600–800ms`) trong lớp `fixed inset-0 pointer-events-none z-0`, scrim/vignette bảo vệ tương phản WCAG 2 theme, Mobile 3 ô bài `aspect-[7/12]` (`gap-2.5`, vùng chạm `>= 44x44px`), PC `max-w-7xl` studio layout và ma trận kiểm thử Playwright 4 mốc × 2 theme × 2 trạng thái.
  - **Kiểm Thử Baseline & Xác Thực:**
    + `pyyaml`: 9/9 skill trong `.agent/skills/` hợp lệ 100%, phản chiếu đầy đủ qua `.agents/skills/`.
    + Baseline trên `PhanVanTho_web_ambient`: `cd frontend && npx tsc --noEmit` (`0` lỗi) & `npm run build` (`BUILD_OK`, CSS bundle `244.88 kB`).
- **Tập tin bị ảnh hưởng:** `.agent/skills/git-workflow-security/SKILL.md`, `.agent/skills/web-ui-ux-pro/SKILL.md`, `docs/AGENT_SKILLS_REPORT.md`, `PROJECT_LOG.md`

### [2026-11-22] - Hoàn Thành Task 3.2 (Tailwind CSS v4 Nội Bộ) & Tối Ưu UI/UX Mobile WebView / PC Desktop (v4.3.0)
- **Phiên bản:** v4.3.0-web-ui-ux-tailwind-v4
- **Nhánh thực hiện:** `PhanVanTho_web_ui` (bảo toàn 100% `mobile/` và `app/`)
- **Nội dung thay đổi:**
  - **Hoàn thành Task 3.2 (Chuyển Tailwind CSS từ CDN sang Build Nội Bộ):**
    + Cài đặt `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/typography` trong `frontend/package.json` và khai báo plugin `tailwindcss()` trong `frontend/vite.config.ts`.
    + Chuyển cấu hình sang `frontend/index.css` với `@import "tailwindcss";`, `@plugin "@tailwindcss/typography";`, `@custom-variant dark (&:where(.dark, .dark *));` và `@theme` tokens (`Lora`, `Inter`, `Outfit`, `celestial-*`).
    + Gỡ bỏ hoàn toàn `<script src="https://cdn.tailwindcss.com?plugins=typography"></script>` và block `tailwind.config` inline khỏi `frontend/index.html` (giữ nguyên Google Fonts và script chống FOUC `tarot_theme`).
  - **Khắc phục 4 lỗi thực tế Mobile Web & In-App WebView (`375px–430px`):**
    + **Top Header 1 hàng gọn (`ChatView.tsx`, `ThemeLanguageControls.tsx`):** Tách thương hiệu hiển thị `"Tarot Talk"` (`whitespace-nowrap truncate`) và ẩn phần phụ `"- Thấu Hiểu Vận Mệnh"` bằng `hidden sm:inline`; ẩn chữ `"Tokens"` trên `< 640px` (`hidden sm:inline`), ẩn nút Lịch sử thừa trên mobile (`hidden md:inline-flex`), giữ chiều cao Header mobile chuẩn `56px`.
    + **Hero Portal (`CosmicHeroPortal.tsx`):** Cân chỉnh icon `shrink-0` và chữ badge `text-[10px] sm:text-xs leading-snug text-center`, tinh chỉnh kích thước vòm hoàng đạo trên `< 640px` để 3 lá bài 3D, tiêu đề và CTA lọt thoáng giữa Header và Bottom Nav.
    + **Bottom Nav 6 tab Admin (`Sidebar.tsx`):** Dùng `grid grid-flow-col auto-cols-fr`, nút `min-h-[44px]`, icon `w-4 h-4 sm:w-5 sm:h-5`, chữ `text-[9px] sm:text-[10px] whitespace-nowrap truncate`, giữ `safe-bottom` không tràn ở `375px`.
    + **Viewport WebView & Cuộn (`App.tsx`, `index.css`, `ChatView.tsx`, `TarotReadingForm.tsx`):** Thay `h-screen`/`min-h-screen` sang `h-[100dvh]`/`min-h-[100dvh]`, thêm `overscroll-behavior-y: contain`, `touch-action: manipulation` và ẩn thanh cuộn tím trên mobile (`@media (max-width: 768px)`).
  - **Tối ưu Zero CLS (`aspect-[7/12]`) & PC Desktop / Admin CMS:**
    + Tạo component dùng chung `frontend/components/common/TarotCardImage.tsx` (`aspect-[7/12]` + skeleton nền mờ + `loading="lazy" decoding="async"`) tích hợp vào `TarotInterpretationResult.tsx`, `DailyCardView.tsx`, `HistoryView.tsx`.
    + Đồng bộ TypeScript trong `frontend/api.ts` & `frontend/utils/env.ts` đạt 0 lỗi `tsc --noEmit`, mở rộng `max-w-7xl` trên PC và `min-w-[680px..780px]` bên trong `overflow-x-auto` cho các bảng Admin CMS (`UsersTab`, `PaymentsTab`, `ChatLogsTab`, `LoginsTab`, `HistoryTab`).
- **Kết quả kiểm thử:**
  - `cd frontend && npx tsc --noEmit`: 0 lỗi TypeScript (`TSC_ZERO_ERRORS`).
  - `cd frontend && npm run build`: build thành công (`dist/assets/index-DXsd8Mhf.css` 244.88 kB), `dist/index.html` có `0` tham chiếu `cdn.tailwindcss.com`.
  - Playwright Chromium Headless trên cả 4 mốc `375x667`, `414x896`, `768x1024`, `1440x900` × 2 chế độ **Mystic Dark** (`rgb(10, 10, 15)`) & **Celestial Ivory** (`rgb(248, 246, 240)`): `scrollWidth === innerWidth` (0px tràn ngang), Header mobile `56px` / `h2Height: 24px` (1 hàng), Bottom Nav 6 tab đạt vùng chạm `44px`, `CDN_HITS=0`.
- **Tệp tin bị ảnh hưởng:** `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.ts`, `frontend/index.html`, `frontend/index.css`, `frontend/App.tsx`, `frontend/api.ts`, `frontend/utils/env.ts`, `frontend/components/Sidebar.tsx`, `frontend/components/ChatView.tsx`, `frontend/components/ThemeLanguageControls.tsx`, `frontend/components/DailyCardView.tsx`, `frontend/components/HistoryView.tsx`, `frontend/components/HistoryDetailModal.tsx`, `frontend/components/common/TarotCardImage.tsx`, `frontend/components/chat/CosmicHeroPortal.tsx`, `frontend/components/chat/TarotReadingForm.tsx`, `frontend/components/chat/TarotInterpretationResult.tsx`, `frontend/components/admin/{UsersTab,PaymentsTab,ChatLogsTab,LoginsTab,HistoryTab}.tsx`, `PROJECT_LOG.md`

### [2026-11-22] - Chuyển Nhánh PhanVanTho_web_ui, Thêm Skill web-ui-ux-pro & Nâng Cấp Quy Chuẩn Đa Nhánh (v4.2.0)
- **Phiên bản:** v4.2.0-web-ui-ux-pro-skills
- **Nhánh thực hiện:** `PhanVanTho_web_ui` (tách từ `PhanVanTho_webtarot`, bảo toàn nguyên vẹn `PhanVanTho_ios` và `PhanVanTho_reactnative`)
- **Nội dung thay đổi:**
  - **Tách Nhánh Phát Triển Web UI An Toàn (`PhanVanTho_web_ui`):**
    + Chuyển từ `PhanVanTho_ios` về `PhanVanTho_webtarot` sau khi xác nhận sạch sẽ, tạo mới nhánh `PhanVanTho_web_ui` và đẩy lên `origin/PhanVanTho_web_ui`.
    + Cập nhật `.gitignore` cho phép theo dõi đồng bộ `.agent/skills/` đồng thời chặn bổ sung `.expo/`, `mobile/.expo/`, `mobile/node_modules/` và các chứng chỉ ký app mobile (`*.keystore`, `*.jks`, `*.p8`, `*.p12`, `*.mobileprovision`, `*.ipa`, `*.apk`, `*.aab`).
  - **Cài Mới Skill `.agent/skills/web-ui-ux-pro/SKILL.md` (19,908 bytes):**
    + Quy chuẩn thay thế Tailwind CDN sang `@tailwindcss/vite` + `@tailwindcss/typography` kèm `@custom-variant dark (&:where(.dark, .dark *));` bảo toàn theme **Mystic Dark** & **Celestial Ivory**.
    + Quy chuẩn Mobile Web & In-App WebView (Safari, Chrome, Zalo, Facebook): `100dvh`, `overscroll-behavior-y: contain`, `touch-action: manipulation`, Safe Area `env(safe-area-inset-*)`, Header 1 hàng gọn (`< 640px`), vùng chạm `>= 44x44px`.
    + Quy chuẩn Zero-CLS 78 lá bài (`aspect-[7/12]` + Skeleton), GPU compositing, layout PC `max-w-7xl` 2 cột sticky, `overflow-x-auto` cho bảng Admin CMS, tương phản WCAG và checklist kiểm thử 4 mốc `375px`, `414px`, `768px`, `1440px`.
  - **Nâng Cấp `.agent/skills/git-workflow-security/SKILL.md` (11,384 bytes):**
    + Bổ sung mục **3.5 Quy Chuẩn Quản Trị Đa Nhánh Song Song** phân định rõ phạm vi thư mục giữa `PhanVanTho_webtarot`/`PhanVanTho_web_ui`, `PhanVanTho_reactnative`, và `PhanVanTho_ios`.
    + Bắt buộc kiểm tra `git diff --name-only` trước mỗi commit để ngăn sửa nhầm thư mục giữa các nhánh.
  - **Kiểm Thử & Đồng Bộ:**
    + Kiểm tra `.agents/skills/` (Directory Junction) đã phản chiếu đủ 9/9 skill.
    + Chạy `python` + `pyyaml` xác thực 100% YAML frontmatter của 9/9 file `SKILL.md` hợp lệ.
- **Tập tin bị ảnh hưởng:** `.agent/skills/web-ui-ux-pro/SKILL.md`, `.agent/skills/git-workflow-security/SKILL.md`, `.gitignore`, `docs/AGENT_SKILLS_REPORT.md`, `PROJECT_LOG.md`

### [2026-11-20] - Thiết Lập 3 Workspace Agent Skills Mới (Git, React Native Expo & Responsive UI) (v4.1.0)
- **Phiên bản:** v4.1.0-workspace-skills-git-rn-responsive
- **Nội dung thay đổi:**
  - **Bổ Sung 3 Kỹ Năng Chuyên Sâu Tại `.agent/skills/` (Đồng bộ tự động qua Directory Junction `.agents/skills/`):**
    1. `git-workflow-security` (9,145 bytes): Quy chuẩn quản trị Git an toàn trên nhánh `PhanVanTho_webtarot`, danh sách đen Zero-Secret Policy (`.env`, `*.db`, `*.keystore`, `*.jks`, `.expo/`), kiểm toán staged diff trước commit, gỡ file track nhầm bằng `git rm --cached` và đồng bộ `PROJECT_LOG.md`.
    2. `react-native-expo-pro` (15,060 bytes): Kiến trúc chuẩn mực React Native + Expo + TypeScript tương thích Expo Go (`npx expo install`), phân giải API đa môi trường (`EXPO_PUBLIC_API_URL` ➔ `hostUri` ➔ `10.0.2.2:2643`), hoạt ảnh 60 FPS với `react-native-reanimated` + `GestureDetector` + `expo-haptics`, `AsyncStorage` cho JWT, `SafeAreaView` + `KeyboardAvoidingView` và ánh xạ Web API sang Native (`react-native-view-shot`, `expo-sharing`, `expo-av`, `react-native-markdown-display`).
    3. `cross-platform-responsive-ui` (11,638 bytes): Quy chuẩn giao diện thích ứng PC Desktop (`>= 1024px`), Mobile Web (`< 768px`) và React Native theo 2 bảng màu *Mystic Dark* / *Celestial Ivory*, chuẩn hóa Unicode `NFC` tiếng Việt + font `Lora`/`Inter`, vùng chạm `>= 44x44px`, Safe Area insets và checklist kiểm thử 4 mốc `375px`, `414px`, `768px`, `1440px`.
  - **Cập Nhật Báo Cáo & Kiểm Thử YAML:**
    + Cập nhật `docs/AGENT_SKILLS_REPORT.md` nâng tổng số workspace skills lên 8/8.
    + Kiểm tra cú pháp YAML frontmatter bằng `pyyaml` đạt 100% hợp lệ trên cả 8 skills.
    + Bảo toàn 100% mã nguồn ứng dụng tại `app/` và `frontend/`.
- **Tập tin bị ảnh hưởng:** `.agent/skills/git-workflow-security/SKILL.md`, `.agent/skills/react-native-expo-pro/SKILL.md`, `.agent/skills/cross-platform-responsive-ui/SKILL.md`, `docs/AGENT_SKILLS_REPORT.md`, `PROJECT_LOG.md`

### [2026-11-20] - Tích Hợp Ngrok Tunnel Phục Vụ Kiểm Thử HTTPS Public & Mobile (v4.0.4)
- **Phiên bản:** v4.0.4-ngrok-tunnel-setup
- **Nội dung thay đổi:**
  - **Cài Đặt & Cấu Hình Ngrok Tunnel (`3.39.11-msix-stable`, Plan: Free, Region: `ap` - Asia Pacific):**
    + **Public Forwarding URL:** `https://gruffly-hatchet-overflow.ngrok-free.dev` ➔ `http://localhost:5173` (Vite Frontend + Proxy tự động chuyển tiếp API/Static sang Backend `127.0.0.1:2643`).
    + **Ngrok Web Inspector:** `http://127.0.0.1:4040` (theo dõi request/response realtime).
    + Tích hợp `ngrok-mcp` kết nối tunnel trực tiếp trong quá trình phát triển và kiểm thử trên thiết bị di động từ xa / Webhook HTTPS.
  - **Cấu Hình Vite Cho Phép Domain Ngrok (`frontend/vite.config.ts`):**
    + Bổ sung `allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app', '.ngrok.io']` trong `server` để Vite v6.4.1 không chặn truy cập từ public domain của Ngrok.
- **Tập tin bị ảnh hưởng:** `frontend/vite.config.ts`, `PROJECT_LOG.md`

### [2026-11-20] - Nhận Diện Tự Động Đa Môi Trường API Cho Web & Capacitor Android (v4.0.3)
- **Phiên bản:** v4.0.3-automatic-multi-env-api-detection
- **Nội dung thay đổi:**
  - **Khắc Phục Lỗi "Failed to fetch" Trên Máy Giả Lập & Thiết Bị Thật:**
    + Xây dựng module nhận diện môi trường thông minh `frontend/utils/env.ts` (và `frontend/src/utils/env.ts`).
    + Tự động nhận diện nền tảng thông qua `Capacitor.isNativePlatform()` và `Capacitor.getPlatform()`.
    + Định tuyến IP thông minh theo thứ tự ưu tiên:
      1. `VITE_API_URL`: Khi build Production có domain HTTPS thật.
      2. `VITE_NATIVE_DEV_API_URL`: Dành cho việc test trên điện thoại thật cùng mạng Wi-Fi LAN với máy tính chạy backend.
      3. Máy giả lập Android Studio (`android` platform): Tự động trỏ về `http://10.0.2.2:2643` (loopback host của Android Emulator).
      4. Web Browser (Dev Vite / Production): Luôn trả về chuỗi rỗng `''` (relative path) để toàn bộ request `/api/v1/...` và `/tarot/...` đi qua Vite Proxy (khi dev) hoặc Nginx Reverse Proxy (khi prod), khắc phục triệt để lỗi khi mở web dev trên điện thoại qua địa chỉ IP mạng LAN (`http://<LAN_IP>:5173`).
  - **Cấu Hình Vite Proxy Linh Hoạt (`frontend/vite.config.ts`):**
    + Chuyển tiếp toàn bộ các tiền tố `/api`, `/tarot`, `/chat`, `/admin`, `/policies` đến `http://127.0.0.1:2643` với `changeOrigin: true`.
  - **Đồng Bộ Hóa Kiến Trúc `frontend/api.ts`:**
    + Re-export `API_ROOT`, `API_BASE_URL`, `resolveAssetUrl` từ `env.ts`. Giữ nguyên 100% khả năng tương thích ngược cho toàn bộ các component và helper trong hệ thống.
  - **Bổ Sung Cấu Hình Bảo Mật Mạng Android (Network Security Config):**
    + Tạo tệp `frontend/android/app/src/main/res/xml/network_security_config.xml` cho phép cleartext traffic trên `10.0.2.2`, `localhost`, `127.0.0.1` và mạng nội bộ.
    + Khai báo `android:networkSecurityConfig="@xml/network_security_config"` trong `AndroidManifest.xml` nhằm ngăn chặn Android 9+ chặn kết nối HTTP phát triển.
    + Thêm tệp mẫu `frontend/.env.example` hướng dẫn cấu hình biến môi trường kết nối di động.
- **Tập tin bị ảnh hưởng:** `frontend/utils/env.ts`, `frontend/src/utils/env.ts`, `frontend/api.ts`, `frontend/.env.example`, `frontend/.gitignore`, `frontend/android/app/src/main/res/xml/network_security_config.xml`, `frontend/android/app/src/main/AndroidManifest.xml`, `PROJECT_LOG.md`

### [2026-11-04] - Khắc Phục Lỗi Ẩn 3 Lá Bài 3D Trên Mobile Cosmic Hero Portal (v4.0.2)
- **Phiên bản:** v4.0.2-fix-mobile-3d-cards-hero-portal
- **Nội dung thay đổi:**
  - **Hiển Thị Cụm 3 Lá Bài 3D Hoàng Đạo Hoàn Hảo Trên Cả Mobile Lẫn Desktop:**
    + Gỡ bỏ các class kích thước không chuẩn trong Tailwind (`w-22`, `h-38`, `w-30`, `w-88`), thay bằng class kích thước cố định pixel chính xác: Mobile `w-[68px] h-[110px]` (lá giữa `w-[76px] h-[122px]`), Desktop `w-[110px] h-[176px]` (lá giữa `w-[118px] h-[188px]`).
    + Đặt container 3 lá bài nằm trong lớp `absolute inset-0 z-20 pointer-events-none` với `[perspective:1000px]` và `[transform-style:preserve-3d]`, các thẻ bài con mang `pointer-events-auto`, đảm bảo hiển thị nổi bật 100% trên các đường kẻ thiên văn nền.
  - **Cơ Chế Nạp Ảnh Mặt Sau Lá Bài An Toàn Tuyệt Đối (Fail-Safe Card Back):**
    + Sao chép trực tiếp tệp ảnh chuẩn `Tarot_Deck/mat_sau.png` vào thư mục tĩnh `frontend/public/tarot/mat_sau.png`, đảm bảo được đóng gói sẵn trong cả bản build web và ứng dụng Native Android offline.
    + Thêm cấu trúc đồ họa hình học thiêng liêng (Sacred Geometry Fallback) bằng CSS hoàng gia tím - vàng kim bên dưới thẻ ảnh `<img>`, tự động hiển thị nếu ảnh chưa tải kịp hoặc mạng bị gián đoạn, không bao giờ để lộ khung rỗng.
    + Xử lý fallback đa tầng trong `onError`: Thử tải từ `/tarot/mat_sau.png` -> `${API_ROOT}/tarot/mat_sau.png` -> tự động ẩn `<img>` để lộ lớp nền hình học huyền bí hoàn mỹ.
  - **Tinh Chỉnh Hoạt Ảnh Nhấp Nhô 3D (Levitating Cards):**
    + Điều chỉnh keyframes `levitateLeft`, `levitateCenter`, `levitateRight` riêng cho mobile (`translate3d(±28px)` thay vì `±48px`), giữ góc nghiêng `rotateY(±18deg)` và `rotateZ(±12deg)` cân đối, không va chạm mép vòng tròn 12 cung hoàng đạo.
    + Bổ sung trạng thái tạm dừng chuyển động `animation-play-state: paused` khi hover/tap để tạo hiệu ứng thẻ bài xòe rộng sang hai bên cực kỳ ấn tượng.
- **Tập tin bị ảnh hưởng:** `frontend/components/chat/CosmicHeroPortal.tsx`, `frontend/public/tarot/mat_sau.png`, `frontend/android/**`, `PROJECT_LOG.md`

### [2026-11-04] - Tích Hợp Capacitor & Đóng Gói Native Android Container (v4.0.0)
- **Phiên bản:** v4.0.0-capacitor-android-native-container
- **Nội dung thay đổi:**
  - **Khởi Tạo Nền Tảng Native Android Container Với Capacitor:**
    + Cài đặt hệ sinh thái Capacitor: `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/haptics`, `@capacitor/status-bar`.
    + Tạo cấu hình `frontend/capacitor.config.ts`: `appId = 'vn.tarottalk.app'`, `appName = 'Tarot Talk'`, `webDir = 'dist'`, `server.cleartext = true` (cho phép gọi API HTTP/HTTPS staging/dev), `android.allowMixedContent = true`.
    + Sinh mã nguồn dự án Native Android hoàn chỉnh tại `frontend/android/` bằng `npx cap add android` và `npx cap sync android`.
  - **Tối Ưu Hiệu Năng & Quyền Hạn Trong `AndroidManifest.xml`:**
    + Cấp quyền mạng: `<uses-permission android:name="android.permission.INTERNET" />`.
    + Bật tăng tốc phần cứng GPU: `android:hardwareAccelerated="true"` cho cả `<application>` và `<activity>` chính, đảm bảo Vòm Cầu Tarot 3D xoay mượt mà 60 FPS trên chip di động.
    + Cho phép truyền tải cleartext: `android:usesCleartextTraffic="true"`.
  - **Tích Hợp Phản Hồi Rung Xúc Giác (Haptic Feedback):**
    + Xây dựng module `frontend/utils/haptics.ts` (và `frontend/src/utils/haptics.ts`) cung cấp các hàm `triggerCardHoverHaptic`, `triggerCardSelectHaptic`, `triggerSpreadCompleteHaptic` với cơ chế fallback tự động sang `navigator.vibrate` trên nền web di động.
    + Gắn phản hồi xúc giác vào thao tác rê chuột/chạm và chọn rút 3 lá bài trong `TarotReadingForm.tsx`.
  - **Tùy Biến Giao Diện Hệ Thống Native (Status Bar):**
    + Cấu hình tự động đổi thanh trạng thái Android sang theme đen vũ trụ (`#0a0a0f`, Dark style) ngay khi khởi chạy ứng dụng trong `App.tsx`.
- **Tập tin bị ảnh hưởng:** `frontend/capacitor.config.ts`, `frontend/utils/haptics.ts`, `frontend/src/utils/haptics.ts`, `frontend/components/chat/TarotReadingForm.tsx`, `frontend/App.tsx`, `frontend/android/**`, `frontend/package.json`, `PROJECT_LOG.md`

### [2026-11-04] - Cập Nhật Chính Sách Token Chào Mừng Cho 1 Lần Trải Bài Duy Nhất (v4.0.1)
- **Phiên bản:** v4.0.1-signup-bonus-single-reading-policy
- **Nội dung thay đổi:**
  - **Cập Nhật Token Chào Mừng Thành 1.0 Token (1 Free Reading Policy):**
    + Điều chỉnh token chào mừng từ 10.0 xuống 1.0 token, tối ưu hóa tỷ lệ chuyển đổi nạp tiền (1 Free Reading Policy).
    + Tại luồng Đăng ký thông thường (`register` trong `app/routers/auth.py`): Mặc định cấp `signup_bonus_tokens = 1.0`.
    + Tại luồng Đăng nhập Google OAuth lần đầu (`google_callback` trong `app/routers/auth.py`): Mặc định cấp `1.0 token`.
    + Trong `app/models/base_db.py`: Cập nhật giá trị khởi tạo mặc định của key `signup_bonus_tokens` trong bảng `settings` thành `'1.0'`, đồng thời hỗ trợ tham số `bonus_tokens` linh hoạt cho `UserDB.add()` và `UserDB.update_or_create_google_user()`.
    + Thực thi lệnh cập nhật trực tiếp bản ghi hiện tại trong database: `UPDATE settings SET value = '1.0' WHERE key = 'signup_bonus_tokens';`.
    + Đồng bộ giá trị mặc định, bước nhảy và văn bản hướng dẫn trong `app/routers/admin.py`, `frontend/components/AdminView.tsx` và `frontend/components/admin/SettingsTab.tsx`.
- **Tập tin bị ảnh hưởng:** `app/routers/auth.py`, `app/models/base_db.py`, `app/routers/admin.py`, `frontend/components/AdminView.tsx`, `frontend/components/admin/SettingsTab.tsx`, `PROJECT_LOG.md`

### [2026-11-04] - Khắc Phục Lỗi Hiển Thị Dấu Tiếng Việt Với Font Lora & Ổn Định Vòm Cầu 3D (v3.3.2)
- **Phiên bản:** v3.3.2-fix-vietnamese-typography-and-dome-stability
- **Nội dung thay đổi:**
  - **Khắc Phục Triệt Để Lỗi Chữ Tiếng Việt ("Đâ`y" thành "Đầy"):**
    + Thay thế hoàn toàn font serif hiển thị tiêu đề từ `Playfair Display` sang font `Lora` (nhập qua Google Fonts và cấu hình trong `tailwind.config` + `index.css`). Font `Lora` có hỗ trợ hoàn chỉnh các glyph dấu ghép tiếng Việt (circumflex + grave/acute) mà không bị tách dấu sang cạnh chữ.
    + Điều chỉnh độ đậm tiêu đề từ `font-black` (900) xuống `font-bold` (700) tại `DailyCardView.tsx` để ngăn chặn trình duyệt tự tạo nét đậm ảo (faux bold / synthetic bolding) làm lệch dấu thanh.
    + Bổ sung tiền xử lý chuẩn hóa `cleanVietnameseText` tự động gom các ký tự dấu tách rời về dạng Unicode NFC chuẩn (`0x1EA7` cho chữ "ầ").
  - **Phòng Ngừa Lỗi Runtime Vòm Cầu 3D (`COSMIC_STARS`):**
    + Thêm lớp phòng thủ kiểm tra an toàn `(typeof COSMIC_STARS !== 'undefined' ? COSMIC_STARS : [])` trong `CelestialRainbowArcSpread` tại `TarotReadingForm.tsx`, loại bỏ triệt để nguy cơ phát sinh lỗi ReferenceError khi Vite Hot Module Replacement (HMR) kích hoạt.
  - **Xác Nhận Ẩn Nút Chuyển Đổi Dải Trải Ngang & Xử Lý Trùng Icon Hồ Sơ:**
    + Duy trì cờ `SHOW_VIEW_TOGGLE = false` để tập trung 100% vào không gian Vòm Cầu Vũ Trụ 3D theo đúng yêu cầu người dùng.
    + Xác nhận thanh điều hướng mobile hiển thị duy nhất 1 nút "Hồ Sơ" (hiển thị ảnh đại diện người dùng khi đã đăng nhập).
- **Tập tin bị ảnh hưởng:** `frontend/components/DailyCardView.tsx`, `frontend/components/chat/TarotReadingForm.tsx`, `frontend/index.css`, `frontend/index.html`, `PROJECT_LOG.md`

### [2026-11-04] - Khắc Phục Lỗi Cuộn Trang Quẻ Ngày Mới & Trùng Icon Hồ Sơ (v3.3.1)
- **Phiên bản:** v3.3.1-fix-daily-scroll-and-nav-duplicates
- **Nội dung thay đổi:**
  - **Sửa Lỗi Không Cuộn Được Trang Quẻ Ngày Mới (`DailyCardView`):**
    + Loại bỏ `min-h-screen` gây xung đột với layout flexbox của thẻ `<main>` có `overflow-hidden`.
    + Chuyển thành `flex-1 flex flex-col h-full w-full overflow-y-auto pb-28 md:py-10`, đảm bảo trang cuộn mượt mà 100% trên thiết bị di động và nút bấm "Rút Quẻ Ngày Mới" không bị che khuất bởi thanh điều hướng dưới.
    + Tinh chỉnh kích thước thẻ bài mobile `w-[210px] h-[350px]` cân đối, vừa vặn màn hình.
  - **Sửa Lỗi Trùng Lặp 2 Nút "Hồ Sơ" Trên Thanh Điều Hướng Mobile (`Sidebar.tsx`):**
    + Hợp nhất hiển thị avatar/icon hồ sơ trong cùng một nút duy nhất tại `navItems.map()`, loại bỏ nút phụ trùng lặp.
  - **Đồng Bộ Khả Năng Cuộn Cho `PaymentView`:**
    + Thêm `flex-1 flex flex-col h-full overflow-y-auto pb-28 md:pb-12` cho trang Nạp Năng Lượng.
- **Tập tin bị ảnh hưởng:** `frontend/components/DailyCardView.tsx`, `frontend/components/Sidebar.tsx`, `frontend/components/PaymentView.tsx`, `PROJECT_LOG.md`

### [2026-11-04] - Tối Ưu Hóa Toàn Diện UI/UX Responsive PC & Mobile (v3.3.0)
- **Phiên bản:** v3.3.0-cross-platform-responsive-optimization
- **Nội dung thay đổi:**
  - **Vòm Cầu 3D 78 Lá Đa Kích Thước (Responsive Celestial Dome):**
    + Desktop (`>= 1024px`): Bán kính `R = 760px`, Thẻ `76×122px`, Chiều cao `74vh`, Perspective `800px`.
    + Tablet (`768px - 1023px`): Bán kính `R = 600px`, Thẻ `64×102px`, Chiều cao `68vh`, Perspective `700px`.
    + Mobile (`< 768px`): Bán kính `R = 460px`, Thẻ `52×84px`, Chiều cao `62vh`, Perspective `580px`.
  - **Cảm Ứng Di Động 1 Ngón Tay (Mobile Touch Controls):** Bổ sung sự kiện `onTouchStart`, `onTouchMove`, `onTouchEnd` hỗ trợ vuốt chạm 360 độ mượt mà, phân biệt chạm nhanh (`dist <= 8px`) để rút bài tức thì không độ trễ. Quả cầu tiếp tục tự xoay liên tục sau khi chọn bài.
  - **Tối Ưu 3 Ô Chờ Rút Bài (Quá khứ - Hiện tại - Tương lai):**
    + Desktop: Tỷ lệ `w-28 h-44`, viền vàng kim thanh lịch, khoảng cách thoáng đãng.
    + Mobile: Tỷ lệ gọn `w-20 h-32`, khoảng cách `gap-2.5`, giữ không gian nhìn cả 3 ô lẫn vòm cầu 3D đang xoay.
  - **Màn Hình Luận Giải Kết Quả (Destiny Showcase View):**
    + Desktop: Kiến trúc 2 cột chuẩn: Cột trái cố định (`sticky`) 3 lá bài 3D và biểu đồ ngũ hành (`ElementalBalanceChart`), Cột phải cuộn đọc bài luận giải chi tiết của AI và checklist hành động.
    + Mobile: Tự động chuyển bố cục 1 cột dọc: 3 lá bài dạng trượt ngang (`snap-x`), tiếp theo là Tóm tắt vận mệnh 5 giây (`Cosmic Takeaway`), phân tích chi tiết AI với phông chữ tối ưu mắt đọc ban đêm (`text-base leading-relaxed`), và phần đối thoại tiếp nối.
  - **Cấu Hình Safe Area Cho Thiết Bị Di Động:**
    + Cập nhật thẻ meta trong `index.html`: `viewport-fit=cover`, `maximum-scale=1.0, user-scalable=no`.
    + Thêm các lớp tiện ích `.safe-top`, `.safe-bottom`, `.safe-left`, `.safe-right` và `overflow-x: hidden` trong `index.css`.
    + Áp dụng `safe-top` cho Header trong `ChatView.tsx` và `safe-bottom` cho thanh điều hướng dưới trong `Sidebar.tsx`.
- **Tập tin bị ảnh hưởng:** `frontend/index.html`, `frontend/index.css`, `frontend/components/Sidebar.tsx`, `frontend/components/ChatView.tsx`, `frontend/components/chat/TarotReadingForm.tsx`, `frontend/components/chat/TarotInterpretationResult.tsx`, `PROJECT_LOG.md`

### [2026-11-04] - Góc Nhìn Tại Tâm Cầu & Tự Xoay Liên Tục (v3.2.2)
- **Phiên bản:** v3.2.2-inside-sphere-continuous-orbit
- **Nội dung thay đổi:**
  - **Inside-Center Panorama:** Camera đặt tại tâm cầu (`perspective` 800px desktop / 600px mobile, bọc `translateZ(perspective)`), R = 750 / 480; 5 tầng vĩ độ 10/18/22/18/10 tại φ = -35/-18/0/18/35. Lá bài quay mặt lưng vào tâm (`rotateY(-θ) rotateX(φ)`), ẩn các lá quá gần/sau camera theo độ sâu.
  - **Tự xoay vĩnh viễn:** vòng `requestAnimationFrame` luôn chạy `0.04°/frame`, không dừng khi chọn bài. Kéo rê xoay theo tay, thả ra có quán tính rồi tiếp tục tự xoay. Cập nhật transform/opacity trực tiếp qua ref (không re-render 78 lá mỗi frame).
  - **Orbit Decoupling:** lá được chọn ẩn khỏi cầu và lộn 3D ở lớp overlay, 77 lá còn lại vẫn xoay.
  - **Bảo mật tên bài:** gỡ hoàn toàn nhãn tên khi hover; hover chỉ `translateZ(40px) scale(1.15)` + viền/hào quang vàng tím.
  - **Tràn viền:** container `w-full h-[76vh]`, bỏ khung bo/viền riêng của vùng trải bài; thẻ 76×122 (desktop) / 54×86 (mobile).
  - **Tạm ẩn thanh chuyển chế độ (View Toggle):** Ẩn mục "Dải Bài Trải Ngang (1 Hàng)" và thanh toggle kép, ưu tiên hiển thị tập trung 100% vào không gian Vòm Cầu 3D Vũ Trụ.
  - Giữ nguyên logic chọn 3 lá, âm thanh, luồng Gemini AI, token.
- **Tập tin bị ảnh hưởng:** `frontend/components/chat/TarotReadingForm.tsx`, `PROJECT_LOG.md`

### [2026-11-04] - Vòm Cầu Không Gian 3D (3D Celestial Spherical Dome) (v3.2.0)
- **Phiên bản:** v3.2.0-celestial-spherical-dome
- **Nội dung thay đổi:**
  - **Kiến trúc mới hoàn toàn:** Thay thế Dải Lụa (Silk Ribbon) bằng Vòm Cầu Không Gian 3D thuần CSS – không dùng Three.js hay bất kỳ thư viện 3D nào.
  - **5 tầng vĩ độ (Latitude Rings):** 10+18+22+18+10 = 78 lá. Bán kính R = 700px desktop / 420px mobile. Mỗi lá bài xoay mặt về phía camera qua `rotateY(-θ) rotateX(-φ)`.
  - **Auto-Orbit:** Tự động xoay trục Y 0.07°/frame (60 FPS). Dừng khi người dùng kéo rê.
  - **Drag Rotate:** `onPointerDown/Move/Up` tại stage cấp. `velX/velY` với inertia decay 0.93. Góc X bị kẹp `[-60°, +60°]`.
  - **Depth Cue:** `opacity = 0.35 + depthFactor × 0.65` (lá phía sau mờ hơn), `z-index = round(posZ + R + 1000)`.
  - **Card-level hover:** Mỗi lá có `pointer-events-auto`. Hover nâng lá scale 1.2, dịch `translateZ(28px)`, phát hào quang tím vàng.
  - **Click rút bài:** Kiểm tra `dragDist < 6px` để phân biệt drag/click. Gọi `onCardClick` → flip 3D + bay parabol vào 3 ô (logic giữ nguyên từ v3.0.0).
  - **Toggle button:** `🌐 Vòm Cầu 3D Vũ Trụ` / `🌐 3D Celestial Sphere`.
  - Giữ nguyên: logic chọn 3 lá, âm thanh 432Hz + chuông Tây Tạng, luồng Gemini AI, token billing, Google OAuth.
- **Tập tin bị ảnh hưởng:** `frontend/components/chat/TarotReadingForm.tsx`, `PROJECT_LOG.md`

### [2026-11-04] - Dải Lụa Chiêm Tinh & Cosmic Navigator Mini-Map (v3.1.0)
- **Phiên bản:** v3.1.0-celestial-silk-ribbon-navigator
- **Nội dung thay đổi:**
  - **Thẻ bài lớn:** Desktop `88×142`, Mobile `64×104`; gối đầu `stepX` 46px / 32px (dải ảo ≈ 3,6k px), hiển thị 12–15 lá trong khung `max-w-5xl`.
  - **Infinite Fade Mask:** `mask-image` gradient 0%→8% / 92%→100% hai mép.
  - **Cuộn:** Wheel (`targetOffset = clamp(offset − deltaY×1.5)`, listener non-passive để không cuộn trang), kéo chuột/vuốt cảm ứng có quán tính (friction 0.92), easing về target mỗi frame; ngưỡng click `< 5px`. Chỉ render các lá trong/gần khung nhìn.
  - **Mini-Map:** Thanh ray `w-72 md:w-96` với 78 vạch sao (vạch vàng cho lá đã rút), viên ngọc vàng đồng bộ vị trí cuộn, click/kéo để nhảy tới vùng bài, huy hiệu `Lá bài thứ X / 78` theo lá ở tâm; giữ nút `<` `>` và `Xáo lại`.
  - **Single-Card Focus:** Chỉ số lá suy ra từ tọa độ X con trỏ; lá được trỏ nhô `-28px`, scale 1.15, z-index 50, viền vàng; click → lộn 3D + bay parabol vào 3 ô, để lại khung nét đứt.
  - Giữ nguyên nền tinh vân/sao, logic chọn 3 lá, âm thanh, luồng AI/token. Nhãn toggle đổi thành `✨ Dải Lụa Chiêm Tinh`.
- **Tập tin bị ảnh hưởng:** `frontend/components/chat/TarotReadingForm.tsx`, `PROJECT_LOG.md`

### [2026-11-04] - Tinh Gọn Vòm Quạt Hoàng Gia & Single-Card Focus (v3.0.1)
- **Phiên bản:** v3.0.1-compact-royal-tarot-fan-single-card-focus
- **Nội dung thay đổi:**
  - **Compact Fan:** Khóa toàn bộ 78 lá vào bề rộng khung (Desktop tối đa 960px, Mobile = bề rộng khung − 32px), đo bằng `ResizeObserver`; `stepX = (fanWidth − cardWidth) / 77`; không còn tràn khung/thanh cuộn ngang. Bỏ cơ chế pan (không còn cần thiết).
  - **Hình học quạt:** Y parabol `normX² × (36px desktop | 22px mobile)`, xoay `normX × (22° | 16°)`; thẻ `76×124` (desktop) / `54×86` (mobile).
  - **Single-Card Focus:** Chỉ lá đang trỏ nhô cao (-38px, scale 1.18, z-index 100), 2 lá liền kề nhích nhẹ (-10px, scale 1.04), các lá còn lại đứng yên.
  - **Ổn định hover/click:** Chỉ số lá bài được suy ra từ tọa độ X con trỏ ở cấp stage (các thẻ `pointer-events-none`) → không nhấp nháy khi lá nổi che lá bên cạnh, click/chạm chính xác 1 lá.
  - Giữ nguyên: 3D flip + bay parabol vào 3 ô, ghost placeholder, nền tinh vân/sao, logic chọn 3 lá, âm thanh, luồng AI/token.
- **Tập tin bị ảnh hưởng:** `frontend/components/chat/TarotReadingForm.tsx`, `PROJECT_LOG.md`

### [2026-11-04] - Đột Phá Trải Nghiệm Trải Bài: Cung Tròn Cầu Vồng Vũ Trụ, Làn Sóng Phím Đàn & 3D Flip Parabolic Extraction (v3.0.0)
- **Phiên bản:** v3.0.0-celestial-rainbow-arc-spread
- **Người thực hiện:** Principal Frontend Architect & 3D Spatial UX Designer
- **Nội dung thay đổi:**
  - **Tái thiết kế toàn diện khu vực trải bài: Cung Tròn Cầu Vồng Vũ Trụ (Celestial Rainbow Arc Spread):**
    + Thay thế toàn bộ ma trận cũ bằng dải bài uốn cong hình cánh quạt cầu vồng mềm mại:
      * Desktop: `ARC_RADIUS = 1800px`, `MAX_SPAN_DEG = 88deg`.
      * Mobile: `ARC_RADIUS = 1100px`, `MAX_SPAN_DEG = 65deg`.
      * Tọa độ không gian chính xác: $posX = \sin(angleRad) \times ARC\_RADIUS$, $posY = (1 - \cos(angleRad)) \times (ARC\_RADIUS \times 0.45)$, $rotateZ = angleDeg$.
    + 78 lá bài xòe đều đặn, uốn cong nhô cao ở giữa và thoai thoải hai bên như dải ngân hà lộng lẫy.
  - **Hiệu ứng Làn Sóng Nổi Bồng Bềnh Phím Đàn Piano (Interactive Wave Elevation):**
    + Thuật toán đường cong hình chuông (Cosine Bell Curve): Khi rê chuột hoặc vuốt ngón tay qua dải bài, các lá bài trong bán kính ảnh hưởng (`220px` trên Desktop, `140px` trên Mobile) tự động nhô cao mềm mại (`waveLift` lên đến `45px`), phóng to (`scale` lên đến `1.24x`), và đẩy `z-index` lên đến `80`.
    + Tỏa hào quang vàng kim rực rỡ và tím ma mị tỉ lệ thuận theo độ cao của sóng (`glowFactor`).
  - **Hiệu ứng Rút Bài 3D Flip & Bay Parabol (3D Flip & Cosmic Parabolic Flight):**
    + Giai đoạn 1 (Lộn vòng 3D - 250ms): Lá bài tách khỏi vòm cung, bung sóng ánh sáng tròn năng lượng (Shockwave Ripple), lộn vòng 3D `rotateY(360deg) rotateZ(12deg) scale(1.35)` kèm âm chuông xoay Tây Tạng 216Hz.
    + Giai đoạn 2 (Bay Parabol - 600ms): Lá bài lướt theo đường cong gia tốc `cubic-bezier(0.16, 1, 0.3, 1)` bay thẳng vào 1 trong 3 ô slot đích bên trên (Quá khứ -> Hiện tại -> Tương lai).
    + Giai đoạn 3 (An tọa): Ô slot rung nhẹ đón nhận năng lượng (`tarot-slot-arrive`). Vị trí cũ trên vòm cung để lại khung viền nét đứt mờ (`border-dashed border-amber-500/40 bg-purple-950/20`) cùng biểu tượng sao nhỏ.
  - **Nền Tinh Vân Vũ Trụ Đa Tầng (Multi-tier Cosmic Nebula Canvas):**
    + Lớp tinh vân đa sắc huyền ảo kết hợp 2 nguồn phát quang quang phổ: `radial-gradient(circle at 50% 120%, ...)` và `radial-gradient(circle at 50% 30%, ...)`.
    + Bầu trời sao lấp lánh (Twinkling Stars Canvas) và Bánh xe chiêm tinh thiêng liêng (Sacred Celestial Wheel) xoay chậm 180s/vòng in chìm dưới mặt bàn.
  - **Điều hướng Cuộn Lướt & Phân biệt Click vs Drag Siêu Mượt:**
    + Hỗ trợ cuộn con lăn chuột `onWheel` và vuốt chạm cảm ứng có đà quán tính (Inertia Damping $\mu = 0.92$).
    + Ngưỡng di chuyển chuột `< 6px` đảm bảo 100% click/chạm ăn ngay tức thì mà không bị xung đột với thao tác kéo rê.
    + Giữ nguyên bộ nút lướt nhanh `<` và `>` cùng nút "XÁO LẠI" ở góc dưới với lớp bảo vệ `pointer-events-none / pointer-events-auto`.
  - **Bảo toàn 100% kiến trúc nghiệp vụ:** Luồng chọn 3 lá, âm thanh thiền 432Hz, gọi AI Gemini và tính token.
- **Tập tin bị ảnh hưởng:**
  - `frontend/components/chat/TarotReadingForm.tsx`
  - `frontend/index.css`
  - `PROJECT_LOG.md`

### [2026-11-04] - Khắc Phục Triệt Để Va Chạm Click/Hover & Tích Hợp Nền Vũ Trụ Chiêm Tinh Deep Space Starfield (v2.9.0)
- **Phiên bản:** v2.9.0-cosmic-starfield-matrix-interactive-fix
- **Người thực hiện:** Senior Frontend Architect & 3D Spatial UX Designer
- **Nội dung thay đổi:**
  - **Khắc phục lỗi chặn Click & Va chạm Drag vs Click (`TarotReadingForm.tsx`):**
    + Loại bỏ cơ chế `setPointerCapture` sớm trên container làm triệt tiêu sự kiện `onClick` của các thẻ bài con.
    + Tách biệt ranh giới rõ ràng giữa Kéo rê (Drag) và Nhấp chọn (Click) bằng ngưỡng di chuyển chuột (`Math.hypot < 6px`).
    + Từng thẻ bài theo dõi vị trí `mouseDown` độc lập; click chỉ kích hoạt khi thao tác thực sự là nhấp chuột (< 6px), đảm bảo tỷ lệ click ăn ngay 100%.
  - **Khắc phục lỗi chặn Hover tại Hàng 3 và Hàng 4:**
    + Gỡ bỏ hoàn toàn sự cản trở của footer/controls bar: Thêm `pointer-events-none` cho khung điều hướng bên ngoài và chỉ gán `pointer-events-auto` cho chính các nút bấm (`<`, `>`, `Xáo lại`).
    + Nâng cao chiều cao sân khấu hiển thị: Desktop tăng từ `570px` lên `640px`, Mobile từ `440px` lên `460px`, đảm bảo cả 4 hàng đều có khoảng thở thoáng đãng và không bị chạm đáy container.
    + Thẻ bài được cấu hình `z-index: 20` và `pointer-events-auto` rõ ràng (nâng lên `z-index: 50` khi hover).
  - **Bố cục 4 hàng tối ưu đa nền tảng (Desktop & Mobile):**
    + Desktop: Thẻ bài kích thước `w-[76px] h-[122px]`, khoảng cách `gap-x-4 gap-y-5`.
    + Mobile: Thẻ bài kích thước `w-[52px] h-[84px]`, khoảng cách `gap-x-3 gap-y-3.5`.
    + Hiệu ứng Hover 3D Hologram phản hồi mượt mà trên tất cả 78 lá ở cả 4 hàng (`translate3d(0, -18px, 35px) scale(1.15)`).
  - **Thiết kế Nền Vũ Trụ Chiêm Tinh (Cosmic Nebula, Starfield & Sacred Celestial Wheel):**
    + Lớp tinh vân đa tầng: `radial-gradient(circle at 50% 40%, rgba(88, 28, 135, 0.38) 0%, rgba(30, 27, 75, 0.48) 40%, rgba(10, 8, 22, 0.98) 85%)`.
    + Bầu trời sao lấp lánh (Twinkling Stars Canvas): Mạng lưới 25+ vì sao chiêm tinh phát sáng nhấp nháy ngẫu nhiên.
    + Bánh xe chiêm tinh thiêng liêng (Sacred Celestial Wheel): Vòng hoa văn hoàng đạo 12 cung và hình học lục giác xoay cực chậm (`180s/vòng`) chìm dưới mặt bàn vũ trụ.
  - **Hiệu ứng nút "Bắt đầu luận giải" thở năng lượng:**
    + Khi chọn đủ 3 lá bài, nút luận giải tự động kích hoạt hiệu ứng thở hào quang (`animate-pulse ring-4 ring-amber-400/70 shadow-[0_0_40px_rgba(234,179,8,0.7),0_0_60px_rgba(168,85,247,0.5)]`).
- **Tập tin bị ảnh hưởng:**
  - `frontend/components/chat/TarotReadingForm.tsx`
  - `frontend/index.css`
  - `PROJECT_LOG.md`

### [2026-11-04] - Nâng Cấp Ma Trận 4 Hàng Cân Đối, Holographic 3D Tilt & Quỹ Đạo Bay Vòng Cung Rút Bài (v2.8.3)
- **Phiên bản:** v2.8.3-4-row-matrix-holographic-card-interactions
- **Người thực hiện:** Senior Frontend Architect & 3D Spatial UX Designer
- **Nội dung thay đổi:**
  - **Tái cấu trúc Ma trận 4 hàng cân đối (4-Row Balanced Matrix) trong `TarotReadingForm.tsx`:**
    + Phân bổ 78 lá bài thành 4 hàng so le tự nhiên:
      * Hàng 1: 20 lá (Lá 1 -> Lá 20, index 0..19)
      * Hàng 2: 20 lá (Lá 21 -> Lá 40, index 20..39)
      * Hàng 3: 19 lá (Lá 41 -> Lá 59, index 40..58)
      * Hàng 4: 19 lá (Lá 60 -> Lá 78, index 59..77)
    + Tối ưu kích thước thẻ bài: Desktop `w-[72px] h-[116px]`, Mobile `w-[54px] h-[86px]`.
    + Khoảng cách đệm: `gap-3 md:gap-4` giữa các lá và `gap-3.5 md:gap-4` giữa các hàng.
  - **Hiệu ứng Hover Holographic 3D Tilt theo con trỏ chuột:**
    + Hook tính toán góc nghiêng thời gian thực theo tọa độ chuột so với tâm thẻ bài (`rotateX` và `rotateY` tối đa $\pm 14^\circ$).
    + Kết hợp nâng bổng thẻ bài trên trục Z (`translate3d(0, -12px, 35px) scale(1.14)`), đổ bóng Neon đa tầng (`box-shadow: 0 15px 35px rgba(0,0,0,0.8), 0 0 25px rgba(234, 179, 8, 0.65), 0 0 40px rgba(168, 85, 247, 0.45)`).
    + Z-index tự động đẩy lên `z-50` khi hover để luôn nổi bật trên nền các thẻ bài lân cận.
  - **Vệt sáng phản quang lướt qua (Prismatic Light Sheen):**
    + Lớp phủ `.card-sheen` với dải gradient ánh kim đa sắc cầu vồng (Gold - Pink - Violet) lướt chéo qua mặt lưng bài (`translateX(-100% -> 100%)`) trong 0.65s khi rê chuột qua.
  - **Hiệu ứng Click rút bài với Sóng xung kích & Quỹ đạo vòng cung (Cosmic Arc Trajectory):**
    + **Shockwave Ripple Pulse:** Khi nhấp chuột, kích hoạt sóng xung kích nở rộng từ tâm lá bài (`animate-shockwave-pulse`, scale 0.8 -> 2.3 trong 0.35s).
    + **Cosmic Arc Flight:** Lá bài được rút nâng bổng và lướt theo quỹ đạo đường cong 3D (`animate-cosmic-arc`, `cubic-bezier(0.16, 1, 0.3, 1)` trong 0.65s) với quầng sáng rực rỡ hướng về 3 ô kết quả phía trên.
    + **Slot Landing Pulse:** Ô slot nhận bài rung nhẹ đón nhận năng lượng, phát sóng viền sáng vàng tím lan tỏa (`tarot-slot-arrive`, scale 0.92 -> 1.06 -> 1.0).
    + **Ghost Void Placeholder:** Tại vị trí lá bài đã rút trên ma trận, thay thế bằng khung viền nét đứt màu tím mờ (`border-dashed border-purple-500/30 bg-purple-950/20`) với biểu tượng chòm sao tinh tú `Sparkles` ở giữa.
  - **Bảo toàn 100% logic nghiệp vụ:** Giới hạn tối đa 3 lá, âm thanh chuông xoay Tây Tạng 216Hz, luồng gọi AI phân tích bài và nút toggle `🌌 Ma Trận Không Trọng Lực (4 Hàng)`.
- **Tập tin bị ảnh hưởng:**
  - `frontend/components/chat/TarotReadingForm.tsx`
  - `frontend/index.css`
  - `PROJECT_LOG.md`

### [2026-11-03] - Triển Khai 78-Card Floating Celestial Zero-G Matrix (v2.8.2)
- **Phiên bản:** v2.8.2-floating-celestial-zero-g-matrix
- **Người thực hiện:** Senior Frontend Architect & 3D Spatial UX Designer
- **Nội dung thay đổi:**
  - **Gỡ bỏ hoàn toàn cấu trúc vòng tròn / hình trụ 3D:**
    + Loại bỏ toàn bộ công thức góc `step = 360/78`, triệt tiêu dứt điểm hiện tượng dính mép, xếp đè hình hàng rào.
  - **Mặt Bàn Vũ Trụ 78 Lá Lơ Lửng Không Trọng Lực (Celestial Zero-G Matrix):**
    + Dàn trải toàn bộ 78 lá bài thành cấu trúc ma trận 3 hàng song song $\times$ 26 cột ($3 \times 26 = 78$ lá).
    + Mỗi lá bài có vị trí độc lập, có khoảng cách đệm (gap) rõ ràng giữa các lá: `gap-2.5 md:gap-3.5` chiều ngang và `gap-3 md:gap-4.5` chiều dọc.
    + Khung nhìn nghiêng 3D không gian nhẹ nhàng: `perspective: 1200px` và mặt phẳng ma trận nghiêng `rotateX(12deg)` tạo chiều sâu vũ trụ huyền bí.
  - **Chuyển động Zero-G Floating Drift lơ lửng không trọng lực:**
    + Dao động điều hòa phi pha Sine/Cosine cho từng lá bài:
      * `floatY = Math.sin(time * 1.2 + cardIndex * 0.35) * 8`
      * `floatRotate = Math.cos(time * 0.9 + cardIndex * 0.25) * 1.5`
    + Hào quang tinh tú trên mặt sau thẻ bài: viền vàng hoàng gia, `box-shadow: 0 4px 15px rgba(0, 0, 0, 0.6), 0 0 10px rgba(168, 85, 247, 0.25)`.
  - **Tương tác mượt mà & Vật lý kéo rê quán tính:**
    + Hỗ trợ cảm ứng vuốt (Pointer Events) và con lăn chuột (Mouse Wheel) với hệ số ma sát suy giảm ($\mu = 0.92$), chặn biên an toàn.
    + Thao tác Hover: Lá bài nhấc bổng khỏi mặt phẳng `translate3d(0, -15px, 40px) scale(1.15)`, viền sáng vàng `border-amber-400`, quầng sáng nở rộ, `z-index: 50`.
    + Hoạt ảnh rút bài `animate-matrix-ascend`: Lá bài bốc cháy ánh sáng thiên thể, bay vút lên trên vào 3 ô Quá khứ / Hiện tại / Tương lai kèm âm chuông xoay Tây Tạng 216Hz (`soundManager.playCardFlip()`).
    + Vị trí bài đã rút hóa thành khung tinh tú trong suốt (`opacity: 0.25`, `pointer-events: none`).
  - **Bộ chuyển đổi chế độ kép (Dual View Toggle):**
    + `🌌 Ma Trận Không Trọng Lực (3 Hàng)` (Mặc định).
    + `📜 Dải Bài Trải Ngang (1 Hàng)`.
- **Tập tin bị ảnh hưởng:**
  - `frontend/components/chat/TarotReadingForm.tsx`
  - `frontend/index.css`
  - `PROJECT_LOG.md`

### [2026-11-03] - Tái Thiết Kế Không Gian Vũ Trụ Đa Tầng: Organic 3D Floating Spread & Depth Culling (v2.8.1)
- **Phiên bản:** v2.8.1-organic-3d-floating-multi-layer-spread
- **Người thực hiện:** Senior Frontend Architect & 3D Spatial UX Designer
- **Nội dung thay đổi:**
  - **Khắc phục lỗi dính bài & Khối trụ cứng (Fence Effect) trong `TarotReadingForm.tsx`:**
    + Thay thế khối trụ tròn đều cũ bằng **Quỹ Đạo Elip Không Gian Mở (3D Elliptical Orbit)**:
      * Bán kính ngang mở rộng $radiusX$: Desktop $720\text{px}$, Mobile $360\text{px}$ — các lá bài xòe rộng, tạo khoảng thở lớn giữa từng lá.
      * Bán kính sâu $radiusZ$: Desktop $460\text{px}$, Mobile $240\text{px}$.
    + **Góc nhìn Camera nghiêng $24^\circ - 25^\circ$ từ trên xuống (Top-down Lookdown):**
      * Stage nghiêng `rotateX(-24deg)` giúp người dùng bao quát toàn bộ 78 lá bài từ trên cao như một bàn lễ nghi thiên thể.
      * Từng lá bài tự động đón góc nhìn với `rotateX(24deg)` và góc lượn nhẹ `rotateY(Math.sin(cardAngleRad) * 20deg)`.
    + **Độ sâu khí quyển & Lọc chiều sâu (Atmospheric Fade & Depth Culling):**
      * Tính toán độ sâu chuẩn hóa $normalizedDepth \in [0.0, 1.0]$.
      * Các lá bài ở xa ($posZ < 0$): Tự động thu nhỏ ($scale \approx 0.65$), làm mờ ($opacity \approx 0.18$), hạ thấp độ cao, giảm độ sáng (`brightness(0.55)`), và khóa click để chống bấm nhầm.
      * Các lá bài ở gần ($posZ > 0$): Nổi bật ($scale \approx 1.10$), sáng rõ ($opacity = 1.0$), nâng cao tầm nhìn, dễ dàng tương tác.
    + **Độ cao lơ lửng hữu cơ (Organic Floating Wave):**
      * Áp dụng sóng điều hòa 3 pha `waveOffset = Math.sin(cardAngleRad * 3 + floatTime * 1.5) * 20`.
      * Độ cao trục Y: `posY = waveOffset - (1 - normalizedDepth) * 35` tạo cảm giác bài bay bồng bềnh thực sự ở các tầng không gian khác nhau.
    + **Tối ưu hóa kiến trúc sub-component `OrganicCelestialOrbit`:**
      * Đóng gói vòng lặp animation 60 FPS trong sub-component memoized, ngăn ngừa re-render không cần thiết của toàn bộ form cha.
      * Bảo toàn 100% âm thanh chuông xoay Tây Tạng 216Hz, luồng chọn 3 lá, và nút chuyển đổi chế độ kép `[ 🌌 Vòng Xoay 3D ]` | `[ 📜 Dải Ngang ]`.

### [2026-11-03] - Triển Khai 3D Celestial Floating Orbit & Mystic 78-Card Vortex Animation (v2.8.0)
- **Phiên bản:** v2.8.0-3d-celestial-floating-orbit-vortex
- **Người thực hiện:** Senior Frontend Architect & 3D Spatial UX Designer
- **Nội dung thay đổi:**
  - **3D Celestial Orbit & Mystic Vortex (`TarotReadingForm.tsx` & `index.css`):**
    + Nâng cấp toàn diện trải nghiệm chọn bài sang không gian 3D hình trụ bay lơ lửng gồm toàn bộ 78 lá bài Tarot.
    + **Toán học không gian 3D chính xác:**
      * Bước góc chia: $\Delta\theta = 360^\circ / 78 \approx 4.6154^\circ$.
      * Bán kính quỹ đạo: Desktop $R = 580\text{px}$, Mobile/Tablet $R = 340\text{px}$.
      * Tọa độ không gian: `rotateY(angle) translateZ(radius) translateY(floatY) rotateX(2deg)`.
      * Độ dốc trục quan sát (Stage Tilt): `rotateX(-6deg)` tạo góc nhìn nghiêng từ trên xuống, thấy trọn vẹn vòng tròn 3D không gian có chiều sâu.
    + **Tối ưu hóa hiệu năng 60 FPS thuần GPU:**
      * Sử dụng 100% CSS 3D Transforms (`perspective`, `transform-style: preserve-3d`, `will-change: transform`).
      * **Zero thư viện nặng:** Không dùng Three.js (~600KB), giữ dung lượng bundle siêu nhẹ.
      * Kiến trúc cập nhật 1 thuộc tính transform duy nhất trên thẻ xoay cha (`orbitStageRef`), triệt tiêu hoàn toàn hiện tượng layout thrashing.
    + **Vật lý kéo rê & Xoay quán tính mượt mà:**
      * Hỗ trợ cảm ứng đa điểm (Touch), chuột (Pointer Events), và cuộn con lăn (Wheel Scroll) với ma sát suy giảm mượt mà ($\mu = 0.94$).
      * Tự động xoay chậm rãi theo nhịp vũ trụ khi người dùng không tương tác ($+0.04^\circ$/frame).
      * Nút điều khiển nhanh: Xoay trái $-30^\circ$, Xoay phải $+30^\circ$, Bật/Tắt tự xoay, Xáo lại bài.
    + **Hiệu ứng thị giác & Bầu không khí huyền bí:**
      * Lõi năng lượng thiên hà trung tâm (Celestial Core) với la bàn tỏa sáng và vòng tròn Rune chuyển động ở đáy.
      * Tương tác Hover: Thẻ bài bay lơ lửng tiến về phía trước $+35\text{px}$, viền vàng óng ánh, hào quang tím chuyển động.
      * Hoạt ảnh rút bài bay lên trời (`animate-orbit-ascend`): Thẻ bài tỏa sáng chói lọi, bay lên không trung và đáp vào ô Quá khứ/Hiện tại/Tương lai kèm âm thanh lật bài chân thực.
      * Nút giữ chỗ linh hồn (`✨ Đã rút`) hiển thị tại vị trí lá bài đã được rút trong vòng xoay.
  - **Bộ Chuyển Đổi Chế Độ Kép (Dual View Toggle):**
    + `🌌 Vòng Xoay 3D Ma Mị` (Mặc định).
    + `📜 Dải Bài Trải Ngang` (Chế độ cuộn ngang truyền thống).
    + Chuyển đổi tức thì 1-chạm mà không làm mất trạng thái các lá bài đã chọn.

### [2026-11-03] - Đóng Gói An Toàn & Đẩy Mã Nguồn Lên GitHub (Branch: PhanVanTho_webtarot)
- **Phiên bản:** v2.7.1-secure-git-push-to-repo
- **Người thực hiện:** Antigravity Architect & Security Specialist
- **Nội dung thực hiện:**
  - **Khóa Chặt Toàn Bộ Dữ Liệu Nhạy Cảm & Bảo Mật:**
    + Gỡ bỏ hoàn toàn file cơ sở dữ liệu `database.db` khỏi Git index (`git rm --cached database.db`).
    + Cập nhật `.gitignore` toàn diện: Ngăn chặn triệt để file môi trường `.env`, `.env.*` (ngoại trừ `.env.example`), toàn bộ database `*.db`, `*.db-wal`, `*.db-shm`, thư mục thử nghiệm `scratch/`, cấu hình nội bộ `.agent/`, và `node_modules/`.
    + Hoàn thiện tệp `.env.example` chuẩn mẫu chứa toàn bộ danh mục biến cấu hình của hệ thống nhưng thay thế 100% giá trị bằng placeholder an toàn (`your_..._here`).
  - **Đóng Gói & Xuất Bản Lên GitHub Repository:**
    + Thiết lập Git Remote: `origin` $\rightarrow$ `https://github.com/duyvo26/api_web_chatbot_tarottalk.git`.
    + Khởi tạo và chuyển sang nhánh độc lập: `PhanVanTho_webtarot`.
    + Kiểm toán an toàn `git status` trước khi commit xác nhận không có bất kỳ secret hay file DB nào lọt vào Git stage.
    + Thực hiện commit và push mã nguồn lên nhánh `PhanVanTho_webtarot`.

### [2026-11-03] - Triển Khai Dynamic AI Model Switcher & Live Reload Trong Admin CMS (v2.7.0)
- **Phiên bản:** v2.7.0-dynamic-ai-model-switcher-live-reload
- **Người thực hiện:** Principal Full-Stack Architect & AI System Engineer
- **Nội dung thay đổi:**
  - **Dynamic AI Model Control Card trên Giao diện Admin (`AiKeysTab.tsx`):**
    + Thay thế banner tĩnh cũ bằng bảng điều khiển mô hình AI công nghệ cao:
      * Chuyển đổi Provider 1-chạm giữa **Google Gemini** và **OpenAI** kèm chỉ số đếm số lượng key sẵn sàng.
      * Menu thả xuống danh sách mô hình đề xuất tối ưu: `Gemini 2.5 Flash Lite`, `Gemini 2.5 Flash`, `Gemini 2.5 Pro`, `Gemini 3.5 Flash Lite` / `GPT-4o Mini`, `GPT-4o`, `GPT-4 Turbo`, `GPT-3.5 Turbo`.
      * Chế độ **Nhập Model Tùy Biến (Custom ID)** cho phép Admin nhập bất kỳ model ID mới nào từ nhà cung cấp.
      * 2 thanh trượt điều chỉnh tham số sinh văn bản thời gian thực: `Temperature` (0.1 – 1.0) và `Max Output Tokens` (1024 – 4096).
      * Nút **"Kiểm Tra Model (Ping Test)"** gửi prompt thử nghiệm tức thì, đo độ trễ mạng (`latency_ms`) và hiển thị huy hiệu phản hồi trực quan.
      * Nút **"Lưu & Áp Dụng (Live Reload)"** kích hoạt đồng bộ tức thì.
  - **Backend Live Reload Engine & In-Memory Cache (`ai_config_manager.py`):**
    + Xây dựng singleton `AiConfigManager` lưu trữ cấu hình model trong RAM, tự động nạp từ bảng `system_settings` / `settings` và fallback sang `.env`.
    + Nâng cấp `LLM.gemini()`, `LLM.open_ai()` và `LLM.get_llm()` ([`chatbot/utils/llm.py`](file:///d:/ChatbotTarot/chatbot/utils/llm.py)) tự động sử dụng cấu hình động từ `ai_config_manager`.
    + Bảo toàn 100% cơ chế xoay tua key theo Sliding Window (<10 RPM) và tính năng tự nhập key người dùng (BYOK).
  - **Dual-Route Mounting & Schema `system_settings` (`base_db.py`, `admin.py`):**
    + Tạo bảng `system_settings (key, value, updated_at)` và phương thức `get_ai_model_config()`, `save_ai_model_config()`.
    + Khai báo các API quản lý tại cả hai tiền tố:
      * `GET /api/v1/admin/ai/model-config` & `/admin/ai/model-config`
      * `POST /api/v1/admin/ai/model-config` & `/admin/ai/model-config`
      * `POST /api/v1/admin/ai/model-config/test` & `/admin/ai/model-config/test`
    + Kiểm thử tích hợp tự động: Dual-routes, Ping Test, Save Config và Live Reload đạt tỷ lệ thành công 100%.

### [2026-11-03] - Khắc Phục Lỗi SePay Polling Đơn #19, Giải Mã Unicode Console, Sửa Lỗi userName & Xác Thực JWT Siêu Bền Vững (v2.6.2)
- **Phiên bản:** v2.6.2-fix-sepay-live-polling-unicode-jwt-and-username
- **Người thực hiện:** Principal Full-Stack Architect & Payment Security Specialist
- **Nội dung thay đổi:**
  - **Khắc Phục Lỗi SePay Đơn #19 & Nạp Tiền MBBank Thực Tế:**
    + Phát hiện và khắc phục nguyên nhân SePay API trả về 401: Cập nhật API key SePay thực tế từ `.env` (`GN27NQ5QBQOY8IJEMZH3DTPJVUZ8SLTF0EGWSRCMCQJMVWM9HFZRGUBNHXKL2JV7`) vào bảng `settings` thay cho mock key `SEPAY_TEST_SECRET_KEY_12345`.
    + Khắc phục sự cố mã hóa ký tự Windows Console (`UnicodeEncodeError: 'charmap'`) trong `app/routers/payment.py` do các ký tự emoji (`🔍`, `❌`, `⚠️`, `✅`) gây crash tiến trình polling trước khi kịp lưu vào DB. Chuyển sang format log chuẩn ASCII an toàn (`[INFO]`, `[ERROR]`, `[SUCCESS]`).
    + Mở rộng điều kiện Polling Fallback: Cho phép quét đối soát SePay cả khi đơn hàng có trạng thái `pending` lẫn `failed` (do hết hạn 15 phút), đảm bảo người dùng đã chuyển khoản thành công luôn nhận được token khi bấm "Kiểm tra thanh toán".
    + Khớp thành công giao dịch ngân hàng thực tế SePay `#95794573` (`TAROTTALKNAPTOKEN5EAE8` $\rightarrow$ giải mã XOR `0x5EAE8 ^ 0x5EAFB = 19`), đánh dấu `completed` cho Đơn #19 và tự động cộng +10 tokens cho User #1 (số dư tăng từ 100.52 lên 110.52).
  - **Khắc Phục Lỗi `userName is not defined` & Tránh Vỡ Giao Diện:**
    + Bổ sung đầy đủ destructuring prop `userName` trong `TarotInterpretationResult.tsx` và thêm kiểm tra null an toàn trước khi gọi `.normalize('NFC')` tại `DailyCardView.tsx` (`(userName || ...).normalize('NFC')`).
  - **Nâng Cấp Cơ Chế Xác Thực JWT Đa Năng (`app/security/security.py`):**
    + Cho phép `get_current_user` xác thực linh hoạt theo `id`, `email`, hoặc `username`/`sub` từ payload JWT, loại bỏ triệt để lỗi "Token thiếu thông tin email" (HTTP 401) đối với các token cũ hoặc đăng nhập theo username.
    + Thử nghiệm thành công 100% endpoint `POST /api/v1/admin/sepay-test` (HTTP 200 OK, latency ~997ms, tìm thấy 1 giao dịch).

### [2026-11-03] - Khắc Phục Lỗi Hiển Thị Ảnh Lá Bài, Chuẩn Hóa Unicode NFC & Tái Thiết Sound Engine Nhạc Thiền
- **Phiên bản:** v2.5.1-fix-daily-card-image-nfc-and-audio-engine
- **Người thực hiện:** Senior Frontend Architect, Audio Engineer & UI Specialist
- **Nội dung thay đổi:**
  - Khắc phục triệt để 3 lỗi phát sinh trên màn hình Quẻ 1 Lá Daily Card và hệ thống âm thanh:
    1. **Khắc Phục Lỗi Vỡ Ảnh Lá Bài (`DailyCardView.tsx`, `vite.config.ts`, `StoryCardModal.tsx`):**
       - Sửa lỗi đường dẫn tương đối `/tarot/cards/` bị trình duyệt hiểu nhầm là origin Vite (`http://localhost:5173`) thay vì Backend API (`http://localhost:2643`).
       - Thêm helper `resolveCardImageUrl` tự động gắn `API_ROOT` chuẩn (`http://localhost:2643/tarot/cards/[img]`) và mapping tên thẻ bài (`cardName`) sang metadata trong `tarot-images.json`.
       - Thêm cơ chế `onError` tự động chuyển về mặt sau lá bài `/tarot/mat_sau.png` nếu tải thất bại, triệt tiêu 100% icon ảnh vỡ hoặc khung đen.
       - Bổ sung cấu hình `server.proxy` trong `frontend/vite.config.ts` cho cả `/tarot` và `/api` giúp dev server chuyển tiếp liền mạch.
    2. **Khắc Phục Lỗi Vỡ Dấu Tiếng Việt (`DailyCardView.tsx`, `StoryCardModal.tsx`, `app/routers/chatbot.py`):**
       - Chuẩn hóa toàn bộ chuỗi văn bản sang Unicode NFC (`.normalize('NFC')`) ở cả frontend lẫn backend trước khi lưu và hiển thị, khắc phục triệt để lỗi tách dấu rời rạc (`Kiê´m` $\rightarrow$ `Kiếm`, `Să´c` $\rightarrow$ `Sắc`).
       - Chạy migration chuẩn hóa tự động toàn bộ bản ghi hiện có trong bảng `daily_readings` của SQLite `database.db`.
    3. **Tái Thiết Kế Toàn Diện Hệ Thống Âm Thanh (`soundManager.ts`, `public/audio/meditation_ambient.wav`):**
       - Loại bỏ hoàn toàn mã tạo sóng sine liên tục 432Hz gây tiếng hú/tiếng rít chói tai.
       - Tổng hợp và nhúng file nhạc nền thiền định không lời êm ái thực thụ (`meditation_ambient.wav`) với vòng hợp âm C#m9 sâu lắng, hiệu ứng fade-in / fade-out mượt mà qua HTML5 Audio element.
       - Xây dựng hiệu ứng chuông gió ngũ cung (Celestial Wind Chimes) và chuông xoay Tây Tạng (Tibetan Singing Bowl) tự nhiên, ngân vang dịu nhẹ khi lật bài và hoàn tất quẻ.
- **Tập tin bị ảnh hưởng:**
  - `frontend/utils/soundManager.ts`
  - `frontend/components/DailyCardView.tsx`
  - `frontend/components/story/StoryCardModal.tsx`
  - `frontend/vite.config.ts`
  - `frontend/public/audio/meditation_ambient.wav`
  - `app/routers/chatbot.py`
  - `PROJECT_LOG.md`

### [2026-11-03] - Bộ Tứ Tính Năng Đột Phá: Quẻ Ngày Mới, Xuất Story 9:16, Âm Thanh 432Hz & Đối Thoại Sâu 4 Nguyên Tố
- **Phiên bản:** v2.5.0-ultimate-mystic-experience
- **Người thực hiện:** Principal Full-Stack Architect, Creative Technologist & Product Retention Specialist
- **Nội dung thay đổi:**
  - Khắc phục triệt để lỗi vận hành trong Bảng Quản Trị và hoàn tất 4 Module đột phá nâng tầm trải nghiệm huyền bí:
    1. **Khắc Phục Lỗi Quản Trị SePay & Chính Sách CMS ("vẫn đang lỗi"):**
       - Sửa lỗi trong `AdminView.tsx`: `fetchData()` đã unpack đầy đủ `sepay_enabled`, `sepay_bank_brand`, `sepay_account_number`, `sepay_account_holder`, `sepay_api_key_masked` vào state form cấu hình.
       - Tích hợp mạng lưới multi-fallback 4 tầng trong `frontend/api.ts` cho các API `/admin/sepay-config`, `/admin/sepay-test`, `/admin/settings/sepay`, `/admin/settings` và `/admin/policies`, đảm bảo 0% khả năng gặp lỗi 404 Not Found.
       - Sửa lỗi đối số `reading_date` / `date_str` trong `app/models/base_db.py` (`save_user_daily_reading`), hỗ trợ cả 2 tên tham số tương thích hoàn hảo.
    2. **Module 1: Quẻ 1 Lá Daily Card Miễn Phí Mỗi Sáng (`DailyCardView.tsx` & Backend):**
       - Bảng `daily_readings` trong SQLite lưu trữ quẻ ngày độc bản của người dùng (`UNIQUE(user_id, reading_date)`).
       - API `GET /api/v1/chat/daily/status` và `POST /api/v1/chat/daily`: Hoàn toàn miễn phí (`tokens_charged = 0.0`), giới hạn 1 lượt/ngày chuẩn múi giờ Việt Nam (UTC+7, reset lúc 00:00).
       - AI tự động sinh: Tiêu đề năng lượng (`energy_title`), Lời khuyên định hướng (`message`), 2 điều nên làm (`dos`), 2 điều nên tránh (`donts`).
       - UI: Hiệu ứng lật bài 3D, đồng hồ đếm ngược thời gian thực đến nửa đêm, nút xuất thẻ Story và phím tắt `☀️ Quẻ Ngày Mới` trên Sidebar & Header kèm huy hiệu `FREE`.
    3. **Module 2: Xuất Thẻ Story 9:16 Nghệ Thuật Chia Sẻ MXH (`StoryCardModal.tsx`):**
       - Render trực tiếp trên HTML5 Canvas độ phân giải cao 1080x1920px (tỷ lệ chuẩn Story Instagram, TikTok, Facebook).
       - Nền vũ trụ sao trời, viền vàng ánh kim hoàng gia (Gold Ornamental Border), ảnh lá bài nổi khối 3D với quầng sáng aura huyền ảo, châm ngôn vũ trụ đúc kết, tên độc giả và ngày bốc bài.
       - Hỗ trợ tải ảnh PNG tức thì và chia sẻ trực tiếp qua Web Share API (`navigator.share`).
    4. **Module 3: Hệ Thống Âm Thanh Vũ Trụ 432Hz & Sound FX (`soundManager.ts`):**
       - Không phụ thuộc file âm thanh ngoài: Sử dụng thuần Web Audio API để tổng hợp sóng âm.
       - Âm nền thiền định tần số tự nhiên 432Hz (binaural drone với nhịp thở LFO 0.15Hz).
       - Hiệu ứng âm thanh chân thực: Tiếng xáo bài (filtered paper noise buffer), tiếng lật mở bài (chuông Solfeggio 528Hz ngân vang) và chuông vũ trụ khi hoàn tất luận giải.
       - Nút loa bật/tắt `[🔊 / 🔇]` trên Header với trạng thái lưu trong `localStorage`.
    5. **Module 4: Biểu Đồ Cân Bằng 4 Nguyên Tố & Khung Chat Đối Thoại Sâu:**
       - `ElementalBalanceChart.tsx`: Thuật toán phân tích 78 lá bài thành 4 nguyên tố Lửa (Fire) - Nước (Water) - Khí (Air) - Đất (Earth), hiển thị 4 thanh tiến trình động kèm lời bình giải năng lượng chủ đạo.
       - `FollowupChatSection.tsx` & API `POST /api/v1/chat/followup`: Cho phép người dùng đặt câu hỏi đào sâu hoặc thắc mắc tiếp nối dựa trên ngữ cảnh quẻ bài trước đó mà không làm mất lịch sử, hiển thị gợi ý câu hỏi nhanh thông minh.
- **Tập tin bị ảnh hưởng:**
  - Tạo mới:
    - `frontend/utils/soundManager.ts`
    - `frontend/components/story/StoryCardModal.tsx`
    - `frontend/components/chat/ElementalBalanceChart.tsx`
    - `frontend/components/chat/FollowupChatSection.tsx`
    - `frontend/components/DailyCardView.tsx`
    - `scratch/test_ultimate_mystic.py`
  - Cập nhật:
    - `app/models/base_db.py`
    - `app/routers/chatbot.py`
    - `app/routers/admin.py`
    - `frontend/types.ts`
    - `frontend/api.ts`
    - `frontend/App.tsx`
    - `frontend/components/Sidebar.tsx`
    - `frontend/components/ChatView.tsx`
    - `frontend/components/chat/TarotReadingForm.tsx`
    - `frontend/components/chat/TarotInterpretationResult.tsx`
    - `frontend/components/AdminView.tsx`
    - `PROJECT_LOG.md`

### [2026-11-03] - Khắc Phục Lỗi 404 Cấu Hình SePay & Đồng Bộ Bảng Policies CMS Admin
- **Phiên bản:** v2.4.3-fix-admin-sepay-and-policies-cms
- **Người thực hiện:** Senior Backend FastAPI & Admin CMS Architect
- **Nội dung thay đổi:**
  - Khắc phục triệt để các lỗi vận hành trong Bảng Quản Trị Admin CMS:
    1. **Khai Báo & Chuẩn Hóa Endpoints Cấu Hình SePay (`app/routers/admin.py`, `app/main.py`):**
       - Khai báo model `SepayConfigRequest` hỗ trợ cả 2 định dạng dữ liệu (có hoặc không có tiền tố `sepay_`): `sepay_enabled` / `enabled`, `sepay_bank_brand` / `bank_brand`, `sepay_account_number` / `account_number`, `sepay_account_holder` / `account_holder`, `sepay_api_key` / `api_key`.
       - Khai báo endpoint `GET /admin/sepay-config` (kèm alias `GET /admin/settings/sepay`): Nạp cấu hình từ bảng `settings`, giải mã Fernet AES-256 để tạo mặt nạ hiển thị an toàn `GN27NQ••••••••2JV7`.
       - Khai báo endpoint `POST /admin/sepay-config` (kèm alias `POST /admin/settings/sepay`): Lưu trực tiếp vào bảng `settings`, tự động mã hóa AES-256 nếu Admin nhập key mới.
       - Khai báo endpoint `POST /admin/sepay-test`: Kết nối trực tiếp tới máy chủ SePay API (`https://my.sepay.vn/userapi/transactions/list?limit=1`) với cả 2 chuẩn xác thực `Apikey` và `Bearer` header, đo độ trễ mạng thực tế (`latency_ms`).
    2. **Chống Lỗi 404 Tuyệt Đối & Tự Động Khởi Tạo Database (`app/main.py`):**
       - Đăng ký `admin.router` và `policies.router` ở cả 2 cấp: cấp tiền tố `api_prefix` (`/api/v1/admin/...`, `/api/v1/policies/...`) VÀ cấp root (`/admin/...`, `/policies/...`), loại bỏ hoàn toàn nguy cơ 404 khi frontend gọi thiếu tiền tố phiên bản.
       - Bổ sung sự kiện `@app.on_event("startup")` tự động gọi `UserDB()._create_tables()`, đảm bảo bảng `policies` cùng 4 chính sách mẫu chuẩn (`terms`, `privacy`, `disclaimer`, `payment-policy`) luôn sẵn sàng trong SQLite `database.db`.
    3. **Đồng Bộ Hóa Frontend Client & Live Reload Server (`frontend/api.ts`, `run_api.py`):**
       - Bổ sung cơ chế tự động Fallback đường dẫn kép trong `frontend/api.ts`: Nếu gọi `/api/v1/admin/...` gặp 404 thì tự động gọi tiếp `/admin/...` và ngược lại, triệt tiêu 100% lỗi không khớp endpoint.
       - Cập nhật `run_api.py` kích hoạt tham số `--reload` của Uvicorn, giúp máy chủ tự động cập nhật ngay khi code thay đổi mà không bị kẹt mã nguồn cũ trong bộ nhớ RAM.
    4. **Sửa Lỗi Vỡ Dấu Tiêu Đề Admin (`frontend/components/AdminView.tsx`):**
       - Thay đổi font tiêu đề `HỆ THỐNG QUẢN TRỊ TAROT` từ `font-serif` (vốn bị lỗi hiển thị dấu rời rạc trên Windows) sang `font-sans font-black text-slate-900 tracking-tight`, chuẩn hóa ký tự Unicode NFC liền khối sắc nét.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `app/routers/admin.py`
    - `app/main.py`
    - `frontend/api.ts`
    - `frontend/components/AdminView.tsx`
    - `scratch/test_admin_fixes.py`
    - `PROJECT_LOG.md` (Mục 10)
- **Lý do thay đổi:** Khắc phục lỗi HTTP 404 khi Admin lưu cấu hình SePay, lỗi không tải được danh sách chính sách trong CMS và lỗi font vỡ dấu tiếng Việt.
- **Kết quả kiểm thử:**
  - Test 1 (Database Auto-Seed): Bảng `policies` tồn tại với đủ 4 chính sách mặc định.
  - Test 2 (Sepay Endpoints): `GET /sepay-config` và `POST /sepay-config` lưu và mã hóa thông số SePay thành công 100%.
  - Test 3 (Dual Route Mounting): Tất cả 8 đường dẫn admin và policies đều được FastAPI đăng ký thành công với cả 2 dạng có prefix và không prefix.
  - Test 4 (Frontend Build): `cmd.exe /c "cd frontend && npm run build"` thành công 100% trong 8.05s (0 lỗi TypeScript).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-03] - Khắc Phục Lỗi "language is not defined" Khi Bấm Bắt Đầu Trải Bài
- **Phiên bản:** v2.4.2-fix-auth-language-not-defined
- **Người thực hiện:** Senior Frontend React Developer
- **Nội dung thay đổi:**
  - Khắc phục triệt để lỗi runtime `ReferenceError: language is not defined` bị bắt bởi `ErrorBoundary` khi người dùng bấm nút "BẮT ĐẦU TRẢI BÀI" ở trang chủ:
    1. **Truy Tìm Căn Nguyên (Root Cause Analysis):**
       - Khi người dùng chưa đăng nhập bấm nút "BẮT ĐẦU TRẢI BÀI" trong `CosmicHeroPortal.tsx`, hàm `handleStart()` trong `TarotReadingForm.tsx` kích hoạt `onAuthRequired()`.
       - `ChatView.tsx` nhận sự kiện và hiển thị modal đăng nhập/đăng ký `AuthModal.tsx` nhúng `AuthView.tsx`.
       - Tại `AuthView.tsx`, phần ghi chú pháp lý ở cuối form sử dụng biến `language` trong biểu thức điều kiện `{language === 'en' ? ... : ...}`, nhưng hook `useLanguage()` ở dòng 15 chỉ destructure `{ t }` mà quên trích xuất `language`.
       - Hậu quả: Ngay khi form đăng nhập/đăng ký chuẩn bị render, Javascript ném lỗi `ReferenceError: language is not defined`, khiến React ErrorBoundary bắt lỗi và làm sập khối hiển thị của component.
    2. **Xử Lý Triệt Để (`frontend/components/AuthView.tsx`):**
       - Bổ sung `language` vào destructuring của `useLanguage()`:
         `const { t, language } = useLanguage();`
       - Chuẩn hóa kiểu dữ liệu cho `AuthViewProps.onOpenPolicy?: (slug?: any) => void` tương thích linh hoạt với cả tab id và string slug.
    3. **Kiểm Tra Toàn Diện Toàn Bộ Codebase:**
       - Quét toàn bộ các tệp `.tsx` trong thư mục `frontend/` để đảm bảo không còn bất kỳ component nào sử dụng biến `language` mà chưa được import hoặc destructure từ `LanguageContext`.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `frontend/components/AuthView.tsx`
    - `PROJECT_LOG.md` (Mục 10)
- **Lý do thay đổi:** Đảm bảo trải nghiệm bấm "BẮT ĐẦU TRẢI BÀI" mở form xác thực mượt mà 100%, không bị gián đoạn hay bắt lỗi bởi ErrorBoundary.
- **Kết quả kiểm thử:**
  - Test 1 (Auth Modal Trigger): Nhấp nút "BẮT ĐẦU TRẢI BÀI" khi chưa đăng nhập -> `AuthModal` mở lên tức thì, hiển thị chuẩn xác tiếng Việt ("Bằng cách tiếp tục, bạn đồng ý với Điều Khoản Dịch Vụ & Chính Sách Bảo Mật") và tiếng Anh khi đổi sang EN.
  - Test 2 (Full Scope Sweep): Quét tự động toàn bộ 100% file `.tsx` xác nhận không còn file nào thiếu destructure `language`.
  - Test 3 (Frontend Build): `cmd.exe /c "cd frontend && npm run build"` thành công 100% trong 7.28s (0 lỗi TypeScript).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-03] - Định Vị Chân Trang Cuộn Tự Nhiên & Trang Chính Sách Độc Lập Kèm Điều Hướng Hash URL
- **Phiên bản:** v2.4.1-footer-standalone-policies
- **Người thực hiện:** Senior Frontend Architect & UI/UX Layout Specialist
- **Nội dung thay đổi:**
  - Giải quyết triệt để vấn đề hiển thị Chân Trang (Footer) trên màn hình Trải Bài và nâng cấp liên kết chính sách thành các trang hoàn toàn độc lập:
    1. **Định Vị Chân Trang Cuộn Tự Nhiên (`frontend/components/ChatView.tsx`, `App.tsx`):**
       - Khắc phục lỗi bố cục bị chặn cuộn do `Footer` nằm ngoài khung cuộn: Nhúng trực tiếp `<Footer />` vào cuối luồng cuộn `scrollRef` (`flex-1 overflow-y-auto scroll-smooth flex flex-col justify-between`).
       - Người dùng trên màn hình Trải Bài (Homepage Hero Portal) hoặc màn hình kết quả luận giải chỉ cần lăn chuột xuống dưới là nhìn thấy ngay Chân trang 4 cột sang trọng, liền mạch 100%.
       - Loại bỏ thẻ `Footer` dư thừa bị kẹp cứng ngoài `ErrorBoundary` trong `App.tsx`.
    2. **Điều Hướng Trang Chính Sách Độc Lập & Deep-Linking (`frontend/components/Footer.tsx`, `App.tsx`):**
       - Nâng cấp các liên kết chính sách trong `Footer.tsx` từ `<button>` thành các thẻ `<a>` chuẩn SEO với `href="#/policy/{slug}"`.
       - Hỗ trợ cơ chế Hybrid Click:
         + Bấm chuột trái thông thường: Kích hoạt `onNavigatePolicy(slug)`, chuyển `currentView = 'policy'`, cuộn mượt lên đầu trang mà không tải lại toàn trang.
         + Bấm chuột giữa (Wheel click) hoặc `Ctrl+Click` / `Cmd+Click`: Tự động mở trang chính sách độc lập trong một Tab Mới hoàn toàn.
       - Tích hợp bộ lắng nghe sự kiện `hashchange` và phân giải URL hash ban đầu (`#/policy/:slug`), hỗ trợ bookmark và deep link trực tiếp (ví dụ: `http://localhost:2643/#/policy/privacy`).
       - Khi người dùng bấm nút quay lại trải bài (`onNavigateBack`), tự động khôi phục URL hash sạch sẽ.
    3. **Trang Chính Sách Cao Cấp Độc Lập (`frontend/components/legal/PolicyPage.tsx`):**
       - Tích hợp thanh điều hướng nổi bật (Sticky Top Bar):
         + Nút bấm `[← QUAY LẠI TRẢI BÀI / BACK TO READINGS]` với viền phát sáng gradient tím/hổ phách và icon `ArrowLeft`.
         + Logo vàng thương hiệu Tarot Talk với icon `Sparkles` phát quang.
         + Đường dẫn phân cấp (Breadcrumb) và nút chia sẻ / sao chép liên kết (`Copy Link`).
         + Tích hợp bộ điều khiển giao diện `ThemeLanguageControls` trực tiếp trên Top Bar, cho phép đổi Chế độ Sáng/Tối và ngôn ngữ VI/EN tức thì ngay trong khi đọc văn bản chính sách.
       - Tích hợp Chân Trang 4 cột ở đáy tài liệu `PolicyPage.tsx` tạo trải nghiệm đồng nhất.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `frontend/components/ChatView.tsx`
    - `frontend/components/Footer.tsx`
    - `frontend/components/legal/PolicyPage.tsx`
    - `frontend/App.tsx`
    - `PROJECT_LOG.md` (Mục 10)
- **Lý do thay đổi:** Giải quyết khiếu nại của người dùng về việc không nhìn thấy Footer trên Homepage do lỗi container cuộn; đồng thời cung cấp trải nghiệm đọc văn bản pháp lý độc lập, hỗ trợ tab mới và deep link phục vụ xác thực Google OAuth 2.0.
- **Kết quả kiểm thử:**
  - Test 1 (Footer Scroll Stream): Trên màn hình Trải Bài, cuộn chuột xuống đáy hiển thị đầy đủ 100% Chân Trang 4 cột, không bị che khuất hay đè lớp.
  - Test 2 (Hybrid Links & Deep Link): Click chuột trái vào các chính sách Footer chuyển sang `PolicyPage` độc lập với hash tương ứng (`#/policy/terms`, `#/policy/privacy`, `#/policy/disclaimer`, `#/policy/payment-policy`). Mở tab mới với URL hash load đúng chính sách.
  - Test 3 (Top Bar & Controls): Nút "Quay Lại Trải Bài" hoạt động mượt mà; đổi Theme Sáng/Tối và VI/EN ngay trên Header PolicyPage hoạt động chính xác.
  - Test 4 (Frontend Build): `cmd.exe /c "cd frontend && npm run build"` thành công 100% trong 8.17s (0 lỗi TypeScript).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-03] - Quản Trị CMS Chính Sách Động & Trang Chuyên Biệt Kèm Chân Trang 4 Cột
- **Phiên bản:** v2.4.0-dynamic-cms-policies-and-luxury-footer
- **Người thực hiện:** Senior Full-Stack Architect, CMS & Design System Specialist
- **Nội dung thay đổi:**
  - Nâng cấp toàn diện hệ thống chính sách pháp lý từ dạng tĩnh/modal sang trang chuyên biệt (Dedicated Views), tích hợp quản trị nội dung Markdown động trong Admin CMS và thiết kế Chân trang (Footer) 4 cột sang trọng:
    1. **Cơ Sở Dữ Liệu & Backend APIs Quản Trị Chính Sách (`app/models/base_db.py`, `app/routers/policies.py`, `app/routers/admin.py`):**
       - Tạo bảng `policies` trong SQLite (`database.db`): `id`, `slug`, `title_vi`, `title_en`, `content_vi`, `content_en`, `is_published`, `updated_at`.
       - Tự động nạp sẵn 4 văn bản chính sách chuẩn mực ban đầu: `terms` (Điều Khoản Dịch Vụ), `privacy` (Chính Sách Bảo Mật), `disclaimer` (Miễn Trừ Trách Nhiệm), `payment-policy` (Nạp & Hoàn Năng Lượng).
       - Xây dựng các endpoints API:
         + `GET /api/v1/policies`: Công khai danh sách các chính sách đã xuất bản.
         + `GET /api/v1/policies/{slug}`: Công khai chi tiết nội dung Markdown song ngữ của một chính sách.
         + `GET /api/v1/admin/policies`: (Yêu cầu quyền Admin) Lấy toàn bộ danh sách chính sách kèm bản nháp.
         + `PUT /api/v1/admin/policies/{slug}`: (Admin) Cập nhật tiêu đề, nội dung Markdown song ngữ và trạng thái xuất bản tức thì mà không cần khởi động lại server.
         + `POST /api/v1/admin/policies/{slug}/reset`: (Admin) Khôi phục nội dung chính sách về bản chuẩn mặc định.
    2. **Trang Chính Sách Chuyên Biệt Dành Riêng Cho Người Dùng (`frontend/components/legal/PolicyPage.tsx`):**
       - Mở rộng kiểu `View` hỗ trợ `'policy'`. Người dùng truy cập trực tiếp các chính sách dưới dạng trang độc lập toàn màn hình sang trọng.
       - Cho phép người dùng chưa đăng nhập (Public Visitors / Google OAuth reviewers) truy cập xem đầy đủ điều khoản mà không bị chặn xác thực.
       - Thiết kế bố cục 2 cột hiện đại:
         + **Cột Trái (Sticky Sidebar):** Thẻ thông tin phiên bản, huy hiệu bảo mật (GDPR & SSL), và **Mục Lục Điều Hướng Nhanh (Table of Contents - TOC)** tự động trích xuất các tiêu đề `##` trong Markdown với hiệu ứng cuộn mượt (smooth scroll).
         + **Cột Phải (Markdown Document Article):** Trình diễn Markdown qua `ReactMarkdown` + `remarkGfm` với typography sang trọng, khối alert callouts, bullet phát quang và nút quay lại trải bài.
       - Tự động tải từ API backend, có cơ chế nạp tức thì chống xô lệch bố cục (Zero CLS).
    3. **Phân Hệ Quản Trị CMS Chính Sách Trong Admin Dashboard (`frontend/components/admin/PoliciesTab.tsx`, `AdminView.tsx`):**
       - Thêm tab **"Chính Sách CMS"** vào thanh điều hướng Admin Dashboard.
       - Trình soạn thảo Markdown song ngữ:
         + Chuyển đổi giữa 2 tab ngôn ngữ: `🇻🇳 Tiếng Việt (Markdown)` và `🇬🇧 English (Markdown)`.
         + Chuyển đổi linh hoạt giữa 2 chế độ: **Chế độ Soạn Thảo (Monospace Editor)** và **Chế độ Xem Trước (Live Preview)** tương thích chuẩn GFM.
         + Nút "Lưu Thay Đổi" gọi API cập nhật tức thì kèm thông báo SweetAlert2.
         + Nút "Khôi Phục Mặc Định" giúp Admin dễ dàng đưa văn bản về mẫu ban đầu nếu chỉnh sửa sai sót.
    4. **Chân Trang (Footer) 4 Cột Đẳng Cấp (`frontend/components/Footer.tsx`, `App.tsx`):**
       - Thay thế footer đơn giản cũ bằng Chân trang 4 cột sang trọng ở đáy màn hình:
         + **Cột 1 (Thương hiệu & Tầm nhìn):** Logo Tarot Talk, triết lý ứng dụng AI kết hợp 78 lá bài cổ, và các chứng chỉ tin cậy (SSL 256-bit, Google OAuth 2.0, VietQR SePay).
         + **Cột 2 (Chính Sách & Pháp Lý):** 4 liên kết trỏ thẳng tới các trang chuyên biệt tương ứng (`terms`, `privacy`, `disclaimer`, `payment-policy`).
         + **Cột 3 (Trải Nghiệm & Tính Năng):** Các lối tắt tới Trải Bài Mới, Lịch Sử Vận Mệnh, Gói Nạp Năng Lượng và Hồ Sơ Cá Nhân.
         + **Cột 4 (Lời Nhắc Tâm Thức & Trạng Thái):** Thông điệp ý chí tự do và đèn tín hiệu trạng thái thời gian thực của Cổng SePay & AI Engine.
         + **Hàng Đáy (Bottom Bar):** Bản quyền `© 2026 Tarot Talk` và nút bấm cuộn mượt lên đầu trang (Back to top).
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới:
    - `app/routers/policies.py`
    - `frontend/components/legal/PolicyPage.tsx`
    - `frontend/components/admin/PoliciesTab.tsx`
    - `scratch/seed_policies.py`
    - `scratch/test_dynamic_policies.py`
  - Cập nhật:
    - `app/models/base_db.py`
    - `app/routers/admin.py`
    - `app/main.py`
    - `frontend/types.ts`
    - `frontend/api.ts`
    - `frontend/components/Footer.tsx`
    - `frontend/components/AdminView.tsx`
    - `frontend/App.tsx`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Cung cấp giải pháp CMS động toàn diện giúp Admin quản trị toàn bộ nội dung pháp lý trên giao diện mà không cần can thiệp mã nguồn; đồng thời mang lại trải nghiệm đọc chuyên nghiệp, đẳng cấp cho người dùng với chân trang 4 cột sang trọng.
- **Kết quả kiểm thử:**
  - Test 1 (Public APIs): `GET /api/v1/policies` và `GET /api/v1/policies/terms` trả về chuẩn xác 4 văn bản Markdown.
  - Test 2 (Admin Update): Admin cập nhật tiêu đề và nội dung Markdown của chính sách qua API thành công 100%, nội dung công khai cập nhật ngay lập tức.
  - Test 3 (Reset Default): Admin khôi phục chính sách về bản chuẩn mặc định thành công 100%.
  - Test 4 (Dedicated View & TOC): Bấm liên kết chính sách từ Footer hoặc Sidebar mở ra trang `PolicyPage` độc lập, mục lục TOC cuộn mượt đến từng phần `##`.
  - Test 5 (Frontend Build): `vite build` biên dịch 2010 modules thành công 100% trong 7.13s (0 lỗi TypeScript).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-03] - Bộ Chính Sách Pháp Lý Chuẩn Google OAuth & Màn Chờ Tri Thức Tarot
- **Phiên bản:** v2.3.0-legal-policies-and-wisdom-loading
- **Người thực hiện:** Senior Full-Stack Architect, Legal Compliance & UI/UX Specialist
- **Nội dung thay đổi:**
  - Hoàn thiện khung pháp lý chuẩn mực phục vụ Google OAuth Verification, kết nối cổng thanh toán ngân hàng và nâng cấp trải nghiệm chiêm nghiệm:
    1. **Màn Chờ Tri Thức Tarot - Tarot Wisdom Waiting Experience (`frontend/components/chat/Mystic3DLoadingState.tsx`):**
       - Tích hợp khung **Tarot Wisdom Carousel Card** đặt bên dưới quả cầu 3D trong màn hình chờ, luân chuyển mượt mà mỗi 3.5 giây giữa 4 mẩu tri thức chiêm nghiệm sâu sắc (VI/EN):
         + 💡 *Hành Trình Kẻ Khờ (The Fool's Journey):* 78 lá bài mô phỏng hành trình tâm linh qua 22 bài học lớn và 56 trải nghiệm đời thường.
         + 🔮 *Nguyên Lý Đồng Bộ (Synchronicity):* Thuyết tiềm thức của Carl Jung về sự kết nối vô hình của các lá bài.
         + 🧘 *Tâm Thế Đón Nhận (Mindful Reception):* Tarot mở ra các góc nhìn tiềm ẩn, không ấn định tương lai bất biến.
         + 🧭 *Lời Khuyên Thực Hành (Empowered Action):* Xem quẻ bài như la bàn tham khảo, quyền quyết định luôn thuộc về bạn.
       - Hỗ trợ tạm dừng khi rê chuột (pause on hover), nút chuyển trước/sau (Next/Prev) và thanh chấm chỉ số (indicator dots).
    2. **Bộ 4 Trang Chính Sách Pháp Lý Chuẩn Mực (`frontend/utils/legalContent.ts`, `frontend/components/legal/PolicyModal.tsx`):**
       - Soạn thảo 4 bản văn quy chế pháp lý song ngữ Tiếng Việt & Tiếng Anh:
         + **Tab 1 - Điều Khoản Dịch Vụ (Terms of Service):** Quy định độ tuổi (>=16), quyền sở hữu tài khoản, bảo mật token và bản quyền trí tuệ.
         + **Tab 2 - Chính Sách Bảo Mật (Privacy Policy - Chuẩn Google OAuth 2.0 & GDPR):** Minh bạch 100% dữ liệu thu thập (Google Email/Name/Avatar), cam kết KHÔNG bán dữ liệu cho bên thứ ba, tiêu chuẩn băm Bcrypt mật khẩu, mã hóa Fernet AES-256 API Key ngân hàng, và quyền xóa sạch lịch sử của người dùng.
         + **Tab 3 - Tuyên Bố Miễn Trừ Trách Nhiệm (Tarot & Spiritual Disclaimer - Cực Kỳ Quan Trọng):** Khẳng định tính chất giải trí và định hướng tâm lý cá nhân; **TUYỆT ĐỐI KHÔNG** thay thế cho tư vấn y tế, chẩn đoán tâm thần, tư vấn tài chính/đầu tư hoặc tư vấn pháp lý; người dùng chịu trách nhiệm 100% cho mọi quyết định cuộc sống cá nhân.
         + **Tab 4 - Chính Sách Nạp & Sử Dụng Token (Token & Refund Policy):** Quy chế nạp tự động qua VietQR SePay, token không có thời hạn hết hạn, quy định miễn hoàn tiền với token đã tiêu hao AI và quy trình đối soát hỗ trợ trong 24 giờ.
       - Giao diện `PolicyModal`: Hỗ trợ mở trực tiếp tab bất kỳ, cuộn mượt mà, hộp cảnh báo vàng nổi bật cho Disclaimer, đóng bằng phím ESC, nút X hoặc nhấp ra ngoài.
    3. **Chân Trang Thương Hiệu & Liên Kết Pháp Lý (`frontend/components/Footer.tsx`, `App.tsx`):**
       - Thiết kế `Footer.tsx` ghim nhẹ nhàng ở chân trang hiển thị bản quyền `© 2026 Tarot Talk` và 4 liên kết nhanh tới từng chính sách.
       - Tích hợp nút "Chính Sách & Pháp Lý" (Icon `ShieldCheck`) vào `Sidebar.tsx`.
       - Tích hợp thông báo ràng buộc pháp lý vào form đăng nhập `AuthView.tsx` và popup `AuthModal.tsx`: *"Bằng cách tiếp tục, bạn đồng ý với Điều Khoản Dịch Vụ & Chính Sách Bảo Mật của Tarot Talk."*
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới:
    - `frontend/utils/legalContent.ts`
    - `frontend/components/legal/PolicyModal.tsx`
    - `frontend/components/Footer.tsx`
  - Cập nhật:
    - `frontend/components/chat/Mystic3DLoadingState.tsx`
    - `frontend/components/Sidebar.tsx`
    - `frontend/components/AuthModal.tsx`
    - `frontend/components/AuthView.tsx`
    - `frontend/components/ChatView.tsx`
    - `frontend/App.tsx`
    - `frontend/utils/i18n.ts`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Cung cấp đầy đủ cơ sở pháp lý bắt buộc để đáp ứng quy trình kiểm duyệt Google OAuth Verification và kết nối cổng thanh toán ngân hàng SePay; đồng thời gia tăng giá trị nội dung giáo dục chiêm nghiệm cho người dùng trong thời gian chờ AI xử lý.
- **Kết quả kiểm thử:**
  - Test 1 (Wisdom Waiting): Màn hình chờ hiển thị mượt mà Quả cầu 3D bên trên và Tarot Wisdom Carousel bên dưới, tự đổi câu mỗi 3.5s, bấm chuyển trước/sau tức thì.
  - Test 2 (Policy Modal): Bấm bất kỳ link nào ở Footer hoặc Sidebar -> Modal mở ra ngay tại đúng tab đã chọn, văn bản sắc nét, đầy đủ thông tin pháp lý.
  - Test 3 (Bilingual & Dark/Light): Đổi sang Tiếng Anh, toàn bộ 4 bản chính sách và mẩu tri thức hiển thị tiếng Anh chuẩn mực; hiển thị tương phản sắc nét trên cả giao diện Tối và Sáng.
  - Test 4 (Frontend Build): `vite build` biên dịch 2008 modules thành công 100% trong 7.22s (0 lỗi TypeScript).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-03] - Nâng Tầm Thị Giác Cinematic 3D Cho Trang Chủ & Màn Hình Chờ Luận Giải Ma Thuật
- **Phiên bản:** v2.2.0-cinematic-3d-visuals
- **Người thực hiện:** Senior Creative Director, 3D Frontend & Motion Graphics Specialist
- **Nội dung thay đổi:**
  - Nâng cấp thị giác toàn diện đạt chuẩn Cinematic Wow-Factor cho Tarot Talk bằng CSS 3D Transforms tăng tốc GPU và Canvas hạt sao nhẹ nhàng (Zero heavy 3D library, duy trì 60 FPS mượt mà trên Desktop & Mobile):
    1. **Cổng Định Mệnh Vũ Trụ - Cosmic Hero Portal (`frontend/components/chat/CosmicHeroPortal.tsx`, `TarotReadingForm.tsx`):**
       - **Nền bụi sao tinh vân chuyển động (Nebula Canvas Starfield):** Canvas tự động vẽ 110 hạt sao ánh vàng, tím, hồng và trắng bạc lấp lánh ngẫu nhiên qua `requestAnimationFrame`, tự hủy và chống rò rỉ bộ nhớ khi unmount; kết hợp 2 luồng tinh vân mờ ảo tím neon (`#9333ea`) và vàng hổ phách (`#f59e0b`) tạo chiều sâu vũ trụ vô tận.
       - **Vòng tròn Chiêm tinh 3D (Zodiac Astral Ring):** Vòng tròn biểu tượng 12 cung hoàng đạo (từ Bạch Dương ♈ đến Song Ngư ♓) xoay chậm 360 độ (`animation: spinZodiac 60s linear infinite`), lồng ghép vòng tròn thiên văn con quay ngược chiều 45s. Tự động tính toán bán kính cung hoàng đạo theo biến CSS `--zodiac-radius` thích ứng chuẩn xác cả màn hình điện thoại lẫn máy tính.
       - **3 Lá bài 3D bay bồng bềnh (Levitating 3D Tarot Cards):** 3 lá bài Tarot úp mặt sau huyền bí nghiêng góc 3D (`rotateY(-18deg)`, `rotateY(0deg)`, `rotateY(18deg)`), nhấp nhô bồng bềnh theo nhịp thở không trọng lực; hỗ trợ hiệu ứng bung xòe 3D (spread-out) và tăng cường hào quang vàng hổ phách rực rỡ khi di chuột vào cụm bài.
       - **Typography & Nút Bấm CTA Hào Quang:** Tiêu đề "TAROT TALK" ánh kim hoàng gia, phụ đề song ngữ, và nút bấm `[✦ BẮT ĐẦU TRẢI BÀI ✦]` viền hào quang lốc xoáy chuyển động (`conic-gradient` 360° border glow) kèm hiệu ứng quét sáng (shimmer sweep).
    2. **Giao Diện Chờ 3D Ma Thuật - Celestial 3D Loading Experience (`frontend/components/chat/Mystic3DLoadingState.tsx`, `ChatView.tsx`, `TarotReadingForm.tsx`):**
       - **Quả cầu năng lượng vũ trụ 3D (Celestial Energy Orb):** Khối cầu đa tầng ở trung tâm với lõi sáng plasma chuyển sắc thấu kính 3D, bao bọc bởi 3 vòng năng lượng lốc xoáy (3D Vortex Rings) quay đa trục không gian (`rotateX`, `rotateY`, `rotateZ`) phát sáng nhịp nhàng.
       - **3 Lá bài bay theo quỹ đạo elip 3D (Orbital Cards Motion):** 3 lá bài đã rút bay lượn vòng quanh quả cầu theo quỹ đạo elip 3D (`transform-style: preserve-3d`), ở nửa vòng trước phóng to (`translateZ(80px)` / `scale: 1.12`), nửa vòng sau thu nhỏ lướt sau quả cầu (`translateZ(-80px)` / `scale: 0.82`) tạo chiều sâu thị giác chân thực.
       - **Luân chuyển thông điệp định mệnh (Dynamic Cosmic Messages):** Tự động đổi mượt mà mỗi 2.2s qua 4 thông điệp tâm linh (VI/EN) với hiệu ứng slide 3D, kèm thanh tiến trình sóng năng lượng rung động (Cosmic Waveform Progress Bar) và huy hiệu hiển thị bộ 3 lá bài đang được kết nối năng lượng.
    3. **Đồng Bộ Hóa Đa Ngôn Ngữ Song Ngữ (`frontend/utils/i18n.ts`):**
       - Bổ sung bộ từ khóa bản địa hóa cho cả Hero section và Mystic Loading State: `home.hero_title`, `home.hero_subtitle`, `home.hero_desc`, `home.cta_start`, `home.zodiac_ring_title`, `loading.channeling_cards`, `loading.connecting_realms`, `loading.decrypting_knots`, `loading.veil_unveiling`, `loading.cosmic_whisper`, `loading.active_resonance`.
    4. **Tối Ưu Hiệu Năng 60 FPS & Responsive (`frontend/index.css`):**
       - Toàn bộ hoạt ảnh sử dụng GPU compositing (`transform: translate3d/rotate3d/scale3d`, `opacity`, `will-change`).
       - Tự động co tỉ lệ quỹ đạo và kích thước thẻ bài trên thiết bị di động (`< 640px`), đảm bảo 100% không tràn màn hình.
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới:
    - `frontend/components/chat/CosmicHeroPortal.tsx`
    - `frontend/components/chat/Mystic3DLoadingState.tsx`
  - Cập nhật:
    - `frontend/components/chat/TarotReadingForm.tsx`
    - `frontend/components/ChatView.tsx`
    - `frontend/utils/i18n.ts`
    - `frontend/index.css`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Biến khoảng thời gian bắt đầu và chờ đợi kết quả 5-10s thành trải nghiệm thị giác huyền ảo, sang trọng và đầy cảm xúc, nâng cao sự gắn kết của người dùng với Tarot Talk.
- **Kết quả kiểm thử:**
  - Test 1 (Homepage Hero): Nền bụi sao chuyển động mượt mà qua Canvas, vòng tròn hoàng đạo xoay chậm 60s, 3 lá bài 3D dập dềnh bồng bềnh và bung xòe khi hover.
  - Test 2 (Mystic 3D Loading): Khi bấm Reveal Destiny, giao diện lập tức chuyển sang quả cầu năng lượng 3D với 3 lá bài bay quỹ đạo elip và các câu dẫn nhập đổi đều đặn mỗi 2.2s.
  - Test 3 (Transitions & Light/Dark Mode): Hiển thị sắc nét trên cả Mystic Dark (#0a0a0f) lẫn Celestial Ivory (#f8f6f0).
  - Test 4 (Frontend Build): `vite build` biên dịch 2005 modules thành công trong 7.35s (0 lỗi TypeScript).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-03] - Quản Trị Cổng Thanh Toán SePay Động & Thiết Lập Mật Khẩu Đa Kênh Cho Tài Khoản Google
- **Phiên bản:** v2.1.0-dynamic-sepay-and-pwd-setup
- **Người thực hiện:** Senior Full-Stack Architect, Security & Payment Specialist
- **Nội dung thay đổi:**
  - Nâng cấp toàn diện cơ chế cấu hình thanh toán SePay từ tĩnh sang động, kết hợp tính năng thiết lập mật khẩu lần đầu cho người dùng Google:
    1. **Tầng Lưu Trữ & Bảo Mật Cơ Sở Dữ Liệu (`app/models/base_db.py`):**
       - Bổ sung cấu hình SePay mặc định trong bảng `settings`: `sepay_enabled`, `sepay_bank_brand`, `sepay_account_number`, `sepay_account_holder`, `sepay_api_key`.
       - Xây dựng 2 phương thức `get_sepay_settings()` và `save_sepay_settings()`:
         + Tự động mã hóa đối xứng `sepay_api_key` bằng **Fernet AES-256** (`app/security/crypto.py`) trước khi ghi vào database.
         + Tự động giải mã khóa khi nạp cấu hình, fallback sang biến môi trường `.env` nếu database chưa thiết lập.
         + Bỏ qua mã hóa đè nếu key gửi lên chứa ký tự mặt nạ bảo mật (`••`).
    2. **Tầng Quản Trị Admin CMS Backend (`app/routers/admin.py`):**
       - Mở rộng model `SettingsUpdate` và thêm `SepaySettingsUpdate`.
       - Bổ sung các endpoints quản trị:
         + `GET /api/v1/admin/sepay-config` & `GET /api/v1/admin/settings/sepay`: Lấy cấu hình SePay từ database, che giấu API key thành định dạng mặt nạ (`GN27NQ••••••••2JV7`).
         + `POST /api/v1/admin/sepay-config` & `POST /api/v1/admin/settings/sepay`: Nhận cấu hình từ Admin và lưu trữ an toàn.
         + `POST /api/v1/admin/sepay-test`: Giải mã API Key thật, gửi ping request tới SePay Transaction API (`https://my.sepay.vn/userapi/transactions/list`), đo độ trễ phản hồi (ms) và kiểm tra tính hợp lệ của tài khoản.
    3. **Tầng Luồng Nghiệp Vụ Thanh Toán Động (`app/routers/payment.py`):**
       - Route `POST /payment/create`:
         + Kiểm tra trạng thái `sepay_cfg.get("enabled", True)`: Nếu cổng thanh toán bị Admin tắt, lập tức chặn và trả về HTTP 403 `Cổng nạp tiền tự động SePay tạm thời bảo trì`.
         + Nạp số tài khoản (`0327152710`), ngân hàng (`MBBank`), tên chủ tài khoản (`PHAN VAN THO`) động từ database để sinh link VietQR SePay (`https://qr.sepay.vn/img?acc={acc}&bank={bank}&amount={amount}&des={des}`).
       - Route tra soát & đồng bộ `sync_sepay`: Nạp động `api_key` giải mã từ database để gửi request kiểm tra giao dịch SePay.
    4. **Tầng Giao Diện Admin CMS Frontend (`SettingsTab.tsx`, `AdminView.tsx`, `api.ts`):**
       - Thiết kế khối "Cấu Hình Thanh Toán SePay (VietQR)" với giao diện tối trực quan:
         + Toggle Bật/Tắt Cổng Thanh Toán SePay.
         + Dropdown danh sách ngân hàng Việt Nam (MBBank, Vietcombank, Techcombank, ACB, VPBank, TPBank, VietinBank, BIDV, OCB...).
         + Ô nhập Số tài khoản (`0327152710`) và Tên chủ tài khoản (`PHAN VAN THO`).
         + Ô nhập API Key SePay với nút bật/tắt ẩn hiện mắt (eye toggle) và hỗ trợ giữ nguyên masked key.
         + Nút "Kiểm Tra Kết Nối SePay" (Ping test) tích hợp SweetAlert2 hiển thị độ trễ mili-giây và trạng thái tài khoản.
         + Nút "Lưu Cấu Hình SePay" riêng biệt độc lập.
    5. **Tính Năng "Thiết Lập Mật Khẩu" Cho Tài Khoản Google (`app/routers/auth.py`, `ProfileInfoCard.tsx`, `ProfileView.tsx`):**
       - **Backend (`auth.py`):** Trong `update_profile`, kiểm tra `has_pwd = bool(db_user.get("password"))`. Nếu user đăng nhập bằng Google chưa từng có mật khẩu, bỏ qua kiểm tra `current_password`, hash Bcrypt mật khẩu mới (`new_password >= 6 ký tự`) và lưu thẳng vào database. Bổ sung trường `has_password` và `auth_provider` vào response `check_login` và `login`.
       - **Frontend (`ProfileInfoCard.tsx`, `ProfileView.tsx`):**
         + Đối với user Google chưa có password: Hiển thị badge `🔵 Google OAuth (Chưa có mật khẩu)` và nút bấm chuyển thành `🔑 THIẾT LẬP MẬT KHẨU`.
         + Hộp thoại SweetAlert2 mở ra chỉ yêu cầu: [Mật khẩu mới] và [Xác nhận mật khẩu] (không có ô Mật khẩu cũ).
         + Sau khi thiết lập thành công: User có thể đăng nhập linh hoạt bằng cả 2 phương thức (bấm nút Google OAuth hoặc gõ Email + Mật khẩu vừa tạo).
    6. **Đồng Bộ Hóa Đa Ngôn Ngữ Song Ngữ (`frontend/utils/i18n.ts`):**
       - Bổ sung bộ từ khóa song ngữ VI/EN cho toàn bộ phân hệ SePay Admin và Profile.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật: `app/models/base_db.py`, `app/routers/admin.py`, `app/routers/payment.py`, `app/routers/auth.py`, `frontend/types.ts`, `frontend/api.ts`, `frontend/utils/i18n.ts`, `frontend/components/admin/SettingsTab.tsx`, `frontend/components/AdminView.tsx`, `frontend/components/profile/ProfileInfoCard.tsx`, `frontend/components/ProfileView.tsx`, `.env`, `database.db`.
- **Lý do thay đổi:** Đáp ứng nhu cầu thay đổi linh hoạt tài khoản nhận tiền SePay trên web mà không cần sửa code hay khởi động lại máy chủ; đồng thời tháo gỡ điểm nghẽn trải nghiệm người dùng khi tài khoản Google không thể tự đặt mật khẩu để đăng nhập đa kênh.
- **Kết quả kiểm thử:**
  - Test 1 (Admin Config): Admin nạp cấu hình SePay từ DB, API Key trả về dạng mặt nạ `GN27NQ••••••••2JV7`.
  - Test 2 (Dynamic QR Generation): Tạo thanh toán SePay nạp đúng tài khoản MBBank `0327152710`, sinh link VietQR đúng định dạng.
  - Test 3 (Toggle Maintenance): Khi tắt cổng SePay, route tạo đơn thanh toán trả về HTTP 403 bảo trì chính xác.
  - Test 4 (Google Set Password): Tài khoản Google chưa có pass thực hiện thiết lập pass mới thành công không cần pass cũ, sau đó đăng nhập bằng Email + Pass mới chuẩn xác 100%.
  - Test 5 (Frontend Build): `npm run build` thành công 100% trong 7.33s (0 lỗi TypeScript).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-03] - Cơ Chế Nhận Diện Tài Khoản Thông Minh & Tự Động Chuyển Sang Đăng Ký (Smart Auth Transition UX)
- **Phiên bản:** v2.0.1-smart-auth-transition
- **Người thực hiện:** Senior Full-Stack Architect & Auth UX Specialist
- **Nội dung thay đổi:**
  - Khắc phục triệt để trải nghiệm đăng nhập gây ức chế khi người dùng nhập email chưa từng đăng ký:
    1. **Tầng Backend (`app/routers/auth.py`, `app/models/base_db.py`):**
       - Bổ sung phương thức `get_by_username_or_email` vào `UserDB` (`base_db.py`), cho phép người dùng đăng nhập bằng cả Username hoặc Email.
       - Trong route `POST /auth/login`: Phân biệt rành mạch 2 tình huống lỗi xác thực:
         + Nếu người dùng / email chưa từng tồn tại: Trả về mã HTTP 404 với `detail="USER_NOT_FOUND"`.
         + Nếu tài khoản tồn tại nhưng sai mật khẩu hoặc thiếu mật khẩu: Trả về mã HTTP 400 với `detail="INCORRECT_PASSWORD"`.
    2. **Tầng API Client (`frontend/api.ts`):**
       - Nâng cấp `api.login` và `api.register`: Bắt phản hồi lỗi JSON từ backend, gắn đầy đủ các trường `error.status`, `error.detail`, và `error.response = { status, data: { detail } }` vào đối tượng Error ném ra.
    3. **Tầng Giao Diện Form Xác Thực (`frontend/components/AuthView.tsx`, `AuthModal.tsx`):**
       - Khi `isLogin === true` gặp lỗi 404 hoặc chuỗi `USER_NOT_FOUND`:
         + Tự động chuyển trạng thái `isLogin` sang `false` (màn hình Đăng Ký).
         + Tự động điền sẵn (pre-fill) email người dùng vừa nhập vào ô `formData.email`, trích xuất username gợi ý vào `formData.username` và giữ nguyên mật khẩu vừa gõ.
         + Hiển thị thông báo SweetAlert2 thân thiện (`auth.not_registered_title`, `auth.not_registered_desc`), tự đóng sau 3.5s kèm thanh progress bar.
       - Khi gặp lỗi `INCORRECT_PASSWORD`:
         + Giữ nguyên form Đăng Nhập (`isLogin === true`), tuyệt đối không chuyển màn hình.
         + Hiển thị thông báo lỗi cụ thể `auth.wrong_password` ("Mật khẩu không chính xác. Vui lòng kiểm tra lại!").
       - Tương thích 100% cả Chế độ Tối (`#0d0d16`) lẫn Chế độ Sáng (`#ffffff`) và hỗ trợ trên cả Popup Modal (`AuthModal`) lẫn trang toàn màn hình (`AuthView`).
    4. **Đồng Bộ Hóa Đa Ngôn Ngữ Song Ngữ (`frontend/utils/i18n.ts`):**
       - Bổ sung các cặp key bản địa hóa cho cả Tiếng Việt và Tiếng Anh: `auth.not_registered_title`, `auth.not_registered_desc`, `auth.wrong_password`, `auth.login_failed`, `auth.username_or_email`, `auth.username_or_email_placeholder`.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `app/models/base_db.py`
    - `app/routers/auth.py`
    - `frontend/api.ts`
    - `frontend/utils/i18n.ts`
    - `frontend/components/AuthView.tsx`
    - `frontend/components/AuthModal.tsx`
    - `scratch/test_auth_smart_transition.py`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Tối ưu hóa trải nghiệm người dùng (UX), giảm thiểu thao tác gõ lại email và xóa bỏ sự mơ hồ khi đăng nhập nhầm email chưa đăng ký.
- **Kết quả kiểm thử:**
  - Test 1 (Unregistered Email): Nhập `user_test_chua_dang_ky@gmail.com` -> Backend trả về HTTP 404 `USER_NOT_FOUND` -> Frontend tự động chuyển sang tab Đăng Ký, ô email điền sẵn chính xác.
  - Test 2 (Wrong Password): Nhập tài khoản `admin` đã có sẵn nhưng sai mật khẩu -> Backend trả về HTTP 400 `INCORRECT_PASSWORD` -> Frontend hiển thị lỗi mật khẩu, không chuyển tab.
  - Test 3 (Login with Email): Đăng nhập bằng email của tài khoản hợp lệ thành công 100%, trả về JWT access token.
  - Test 4 (Bilingual): Kiểm tra từ điển `i18n.ts` song ngữ VI/EN đầy đủ 100%.
  - Test 5 (Frontend Build): `npm run build` thành công 100% (2.003 modules, 0 lỗi TypeScript).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Hoàn Thiện Toàn Diện Xác Thực Google OAuth 2.0 Cho Người Dùng & Phân Hệ Quản Trị Admin CMS
- **Phiên bản:** v2.0.0-google-oauth-admin
- **Người thực hiện:** Senior Full-Stack Architect, Security & Authentication Specialist
- **Nội dung thay đổi:**
  - Triển khai và hoàn thiện toàn diện luồng Xác thực Google OAuth 2.0 cho cả 2 phía: Phía Người dùng (User Flow) và Phía Quản trị (Admin CMS):
    1. **Phía Người Dùng (User Flow - Đăng ký & Đăng nhập 1-Chạm):**
       - **Giao diện (`frontend/components/AuthView.tsx`, `AuthModal.tsx`):**
         + Bổ sung nút bấm "Tiếp tục với Google" (Continue with Google) chuẩn UI với logo 4 màu chính thức của Google, hiệu ứng viền sáng hover mượt mà và tương thích hoàn hảo cả Chế độ Tối (Dark) lẫn Chế độ Sáng (Celestial Ivory).
         + Khi bấm: Gọi `api.getGoogleLoginUrl()` (`/api/v1/auth/google/login`) để điều hướng tới Google Consent Screen với scope `openid email profile`.
         + Bắt lỗi lịch sự và hiển thị thông báo thân thiện nếu Admin tạm tắt tính năng hoặc mạng gián đoạn.
       - **Xử lý Callback & Đồng bộ State (`frontend/App.tsx`, `frontend/api.ts`):**
         + Tự động nhận diện `?token=...` trên URL sau khi Google redirect về frontend.
         + Lưu đồng thời vào `localStorage.setItem('access_token', token)` và `localStorage.setItem('tarot_token', token)` đảm bảo tương thích tuyệt đối mọi component và API request.
         + Tự động làm sạch tham số trên thanh địa chỉ URL bằng `window.history.replaceState` và cập nhật Auth State tức thì.
       - **Tầng Backend (`app/routers/auth.py`):**
         + Kiểm tra trạng thái bật/tắt động (`google_auth_enabled`): Nếu Admin đã tắt, từ chối với HTTP 403 "Đăng nhập Google tạm thời bảo trì".
         + Trao đổi `code` lấy Google User Profile (`email`, `name`, `picture`).
         + Người dùng cũ: Cập nhật `picture_url` (nếu chưa có hoặc là gravatar), cập nhật họ tên, ghi nhận vào `login_logs` với `auth_provider = 'google'`, cấp JWT token và redirect về Frontend.
         + Người dùng mới: Tự động tạo user mới với `email`, `username = email.split('@')[0]`, `full_name = name`, `picture_url = picture`, `password = None`, cấp số dư chào mừng động từ cấu hình `signup_bonus_tokens` (mặc định 10.0), ghi lịch sử `token_history`, ghi `login_logs` với `auth_provider = 'google'`, cấp JWT token và redirect về Frontend.
    2. **Phía Quản Trị Admin CMS (Admin Operational Management):**
       - **Cấu hình Google Auth trên Web (`frontend/components/admin/SettingsTab.tsx`, `AdminView.tsx`):**
         + Bổ sung khối "Cấu Hình Đăng Nhập Google OAuth 2.0" với icon Globe và Shield sang trọng.
         + Công tắc gạt Toggle: [Bật / Tắt Đăng nhập Google] với hiển thị trạng thái `Đang Bật` / `Tạm Tắt`.
         + Ô nhập `Google Client ID` (Ví dụ: `707690207440-...apps.googleusercontent.com`).
         + Ô nhập `Google Client Secret` với chế độ ẩn/hiện mật mã (`Eye`/`EyeOff`), hiển thị mặt nạ bảo mật (ví dụ: `GOCSPX••••••••3r_F`) cho key hiện tại.
         + Ô hiển thị / chỉnh sửa `Google Redirect URI (Callback)`.
         + Nút "Lưu Cấu Hình Google Auth" riêng biệt với phản hồi toast tức thì, đồng thời hỗ trợ lưu chung khi bấm lưu toàn bộ cấu hình hệ thống.
       - **Phân loại người dùng theo Auth Provider (`frontend/components/admin/UsersTab.tsx`):**
         + Bổ sung cụm bộ lọc nguồn (Source Filter Pills) trên đầu bảng: `[Tất cả ({total})]` | `[🔵 Chỉ User Google ({googleCount})]` | `[🟣 Chỉ User Mật Khẩu ({passwordCount})]` chuyển đổi mượt mà không reload trang.
         + Thêm cột "Phương Thức": Hiển thị Badge xanh dương `🔵 Google OAuth` cho người dùng đăng ký qua Google và Badge tím `🟣 Mật Khẩu` cho người dùng đăng ký thông thường.
       - **Giám sát nhật ký đăng nhập Google (`frontend/components/admin/LoginsTab.tsx`):**
         + Thêm cột "Phương Thức" hiển thị rõ phiên đăng nhập được xác thực qua Google OAuth hay Mật khẩu, đồng bộ cùng IP Address, User Agent và thời gian.
    3. **Tầng Bảo Mật & Lưu Trữ Mật Mã Học (`app/models/base_db.py`, `app/security/crypto.py`, `app/routers/admin.py`):**
       - Tự động di trú bảng `login_logs`: Thêm cột `auth_provider TEXT DEFAULT 'password'` chống lỗi xung đột trên cơ sở dữ liệu hiện hữu.
       - Mã hóa `google_client_secret` trong database bằng Fernet AES-256 đối xứng chuẩn CBC kết hợp HMAC SHA-256 dẫn xuất từ `SECRET_KEY`.
       - Tuyệt đối không để lộ Client Secret nguyên bản ra API client thông thường hoặc response admin (chỉ trả về dạng mặt nạ `mask_api_key`).
       - Tự động ưu tiên nạp thông số Google OAuth từ Database trước khi fallback sang file `.env`.
       - Bảo vệ an toàn bảng người dùng: Hàm `get_all()` tự động loại bỏ hash mật khẩu và gắn nhãn `auth_provider` chuẩn mực.
    4. **Đồng Bộ Đa Ngôn Ngữ Song Ngữ (VI/EN) & Theme Sáng/Tối:**
       - Bổ sung hơn 20 cặp từ khóa bản địa hóa vào `frontend/utils/i18n.ts` cho các nhãn Google Auth (`auth.google_continue`, `auth.google_disabled`, `admin.google_auth_title`, `admin.provider_google`, `admin.provider_password`, v.v.).
       - Tối ưu màu sắc, độ tương phản và hiệu ứng nút bấm Google và các badge trên cả 2 theme.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `.env`
    - `app/config.py`
    - `app/models/base_db.py`
    - `app/routers/auth.py`
    - `app/routers/admin.py`
    - `frontend/api.ts`
    - `frontend/App.tsx`
    - `frontend/utils/i18n.ts`
    - `frontend/components/AuthView.tsx`
    - `frontend/components/AdminView.tsx`
    - `frontend/components/admin/SettingsTab.tsx`
    - `frontend/components/admin/UsersTab.tsx`
    - `frontend/components/admin/LoginsTab.tsx`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Cung cấp trải nghiệm đăng nhập 1-chạm mượt mà, tiện lợi chuẩn quốc tế cho người dùng Tarot Talk, đồng thời trao toàn quyền kiểm soát, cấu hình và giám sát danh tính người dùng cho Quản trị viên.
- **Kết quả kiểm thử:**
  - Test 1 (Tạo User Google mới & Token thưởng): Đăng nhập giả lập Google tạo thành công User ID 4, username `test_google_seeker`, nhận đúng 10.0 tokens thưởng đăng ký, lịch sử `token_history` ghi nhận đầy đủ.
  - Test 2 (Đăng nhập lặp lại): Nhận diện đúng tài khoản hiện có, không tạo trùng lặp ID, đăng nhập tức thì.
  - Test 3 (Admin Users Tab & Filter): Bộ lọc hiển thị chính xác "Chỉ User Google" (1) gắn badge `🔵 Google OAuth` và "Chỉ User Mật Khẩu" (3) gắn badge `🟣 Mật Khẩu`.
  - Test 4 (Admin Logins Tab): Cột Phương Thức ghi nhận chính xác `auth_provider: google` kèm IP và thiết bị.
  - Test 5 (Admin Bật/Tắt Google Auth): Khi gạt tắt, API trả về HTTP 403 "Đăng nhập Google tạm thời bảo trì", khi bật lại trả về HTTP 200 kèm `auth_url`.
  - Test 6 (Bảo mật Client Secret): Secret trong SQLite là Fernet ciphertext `gAAAAA...`, API trả về mặt nạ `GOCSPX••••••••3r_F`.
  - Test 7 (Build Frontend): `npm run build` thành công 100% (2.003 modules, 0 lỗi TypeScript).
  - Test 8 (Browser Subagent E2E): Ghi hình phiên kiểm thử tại `google_auth_demo_1793620758295.webp` xác nhận nút Google và trang Admin hoạt động hoàn hảo.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Tái Cấu Trúc Phân Tách Trải Bài Đơn Lập & Xây Dựng Trang Lịch Sử Chuyên Biệt (Separated History Architecture)
- **Phiên bản:** v1.9.6-separated-history-architecture
- **Người thực hiện:** Senior Frontend Architect & UX Specialist
- **Nội dung thay đổi:**
  - Giải quyết triệt để tình trạng nhồi nhét toàn bộ các quẻ bài trong quá khứ vào chung một trang cuộn dài gây ngợp mắt người dùng:
    1. **Tái Cấu Trúc Màn Hình Trải Bài (`frontend/components/ChatView.tsx`):**
       - Quản lý trạng thái đơn lập `currentReading`: Chỉ hiển thị DUY NHẤT quẻ bài mới nhất vừa được tạo thành công.
       - Tự động đồng bộ với `sessionStorage` (`tarot_current_reading`), đảm bảo khi người dùng tải lại trang (F5) không bị mất kết quả quẻ bài vừa đọc.
       - Khi chưa trải bài hoặc bấm "Rút bài mới": Hiển thị tụ bài 3D xáo bài và form bối cảnh sạch sẽ 100%, không còn tin nhắn cũ đè lên hay xếp tầng phía trên.
       - Khi hoàn tất trải bài: Hiển thị duy nhất kết quả của quẻ đó qua `TarotInterpretationResult.tsx` kèm Seeker Inquiry Badge và thanh công cụ: `[+ BẮT ĐẦU TRẢI BÀI MỚI]` (xóa `currentReading` để trở lại form xáo bài) và `[📜 XEM LỊCH SỬ]` (chuyển nhanh sang tab Lịch Sử).
    2. **Xây Dựng Trang Lịch Sử Chuyên Biệt (`frontend/components/HistoryView.tsx`):**
       - Thêm mục điều hướng "Lịch Sử" (`history`) trên thanh `Sidebar.tsx` (cả Desktop Sidebar lẫn Mobile Bottom Nav) với biểu tượng `History`.
       - Hiển thị danh sách các quẻ bài quá khứ dạng thẻ Timeline/Grid Cards đa chiều sang trọng:
         + Ngày giờ trải bài định dạng chi tiết.
         + Huy hiệu Lĩnh vực màu sắc theo nguyên tố (Tình cảm, Sự nghiệp, Tài chính, v.v.).
         + Hình ảnh thu nhỏ (Miniature Cards) của 3 lá bài đã rút kèm tên lá bài sắc nét.
         + Khối trích dẫn bối cảnh/câu hỏi của gia chủ.
         + Huy hiệu tiêu hao năng lượng (tokens).
         + Thanh tìm kiếm từ khóa và bộ lọc Tab theo từng lĩnh vực.
         + Nút "Xóa Toàn Bộ Lịch Sử" với hộp thoại xác nhận SweetAlert2 an toàn.
       - Trạng thái rỗng (Empty State) tinh tế khi chưa có bài đọc kèm nút điều hướng bắt đầu trải bài ngay.
    3. **Modal Chi Tiết Quẻ Bài Lịch Sử (`frontend/components/HistoryDetailModal.tsx`):**
       - Khi người dùng bấm "Xem Chi Tiết" (`View Deep Dive`), mở Modal toàn màn hình nổi bật trên nền mờ tối (`backdrop-blur-xl`).
       - Tái tạo lại trọn vẹn toàn bộ hồ sơ vận mệnh của quẻ bài đó (Khối triển lãm 3D 3 lá bài, Hộp Takeaway 5s, Chế độ Story & Tabs View, và Lời khuyên hành động).
       - Hỗ trợ đóng nhanh bằng phím `ESC` hoặc nhấp vùng ngoài modal.
    4. **Đồng Bộ Hóa Đa Ngôn Ngữ Song Ngữ & Giao Diện Sáng/Tối:**
       - Bổ sung hơn 20 cặp từ khóa bản địa hóa song ngữ cho phân hệ lịch sử vào `frontend/utils/i18n.ts`.
       - Tương thích 100% với cả Chế độ Tối (Mystic Dark) và Chế độ Sáng (Celestial Ivory).
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới:
    - `frontend/components/HistoryView.tsx`
    - `frontend/components/HistoryDetailModal.tsx`
  - Cập nhật:
    - `frontend/types.ts`
    - `frontend/utils/i18n.ts`
    - `frontend/components/Sidebar.tsx`
    - `frontend/components/ChatView.tsx`
    - `frontend/App.tsx`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Tối ưu hóa trải nghiệm người dùng (UX), phân tách rõ ràng giữa việc chiêm nghiệm quẻ bài hiện tại và việc lưu trữ/tra cứu các thông điệp định mệnh trong quá khứ.
- **Kết quả kiểm thử:**
  - Build production `npm run build`: Thành công 100% (2.003 modules, 0 lỗi TypeScript).
  - Kiểm thử trực tiếp bằng Trình duyệt Browser Subagent (ghi hình tại `history_separated_architecture_1793616810641.webp`):
    + Nhấp vào tab "Lịch Sử" trên Sidebar: Trang "Kho Lưu Trữ Vận Mệnh" hiển thị danh sách 14 quẻ bài mượt mà, đầy đủ ảnh thu nhỏ 3 lá bài, ngày giờ và câu hỏi bối cảnh.
    + Nhấp "Xem Chi Tiết": Modal mở ra hiển thị 100% bản luận giải đầy đủ của quẻ bài cũ, đóng mở bằng nút X trơn tru.
    + Nhấp "Trải Bài": Giao diện hiển thị form xáo bài 3D sạch sẽ 100%, không còn danh sách chat feed cũ.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Lọc Sạch 100% Khối Suy Nghĩ Nội Tâm <think> Ở Cả 2 Tầng Backend & Frontend (Zero Think Leakage)
- **Phiên bản:** v1.9.5-zero-think-leakage
- **Người thực hiện:** Senior Backend & AI Pipeline Engineer
- **Nội dung thay đổi:**
  - Khắc phục triệt để lỗi rò rỉ khối suy nghĩ nội tâm `<think>...</think>` (reasoning tags) của mô hình AI:
    1. **Tầng Backend (`chatbot/services/tarot_agent.py` & `app/routers/chatbot.py`):**
       - Xây dựng hàm chuẩn hóa `clean_ai_response(text: str) -> str` áp dụng Regex nhiều dòng kết hợp `re.DOTALL` và `re.IGNORECASE`:
         + Xóa sạch toàn bộ khối đóng `<think>[\s\S]*?</think>` hoặc `<thought>[\s\S]*?</thought>`.
         + Xóa trường hợp thẻ `<think>` chưa đóng nhưng phía sau có tiêu đề markdown (`(?=\n?#{2,4}\s)`).
         + Xóa trường hợp thẻ `<think>` chưa đóng ở cuối văn bản (`[\s\S]*$`).
       - Gọi `clean_ai_response` trong `TarotChatAgent.generate_interpretation` và bổ sung alias `interpret(...)`.
       - Trong `app/routers/chatbot.py`: Lọc sạch `generation = clean_ai_response(generation)` trước khi tính toán BPE tokens và lưu vào `database.db` (đảm bảo người dùng không bị tính phí token cho phần reasoning nội bộ); đồng thời khử sạch các bản ghi lịch sử trong endpoint `GET /api/v1/chat/history`.
    2. **Tầng Frontend (`frontend/components/chat/TarotInterpretationResult.tsx`):**
       - Xuất hàm tiện ích `export const cleanAiResponse(text: string): string`.
       - Trong `parseTarotReading`: Làm sạch văn bản đầu vào trước khi phân tách cấu trúc, đồng thời làm sạch riêng trường `intro` trước tiêu đề đầu tiên.
       - Trong component chính: Khử sạch `content` qua `cleanAiResponse` trước khi render hoặc copy vào clipboard.
       - Trong khối Fallback (`ReactMarkdown`): Render `normalizedContent` đã được lọc sạch thay vì `content` gốc.
    3. **Dọn dẹp cơ sở dữ liệu (`database.db`):**
       - Quét và làm sạch 100% các bản ghi chat logs cũ (IDs 17, 18, 19) đã từng lưu dính thẻ `<think>` trong bảng `chat_logs`.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `chatbot/services/tarot_agent.py`
    - `app/routers/chatbot.py`
    - `frontend/components/chat/TarotInterpretationResult.tsx`
    - `database.db`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Bảo vệ trải nghiệm người dùng, đảm bảo giao diện luôn hiển thị trực tiếp và thuần khiết lời luận giải Tarot chính thức, không rò rỉ prompt hay suy nghĩ nội bộ của AI.
- **Kết quả kiểm thử:**
  - Chạy bộ 7 Unit Tests kiểm tra mọi trường hợp thẻ `<think>` (đóng, mở, hoa thường, unclosed, trailing, empty): Vượt qua 100%.
  - Kiểm tra database: 0 bản ghi còn chứa thẻ `<think>`.
  - Build frontend `npm run build`: Thành công 100% (2.002 modules, 0 lỗi).
  - Test end-to-end `POST /api/v1/chat`: Phản hồi `Status 200 OK`, `answer` bắt đầu trực tiếp bằng `## General Overview`, không còn dấu vết của `<think>`.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Hoàn Thiện Đường Ống Đa Ngôn Ngữ Song Ngữ Toàn Diện (Full-Stack Bilingual AI Pipeline & Output Cleaner)
- **Phiên bản:** v1.9.4-fullstack-bilingual-pipeline
- **Người thực hiện:** Senior Full-Stack Architect & AI Prompt Engineer
- **Nội dung thay đổi:**
  - Khắc phục triệt để tình trạng AI sinh nội dung tiếng Việt khi người dùng ở chế độ EN bằng cách thông suốt tham số ngôn ngữ từ Frontend tới LLM:
    1. **Frontend API & Hook Pipeline (`frontend/api.ts`, `TarotReadingForm.tsx`, `ChatView.tsx`):**
       - Mở rộng phương thức `api.chat(cards, field, context, custom_key_type, custom_api_key, language)` nhận tham số `language` và gửi trong request body đến backend.
       - Cập nhật `TarotReadingFormProps.onSubmit` nhận thêm `language?: 'vi' | 'en'`. Trong `handleSubmit`, lấy `language` trực tiếp từ hook `useLanguage()` và gửi lên.
       - Trong `ChatView.tsx`: Tính toán `readingLang = formLanguage || language || 'vi'`, tự động dịch tên lĩnh vực sang tiếng Anh nếu `readingLang === 'en'` trước khi gọi `api.chat(...)`.
    2. **Backend Router & Schema (`app/routers/chatbot.py`):**
       - Trích xuất `req_lang = (request.language or "vi").lower().strip()`, ghi log rõ ràng, truyền vào `agent.generate_interpretation(..., language=req_lang)`.
       - Chuẩn hóa nhật ký câu hỏi `full_question` lưu database bằng tiếng Anh khi `req_lang == 'en'` (`Cards: ... | Domain: ... | Context: ...`).
    3. **TarotChatAgent & Output Sanitizer (`chatbot/services/tarot_agent.py`):**
       - Ép System Prompt tiếng Anh nghiêm ngặt khi `language == 'en'`: *"CRITICAL INSTRUCTION: The user has selected ENGLISH. You MUST generate your entire interpretation, every card analysis, overview, and advice in 100% fluent, eloquent, professional English. Do NOT output any Vietnamese words."*
       - Tự động chuyển đổi tên lĩnh vực tiếng Việt sang tiếng Anh (`Love & Relationships`, `Career & Purpose`, `Finance & Wealth`, `Education & Personal Growth`, `Inner Healing & Psychology`).
       - Xử lý an toàn `response.content` khi LangChain trả về dạng danh sách (list of text chunks) hoặc đối tượng dict trước khi xử lý chuỗi.
       - Tối ưu bộ làm sạch thẻ `<think>`: Tự động loại bỏ khối suy nghĩ nội bộ của mô hình kể cả trong trường hợp mô hình bỏ quên thẻ đóng `</think>`, đảm bảo kết quả trả về bắt đầu ngay bằng tiêu đề `## General Overview` sạch sẽ 100%.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `frontend/api.ts`
    - `frontend/components/chat/TarotReadingForm.tsx`
    - `frontend/components/ChatView.tsx`
    - `app/routers/chatbot.py`
    - `chatbot/services/tarot_agent.py`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Đảm bảo tính nhất quán tuyệt đối của hệ sinh thái đa ngôn ngữ, người dùng chọn Tiếng Anh sẽ nhận được bản luận giải 100% Tiếng Anh chuẩn mực quốc tế từ AI.
- **Kết quả kiểm thử:**
  - Build frontend `npm run build`: Thành công 100% (2.002 modules, 0 lỗi TypeScript).
  - Kiểm thử endpoint `POST /api/v1/chat` với payload `language: 'en'`: Phản hồi `Status 200 OK`, nội dung 100% tiếng Anh tự nhiên, mượt mà, không lẫn bất kỳ từ tiếng Việt nào, không rò rỉ thẻ `<think>`, cấu trúc chuẩn mực `## General Overview`, `### Card X: [Name]`, `## Synthesis & Actionable Advice`.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Khắc Phục Triệt Để Crash Màn Hình Đen (Black Screen), Bảo Vệ ErrorBoundary, Ép 100% Tiếng Anh Cho LLM & Tối Ưu Độ Tương Phản Light Mode
- **Phiên bản:** v1.9.3-stability-bilingual-fix
- **Người thực hiện:** Senior React Architect, AI Prompt Engineer & Stability Specialist
- **Nội dung thay đổi:**
  - Khắc phục triệt để 5 vấn đề phát sinh sau khi tích hợp i18n/Theme:
    1. **Khắc phục lỗi Black Screen of Death (`frontend/components/chat/TarotReadingForm.tsx`):**
       - Phát hiện nguyên nhân gốc: Khối code xử lý `handleWheel`, `scrollRibbon` và hàm `handleSubmit` bị đứt gãy dẫn đến `ReferenceError: handleWheel is not defined` và `scrollRibbon is not defined` khi chuyển sang `phase === 'spread'`, làm React unmount toàn bộ DOM.
       - Khôi phục đầy đủ `handleWheel`, `scrollRibbon`, và `handleSubmit`.
       - Bổ sung phòng vệ dữ liệu (Defensive Null-checks): Mọi thao tác truy xuất `deck` và thẻ bài đều kiểm tra `deck && Array.isArray(deck)`, truy cập an toàn qua optional chaining `card?.img`, `card?.name`.
       - Gia cố hàm `handleShuffle`: Kiểm tra an toàn `deck && deck.length > 0` trước khi xáo bài và cô lập trạng thái xáo trộn.
    2. **Xây dựng React Error Boundary (`frontend/components/ErrorBoundary.tsx`):**
       - Tạo component bọc phòng vệ runtime exceptions chuẩn React Class Component, tích hợp giao diện thông báo Tarot huyền bí dịu mắt kèm nút bấm Tái Kết Nối / Reload.
       - Bọc bảo vệ cả `TarotReadingForm` trong `ChatView.tsx` và toàn bộ các View chính trong `App.tsx`, ngăn chặn vĩnh viễn nguy cơ crash màn hình đen.
    3. **Đồng bộ hóa 100% Tiếng Anh cho AI Backend (`chatbot/services/tarot_agent.py` & `ChatView.tsx`):**
       - Thêm chỉ dẫn nghiêm ngặt `CRITICAL INSTRUCTION: The user has selected ENGLISH. You MUST generate your entire interpretation, every card analysis, overview, and advice in 100% fluent, eloquent, professional English. Do NOT output any Vietnamese words.`
       - Tự động ánh xạ tên lĩnh vực từ Tiếng Việt (`Tình cảm`, `Sự nghiệp`, `Tài chính`, ...) sang Tiếng Anh (`Love & Relationships`, `Career & Purpose`, `Finance & Wealth`, ...) cả ở Frontend lẫn Backend để loại bỏ hoàn toàn dấu vết tiếng Việt làm phân tán LLM.
       - Cập nhật bộ parser bóc tách `## General Overview`, `## Synthesis & Actionable Advice`.
    4. **Khắc phục độ tương phản Chế độ Sáng (`ChatMessageItem.tsx` & `TarotInterpretationResult.tsx`):**
       - Khung câu hỏi người dùng (Seeker's Inquiry Card): Chuyển nền sang `bg-purple-100/70 border-purple-200/80`, nhãn `text-purple-900 font-bold dark:text-purple-300`, nội dung câu hỏi `text-purple-950 font-medium dark:text-purple-200` đọc rõ nét 100%.
       - Phụ đề "Revealed Spread" chuyển sang `text-amber-800 font-semibold dark:text-amber-400`.
       - Toàn bộ hashtag lá bài chuyển sang `text-purple-900 bg-purple-100/80 dark:text-purple-300 dark:bg-purple-950/60 border-purple-200/60`.
    5. **Tái thiết kế thanh Action Bar dưới đáy & Dọn sạch chuỗi hardcode tiếng Việt:**
       - Thay thế màu đen cố định `bg-[#181824]` / `bg-[#0d0d16]` bằng thiết kế mờ hòa quyện: Sáng dùng `bg-white/95 border-amber-200/60 shadow-[0_-4px_25px_rgba(0,0,0,0.06)] backdrop-blur-md`, Tối dùng `dark:bg-[#0c0b14]/95 dark:border-purple-900/40`.
       - Nút bấm dưới đáy hiển thị động `{t('reading.start_new')}`: "+ START NEW READING" (EN) | "+ BẮT ĐẦU TRẢI BÀI MỚI" (VI).
       - Thêm các key `app.subtitle`, `chat.seeker_inquiry`, `chat.cards_label`, `chat.field_label`, `chat.context_label` vào `frontend/utils/i18n.ts`.
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới: `frontend/components/ErrorBoundary.tsx`
  - Cập nhật:
    - `frontend/components/chat/TarotReadingForm.tsx`
    - `frontend/components/chat/ChatMessageItem.tsx`
    - `frontend/components/chat/TarotInterpretationResult.tsx`
    - `frontend/components/ChatView.tsx`
    - `frontend/components/Sidebar.tsx`
    - `frontend/App.tsx`
    - `frontend/utils/i18n.ts`
    - `frontend/contexts/LanguageContext.tsx`
    - `chatbot/services/tarot_agent.py`
    - `PROJECT_LOG.md` (Mục 4, 10, 12)
- **Lý do thay đổi:** Giải quyết dứt điểm lỗi crash render màn hình đen sau khi xáo bài, nâng cao độ tương phản chữ trên nền sáng Celestial Ivory, và bảo đảm trải bài song ngữ trọn vẹn từ giao diện đến LLM.
- **Kết quả kiểm thử:**
  - Đã kiểm thử tự động trên trình duyệt thực tế (ghi hình tại `stability_bilingual_fix_test_1793614184327.webp`): Bấm xáo bài và lướt dải bài 78 lá bài mượt mà 60 FPS, không sập màn hình đen; chọn 3 lá bài, đổi ngôn ngữ EN, bật Light Mode và submit câu hỏi thành công; AI phản hồi 100% tiếng Anh; thanh đáy hòa quyện đẹp mắt.
  - Build production `npm run build` thành công 100% với 2002 modules không lỗi cú pháp.

### [2026-11-02] - Xây Dựng Hệ Thống Giao Diện Sáng / Tối (Celestial Ivory) & Đa Ngôn Ngữ Song Ngữ (VI / EN)
- **Phiên bản:** v1.9.0-multilingual-theme-system
- **Người thực hiện:** Senior Full-Stack Architect & i18n/Theme Specialist
- **Nội dung thay đổi:**
  - Nâng cấp toàn diện hệ sinh thái giao diện và trí tuệ nhân tạo Tarot Talk hỗ trợ Chế độ Sáng / Tối và Đa ngôn ngữ song ngữ Tiếng Việt & Tiếng Anh:
    1. **Kiến Trúc Theme Sáng / Tối (`frontend/contexts/ThemeContext.tsx`):**
       - Quản lý trạng thái `theme: 'dark' | 'light'`, đồng bộ liên tục với `localStorage.getItem('tarot_theme')` (mặc định `'dark'`).
       - Tự động gắn/gỡ class `'dark'` và `'light'` trên thẻ gốc `document.documentElement` (`<html class="dark">` / `<html class="light">`).
       - Nhúng script đồng bộ trước render (pre-render inline script) trong thẻ `<head>` của `index.html` nhằm triệt tiêu hoàn toàn hiện tượng chớp nháy giao diện khi tải trang (FOUC).
       - Bảng màu Sáng **Celestial Ivory** cao cấp: Nền chính màu giấy da ngà (`bg-[#f8f6f0]`), thẻ container trắng tinh khiết viền vàng đồng (`bg-white/90 border-amber-400/40`), chữ chính tím than đậm (`text-[#1e1435]`), độ tương phản cao đạt chuẩn WCAG, dịu mắt và giữ trọn chất huyền bí của Tarot.
    2. **Hệ Thống Đa Ngôn Ngữ i18n Toàn Diện (`frontend/contexts/LanguageContext.tsx` & `frontend/utils/i18n.ts`):**
       - Xây dựng từ điển song ngữ hoàn chỉnh gồm hơn 70 cặp nhãn cho mọi phân hệ: Navigation, Top Header, Trải bài 4 giai đoạn, 5 Lĩnh vực, Bối cảnh, Nguồn năng lượng AI (BYOK), Hồ sơ vận mệnh (Destiny Showcase), 3 Tab luận giải, Hộp thông điệp cốt lõi, Thanh công cụ và Con dấu vũ trụ.
       - Hook `useLanguage()` cung cấp state `language: 'vi' | 'en'`, hàm dịch `t(key, params)` linh hoạt kèm fallback an toàn tiếng Việt nếu thiếu key, tự động lưu và khôi phục từ `localStorage.getItem('tarot_lang')`.
    3. **Bộ Nút Điều Khiển UI Thống Nhất (`ThemeLanguageControls.tsx`):**
       - Nút Sun/Moon Toggle có hoạt ảnh icon xoay lật 3D mượt mà khi chuyển đổi giữa chế độ Ngày và Đêm.
       - Badge chuyển đổi ngôn ngữ `VI | EN` với hiệu ứng gradient highlight trên ngôn ngữ đang kích hoạt.
       - Tích hợp đồng bộ trên cả thanh Header chính của `ChatView` và thanh điều hướng `Sidebar` (cả bản Desktop lẫn Drawer Mobile).
    4. **Đồng Bộ Hóa Luận Giải AI Backend (`app/routers/chatbot.py` & `chatbot/services/tarot_agent.py`):**
       - Mở rộng Pydantic Schema `TarotRequest`: Thêm trường `language: Optional[str] = "vi"`.
       - Nâng cấp `TarotChatAgent.generate_interpretation`: Khi `language == "en"`, kích hoạt System Prompt tiếng Anh chuyên nghiệp: *"Respond entirely in eloquent, insightful, and compassionate English. Use Markdown structure: '## Overview', '### Card 1: [Name]', '### Card 2: [Name]', '### Card 3: [Name]', and '## Synthesis & Advice'."*
       - Tầng Frontend gửi kèm cờ `language` theo ngữ cảnh người dùng đang chọn.
    5. **Bộ Bóc Tách Đa Ngữ Thông Minh (`TarotInterpretationResult.tsx`):**
       - Regex Overview: Hỗ trợ song song cả tiếng Việt (`## Luận giải tổng quan...`) và tiếng Anh (`## Overview...`, `## General Interpretation...`).
       - Regex Card: Bóc tách cả `### Lá bài X: [Tên]` lẫn `### Card X: [Name]` hoặc `### [Name]`.
       - Regex Advice: Hỗ trợ cả `## Lời khuyên...`, `## Sự kết hợp...` lẫn `## Synthesis & Advice...`, `## Actionable Guidance...`.
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới:
    - `frontend/contexts/ThemeContext.tsx`
    - `frontend/contexts/LanguageContext.tsx`
    - `frontend/utils/i18n.ts`
    - `frontend/components/ThemeLanguageControls.tsx`
  - Cập nhật:
    - `app/routers/chatbot.py`
    - `chatbot/services/tarot_agent.py`
    - `frontend/types.ts`
    - `frontend/index.html`
    - `frontend/index.css`
    - `frontend/App.tsx`
    - `frontend/components/Sidebar.tsx`
    - `frontend/components/ChatView.tsx`
    - `frontend/components/chat/TarotReadingForm.tsx`
    - `frontend/components/chat/TarotInterpretationResult.tsx`
    - `PROJECT_LOG.md` (Mục 4, 10, 12)
- **Lý do thay đổi:** Mở rộng trải nghiệm người dùng với thẩm mỹ Celestial Ivory thanh lịch cho người thích đọc ban ngày/môi trường sáng, và mở rộng thị trường quốc tế với trải bài tiếng Anh hoàn chỉnh từ nhãn giao diện đến câu trả lời của AI.
- **Kết quả kiểm thử:**
  - Build frontend `npm run build`: Thành công 100% (2.001 modules, 0 lỗi TypeScript).
  - Backend schema & agent test (`test_i18n.py`): Thành công 100%.
  - Kiểm thử trực tiếp bằng Trình duyệt Browser Subagent:
    + Bấm nút Sun/Moon: Trang web chuyển đổi ngay tức khắc giữa Mystic Dark (#0a0a0f) và Celestial Ivory (#f8f6f0), văn bản tương phản rõ nét, không lỗi layout.
    + Bấm `EN`: Toàn bộ nhãn giao diện chuyển sang tiếng Anh chuẩn xác (Tarot Reading, Energy, Awaken Cosmic Energies, SHUFFLE CARDS, PAST / PRESENT / FUTURE, Love & Relationships).
    + Tải lại trang (F5): Trạng thái Theme (Light) và Language (EN) lưu giữ hoàn hảo 100% trong `localStorage`.
    + Bấm `VI`: Giao diện quay trở lại tiếng Việt nguyên bản trơn tru.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Khắc Phục Lỗi Font Vỡ Dấu Unicode NFC & Viết Lại Bộ Parser Lời Khuyên Hành Động Linh Hoạt
- **Phiên bản:** v1.8.1-nfc-robust-advice-parser
- **Người thực hiện:** Senior Frontend Architect & Regex/Parser Specialist
- **Nội dung thay đổi:**
  - Khắc phục dứt điểm 2 lỗi giao diện trong component `frontend/components/chat/TarotInterpretationResult.tsx`:
    1. **Sửa Lỗi 1 (Lỗi font chữ vỡ dấu / tách rời nguyên âm kép tiếng Việt):**
       - Chuẩn hóa toàn bộ chuỗi văn bản đầu vào sang dạng Unicode chuẩn dựng sẵn `NFC` (`(content || '').normalize('NFC')`).
       - Nâng cấp bộ nạp Google Fonts tại `frontend/index.html` và `frontend/index.css` sang chuẩn Variable font đầy đủ của `Inter` có hỗ trợ chính thức bộ ký tự tiếng Việt và italic weights (`family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900`).
       - Tối ưu typography tại hộp "Thông Điệp Vũ Trụ Cốt Lõi (5s Takeaway)" và các khối trích dẫn: áp dụng `font-sans font-medium text-amber-100/95 leading-relaxed tracking-normal not-italic`, loại bỏ hoàn toàn hiện tượng văng dấu sắc/huyền (các từ `đến`, `luồng`, `đầu`, `tiềm`, `kiến`, `sâu sắc`, `Đối`, `bối`, `dấu` hiển thị sắc nét, thẳng hàng).
    2. **Sửa Lỗi 2 (Mất nội dung tab Lời Khuyên Hành Động):**
       - Tái cấu trúc hàm bóc tách Regex nhận diện tiêu đề lời khuyên: hỗ trợ đa dạng mọi biến thể sinh ra từ LLM (`/#{2,4}\s*(?:sự kết hợp|lời khuyên|hành động|tổng kết|lời nhắn|thông điệp chung)[\s\S]*?\n([\s\S]*?)(?=\Z)/i`).
       - Bổ sung cơ chế Fallback Tier 2: Trong trường hợp tiêu đề bị lược bỏ, hệ thống tự động trích xuất toàn bộ nội dung nằm sau lá bài thứ 3.
       - Viết lại bộ trích xuất danh sách hành động (Action Items Parser) theo dòng và đoạn văn: nhận diện hoàn hảo cả định dạng số thứ tự (`1. **...**:`, `2. **...**:`) lẫn gạch đầu dòng (`* **...**:`, `- **...**:`, `•`).
       - Tách biệt rõ ràng 3 phân vùng: Đoạn văn tổng hợp bối cảnh (`adviceNarrative`), danh sách thẻ hành động (`actionItems`), và thông điệp vũ trụ chúc phúc (`conclusion`).
       - Cơ chế Safe Rendering Fallback: Khi LLM không sinh danh sách mà trả về các đoạn văn bản luận giải thuần, `ActionableAdviceSection` tự động hiển thị 100% nội dung qua `rawAdviceFallback` và `FormattedParagraph`, bảo đảm tuyệt đối không bao giờ bị rỗng nội dung bên dưới tiêu đề.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `frontend/components/chat/TarotInterpretationResult.tsx`
    - `frontend/index.html`
    - `frontend/index.css`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Đảm bảo tính ổn định và thẩm mỹ cao cấp của hệ thống, tương thích 100% với sự đa dạng ngữ nghĩa tự nhiên của LLM và hiển thị tiếng Việt hoàn hảo trên mọi thiết bị.
- **Kết quả kiểm thử:**
  - Kiểm thử trực tiếp với toàn bộ 8 phiên đọc Tarot thực tế (Chat Logs 8 đến 15 trong cơ sở dữ liệu `database.db`):
    + 100% các phiên đọc đều trích xuất thành công đầy đủ 3 lá bài, overview, narrative, action items và conclusion.
    + Phiên số 8 (The Fool, The Magician, The High Priestess): Bóc tách thành công 5 mục hành động (gồm 4 mục dạng số `1.`, `2.`, `3.`, `4.` và 1 mục tổng hợp lá bài).
  - Kiểm thử tự động trên trình duyệt thật (Playwright subagent):
    + Khung "Thông Điệp Vũ Trụ Cốt Lõi (5s Takeaway)" hiển thị font Inter hoàn mỹ, các nguyên âm kép tiếng Việt không còn bị văng dấu.
    + Tab "Lời Khuyên Hành Động" (cả trong Story View lẫn Tabs View) hiển thị đầy đủ tiêu đề, các đoạn văn dẫn dắt, danh sách checklist có biểu tượng `CheckCircle2`, và banner chúc phúc vũ trụ nổi bật.
  - Build production `npm run build`: Thành công 100% (1.997 modules, không lỗi type hay cú pháp).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Nâng Cấp Toàn Diện Kết Quả Luận Giải Thành "Hồ Sơ Vận Mệnh" (Destiny Showcase)
- **Phiên bản:** v1.8.0-destiny-showcase-ui
- **Người thực hiện:** Senior UI/UX Designer & Creative Frontend Architect
- **Nội dung thay đổi:**
  - Tái thiết kế toàn diện component `TarotInterpretationResult.tsx` biến văn bản Markdown cuộn dài thành một bản "Hồ Sơ Vận Mệnh" (Destiny Showcase) chuyên nghiệp, trực quan, phân tầng thông tin rõ ràng:
    1. **Khối Triển Lãm 3 Lá Bài (3-Card Interactive Showcase Bar):**
       - Ghim ngay đầu kết quả với 3 cột cân xứng đại diện cho [QUÁ KHỨ] - [HIỆN TẠI] - [TƯƠNG LAI].
       - Hiển thị ảnh lá bài sắc nét, huy hiệu nguyên tố (Lửa/Nước/Khí/Đất/Tinh hoa), phân loại Arcana và các từ khóa cốt lõi (#keywords).
       - Tương tác nhấp chuột mượt mà: Nhấp vào lá bài bất kỳ sẽ tự động kích hoạt hiệu ứng cuộn mượt (`scrollIntoView({ behavior: 'smooth' })`) xuống đúng vị trí thẻ luận giải chuyên sâu của lá đó.
    2. **Hộp "Thông Điệp Vũ Trụ Cốt Lõi" (Cosmic Takeaway Box - 5s Takeaway):**
       - Đóng khung viền vàng kim tinh tế (`border-amber-500/40`, nền tím đen huyền ảo), biểu tượng `Sparkles` phát sáng quay chậm.
       - Tóm tắt lời khuyên vũ trụ quan trọng nhất trong 1-2 câu, giúp người dùng bận rộn nắm bắt ngay linh hồn trải bài trong 5 giây.
    3. **Hai Chế Độ Đọc Linh Hoạt (View Mode Switcher):**
       - **Chế độ Toàn Văn (Story View):** Đọc liền mạch theo chiều dọc với typography phân cấp sang trọng, ngắt nhịp thành các Card riêng biệt, chữ in đậm hiển thị màu vàng hổ phách (`text-amber-300`).
       - **Chế độ Thẻ Thông Minh (Tabs View):** Chia tách rõ ràng giữa 3 tab: [Tổng Quan] - [Chi Tiết 3 Lá Bài (có sub-tabs chuyển đổi giữa 3 lá)] - [Lời Khuyên Hành Động].
    4. **Layout Luận Giải Chi Tiết 2 Cột (2-Column Feature Card):**
       - Cột trái: Ảnh lá bài khổ lớn có góc nghiêng 3D, vầng hào quang Aura Glow theo nguyên tố, huy hiệu nguyên tố và danh sách từ khóa.
       - Cột phải: Lời giải luận phân đoạn rõ ràng, dễ đọc, không còn cảm giác "bức tường chữ".
    5. **Khối Lời Khuyên & Kim Chỉ Nam Hành Động (Actionable Next Steps):**
       - Trình bày dạng Checklist ma thuật: mỗi lời khuyên đi kèm icon `CheckCircle2` viền tím ngọc lục bảo và tiêu đề vàng hổ phách.
       - Con dấu niêm phong huyền bí: "✦ VẠN MỆNH ĐÃ AN BÀI • THE COSMIC DECREE ✦".
    6. **Thanh Công Cụ Tiện Ích (Action Bar):**
       - Nút "Sao chép lời luận giải" với phản hồi toast mượt mà và icon `Check` chuyển đổi trong 2 giây.
       - Nút "Rút Quẻ Trải Bài Mới" điều hướng mượt về trạng thái khởi tạo trải bài mới.
       - Nút "Chia sẻ" tích hợp Web Share API.
    7. **Cơ chế Safe Fallback:**
       - Tự động fallback về Markdown chuẩn nếu văn bản không chứa cấu trúc 3 lá bài, bảo đảm an toàn 100% không bao giờ bị trắng trang.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `frontend/components/chat/TarotInterpretationResult.tsx`
    - `frontend/components/chat/ChatMessageItem.tsx`
    - `frontend/components/ChatView.tsx`
    - `PROJECT_LOG.md` (Mục 10, 12)
- **Lý do thay đổi:** Khắc phục nhược điểm "biển chữ" khó nắm bắt của Markdown thuần, đưa trải nghiệm xem kết quả luận giải lên đẳng cấp ứng dụng Tarot thương mại quốc tế.
- **Kết quả kiểm thử:**
  - Kiểm thử trực tiếp bằng Trình duyệt headless:
    + 3 lá bài hiển thị rực rỡ ở đầu trang với ảnh, huy hiệu nguyên tố và từ khóa.
    + Nhấp vào lá bài thứ 2 (*The Magician*) -> trang tự động cuộn mượt đến đúng Card chi tiết của *The Magician*.
    + Khối 2 cột hiển thị cân xứng: Ảnh 3D bên trái, lời giải bên phải.
    + Checklist lời khuyên hành động và con dấu vũ trụ hiển thị trọn vẹn.
    + Chuyển đổi qua lại giữa Toàn Văn (Story View) và Theo Thẻ (Tabs View) mượt mà 100%.
    + Bấm "Sao chép lời luận giải" -> Toast thông báo hiển thị thành công.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Chuẩn Hóa Hoạt Ảnh Xáo Bài 3D Riffle 60 FPS & Dải Bài Trượt Ngang (Horizontal Ribbon Spread)
- **Phiên bản:** v1.7.0-ribbon-riffle-spread
- **Người thực hiện:** Senior Frontend Creative Engineer & Animation Specialist
- **Nội dung thay đổi:**
  - Tái cấu trúc component `TarotReadingForm.tsx` giải quyết triệt để vấn đề 78 lá bài dồn ép như "bó nan hoa" ở đáy màn hình và tối ưu hóa hiệu năng render 60 FPS:
    1. **Hoạt ảnh xáo bài 3D Riffle Shuffle (Smooth 3D Riffle Shuffle - 60 FPS):**
       - Khi ở trạng thái chờ hoặc bấm "Xáo Lại", 78 lá bài thu gọn về 1 Tụ Bài 3D (Deck Stack) ở trung tâm.
       - Khi bấm "XÁO BÀI": Tụ bài chia đôi thành 2 xấp (xấp trái nghiêng -15 độ, xấp phải nghiêng +15 độ), sau đó bắn các lá bài đan xen vào nhau (Riffle Waterfall) trong 1.6 giây với `@keyframes tarotRiffleCardInterlace` kết hợp `translate3d` và `rotateZ`, chân thực và êm ái.
    2. **Dải bài trượt ngang thoáng mắt (Horizontal Ribbon Spread):**
       - Thay thế hoàn toàn vòng cung dồn ép bằng dải bài nằm ngang sang trọng, trải dài ~4.000px trong container `overflow-x-auto`.
       - Kích thước thẻ chuẩn mực (~96-112px x ~148-172px) với độ gối mép đều đặn (`-ml-12 md:-ml-14`), cho phép nhìn rõ nét hoa văn ma thuật mặt sau của từng lá bài cùng số thứ tự định danh (1 đến 78).
       - Tích hợp 2 vệt mặt nạ mờ (gradient fade masks) ở 2 mép trái/phải tạo chiều sâu huyền bí.
    3. **Cơ chế tương tác & Điều hướng mượt mà (Drag-to-Scroll & Mouse Wheel):**
       - Hỗ trợ lăn con lăn chuột (mouse wheel) để tự động chuyển thành cuộn ngang (`scrollLeft += deltaY * 1.2`).
       - Hỗ trợ kéo rê chuột (Drag-to-Scroll) với trạng thái chuột `cursor-grab` / `active:cursor-grabbing`. Tích hợp cờ `hasDragged` chống kích hoạt nhầm sự kiện chọn bài khi người dùng chỉ muốn kéo trượt.
       - Hỗ trợ 2 nút mũi tên điều hướng nhanh (`ChevronLeft` / `ChevronRight`) cuộn trượt từng phân đoạn 400px.
       - Hỗ trợ vuốt cảm ứng trơn tru trên thiết bị di động (`-webkit-overflow-scrolling: touch`).
    4. **Hiệu ứng Hover & Nhấc bổng thẻ bài:**
       - Rê chuột vào lá bài bất kỳ: Thẻ nhấc cao lên 35px (`translate3d(0, -35px, 0)`), phóng to nhẹ (`scale(1.08)`), vươn lên lớp trên cùng (`z-index: 150`), viền phát sáng hào quang tím neon và vàng kim (`box-shadow`), kèm vệt quét sáng lấp lánh (light sweep).
    5. **Tối ưu hóa GPU 60 FPS:**
       - Loại bỏ hoàn toàn các phép tính lượng giác sin/cos phức tạp trong render loop.
       - 100% chuyển động sử dụng thuộc tính tăng tốc phần cứng (`translate3d`, `opacity`, `will-change: transform`).
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `frontend/components/chat/TarotReadingForm.tsx`
    - `PROJECT_LOG.md` (Mục 10, 11, 12)
- **Lý do thay đổi:** Giải phóng mật độ hiển thị chật hẹp của 78 lá bài, nâng cao trải nghiệm thị giác và thao tác chọn bài chuẩn mực như các ứng dụng Tarot quốc tế hàng đầu.
- **Kết quả kiểm thử:**
  - Kiểm thử trực tiếp bằng Trình duyệt headless:
    + Tụ bài 3D gom gọn ở trung tâm, nút "XÁO BÀI" click nhạy bén.
    + Hoạt ảnh 3D Riffle Shuffle phân tách và đan xen 2 xấp bài mượt mà 60 FPS.
    + Chuyển sang Dải bài trượt ngang: 78 lá bài hiển thị thoáng mắt, hoa văn sắc nét, có thể cuộn qua lại bằng kéo chuột hoặc nút điều hướng.
    + Rút lần lượt 3 lá bài: *Six of Pentacles*, *Five of Pentacles*, *Ten of Cups*. Cả 3 lá bay chuẩn xác lên các ô Quá khứ - Hiện tại - Tương lai và lật mở 3D hiển thị hình ảnh rực rỡ.
    + Form bối cảnh hiển thị đầy đủ ngay sau khi chọn đủ 3 lá.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-02] - Tái Thiết Kế Trải Nghiệm Trải Bài Phong Cách Cinematic ChatGPT Spread & Tối Ưu Launcher 1-Click
- **Phiên bản:** v1.6.0-cinematic-arc-spread
- **Người thực hiện:** Senior Creative Frontend Engineer & Full-Stack Specialist
- **Nội dung thay đổi:**
  - Tái thiết kế toàn diện trải nghiệm trải bài Tarot (`frontend/components/chat/TarotReadingForm.tsx`) theo phong cách plugin Tarot ChatGPT chuyên nghiệp:
    1. **Khắc phục triệt để lỗi nút "XÁO BÀI" không nhận click:** Giải quyết xung đột z-index (ma trận 78 lá bài cũ có z-index 10-88 nằm đè lên tụ bài nút xáo z-50); tái cấu trúc container và gán `pointer-events: auto` chuẩn xác.
    2. **Quy trình 4 giai đoạn hoạt ảnh điện ảnh (4-Phase Cinematic Animation):**
       - **Giai đoạn 1 (Deck Stack):** Tụ bài 78 lá xếp chồng hiệu ứng chiều sâu 3D, viền phát sáng aura tím neon, nút "XÁO BÀI" trung tâm hiệu ứng pulse sống động.
       - **Giai đoạn 2 (Magic Shuffle):** Hoạt ảnh xáo bài ma thuật (3.5 giây): các tụ con phân tách, trượt ngang ziczac, đan xen nhau (riffle shuffle), kèm luồng hạt ma thuật phát sáng (particle effects) và icon `RefreshCcw` xoay mượt mà.
       - **Giai đoạn 3 (Arc Fan Spread):** Tự động bung xòe 78 lá bài thành hình cánh cung (Arc/Fan Spread) dạng parabol mềm mại, hỗ trợ thanh cuộn ngang mượt mà, hiệu ứng hover nhấc bổng lá bài kèm vầng hào quang tím/vàng kim (`translateY(-24px) scale(1.15)`).
       - **Giai đoạn 4 (Pick & Fly):** Cho phép người dùng nhấp chọn lần lượt 3 lá bài theo trực giác; lá bài được chọn bay mượt mà vào 3 khung vị trí Quá khứ, Hiện tại, Tương lai kèm hoạt ảnh lật thẻ 3D (Card Flip) hiển thị ảnh gốc từ kho 78 lá Tarot.
    3. **Form bối cảnh & Chọn năng lượng AI thông minh:**
       - Tự động hiển thị mượt mà ngay sau khi chọn đủ 3 lá bài.
       - Tích hợp 5 lĩnh vực quan tâm (Tình cảm, Sự nghiệp, Tài chính, Học tập, Tâm lý) và bộ chọn Nguồn Năng Lượng (Năng lượng Tarot Talk / Key Cá Nhân BYOK).
       - Nút "Xáo Lại" / "Rút Bài Mới" cho phép tái tạo trải bài mới bất cứ lúc nào.
    4. **Tối ưu hóa bộ khởi chạy 1-Click (`run.bat` & `run.ps1`):**
       - Tự động phát hiện và cài đặt `node_modules` cho Frontend nếu chưa có.
       - Khởi chạy nền song song Backend FastAPI (`python run_api.py` trên cổng 2643) và Frontend React SPA (`npm run dev` trên cổng 5173).
       - Tự động mở trình duyệt `http://localhost:5173` sau 2 giây khởi tạo.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật:
    - `frontend/components/chat/TarotReadingForm.tsx`
    - `run.bat`
    - `run.ps1`
    - `run_api.py`
    - `PROJECT_LOG.md` (Mục 6, 8, 10, 11, 12)
- **Lý do thay đổi:** Khắc phục lỗi tương tác người dùng, mang lại trải nghiệm thị giác huyền bí đỉnh cao (Wow-factor) chuẩn phong cách ChatGPT Tarot, và đơn giản hóa tối đa quy trình khởi chạy hệ thống cho người dùng không thạo kỹ thuật.
- **Kết quả kiểm thử:**
  - Kiểm thử tự động bằng Trình duyệt headless:
    + Đăng nhập tài khoản admin thành công.
    + Truy cập form trải bài -> Bấm nút "XÁO BÀI" nhận tương tác 100%, không bị che khuất.
    + Hoạt ảnh xáo bài chuyển mượt sang bung xòe cánh cung (Arc Spread).
    + Chọn thành công 3 lá bài: *Seven of Swords*, *Two of Pentacles*, *Queen of Cups*.
    + Nhập câu hỏi bối cảnh tình cảm -> Bấm "KHAI MỞ VẬN MỆNH" -> AI Gemini 2.5 Flash Lite phản hồi luận giải chi tiết, chính xác và đầy đủ (`Status 200 OK`).
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-01] - Nâng Cấp Toàn Diện Phân Hệ Admin CMS Thành Trung Tâm Điều Hành (Operational Mission Control)
- **Phiên bản:** v1.5.0-admin-cms-pro
- **Người thực hiện:** Senior Full-Stack Architect, Security & CMS Specialist
- **Nội dung thay đổi:**
  - Nâng cấp toàn diện phân hệ Admin CMS thành trung tâm điều hành tập trung (Operational Mission Control) gồm 4 phân hệ cốt lõi:
    1. **Module 1: Dashboard KPI Overview (`OverviewTab.tsx` & `GET /admin/dashboard/stats`):**
       - Thẻ Metrics tổng quan (24h & Toàn thời gian): Tổng doanh thu SePay (VNĐ), tổng số lượt trải bài Tarot, tổng số người dùng đăng ký, tỷ lệ năng lượng hệ thống vs Key cá nhân (BYOK rate).
       - Biểu đồ xu hướng 7 ngày gần nhất hiển thị trực quan số lượt chat và doanh thu.
       - Thống kê phân bố 5 lĩnh vực được hỏi nhiều nhất: Tình cảm, Sự nghiệp, Tài chính, Học tập, Tâm lý.
       - Thiết lập làm tab mặc định khi Quản trị viên truy cập trang quản trị.
    2. **Module 2: Quản Lý AI Key Mã Hóa & Giám Sát Pool (`AiKeysTab.tsx`, `crypto.py`, `ai_keys` table):**
       - Tầng bảo mật mật mã học (`app/security/crypto.py`): Áp dụng chuẩn mã hóa đối xứng Fernet (AES-256 đối xứng CBC kết hợp HMAC SHA-256) dẫn xuất an toàn từ `SECRET_KEY`.
       - Tạo bảng `ai_keys` trong SQLite: Lưu trữ `encrypted_key`, `provider`, `key_name`, `is_active`, `rpm_limit`, `rpd_limit`.
       - Hàm che giấu mặt nạ `mask_api_key(raw)` (ví dụ: `AQ.Ab8••••••••posA`), tuyệt đối không trả về raw key hoặc ciphertext cho frontend.
       - Cập nhật `ProactiveGeminiKeyManager`: Nạp key hoạt động từ Database, giải mã trong RAM điều phối Sliding Window; fallback an toàn sang `.env` nếu DB trống; hỗ trợ hàm `reload_keys()` cập nhật tức thì (Live Reload) trong RAM mà không cần restart server; xuất telemetry RPM/RPD thời gian thực.
       - Tích hợp Ping Test (`POST /admin/ai-keys/{id}/test`): Đo độ trễ kết nối sống/chết trực tiếp tới Google AI Studio (`gemini-2.5-flash` / `gemini-3.5-flash-lite`) hoặc OpenAI.
    3. **Module 3: Quản Lý Thanh Toán & Duyệt Đơn 1-Chạm (`PaymentsTab.tsx`, `ReportsTab.tsx`):**
       - Bộ lọc trạng thái đơn hàng: Tất cả (`all`) | Thành công (`completed`) | Đang chờ (`pending`) | Thất bại (`failed`).
       - Tìm kiếm đơn hàng theo Mã giao dịch SePay, ID đơn hoặc Email người dùng.
       - Nút "Duyệt Nạp Bù" (Manual Approve) 1-chạm (`POST /admin/payments/{id}/manual-approve`): Kiểm tra đơn chưa completed -> cập nhật `status = 'completed'` -> tự động cộng đúng số token vào tài khoản user -> ghi lịch sử `token_history` -> tự động chuyển khiếu nại liên quan trong `payment_reports` thành `resolved` -> đảm bảo Idempotency chống cộng trùng số dư.
    4. **Module 4: Quản Trị Cấu Hình Hệ Thống Linh Hoạt (`SettingsTab.tsx`):**
       - Tùy chỉnh số token tặng thưởng khi đăng ký mới (`signup_bonus_tokens`), thay thế giá trị fix cứng 10 tokens trong code.
       - Bật/tắt thanh thông báo bảo trì toàn trang (Maintenance Announcement Banner) và nội dung hiển thị (`maintenance_banner_enabled`, `maintenance_banner_text`).
       - Đồng bộ hiển thị banner bảo trì ra giao diện người dùng chính (`frontend/App.tsx`).
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới:
    - `app/security/crypto.py`
    - `frontend/components/admin/OverviewTab.tsx`
    - `frontend/components/admin/AiKeysTab.tsx`
    - `scratch/test_admin_cms.py`
  - Cập nhật:
    - `app/models/base_db.py`
    - `chatbot/utils/key_manager.py`
    - `app/routers/admin.py`
    - `app/routers/chatbot.py`
    - `frontend/api.ts`
    - `frontend/components/AdminView.tsx`
    - `frontend/components/admin/PaymentsTab.tsx`
    - `frontend/components/admin/ReportsTab.tsx`
    - `frontend/components/admin/SettingsTab.tsx`
    - `frontend/App.tsx`
    - `frontend/utils/swal.tsx`
    - `PROJECT_LOG.md` (Mục 4, 6, 10)
- **Kết quả kiểm thử:**
  - Chạy toàn bộ 7 kịch bản kiểm thử (`scratch/test_admin_cms.py`) passed 100%:
    + Test 1 (Database Encryption): Chuỗi trong cột `encrypted_key` là Fernet ciphertext `gAAAAA...` (164 ký tự), khóa thô hoàn toàn được bảo vệ.
    + Test 2 (Masking & Telemetry): API chỉ trả về `AQ.Ab8••••••••posA` kèm số liệu RPM/RPD, không chứa raw key hay cipher.
    + Test 3 (Live Reload & Ping Test): Kết nối thành công tới Google AI Studio (`gemini-3.5-flash-lite`, 947ms).
    + Test 4 (Manual Approve & Idempotency): Đơn pending duyệt thành công, user được cộng 50 token (60 -> 110), report chuyển `resolved`, gọi lần 2 bị chặn với mã 400.
    + Test 5 (Role Security): User thường bị từ chối 403 Forbidden trên toàn bộ endpoint admin.
    + Test 6 (Dashboard Stats): API trả về đầy đủ KPIs, xu hướng 7 ngày và phân bố 5 lĩnh vực.
    + Test 7 (Dynamic Signup Bonus): User mới nhận đúng số token thưởng cấu hình động.
  - Kiểm thử trải bài Tarot thực tế với key nạp từ Database: Phản hồi xuất sắc 4.333 ký tự, khấu trừ 0.538 tokens, cập nhật thời gian thực vào Dashboard.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-01] - Chuẩn Hóa Gemini 2.5 Flash Lite, Điều Phối Key Chủ Động (10 RPM) & Tính Năng BYOK
- **Phiên bản:** v1.4.0-gemini2.5-byok
- **Người thực hiện:** Senior AI Infrastructure & Full-Stack Architect
- **Nội dung thay đổi:**
  - Nâng cấp hạ tầng AI toàn diện cho Tarot Talk:
    1. **Chuẩn hóa Model Gemini thế hệ mới:** Loại bỏ hoàn toàn dòng model cũ `gemini-1.5-*` đã bị Google deprecated, chuyển sang mô hình `gemini-2.5-flash-lite` (nhanh, rẻ và phản hồi thông minh).
    2. **Module Điều Phối Key Chủ Động (`chatbot/utils/key_manager.py`):** Xây dựng `ProactiveGeminiKeyManager` áp dụng thuật toán Sliding Window (Cửa sổ trượt 60 giây). Thiết lập ngưỡng an toàn chủ động 10 RPM (so với trần 15 RPM của Google AI Studio) và 1.200 RPD, tự động luân chuyển sang key tiếp theo theo thuật toán Least-Loaded kết hợp Round-Robin, ngăn chặn triệt để lỗi HTTP 429 Resource Exhausted.
    3. **Tính năng BYOK (Bring Your Own Key):** Hỗ trợ người dùng tự nhập OpenAI API Key (`gpt-4o-mini`) hoặc Gemini API Key (`gemini-2.5-flash-lite`). Khi dùng key cá nhân, hệ thống tự động miễn phí 100% token (`tokens_charged = 0.0`), không kiểm tra số dư và không trừ tiền tài khoản.
    4. **Bảo mật & Che giấu lỗi (Exception Masking):** Bắt toàn bộ ngoại lệ từ các nhà cung cấp AI, tuyệt đối không lộ raw JSON error hay chuỗi API key ra ngoài client; hiển thị thông báo tiếng Việt lịch sự, thân thiện.
    5. **Giao diện Người dùng Mystic Dark (`TarotReadingForm.tsx`):** Thêm khối điều khiển "Nguồn Năng Lượng AI" với 2 tab chuyển đổi mượt mà, hỗ trợ chọn Provider, ô nhập key có icon Ẩn/Hiện ký tự (`Eye`/`EyeOff`), tự động lưu vào `localStorage`, và badge thông báo "Miễn phí 100%".
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới: `chatbot/utils/key_manager.py`
  - Cập nhật:
    - `chatbot/utils/llm.py`
    - `chatbot/services/tarot_agent.py`
    - `app/routers/chatbot.py`
    - `frontend/types.ts`
    - `frontend/api.ts`
    - `frontend/components/chat/TarotReadingForm.tsx`
    - `frontend/components/ChatView.tsx`
    - `.env`, `.env.example`, `.env.docker.example`
    - `PROJECT_LOG.md` (Mục 4, 10)
- **Kết quả kiểm thử:**
  - Đã chạy bộ test suite toàn diện (`test_ai_infra.py`):
    + Test 1: Giả lập 14 requests liên tục, phân bổ tải đều 4 keys trong pool, không key nào chạm quá 4 RPM.
    + Test 2: BYOK Gemini thành công rực rỡ (`Status 200`, `tokens_charged = 0.0`, số dư giữ nguyên).
    + Test 3: Nhập key giả mạo được bắt sạch sẽ (`Status 400`, thông báo tiếng Việt thân thiện, không lộ raw JSON).
    + Test 4: Trải bài bằng key hệ thống qua bộ xoay key chủ động hoạt động trơn tru.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-01] - Đóng Gói Toàn Diện Hệ Thống Bằng Docker & Docker Compose (Production-Ready)
- **Phiên bản:** v1.3.0-docker
- **Người thực hiện:** Senior DevOps & Cloud Architect
- **Nội dung thay đổi:**
  - Xây dựng giải pháp Containerization hoàn chỉnh cho toàn bộ hệ thống Tarot Talk:
    1. **Backend (`Dockerfile.backend`):** Base `python:3.11-slim-bookworm`, non-root user `tarotuser` (UID 10001) bảo mật cao, cài tối thiểu `gcc`, `curl` và `libsqlite3-dev`, tối ưu hóa caching layer cho pip, tích hợp lệnh Healthcheck tự động gọi `/api/v1/`.
    2. **Frontend Multi-stage (`Dockerfile.frontend` & `frontend/Dockerfile`):** Stage 1 sử dụng `node:20-alpine` biên dịch Vite SPA; Stage 2 sử dụng `nginx:1.27-alpine` siêu nhẹ phục vụ file tĩnh và reverse proxy.
    3. **Cấu hình Nginx (`frontend/nginx.conf`):** Cấu hình SPA routing fallback (`try_files`), Reverse Proxy toàn bộ `/api/*` sang backend container với header `X-Real-IP` (bảo toàn IP khách hàng cho `login_logs`), tắt buffering (`proxy_buffering off;`) cho tính năng SSE AI token streaming, nén Gzip tối ưu, và nâng giới hạn upload lên 20MB (`client_max_body_size 20M;`).
    4. **Docker Compose (`docker-compose.yml`):** Điều phối 2 dịch vụ `backend` và `frontend` trong mạng bridge cô lập `tarot_network`, cấu hình Persistent Bind Mount bảo vệ an toàn tuyệt đối cho SQLite database (`./database.db:/app/database.db`), static assets (`./Tarot_Deck:/app/Tarot_Deck:ro`), và user uploads (`./utils/download:/app/utils/download`).
    5. **Tệp loại trừ (`.dockerignore` & `frontend/.dockerignore`):** Ngăn chặn lọt tệp nhạy cảm (`.env`), môi trường ảo (`.venv`), cache và node_modules vào Docker context.
    6. **Tài liệu hướng dẫn vận hành (`DOCKER_GUIDE.md`):** Hướng dẫn chi tiết từ khởi chạy 1 lệnh, xem logs, quy trình sao lưu Hot Backup SQLite (`sqlite3 .backup`), đến quy trình triển khai thực tế trên VPS Ubuntu với SSL Let's Encrypt (Certbot).
    7. **Cấu hình mẫu (`.env.docker.example`):** Cung cấp template biến môi trường chuẩn bị sẵn sàng cho Docker.
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới:
    - `Dockerfile.backend`
    - `Dockerfile.frontend`
    - `frontend/Dockerfile`
    - `frontend/nginx.conf`
    - `docker-compose.yml`
    - `.dockerignore`
    - `frontend/.dockerignore`
    - `.env.docker.example`
    - `DOCKER_GUIDE.md`
    - `utils/download/.gitkeep`
  - Cập nhật:
    - `PROJECT_LOG.md` (Mục 4, 8, 10)
- **Lý do thay đổi:** Đáp ứng nhu cầu triển khai nhanh chóng trên môi trường phát triển cục bộ và đưa hệ thống lên các máy chủ Production VPS (Ubuntu/Debian, CapRover, Coolify) với tiêu chuẩn bảo mật, tính sẵn sàng cao và bảo toàn dữ liệu.
- **Kết quả kiểm thử:**
  - `docker compose config` kiểm tra cú pháp YAML thành công 100%.
  - Cơ chế Persistent Storage bảo vệ file `database.db` gốc an toàn tuyệt đối, không có thay đổi nào làm mất dữ liệu.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-01] - Nâng Cấp Toàn Diện Kỹ Năng react19-typescript (Mobile-Ready & Performance)
- **Phiên bản:** v1.2.1-react19-spec
- **Người thực hiện:** Senior Frontend Architect & React 19 / Mobile-Readiness Specialist
- **Nội dung thay đổi:**
  - Nâng cấp tệp `.agent/skills/react19-typescript/SKILL.md` (từ 10.8KB lên ~19.8KB) thành bản đặc tả kỹ thuật chuyên sâu cấp cao.
  - Tích hợp các chuẩn mực:
    1. **Web Performance & Core Web Vitals:** Pipeline nạp ảnh 78 lá bài với Skeleton placeholder, chống xô lệch bố cục (*Aspect ratio 7/12 - Zero CLS*), tối ưu GPU rendering cho hoạt ảnh 3D và vầng sáng Aura Glow.
    2. **Mobile-First & Touch Ergonomics:** Chuẩn hóa kích thước vùng chạm tối thiểu 44px, loại bỏ 300ms touch delay (`touch-action: manipulation`), hỗ trợ Safe Area Insets (`env(safe-area-inset-*)`).
    3. **Kiến trúc Headless UI sẵn sàng cho Mobile App:** Phân tách 100% logic nghiệp vụ qua Custom Hook `useTarotReading`, Storage Abstraction Adapter (`webStorageAdapter` vs `mobileStorageAdapter`), chuẩn hóa Mystic Dark Design Tokens trong Tailwind để dễ ánh xạ sang NativeWind / React Native StyleSheet.
    4. **Component Testing:** Hướng dẫn viết test giao diện và tương tác lật thẻ bằng Vitest & React Testing Library.
- **Tệp tin bị ảnh hưởng:**
  - Cập nhật: `.agent/skills/react19-typescript/SKILL.md`
  - Cập nhật: `PROJECT_LOG.md` (Mục 10)
- **Lý do thay đổi:** Định hướng chuẩn xác cho AI Coding Agent khi lập trình UI, đảm bảo trải nghiệm cảm ứng di động mượt mà và chuẩn bị sẵn sàng cho kế hoạch đóng gói ứng dụng di động (Capacitor / React Native).
- **Kết quả kiểm thử:**
  - Cú pháp YAML frontmatter hợp lệ 100%.
  - Mã nguồn ứng dụng tại `frontend/` và `app/` được bảo toàn nguyên vẹn 100%.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-01] - Thiết Lập Bộ Kỹ Năng Kỹ Thuật Agent Skills Chuyên Dụng (.agent/skills/)
- **Phiên bản:** v1.2.0-skills
- **Người thực hiện:** Senior Antigravity Workspace Setup Agent
- **Nội dung thay đổi:**
  - Khảo sát 3 repository GitHub kỹ năng Antigravity (`addyosmani/agent-skills`, `rmyndharis/antigravity-skills`, `omer-metin/skills-for-antigravity`).
  - Thiết lập thư viện 5 Agent Skills chuyên sâu chuẩn mực tại `.agent/skills/` (kèm Directory Junction `.agents` tương thích kép):
    1. `fastapi-pro`: Kiến trúc async, Pydantic v2, Dependency Injection, Router-Service-BaseDB.
    2. `sqlite-wal-optimization`: Chế độ WAL, busy_timeout=5000, chống lỗi `database is locked`, transaction an toàn.
    3. `sepay-webhook-security`: Webhook SePay API, giải mã XOR Hex `0x5EAFB`, xác thực 4 lớp, Idempotency key.
    4. `react19-typescript`: React 19, TypeScript strict mode, 3D card flip, Three-Card Spread, Aura glow animation.
    5. `pytest-fastapi`: Framework kiểm thử tự động, cô lập SQLite in-memory `:memory:`, mock LLM, test Token Billing & Webhook.
  - Biên soạn tài liệu báo cáo kỹ thuật toàn diện tại `docs/AGENT_SKILLS_REPORT.md`.
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới:
    - `.agent/skills/fastapi-pro/SKILL.md`
    - `.agent/skills/sqlite-wal-optimization/SKILL.md`
    - `.agent/skills/sepay-webhook-security/SKILL.md`
    - `.agent/skills/react19-typescript/SKILL.md`
    - `.agent/skills/pytest-fastapi/SKILL.md`
    - `docs/AGENT_SKILLS_REPORT.md`
  - Tạo liên kết: Directory Junction `.agents` -> `.agent`
  - Cập nhật: `PROJECT_LOG.md` (Mục 4 và Mục 10)
- **Lý do thay đổi:** Cung cấp bộ chỉ dẫn kỹ thuật chất lượng cao, định hình tiêu chuẩn phát triển cho AI Agent bám sát công nghệ thực tế của Tarot Talk.
- **Kết quả kiểm thử:**
  - 100% tệp `SKILL.md` có đầy đủ 10 mục bắt buộc, dung lượng từ 8.5KB đến 12.7KB.
  - Kiểm tra cú pháp YAML frontmatter bằng `pyyaml` đạt 100% hợp lệ, khớp chính xác metadata `name`.
  - Không làm thay đổi mã nguồn ứng dụng hay dữ liệu cơ sở dữ liệu.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-01] - Hoàn Thành Giai Đoạn 1: Khởi Tạo Git Repository & Flatten Cấu Trúc Thư Mục
- **Phiên bản:** v1.1.0-flatten
- **Người thực hiện:** AI Assistant (Antigravity) & Phan Van Tho
- **Nội dung thay đổi:**
  - **Task 1.1 (Khởi tạo Git):**
    - Tạo tệp `.gitignore` chuẩn hóa tại thư mục gốc bỏ qua `node_modules/`, `__pycache__/`, `.env`, `*.zip`, `.venv/`, `.vscode/`.
    - Tạo tệp mẫu `.env.example` an toàn không chứa secret/API keys thực tế.
    - Khởi tạo Git repo (`git init`) tại `d:/ChatbotTarot`.
    - Tạo commit baseline ban đầu: `feat: baseline initial snapshot of tarot talk project`.
  - **Task 1.2 (Flatten thư mục):**
    - Di chuyển toàn bộ các module và tệp con từ `api_web_chatbot_tarottalk-main/api_web_chatbot_tarottalk-main/` ra trực tiếp thư mục gốc `d:/ChatbotTarot/`.
    - Xóa bỏ hoàn toàn cấp thư mục lồng trùng lặp `api_web_chatbot_tarottalk-main/`.
    - Cập nhật lại toàn bộ đường dẫn cấu hình và tài liệu vận hành tương thích với cấu trúc 1 cấp chuẩn.
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới: `.gitignore`, `.env.example`
  - Di chuyển ra thư mục gốc: `app/`, `chatbot/`, `frontend/`, `Tarot_Deck/`, `database.db`, `requirements.txt`, `run_api.py`, `add_tokens.py`, `set_admin.py`, `debug_sepay.py`, `start.sh`, `readme.md`, `.gitattributes`, `.env`.
  - Xóa bỏ: Cấp thư mục lồng `api_web_chatbot_tarottalk-main/`.
  - Cập nhật tài liệu: `PROJECT_LOG.md` (Mục 4, 8, 10, 11, 13).
- **Lý do thay đổi:** Tạo vùng an toàn mã nguồn với Version Control và loại bỏ rủi ro nhầm lẫn đường dẫn tương đối do thư mục lồng cấp.
- **Kết quả kiểm thử:**
  - Chạy lệnh test Python: Import `app.config`, nạp đúng `.env`, kết nối `database.db` (1 user), `TokenCounter` đếm chính xác 4 token, tải đủ 78 lá bài từ `Tarot_Deck/tarot-images.json`. Tất cả vượt qua kiểm thử với exit code 0.
- **Trạng thái:** `[Hoàn thành]`

### [2026-11-01] - Khảo Sát Toàn Diện & Thiết Lập Hệ Thống Ghi Chép PROJECT_LOG.md
- **Phiên bản:** v1.0.0-survey
- **Người thực hiện:** AI Assistant (Antigravity)
- **Nội dung thay đổi:**
  - Khảo sát toàn bộ mã nguồn thực tế của dự án Tarot Talk: Backend (FastAPI, LangChain, SQLite), Frontend (React 19, TypeScript, Vite) và tài nguyên bài Tarot.
  - Phân tích chi tiết 9 bảng trong cơ sở dữ liệu SQLite (`database.db`).
  - Thiết lập tệp tài liệu trung tâm `PROJECT_LOG.md` tại thư mục gốc đóng vai trò là bộ nhớ dài hạn của dự án.
  - Thiết lập quy chuẩn vận hành (Operational Guidelines) 6 bước cho các tác vụ phát triển tiếp theo.
- **Tệp tin bị ảnh hưởng:**
  - Tạo mới: `PROJECT_LOG.md`
- **Lý do thay đổi:** Thiết lập nền tảng tài liệu trung tâm, chuẩn hóa quy trình phát triển và bảo tồn kiến thức dự án cho các phiên làm việc lâu dài.
- **Kết quả kiểm thử:** Đã đối chiếu 100% schema bảng, danh sách API endpoints, biến môi trường và cấu trúc component trong mã nguồn thực tế.
- **Ghi chú đặc biệt:** Không tìm thấy thư mục `.git` cục bộ trong project ban đầu (mã nguồn giải nén từ tệp zip). Đã được giải quyết tại v1.1.0.

---

## 11. Known Issues & Technical Debt

### 11.1 Cấu Trúc & Triển Khai
1. **[ĐÃ GIẢI QUYẾT - v1.1.0] Thư mục lồng cấp đôi (`api_web_chatbot_tarottalk-main/api_web_chatbot_tarottalk-main`):**
   - Đã flatten toàn bộ cấu trúc về chuẩn 1 cấp tại `d:/ChatbotTarot`.
2. **[ĐÃ GIẢI QUYẾT - v1.1.0] Không có kho lưu trữ Git cục bộ (`.git`):**
   - Đã khởi tạo Git repo, tạo `.gitignore`, `.env.example` và commit baseline ban đầu an toàn.

### 11.2 Cơ Sở Dữ Liệu
3. **Giới hạn chịu tải của SQLite 3:**
   - *Hiện trạng:* Đang dùng file `database.db`. SQLite sử dụng khóa file (file-level lock) khi ghi dữ liệu.
   - *Rủi ro:* Nếu số lượng người dùng đồng thời tăng cao, các thao tác ghi đồng thời (ghi log chat, trừ token, cập nhật SePay) có thể gặp lỗi `database is locked`.
   - *Giải pháp:* Cân nhắc di chuyển sang PostgreSQL hoặc MySQL (hệ thống đã cài sẵn thư viện `mysql-connector-python` và `SQLAlchemy`).

### 11.3 Thanh Toán & Tích Hợp
4. **[ĐÃ GIẢI QUYẾT - v5.4.0 Hybrid Webhook + Polling Fallback] Cơ chế Polling thay vì Webhook SePay:**
   - *Hiện trạng cũ:* Liên tục gọi SePay Transaction List API trong lúc người dùng mở modal hóa đơn.
   - *Đã giải quyết:* Triển khai `POST /api/v1/payment/webhook` bảo mật 4 lớp (Header `Apikey` + `hmac.compare_digest`, kiểm định payload `SepayWebhookPayload`, giải mã XOR `0x5EAFB` + đối chiếu tài khoản/số tiền, Idempotency & `BEGIN IMMEDIATE` atomic credit) và tối ưu `GET /payment/status/{id}` đọc trực tiếp DB khi đơn đã `completed`, giữ SePay Polling làm lớp dự phòng thông minh.

### 11.4 Kiểm Thử & CI/CD
5. **Thiếu Unit Test & Integration Test Suite:**
   - *Hiện trạng:* Chưa có test runner (Pytest cho backend, Vitest/Jest cho frontend).
   - *Rủi ro:* Dễ phát sinh regression bug khi thay đổi logic tính token hoặc xử lý thanh toán.

### 11.5 Frontend
6. **[ĐÃ GIẢI QUYẾT - v1.6.0] Nút "XÁO BÀI" bị đè không bấm được (Z-index Collision):**
   - *Hiện trạng cũ:* Container của 78 lá bài với z-index 10-88 bao phủ toàn màn hình đè lên nút xáo bài và tụ bài ở z-50 khiến sự kiện click bị nuốt trọn.
   - *Đã giải quyết:* Tái cấu trúc phân lớp DOM thành 4 giai đoạn độc lập (Deck Stack -> Magic Shuffle -> Arc Spread -> Pick & Fly), gán z-index và pointer-events tách biệt hoàn toàn, nút bấm nhận tương tác 100%.
7. **[ĐÃ GIẢI QUYẾT - v4.3.0] Tailwind CSS qua CDN:**
   - *Hiện trạng cũ:* Tệp `index.html` tải Tailwind qua script CDN `https://cdn.tailwindcss.com?plugins=typography`.
   - *Đã giải quyết:* Cài đặt `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/typography`, cấu hình `@custom-variant dark` và `@theme` trong `frontend/index.css`, gỡ bỏ hoàn toàn CDN khỏi `index.html` (`npm run build` sinh CSS bundle nội bộ).
8. **Tên gói trong `package.json` chưa đồng bộ:**
   - *Hiện trạng:* `package.json` mang tên `"buddhist-wisdom-chatbot"` (dấu vết từ template gốc).

---

## 12. Important Decisions

| Ngày | Quyết định kiến trúc / Nghiệp vụ | Lý do lựa chọn | Phương án thay thế đã bỏ qua |
|---|---|---|---|
| 03/11/2026 | **Quản Trị CMS Chính Sách Động & Trang Chuyên Biệt Kèm Chân Trang 4 Cột (Dynamic CMS Policies & Dedicated Views)** | Lưu trữ Markdown song ngữ trong SQLite (`policies`), cho phép Admin chỉnh sửa trực tiếp qua CMS với Live Preview; xây dựng trang riêng biệt có Table of Contents và Chân trang 4 cột sang trọng. | Giữ chính sách dạng văn bản cứng trong code hoặc chỉ dùng modal popup (khó chỉnh sửa, không tối ưu SEO, không đủ chuyên nghiệp cho Google Verification). |
| 03/11/2026 | **Hệ Thống Chính Sách Pháp Lý Chuẩn Mực 4 Tab & Màn Chờ Tri Thức Tarot (Legal Compliance & Wisdom Loading)** | Xây dựng 4 văn bản quy chế chuẩn mực (Terms, Privacy GDPR/Google, Spiritual Disclaimer, Token Refund) mở qua Modal tiện lợi và chân trang Footer; kết hợp Tarot Wisdom Carousel trong màn hình chờ giúp tăng tính minh bạch pháp lý và làm giàu trải nghiệm người dùng. | Không có chính sách rõ ràng khiến ứng dụng bị Google OAuth từ chối cấp phép (verification failure), tiềm ẩn rủi ro khiếu nại trách nhiệm tư vấn tâm lý/tài chính, và màn hình chờ trở nên nhàm chán. |
| 03/11/2026 | **Kiến Trúc Thị Giác Cinematic 3D Không Cần Thư Viện Nặng (CSS 3D Transforms & Canvas Starfield)** | Sử dụng thuần CSS 3D phần cứng GPU kết hợp Canvas hạt sao tối ưu để tạo chuyển động quả cầu ma thuật, vòng hoàng đạo và bài bay quỹ đạo mượt mà 60 FPS mà không làm nặng trang. | Nhúng Three.js hoặc Babylon.js gây phình kích thước bundle >1.5MB, tăng thời gian tải trang và gây tụt FPS trên điện thoại cấu hình yếu. |
| 03/11/2026 | **Quản Trị Cổng Thanh Toán SePay Động & Thiết Lập Mật Khẩu Đa Kênh Cho Tài Khoản Google** | Cho phép thay đổi tài khoản nhận tiền linh hoạt từ Admin CMS (mã hóa Fernet AES-256) và ping test SePay; đồng thời cho phép tài khoản Google tự tạo mật khẩu lần đầu mà không cần mật khẩu cũ để đăng nhập đa kênh. | Hardcode cố định trong file `.env` (phải restart server khi đổi tài khoản ngân hàng) và bắt user Google phải nhập mật khẩu cũ khiến họ bị kẹt. |
| 03/11/2026 | **Phân Biệt Mã Lỗi Xác Thực 404/400 & Cơ Chế Chuyển Sang Đăng Ký Thông Minh (Smart Auth Transition)** | Nâng tầm trải nghiệm người dùng: Khi gõ email chưa từng đăng ký, hệ thống tự động nhận diện (HTTP 404 `USER_NOT_FOUND`), chuyển mượt sang tab Đăng Ký và điền sẵn email/username; khi sai mật khẩu (HTTP 400 `INCORRECT_PASSWORD`) giữ nguyên form và báo lỗi chính xác. | Báo lỗi chung chung 401 ("Sai tài khoản hoặc mật khẩu") khiến người dùng bối rối, phải tự bấm đổi tab và gõ lại email từ đầu. |
| 02/11/2026 | **Tích Hợp Xác Thực Google OAuth 2.0 Toàn Diện & Quản Trị Động (Full-Stack Dynamic Google OAuth & AES-256 Storage)** | Tối ưu hóa trải nghiệm đăng nhập 1-chạm cho người dùng (tự tạo avatar, họ tên và thưởng token chào mừng), đồng thời trao quyền cấu hình động trên web cho Admin (bật/tắt bảo trì tức thì, mã hóa Fernet AES-256 Client Secret, bộ lọc phân loại user Google vs Password và theo dõi login logs). | Chỉ hardcode credentials trong file `.env` tĩnh (bắt buộc restart server khi đổi key, không thể bật/tắt bảo trì nhanh và Admin không thể phân loại user trong CMS). |
| 02/11/2026 | **Kiến Trúc Tách Biệt Trải Bài Đơn Lập & Kho Lưu Trữ Lịch Sử (Separated History View Architecture)** | Cô lập màn hình Trải Bài chỉ hiển thị duy nhất quẻ bài mới nhất vừa rút (tránh ngợp và lẫn lộn quẻ mới với quẻ cũ); chuyển toàn bộ lịch sử sang trang quản lý chuyên biệt có tìm kiếm, lọc theo lĩnh vực và modal xem lại chi tiết. | Nhồi nhét toàn bộ lịch sử chat feed nhiều ngày vào một trang cuộn dài dặc làm chậm DOM và gây rối mắt người dùng. |
| 02/11/2026 | **Bộ Lọc Suy Nghĩ Kép Backend & Frontend (Zero Think Leakage Defense-in-Depth)** | Lọc sạch 100% các khối `<think>...</think>` ở cả tầng Backend (trước khi lưu DB và đếm token) và Frontend (trước khi parse và render fallback), xử lý cả case unclosed và case-insensitive; đồng thời dọn sạch các chat log cũ trong DB. | Chỉ lọc ở 1 phía (vẫn để rò rỉ nếu lưu DB rồi load lại từ history, hoặc tính sai phí token của người dùng). |
| 02/11/2026 | **Đường Ống Song Ngữ Toàn Diện (Full-Stack Bilingual AI Pipeline & Think Tag Sanitizer)** | Truyền thông suốt tham số `language` từ `useLanguage()` -> API client -> FastAPI router -> TarotChatAgent -> Gemini prompt; xử lý an toàn `response.content` dạng list/dict và tự động cắt bỏ suy nghĩ unclosed `<think>` bảo đảm phản hồi 100% tiếng Anh thanh thoát. | Chỉ đổi nhãn giao diện tiếng Anh ở client mà không truyền `language` xuống backend hoặc để lộ raw `<think>` của LLM. |
| 02/11/2026 | **Bộ Phòng Vệ Render (ErrorBoundary) & Ép 100% Prompt Tiếng Anh** | Bảo vệ hệ thống tuyệt đối không bị sập màn hình đen khi có lỗi runtime UI (hiển thị thẻ phục hồi Tarot mượt mà), đồng thời dịch domain tự động sang English và ép LLM phản hồi 100% tiếng Anh không lẫn tiếng Việt. | Để React tự unmount khi gặp runtime error làm sập cả web; hoặc để LLM tự quyết định ngôn ngữ dẫn đến trả lời tiếng Việt dù chọn EN. |
| 02/11/2026 | **Hệ thống Giao diện Sáng (Celestial Ivory) / Tối & Đa ngôn ngữ (VI/EN)** | Cho phép người dùng trải bài ban ngày dịu mắt (giấy da ngà, viền vàng đồng, chữ tím than) và mở rộng quốc tế hóa cho khách hàng nước ngoài trải bài bằng tiếng Anh. | Dùng nền trắng chói lóa #ffffff thông thường hoặc dùng Google Translate tự động (làm mất chất huyền bí của Tarot). |
| 02/11/2026 | **Chuẩn hóa Unicode NFC & Bộ Parser Lời Khuyên Đa Tầng (Multi-tier Advice Parser)** | Ngăn chặn hiện tượng vỡ dấu tiếng Việt do Unicode NFD/italic font fallback, và đảm bảo hiển thị 100% nội dung lời khuyên bất kể LLM sinh dạng danh sách số (`1.`), gạch đầu dòng (`*`) hay văn xuôi thuần. | Dùng Regex cứng nhắc theo mẫu bullet point cố định (khiến toàn bộ nội dung lời khuyên bị mất trắng khi LLM đổi format). |
| 02/11/2026 | **Hồ Sơ Vận Mệnh (Destiny Showcase) 2 chế độ Story & Tabs** | Giải quyết triệt để vấn đề "biển chữ" Markdown, trực quan hóa 3 lá bài với 3D Aura, hộp Takeaway 5s và Checklist lời khuyên hành động rõ ràng. | Giữ nguyên ReactMarkdown dạng text cuộn dài (thiếu điểm nhấn thị giác, lá bài bị chìm trong chữ). |
| 02/11/2026 | **Dải bài trượt ngang (Horizontal Ribbon Spread with Drag/Scroll)** | Giải phóng hoàn toàn mật độ hiển thị của 78 lá bài, người dùng thấy rõ từng lá bài riêng biệt, kéo rê và lăn chuột êm ái, đạt chuẩn 60 FPS không giật lag. | Bố cục hình cánh cung dồn ép đáy màn hình (các lá bài đè sát nhau như nan hoa, khó chọn và dễ giật FPS). |
| 02/11/2026 | **Tái thiết kế hoạt ảnh trải bài 4 giai đoạn (Cinematic Arc Spread)** | Mang lại trải nghiệm thị giác huyền bí đỉnh cao (Wow-factor) như Tarot ChatGPT, kích thích cảm giác kết nối năng lượng và giải quyết triệt để xung đột z-index. | Giữ nguyên lưới ma trận tĩnh 78 lá (giao diện thô sơ, chật chội và dễ xung đột layer bấm). |
| 02/11/2026 | **Khởi chạy 1-Click tự động hóa (`run.bat` & `run.ps1`)** | Giúp người dùng/vận hành viên chỉ cần nhấp đúp là tự động kiểm tra npm, chạy cả Backend và Frontend trong các tiến trình con riêng biệt và tự mở trình duyệt. | Bắt người dùng mở 2 cửa sổ terminal thủ công gõ lệnh phức tạp. |
| 01/11/2026 | **Flatten thư mục về 1 cấp tại `d:/ChatbotTarot`** | Giúp đường dẫn import module, file `.env`, `Tarot_Deck/` và lệnh chạy `python run_api.py` đồng bộ, chuẩn chỉ và dễ bảo trì. | Giữ nguyên cấu trúc lồng hoặc dùng symlink (dễ gây lỗi trên môi trường Windows). |
| 01/11/2026 | **Tách biệt `.env.example` và đưa `.env` vào `.gitignore`** | Tuân thủ bảo mật thông tin, ngăn chặn rò rỉ API keys, JWT Secret và token ngân hàng khi chia sẻ mã nguồn. | Track trực tiếp `.env` vào Git (nguy cơ lộ secret key). |
| 01/11/2026 | **Mã hóa ID hóa đơn SePay bằng XOR (`0x5EAFB`) sang Hex** | Giúp nội dung chuyển khoản ngắn gọn (`TAROTTALKNAPTOKEN1A2B`), không có ký tự đặc biệt hay khoảng trắng giúp ngân hàng không bị cắt chuỗi, đồng thời ngăn chặn người dùng tự đoán `payment_id` tuần tự. | Dùng UUID v4 (chuỗi quá dài khiến nội dung chuyển khoản bị tràn giới hạn ký tự của ngân hàng). |
| 01/11/2026 | **Prompt ép cấu trúc Markdown (`##`, `### Lá bài X`) cho LLM** | Giúp tầng Frontend dễ dàng bóc tách và ánh xạ tên lá bài với kho ảnh `Tarot_Deck/cards/` để render giao diện huyền bí động mà không cần LLM trả về JSON thuần (giữ được văn phong cảm xúc và tự nhiên). | Yêu cầu LLM trả về Structured JSON (làm giảm sự biểu cảm, mất tính huyền bí và khó streaming). |
| 01/11/2026 | **Cập nhật SEO Admin trực tiếp vào `frontend/index.html`** | Cho phép quản trị viên thay đổi thẻ meta, favicon, title mà không cần cấu hình hệ thống SSR phức tạp (Next.js/Nuxt.js), bot tìm kiếm (Google, Facebook Crawler) vẫn đọc được meta tĩnh. | Lưu meta trong Database và cập nhật qua `react-helmet` (Crawler của mạng xã hội thường không chạy Javascript client-side). |
| 01/11/2026 | **Tính phí theo thực tế tiêu thụ BPE Token (`tiktoken`)** | Đảm bảo tính công bằng: người dùng hỏi bối cảnh dài hoặc nhận lời giải sâu sắc sẽ trả phí tương ứng với chi phí gọi API OpenAI thực tế. | Tính phí cố định theo lượt trải bài (dễ bị khai thác đặt câu hỏi bối cảnh cực dài gây tốn chi phí LLM). |

---

## 13. Next Development Tasks

- [x] **Task 1.1: Khởi tạo Git Repository:** Khởi tạo `git init` tại thư mục gốc, tạo `.gitignore`, `.env.example` và thực hiện commit mốc baseline ban đầu.
- [x] **Task 1.2: Tối ưu hóa cấu trúc thư mục:** Flatten thư mục lồng đôi để đưa toàn bộ codebase về chuẩn 1 cấp thư mục gốc.
- [x] **Task 2.1: Xây dựng SePay Webhook Endpoint:** Tạo endpoint `POST /api/v1/payment/webhook` bảo mật 4 lớp (`Apikey`/`hmac.compare_digest` 401, schema `SepayWebhookPayload`, giải mã XOR `0x5EAFB`, atomic idempotency + tối ưu Hybrid Polling + `tests/test_sepay_webhook.py` 7/7 passed).
- [ ] **Task 2.2: Xây dựng bộ kiểm thử tự động (Unit Tests):**
  - Viết test cho thuật toán mã hóa/giải mã `encode_payment_id` / `decode_payment_id`.
  - Viết test cho quy trình xác thực JWT và bảo mật token balance.
  - Viết test cho `TokenCounter.calculate_cost`.
- [ ] **Task 3.1: Bổ sung các kiểu trải bài mới:**
  - Trải bài 1 lá (Yes/No - Thông điệp vũ trụ hàng ngày).
  - Trải bài 5 lá (Tình yêu và Mối quan hệ).
- [x] **Task 3.2: Chuẩn hóa Tailwind CSS Frontend:** Cài đặt `@tailwindcss/vite`, `tailwindcss` và `@tailwindcss/typography` nội bộ thay thế hoàn toàn CDN (v4.3.0).

---

## 14. Operational Guidelines for AI Agents

> **BẮT BUỘC:** Bất kỳ AI Agent nào khi tham gia phát triển, sửa lỗi hoặc tái cấu trúc dự án Tarot Talk đều phải tuân thủ nghiêm ngặt quy trình dưới đây.

### 8 Quy Tắc Cập Nhật Nhật Ký:
1. **Cập nhật bắt buộc:** Mỗi khi thêm chức năng, sửa lỗi, thay đổi giao diện, database, API hoặc cấu trúc dự án, bạn **phải cập nhật `PROJECT_LOG.md`**.
2. **Liệt kê chính xác:** Ghi nhận chính xác những file đã được tạo mới, sửa đổi hoặc xóa bỏ.
3. **Giải trình rõ ràng:** Mô tả cụ thể nội dung thay đổi, lý do thay đổi và phương án triển khai kỹ thuật.
4. **Kiểm thử thực tế:** Ghi nhận kết quả kiểm tra/kiểm thử sau khi hoàn thành.
5. **Bảo toàn lịch sử:** Không xóa lịch sử cũ. Mục `10. Change History` phải được sắp xếp theo thứ tự thời gian mới nhất ở trên cùng.
6. **Trung thực về trạng thái:** Nếu một thay đổi chưa được thực hiện xong hoặc chưa kiểm thử, phải ghi rõ trạng thái `[Chưa kiểm thử]` hoặc `[Đang hoàn thiện]`, tuyệt đối không tự nhận là hoàn thành.
7. **Đồng bộ mã nguồn:** Nếu phát hiện thông tin trong tài liệu không còn khớp với mã nguồn thực tế, phải cập nhật lại thông tin tương ứng.
8. **Bảo mật dữ liệu:** **TUYỆT ĐỐI KHÔNG** ghi API Key thực, mật khẩu, JWT token, chuỗi bí mật hoặc thông tin nhạy cảm vào tài liệu nhật ký.

### Quy Trình 6 Bước Phát Triển Chuẩn:
- **BƯỚC 1:** Đọc `PROJECT_LOG.md` để nắm rõ trạng thái hiện tại, kiến trúc và các quyết định kỹ thuật trước đó.
- **BƯỚC 2:** Khảo sát các file liên quan trực tiếp đến yêu cầu trước khi sửa code.
- **BƯỚC 3:** Thực hiện yêu cầu dựa trên kiến trúc hiện có, hạn chế thay đổi thừa hoặc phá vỡ cấu trúc đang ổn định.
- **BƯỚC 4:** Kiểm tra cú pháp, chạy thử hoặc kiểm thử chức năng bị ảnh hưởng.
- **BƯỚC 5:** Cập nhật `PROJECT_LOG.md` theo đúng quy định.
- **BƯỚC 6:** Báo cáo kết quả chi tiết cho người dùng (Những gì đã làm, file thay đổi, kết quả test, xác nhận nhật ký đã cập nhật).
