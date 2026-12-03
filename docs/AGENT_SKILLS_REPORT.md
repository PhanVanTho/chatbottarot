# Agent Skills Setup & Security Evaluation Report (Tarot Talk)

**Cập nhật lần cuối:** 2026-11-29  
**Nhánh hiện tại:** `PhanVanTho_fullstack`  
**Thư mục chuẩn:** `.agent/skills/` (được phản chiếu tự động qua Directory Junction `.agents/skills/`)

---

## 1. Tổng Quan (Overview)

Hệ thống Agent Skills trong workspace `d:\ChatbotTarot` được thiết kế để chuẩn hóa kiến trúc kỹ thuật, UI/UX đa nền tảng, kiểm duyệt nội dung AI (LLM Guardrails) và quy trình kiểm toán bảo mật DevSecOps cho Tarot Talk (**FastAPI + SQLite 3 WAL + React 19 + TypeScript + Vite + Tailwind CSS v4 + Docker + Nginx + Expo React Native**).

Trong đợt cập nhật tiếp theo ngày `2026-11-29`, hệ thống đã thẩm định và tích hợp thêm **4 skill GitHub chuyên về Pháp lý, GDPR, Bảng giá SaaS & Copywriting chuyển đổi** (`gdpr-compliant`, `legal-advisor`, `pricing-strategy`, `copywriting`) cùng skill quy chuẩn chuyên biệt **`tarot-policy-service-pro`** để chuẩn bị nâng cấp toàn bộ nhóm trang Chính sách & Dịch vụ Tarot Talk, nâng tổng số skill trong `.agent/skills/` lên **25 skills**.

*(Trước đó đã bổ sung `tarot-landing-pro`, 4 skill AI Safety từ GitHub `ai-safety-alignment`, `prompt-injection-defense`, `llm-security-audit`, `prompt-injection-mitigation` cùng `tarot-content-safety` lên 20 skills).*

---

## 2. Nguồn Repository GitHub Đã Tham Khảo & Thẩm Định

| Repository GitHub | Nội Dung Nổi Bật | Kết Quả Chọn Lọc & Tích Hợp |
|---|---|---|
| `omer-metin/skills-for-antigravity` | Bộ skill theo cấu trúc `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Tuyển chọn **`security-owasp`**, **`docker-containerization`**, **`ai-safety-alignment`**, **`prompt-injection-defense`**, **`llm-security-audit`**, **`pricing-strategy`** và **`copywriting`** (chỉ sao chép `.md` thuần, chuẩn hóa YAML frontmatter). |
| `github/awesome-copilot` | Bộ quy chuẩn kỹ thuật chuẩn Microsoft/CNIL về GDPR engineering | Tuyển chọn **`gdpr-compliant`** (quy chuẩn thu thập tối thiểu, DSAR export/delete, audit log & ẩn danh hóa PII). |
| `RedHatProductSecurity/prodsec-skills` | Quy chuẩn bảo mật sản phẩm LLM (`prompt-injection-mitigation`, checklist OWASP LLM03–LLM10) | Tuyển chọn **`prompt-injection-mitigation`** vào `.agent/skills/`, chuẩn hóa YAML attribution cho Tarot Talk. |
| `rmyndharis/antigravity-skills` | Thư viện skill Antigravity chuyên sâu về SAST, XSS, Secrets Management, Hardening & Legal | Tuyển chọn **`security-scanning-sast`**, **`secrets-management`** và **`legal-advisor`**, tinh gọn theo stack Python/React của dự án. |
| `trailofbits/skills` | Quy chuẩn phân tích bảo mật chuyên sâu (`insecure-defaults`, `fallback-secrets.md`, static analysis) | Tích hợp các quy tắc phát hiện *fail-open auth* và *hardcoded fallback secrets* trực tiếp vào `security-scanning-sast` và `secrets-management`. |
| `anthropics/skills` & `vercel-labs/agent-skills` | `frontend-design`, `web-design-guidelines`, `react-best-practices` (tải tại `.agent/ui-ux-skills/`) | Tham chiếu trực tiếp để chuẩn hóa skill **`tarot-landing-pro`** trong `.agent/skills/`. |

> **Cam kết an toàn:** Toàn bộ repository tải tạm trong `.tmp_github_skills/`, `.tmp_safety_skills/` và `.tmp_page_skills/` đều đã được rà soát thủ công (100% tài liệu cài vào `.agent/skills/` là file Markdown `.md`, bỏ qua mọi file ngoài `.md`) và đã xóa sạch thư mục tạm khỏi workspace.

---

## 3. Danh Sách Kỹ Năng Đã Cài Đặt (25 Skills)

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
| 11 | **`tarot-landing-pro`** | Landing Page / CRO | Workspace + `anthropics/skills` & `vercel-labs/agent-skills` | `SKILL.md` | Chuẩn Landing Page Tarot Talk, đồng bộ `AmbientCardBackdrop` 16:9, tách bundle `React.lazy`, no-emoji & WCAG |
| 12 | **`security-owasp`** | DevSecOps / Audit | `omer-metin/skills-for-antigravity` *(chuẩn hóa Tarot Talk)* | `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Kiểm toán OWASP Top 10 cho FastAPI/SQLite/React 19: IDOR, Broken Auth, SQLi, XSS, SSRF, File Upload, Rate Limit |
| 13 | **`security-scanning-sast`** | DevSecOps / SAST | `rmyndharis/antigravity-skills` + `trailofbits/skills` *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Quét tĩnh SAST tìm dangerous sinks Python/React, DOM XSS, weak crypto, fail-open auth & insecure defaults |
| 14 | **`secrets-management`** | DevSecOps / Secrets | `rmyndharis/antigravity-skills` + `trailofbits/skills` *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Quản trị bí mật, phát hiện fallback secret & quét rò rỉ OpenAI/Gemini/SePay/JWT/SMTP trong code, dist và lịch sử Git |
| 15 | **`docker-containerization`** | DevSecOps / Infra | `omer-metin/skills-for-antigravity` *(chuẩn hóa Tarot Talk)* | `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Gia cố Docker non-root, multi-stage build, `.dockerignore`, Nginx reverse proxy, Security Headers, SSE streaming & SQLite WAL volumes |
| 16 | **`ai-safety-alignment`** | **AI Safety / Guardrails** | `omer-metin/skills-for-antigravity` *(chuẩn hóa YAML)* | `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Guardrails đa lớp cho LLM: kiểm duyệt nội dung, chống jailbreak, PII, kiểm tra cả input & output, fail-closed |
| 17 | **`prompt-injection-defense`** | **AI Safety / Injection** | `omer-metin/skills-for-antigravity` *(chuẩn hóa YAML)* | `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Chống tấn công prompt injection trực tiếp/gián tiếp, delimiter escape, mã hóa payload & tách dữ liệu khỏi chỉ thị |
| 18 | **`llm-security-audit`** | **AI Safety / Audit** | `omer-metin/skills-for-antigravity` *(chuẩn hóa YAML)* | `SKILL.md` + `references/` (`patterns.md`, `sharp_edges.md`, `validations.md`) | Khung kiểm toán bảo mật LLM theo OWASP Top 10 for LLMs, threat modeling, red-teaming & NIST AI RMF |
| 19 | **`prompt-injection-mitigation`** | **AI Safety / Mitigation** | `RedHatProductSecurity/prodsec-skills` *(chuẩn hóa YAML)* | `SKILL.md` | Giảm thiểu rủi ro injection qua API gateway rate limit, runtime guardrails, giới hạn quyền model & checklist LLM03–LLM10 |
| 20 | **`tarot-content-safety`** | **AI Safety / Tarot Talk Core** | Workspace Custom *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Quy chuẩn 7 nhóm rủi ro cần chặn, chống lách luật tiếng Việt (NFC/unaccent/allowlist), bảo vệ 4 điểm chạm (`/chat`, `/followup`, Landing Preview, `/public/support-chat`) & zero-billing trước khi gọi LLM |
| 21 | **`gdpr-compliant`** | **Privacy & Compliance** | `github/awesome-copilot` *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Quy chuẩn bảo vệ dữ liệu GDPR (Articles 5, 25, 32, 33, 35), data minimization, DSAR export/delete & audit log |
| 22 | **`legal-advisor`** | **Legal & Policies** | `rmyndharis/antigravity-skills` *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Soạn thảo Terms of Service, Privacy Policy, Disclaimer, Refund Policy và thông báo cookie/OAuth minh bạch |
| 23 | **`pricing-strategy`** | **SaaS Monetization** | `omer-metin/skills-for-antigravity` *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Thiết kế cấu trúc gói Năng Lượng/Token rõ giá trị, anchor gói khuyên dùng, giảm ma sát thanh toán VietQR |
| 24 | **`copywriting`** | **Conversion Copy** | `omer-metin/skills-for-antigravity` *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Microcopy minh bạch (What/Why/How), CTA thuyết phục không phóng đại và đồng bộ giọng văn thương hiệu |
| 25 | **`tarot-policy-service-pro`** | **Policy & Service UX Core** | Workspace Custom *(chuẩn hóa Tarot Talk)* | `SKILL.md` | Quy chuẩn thiết kế nhóm trang Chính sách (`PolicyPage`, `PolicyModal`, `legalContent`) & Dịch vụ (`PaymentView`, `PackageCard`, `ProfileView`, `HistoryView`, `DailyCardView`) chuẩn Dual-Theme VI/EN |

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

- **Kiểm tra YAML Frontmatter (`yaml.safe_load`):** `25/25` file `.agent/skills/*/SKILL.md` đạt chuẩn YAML hợp lệ (`BAD: []`), trường `name` khớp chính xác 100% với tên thư mục và có `description` đầy đủ.
- **Kiểm tra Directory Junction (`.agents/skills/`):** Đồng bộ chính xác `25/25` thư mục skill (`JUNCTION: True`), không có tệp ngoài Markdown (`NON_MD: []`).
- **Dọn dẹp thư mục tạm:** Đã xóa hoàn toàn `.tmp_github_skills/`, `.tmp_safety_skills/` và `.tmp_page_skills/` (`TMP_EXISTS=False`).
- **Tuân thủ phạm vi (Giai đoạn cài đặt Skill & Lập kế hoạch):** Không chỉnh sửa mã nguồn ứng dụng (`app/`, `frontend/`, `mobile/`, `tests/`) trong đợt chuẩn hóa bộ skill Chính sách & Dịch vụ này.

---

## 6. Định Hướng Sử Dụng Tiếp Theo

1. **Nâng cấp Nhóm Trang Chính Sách (`PolicyPage`, `PolicyModal`, `legalContent`):** Áp dụng `tarot-policy-service-pro`, `gdpr-compliant` và `legal-advisor` để loại bỏ Double Header trong `App.tsx`, đồng bộ bảng màu Mystic Dark / Celestial Ivory, thêm khối TL;DR đầu trang, sửa slug TOC NFD cho tiếng Việt và cập nhật nội dung BYOK `sessionStorage` + AI Guardrails 7 nhóm.
2. **Nâng cấp Nhóm Trang Dịch Vụ (`PaymentView`, `PackageCard`, `ProfileView`, `HistoryView`, `DailyCardView`):** Áp dụng `pricing-strategy`, `copywriting` và `tarot-policy-service-pro` để khắc phục lỗi tương phản Light Mode (`text-white` / `bg-white`), bổ sung song ngữ EN, nhãn gói khuyến dùng/số lượt trải bài ước tính, hiển thị số dư Token hiện tại và nút liên kết nhanh Chính sách Bảo mật / Hoàn Token / Xóa dữ liệu.
3. **Kiểm Toán Bảo Mật & Triển Khai:** Trước khi đẩy production, chạy kiểm tra qua `tarot-content-safety`, `secrets-management`, `security-scanning-sast`, `security-owasp` và `pytest`.
