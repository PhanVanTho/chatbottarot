---
name: security-scanning-sast
description: "Static Application Security Testing (SAST), insecure-defaults detection, and XSS/Injection sink auditing for Tarot Talk (Python/FastAPI + SQLite 3 + React 19/TypeScript). Use when scanning source code before deploy for dangerous sinks, weak cryptography, fail-open auth, and dependency vulnerabilities."
---

# Static Security Analysis (SAST) & Insecure Defaults Scanner

> **Nguồn gốc (Source):** Kết hợp `rmyndharis/antigravity-skills` (`skills/security-scanning-security-sast`, `skills/frontend-mobile-security-xss-scan`) và nguyên lý `trailofbits/skills` (`plugins/insecure-defaults`), tinh chỉnh cho stack Python FastAPI + SQLite + React 19 của Tarot Talk.

## Overview

Rà soát mã nguồn tĩnh (SAST) nhằm phát hiện lỗ hổng bảo mật ở cấp độ AST/pattern trước khi build hoặc deploy production: phát hiện dangerous sinks, fallback secrets, fail-open authentication, lỗ hổng XSS trong React, và lỗi phụ thuộc (dependency vulnerabilities).

---

## 1. Python / FastAPI SAST Patterns (Backend `app/`)

Quét và kiểm tra thủ công/tự động các nhóm nguy cơ cao:

| Nhóm Nguy Cơ | Pattern Nguy Hiểm Cần Phát Hiện | Cách Khắc Phục Chuẩn |
|---|---|---|
| **SQL Injection** | `execute(f"...")`, `execute("..." + var)`, `execute("..." % var)`, `.format()` trong câu SQL | Luôn dùng placeholder `?` (`execute("SELECT ... WHERE id = ?", (val,))`) |
| **Command / Code Injection** | `os.system(`, `subprocess.run(..., shell=True)`, `eval(`, `exec(`, `pickle.loads(`, `yaml.load(` (thiếu `SafeLoader`) | Tránh `shell=True`, dùng `yaml.safe_load`, `json.loads`, `ast.literal_eval` |
| **Fail-Open Auth / Webhook** | `if not SECRET: return True`, `except Exception: pass` quanh hàm verify JWT / SePay / OTP | Luôn raise `HTTPException(401/403/500)` hoặc return `False` khi thiếu secret hoặc lỗi verify |
| **Insecure Default Secrets** | `os.getenv("SECRET_KEY", "dev-secret")`, `"changeme"`, `"fallback-key"` | Bắt buộc fail-fast khi khởi động production nếu thiếu `SECRET_KEY` / `FERNET_KEY` |
| **Weak Cryptography / Random** | `random.randint`/`random.choice` cho OTP/token; `hashlib.md5`/`sha1` cho password; `verify=False` trong `httpx`/`requests` | Dùng `secrets` cho OTP/token, `bcrypt`/`argon2` cho password, luôn bật `verify=True` TLS |
| **Path Traversal** | `open(os.path.join(base, user_input))` không kiểm tra boundary | `Path(base, name).resolve().is_relative_to(Path(base).resolve())` |
| **Open Redirect / SSRF** | `RedirectResponse(url=next_url)` hoặc `httpx.get(user_url)` không validate host | Whitelist path nội bộ hoặc validate URL scheme + từ chối private/loopback IP |

---

## 2. React 19 / TypeScript SAST & DOM XSS Patterns (Frontend `frontend/`)

Quét toàn bộ `frontend/src/**/*.{ts,tsx}` cho các DOM XSS & client security sinks:

- **HTML / JS Execution Sinks:**
  - `dangerouslySetInnerHTML`
  - `eval(`, `new Function(`, `setTimeout("...")` (string argument)
  - `.innerHTML =`, `.outerHTML =`, `document.write(`
- **Dangerous URL Injection:**
  - `<a href={userOrAiUrl}>` hoặc `window.location.href = ...`: cần hàm kiểm tra protocol chỉ cho phép `http:`, `https:`, hoặc relative path `/...` (chặn `javascript:`, `data:`).
- **Markdown Rendering:**
  - Khi render phản hồi AI Tarot qua `react-markdown`, không bật `rehype-raw` hoặc custom plugin cho phép `<script>`, `<iframe>`, `onerror=`.
- **Sensitive Data in Browser Storage:**
  - Không lưu password, SMTP credential, AI provider secret key, hoặc admin secrets trong `localStorage` / `sessionStorage`. Chỉ lưu Access Token (với thời hạn ngắn) hoặc session cookie `HttpOnly` nếu có.
- **Open Window Tabnabbing:**
  - Mọi `<a target="_blank">` hoặc `window.open(..., '_blank')` nên đi kèm `rel="noopener noreferrer"`.

---

## 3. Lệnh Quét SAST Nhanh Tại Workspace (Local Scan Commands)

### Quét Regex Nhanh Không Cần Cài Tool Ngoài (Git Grep / Ripgrep)
```powershell
# 1. Tìm dangerous sinks trong Python Backend
rg -n "(shell=True|eval\(|exec\(|pickle\.loads|yaml\.load\(|verify\s*=\s*False|os\.system\()" app/

# 2. Tìm nghi ngờ SQL nối chuỗi trong Backend
rg -n "execute\(\s*f[\"']|execute\(.*(\+|%\s|\.\s*format\()" app/

# 3. Tìm fallback secret mặc định (Insecure Defaults)
rg -n "(getenv|environ\.get)\([^)]+,\s*[\"'][^\"']+[\"']\)" app/

# 4. Tìm DOM XSS sinks trong Frontend React/TS
rg -n "(dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write|eval\(|new Function\(|rehype-raw)" frontend/src/
```

### Quét Bằng Công Cụ Chuyên Dụng (Nếu Đã Cài Trong Môi Trường)
```bash
# Python SAST & Dependency Audit
bandit -r app/ -ll
pip-audit -r requirements.txt

# Semgrep (FastAPI + React + OWASP ruleset)
semgrep --config auto app/ frontend/src/

# Frontend Dependency Audit
cd frontend && npm audit --omit=dev
```

---

## 4. Nguyên Tắc Xử Lý Kết Quả (Triage Rules)

1. **Xác minh thực tế trước khi sửa (Zero False Positives):** Đọc tối thiểu 30 dòng ngữ cảnh xung quanh dòng match để kiểm tra dữ liệu đầu vào có thực sự đến từ user/untrusted source hay không.
2. **Phân loại mức độ ưu tiên:**
   - **P0 (Blocker trước deploy):** RCE, SQLi, Bypass Auth/Admin, Fail-open Webhook, Hardcoded Production Secret, Stored/Reflected XSS.
   - **P1 (Cần vá ngay):** Weak random cho OTP, thiếu rate limit ở auth/OTP, CORS wildcard + credentials, dependency CVE Critical/High có exploit path.
   - **P2 (Hardening):** Thiếu security header bổ sung, warning lint nội bộ không ảnh hưởng runtime.
3. **Regression Test:** Mỗi lỗi P0/P1 sau khi vá phải có unit/integration test (`pytest` hoặc Vitest) tái hiện kịch bản tấn công cũ để đảm bảo đã chặn hoàn toàn.

