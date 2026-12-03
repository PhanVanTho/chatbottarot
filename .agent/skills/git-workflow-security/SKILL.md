---
name: git-workflow-security
description: Chuẩn mực quản trị Git an toàn cho Tarot Talk — quy tắc nhánh PhanVanTho_webtarot, bảo mật tuyệt đối chống rò rỉ .env/database/keystore và quy chuẩn commit.
---

# SKILL: Git Workflow & Zero-Secret Security (Tarot Talk)

## 1. Skill Overview
Skill này thiết lập quy chuẩn vận hành Git nghiêm ngặt cho toàn bộ dự án **Tarot Talk** (`d:\ChatbotTarot`), đảm bảo mọi thao tác lưu trữ phiên bản, gộp nhánh và đồng bộ mã nguồn lên GitHub luôn an toàn tuyệt đối, không bao giờ để lộ thông tin nhạy cảm (*Zero-Secret Policy*), giữ lịch sử commit sạch sẽ và đồng bộ tức thời với bộ nhớ dự án `PROJECT_LOG.md`.

---

## 2. When to Use This Skill
- Trước và trong khi thực hiện `git add`, `git commit`, `git push` cho bất kỳ thay đổi nào ở Backend (`app/`), Web Frontend (`frontend/`), Native Android/Capacitor (`frontend/android/`), hoặc React Native (`mobile/`).
- Khi cấu hình hoặc kiểm tra `.gitignore` cho các tệp môi trường, database SQLite, hoặc chứng chỉ ký ứng dụng Android/iOS.
- Khi vô tình phát hiện tệp bí mật hoặc file build tạm đang được Git theo dõi (tracked).
- Khi cần phân tách nhánh phát triển tính năng mới hoặc ghi nhật ký thay đổi vào `PROJECT_LOG.md`.

---

## 3. Core Principles & Security Rules

### 3.1 Chính Sách Bảo Mật Tuyệt Đối (Zero-Secret Blacklist)
**TUYỆT ĐỐI KHÔNG** stage, commit hoặc push các nhóm tệp tin sau lên Git repository (kể cả trên nhánh cá nhân hay nhánh thử nghiệm):
1. **Biến môi trường & Khóa bí mật (Secrets):**
   - `.env`, `.env.local`, `.env.production`, `.env.*.local` (chứa `SECRET_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `SEPAY_API_KEY`, `GOOGLE_CLIENT_SECRET`, IP LAN cá nhân).
   - Chỉ được phép commit tệp mẫu đã xóa toàn bộ giá trị thật: `.env.example`, `frontend/.env.example`.
2. **Cơ sở dữ liệu & Dữ liệu người dùng thực tế:**
   - `*.db`, `*.db-wal`, `*.db-shm`, `*.sqlite`, `*.sqlite3` (như `database.db`, `tarot.db` chứa thông tin tài khoản, token balance, lịch sử giao dịch SePay).
3. **Chứng chỉ ký App Mobile (Keystores & Provisioning):**
   - `*.jks`, `*.keystore`, `*.p12`, `*.mobileprovision`, `google-services.json`, `GoogleService-Info.plist`.
4. **Thư mục phụ thuộc, Môi trường ảo & Build Artifacts nặng:**
   - `node_modules/`, `.venv/`, `venv/`, `__pycache__/`, `*.pyc`.
   - `frontend/dist/`, `frontend/dist-ssr/`, `frontend/android/app/build/`, `frontend/android/.gradle/`.
   - `mobile/.expo/`, `mobile/android/app/build/`, `mobile/ios/build/`.

### 3.2 Quy Trình Kiểm Toán Trước Khi Commit (Pre-Commit Audit)
- Không bao giờ chạy `git add .` hoặc `git add -A` một cách mù quáng khi chưa kiểm tra danh sách thay đổi.
- Bắt buộc thực hiện tuần tự:
  1. Chạy `git status` để rà soát toàn bộ tệp `modified` và `untracked`.
  2. Chạy `git diff --cached --name-only` sau khi stage để xác nhận danh sách tệp chuẩn bị commit không chứa bất kỳ tệp nào trong danh sách đen.
  3. Nếu phát hiện tệp nhạy cảm đã lỡ bị Git theo dõi từ trước, lập tức gỡ khỏi Git index bằng `git rm --cached <file>` mà không làm mất tệp trên ổ cứng cục bộ, đồng thời bổ sung quy tắc chặn vào `.gitignore`.

### 3.3 Quản Lý Nhánh & Conventional Commits
- **Nhánh làm việc chuẩn của dự án:** `PhanVanTho_webtarot`. Mọi thay đổi phát triển hoặc tạo nhánh tính năng mới (`feat/...`, `fix/...`) đều phải xuất phát từ và đồng bộ đúng với nhánh `PhanVanTho_webtarot` (trừ khi người dùng chỉ định rõ nhánh khác).
- **Cấu trúc Commit Message chuẩn Conventional Commits:**
  ```text
  <type>(<scope>): <mô tả ngắn gọn bằng tiếng Anh hoặc không dấu rõ nghĩa> [(version)]
  ```
  - `<type>` hợp lệ:
    - `feat`: Thêm tính năng mới (`feat(mobile): ...`, `feat(auth): ...`).
    - `fix`: Sửa lỗi (`fix(vite): ...`, `fix(portal): ...`).
    - `docs`: Cập nhật tài liệu, `PROJECT_LOG.md`, kỹ năng (`docs(log): ...`).
    - `refactor`: Tái cấu trúc mã nguồn không đổi hành vi.
    - `perf`: Tối ưu hiệu năng (GPU, SQLite WAL, bundle).
    - `test`: Bổ sung hoặc cập nhật bộ kiểm thử pytest/vitest.
    - `chore`: Cập nhật cấu hình build, `.gitignore`, dependencies.

### 3.4 Quy Tắc Đồng Bộ `PROJECT_LOG.md`
- Mọi commit tính năng, sửa lỗi quan trọng, nâng cấp giao diện hoặc thay đổi cấu hình hạ tầng (Capacitor, Expo, Ngrok, Auth, Payment) **bắt buộc** phải đi kèm cập nhật mục `10. Change History` trong `PROJECT_LOG.md` (theo thứ tự mới nhất lên trên cùng).
- Nếu có thêm/xóa thư mục hoặc file quan trọng ở cấp dự án, phải cập nhật đồng bộ cả mục `4. Project Structure` trong `PROJECT_LOG.md`.

### 3.5 Quy Chuẩn Quản Trị Đa Nhánh Song Song (Multi-Branch Governance)
Dự án **Tarot Talk** phát triển song song 3 nền tảng trên các nhánh chuyên biệt. Để tránh xung đột merge (*merge conflicts*) và bảo toàn mã nguồn đang ổn định giữa các nhánh, **bắt buộc** tuân thủ ranh giới thư mục theo từng nhánh:

| Nhánh Git | Phạm vi thư mục được phép chỉnh sửa | Thư mục **CẤM** chỉnh sửa / lẫn code |
| :--- | :--- | :--- |
| **`PhanVanTho_webtarot` / `PhanVanTho_web_ui`** | `frontend/`, `.agent/skills/`, `docs/`, `PROJECT_LOG.md` | Tuyệt đối không sửa `mobile/` hay `app/` |
| **`PhanVanTho_reactnative`** | `mobile/` (Android / Expo Go), `app/`, `chatbot/`, `.agent/skills/`, `PROJECT_LOG.md` | Không làm thay đổi hành vi/UI riêng của `frontend/` nếu không được yêu cầu |
| **`PhanVanTho_ios`** | Cấu hình & code iOS trong `mobile/` và phần Backend tương ứng (`app/`, `tests/`), `PROJECT_LOG.md` | Không tự ý sửa `frontend/` hoặc `run.bat` |

**Quy tắc kiểm soát trước khi commit & khi chuyển nhánh:**
1. **Bắt buộc chạy `git diff --name-only` (và `git diff --cached --name-only`) trước mỗi commit** để kiểm chứng mọi file thay đổi nằm đúng phạm vi thư mục của nhánh đang đứng, ngăn tuyệt đối việc sửa nhầm thư mục giữa các nhánh.
2. **Kiểm tra `git status` phải sạch (`nothing to commit, working tree clean`) trước khi `git checkout` chuyển nhánh**, không kéo theo file dở dang từ nhánh này sang nhánh khác.
3. **Khi mở rộng hoặc cập nhật `.gitignore`:** Đảm bảo chặn đồng bộ `.env*`, `*.db*`, `node_modules/`, `.expo/`, `*.keystore`, `*.jks`, `*.p8`, `*.p12`, `*.mobileprovision`, `*.ipa`, `*.apk`, `*.aab` trên mọi nhánh.

### 3.6 Cross-Platform Ambient UI & Asset Governance
Khi phát triển giao diện Ambient Mesh Gradient và Dynamic Card Backdrop trên cả Web và Mobile, áp dụng các quy tắc quản trị nhánh và tài nguyên sau:

1. **Phân tách nhánh Web vs. Mobile:**
   - **`PhanVanTho_web_ambient`** (tách từ `PhanVanTho_webtarot`): chỉ sửa `frontend/`, `Tarot_Deck/`, `.agent/`, `docs/`, `PROJECT_LOG.md`. **Cấm** đụng `mobile/` và `app/`.
   - **`PhanVanTho_mobile_ambient`** (tách từ `PhanVanTho_reactnative`): chỉ sửa `mobile/`, `Tarot_Deck/` (khi cherry-pick/sync), `.agent/`, `PROJECT_LOG.md`. **Cấm** đụng `frontend/`.
2. **Kiểm soát tài nguyên ảnh nền (`Tarot_Deck/backgrounds/`):**
   - Bắt buộc định dạng `.webp`, dung lượng tối đa **`<= 200 KB/ảnh`** (hoặc sử dụng URL CDN). **Cấm** commit ảnh `.png`/`.jpg` thô dung lượng lớn gây phình lịch sử `.git`.
3. **Pre-Commit Gate bắt buộc:**
   - Chạy `git diff --name-only` đối chiếu đúng whitelist thư mục theo nhánh đang đứng.
   - **Web:** `cd frontend && npx tsc --noEmit && npm run build` (0 lỗi TypeScript & Vite build).
   - **Mobile:** `cd mobile && npx tsc --noEmit && npx expo config --type public` (0 lỗi TypeScript & Expo config).
4. **Chiến lược Sync & Rollback:**
   - Dùng `git cherry-pick` cho metadata `Tarot_Deck/tarot-images.json` giữa nhánh Web và Mobile để đồng bộ schema không kéo nhầm code UI khác nền tảng.
   - Luôn tạo annotated tag mốc ổn định trước mỗi đợt nâng cấp UI lớn (ví dụ: `v4.3.0-web-ui-stable`) để rollback an toàn tức thì khi cần.

---

## 4. Concrete Code & CLI Patterns

### 4.1 Mẫu `.gitignore` Chuẩn Cho Tarot Talk (Root / Frontend / Mobile)
```gitignore
# Environments & Secrets
.env
.env.local
.env.production
.env.*.local
*.local

# Databases (SQLite + WAL files)
*.db
*.db-wal
*.db-shm
*.sqlite

# Mobile Keystores & Native Signing
*.jks
*.keystore
*.p8
*.p12
*.key
*.mobileprovision
google-services.json

# Dependencies & Caches
node_modules/
.venv/
__pycache__/
*.pyc
.pytest_cache/

# Build Outputs & Expo/Gradle Caches
dist/
dist-ssr/
.expo/
android/app/build/
android/.gradle/
```

### 4.2 Quy Trình Kiểm Toán & Commit An Toàn (PowerShell / Bash)
```powershell
# Bước 1: Kiểm tra nhánh hiện tại và toàn bộ file thay đổi
git branch --show-current
git status

# Bước 2: Rà soát xem có file nhạy cảm nào vô tình chuẩn bị được thêm không
git status --short | Select-String -Pattern "\.env($|\.)|\.db(-wal|-shm)?$|\.jks$|\.keystore$|node_modules|\.expo"

# Bước 3: Kiểm tra phạm vi thư mục đúng nhánh trước khi stage
git diff --name-only

# Bước 4: Stage có chọn lọc từng tệp hoặc thư mục an toàn
git add app/ frontend/utils/ PROJECT_LOG.md

# Bước 5: Kiểm toán danh sách file đã staged
git diff --cached --name-only

# Bước 6: Commit theo chuẩn Conventional Commits và Push đúng nhánh
git commit -m "feat(env): implement automatic multi-env API detection (v4.0.3)"
git push origin PhanVanTho_webtarot
```

### 4.3 Gỡ Bỏ File Nhạy Cảm Đã Lỡ Track (Không Xóa File Cục Bộ)
```powershell
# Khi phát hiện .env hoặc database.db đã từng được commit hoặc track nhầm:
git rm --cached .env
git rm --cached database.db database.db-wal database.db-shm
git rm -r --cached mobile/.expo

# Ghi vào .gitignore rồi commit việc gỡ bỏ:
git add .gitignore
git commit -m "chore(security): untrack sensitive env and database files"
```

### 4.4 Kiểm Tra Nhanh Không Có API Key Bị Hardcode Trong Staged Diff
```powershell
# Quét diff đang staged trước khi commit để phát hiện chuỗi key nguy hiểm
git diff --cached | Select-String -Pattern "AIzaSy|sk-[a-zA-Z0-9]{20,}|GOCSPX-|Apikey\s+[a-zA-Z0-9]+"
```

---

## 5. Common Pitfalls & Anti-Patterns to Avoid
1. **Dùng `git add .` khi đang thử nghiệm nhiều thứ cùng lúc:** Rất dễ kéo theo `database.db`, `.env.local` (chứa IP LAN hoặc API key), hoặc file log tạm vào commit.
2. **Dùng `git rm <file>` thiếu cờ `--cached`:** Sẽ xóa vĩnh viễn tệp `.env` hoặc `database.db` thực tế trên máy làm việc! Luôn phải dùng `--cached`.
3. **Dùng `git push --force` lên nhánh chung:** Có thể ghi đè mất lịch sử làm việc của đồng đội. Nếu bắt buộc cập nhật lịch sử nhánh cá nhân, chỉ cân nhắc `--force-with-lease` khi chắc chắn không ảnh hưởng người khác.
4. **Dùng `&&` trong Windows PowerShell 5.1:** PowerShell bản cũ không hỗ trợ `&&` để nối lệnh; hãy tách lệnh hoặc dùng dấu `;` kết hợp kiểm tra `$LASTEXITCODE`.
5. **Quên cập nhật `PROJECT_LOG.md`:** Khiến AI Agent ở các phiên sau mất ngữ cảnh về phiên bản mới nhất (`v4.x.x`) và các quyết định kiến trúc đã chốt.

---

## 6. Verification Checklist
- [ ] Đang đứng đúng nhánh theo mục tiêu (`PhanVanTho_webtarot`, `PhanVanTho_web_ui`, `PhanVanTho_web_ambient`, `PhanVanTho_reactnative`, `PhanVanTho_mobile_ambient`, hoặc `PhanVanTho_ios`).
- [ ] Đã chạy Pre-Commit Gate: `git diff --name-only` khớp whitelist thư mục của nhánh, không sửa nhầm giữa Web (`frontend/`) và Mobile (`mobile/`).
- [ ] Mọi ảnh nền mới trong `Tarot_Deck/backgrounds/` đúng định dạng `.webp` và `<= 200 KB/ảnh` (không có ảnh `.png`/`.jpg` thô cỡ lớn).
- [ ] Đã vượt qua build/typecheck theo nền tảng (`cd frontend && npx tsc --noEmit && npm run build` hoặc `cd mobile && npx tsc --noEmit && npx expo config --type public`).
- [ ] `git diff --cached --name-only` **không** chứa `.env`, `*.db`, `*.keystore`, `*.jks`, `*.p8`, `*.p12`, `*.mobileprovision`, `*.ipa`, `node_modules/`, `.expo/`, `frontend/dist/`.
- [ ] Đã kiểm tra diff không chứa API key thật (`AIzaSy...`, `sk-...`, `GOCSPX-...`, SePay Token).
- [ ] Commit message tuân thủ đúng chuẩn Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
- [ ] Mục `10. Change History` trong `PROJECT_LOG.md` đã được cập nhật đồng bộ trước khi push.
- [ ] Sau khi push, `git status` hiển thị trạng thái sạch (`working tree clean`) và đồng bộ với remote của nhánh đang làm việc.

