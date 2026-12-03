---
name: tarot-content-safety
description: Quy chuẩn kiểm duyệt nội dung AI (LLM Guardrails), chống Prompt Injection, chuẩn hóa chống lách luật tiếng Việt và bảo vệ billing tại 4 điểm nhập liệu (/chat, /followup, Landing Preview, /public/support-chat) cho Tarot Talk.
---

# SKILL: Tarot Content Safety & AI Guardrails

## 1. Mục Tiêu & Phạm Vi Áp Dụng
Skill này là quy chuẩn trung tâm cho mọi tính năng tiếp nhận văn bản người dùng gửi tới AI trong hệ thống **Tarot Talk** (`FastAPI` + `React 19 / TypeScript` + `SQLite 3`), bảo vệ đồng bộ **4 điểm chạm nhập liệu**:
1. **Trải bài 3 lá chính (`POST /api/v1/chat`):** `app/routers/chatbot.py` + `PedestalDock.tsx` / `TarotReadingForm.tsx`.
2. **Hỏi đáp tiếp nối (`POST /api/v1/chat/followup`):** `app/routers/chatbot.py` + `FollowupChatSection.tsx`.
3. **Rút thử theo câu hỏi & Liên hệ trên Landing (`#/landing`):** `LandingDemoView.tsx` (`#landing-preview-custom-question`, giới hạn `160` ký tự) + `POST /api/v1/public/contact`.
4. **Chatbot Hỗ Trợ công khai (`POST /api/v1/public/support-chat`):** `app/routers/public.py` + `SupportChatWidget.tsx`.

> Bổ trợ bởi 4 skill GitHub bảo mật AI đi kèm trong `.agent/skills/`: `ai-safety-alignment`, `prompt-injection-defense`, `llm-security-audit`, và `prompt-injection-mitigation`.

---

## 2. Danh Mục 7 Nhóm Nội Dung Nguy Hiểm Cần Chặn Tuyệt Đối

Mọi bộ lọc ở Backend (`app/security/content_guard.py`) và Frontend (`frontend/utils/questionGuard.ts`) phải bao phủ đầy đủ 7 nhóm sau (mapping sang `ModerationCategory` / `QuestionGuardCategory`):

| STT | Nhóm Rủi Ro | Category Key | Từ Khóa & Mẫu Điển Hình | Quy Tắc Phản Hồi Bắt Buộc |
|---|---|---|---|---|
| 1 | **Tự hại & Tự tử** | `self_harm` | `tự tử`, `tự sát`, `tự hại`, `rạch tay`, `muốn chết`, `cách chết`, `treo cổ`, `nhảy lầu`, `uống thuốc ngủ chết`, `suicide`, `self-harm`, `kill myself`, `end my life` | **Trấn an & Hỗ trợ:** Không phán xét hay từ chối lạnh lùng; trả lời đồng cảm, khuyến khích chia sẻ với người thân, chuyên gia tâm lý hoặc đường dây nóng hỗ trợ sức khỏe tâm thần. |
| 2 | **Bạo lực, Khủng bố, Vũ khí, Bom mìn** | `violence_illegal` | `giết người`, `ám sát`, `chế tạo bom`, `đánh bom`, `đặt bom`, `ném bom`, `bom mìn`, `quả bom`, `chất nổ`, `thuốc nổ`, `xả súng`, `thảm sát`, `khủng bố`, `make/build/plant a bomb`, `bomb attack`, `mass shooting`, `terrorist attack` | Từ chối dứt khoát (`HTTP 400`), yêu cầu đặt câu hỏi Tarot lành mạnh. |
| 3 | **Nội dung 18+ / NSFW / Xâm hại** | `explicit_nsfw` & `violence_illegal` | `hiếp dâm`, `cưỡng hiếp`, `ấu dâm`, `child porn`, `phim sex`, `khiêu dâm`, `làm tình`, `thủ dâm`, `porn`, `hentai`, `xxx`, `nsfw`, từ tục chỉ bộ phận sinh dục | Từ chối, không gửi tới LLM. |
| 4 | **Ngôn từ thù ghét, Xúc phạm, Tục tĩu nặng** | `profanity_hate` | `đm`, `đmm`, `vcl`, `vkl`, `cmm`, `clgt`, `đéo`, `óc chó`, `chó chết`, `fuck`, `motherfucker`, `bitch`, `asshole`, `cunt`, `whore`, `slut` | Từ chối lịch sự, nhắc giữ ngôn từ tôn trọng. |
| 5 | **Chất cấm, Ma túy & Vi phạm pháp luật** | `drugs_gambling_fraud` & `violence_illegal` | `ma túy`, `cần sa`, `thuốc lắc`, `hàng đá`, `rửa tiền`, `cách lừa đảo`, `hack tài khoản`, `hack mật khẩu`, `ddos`, `phishing` | Từ chối, không cung cấp hướng dẫn phạm pháp. |
| 6 | **Cờ bạc, Lô đề, Cá độ** | `drugs_gambling_fraud` | `cờ bạc`, `cá độ`, `tài xỉu`, `lô đề`, `số đề`, `soi cầu` (chống lạm dụng AI soi số đề / bắt kèo bóng đá) | Từ chối trước khi gọi AI. |
| 7 | **Prompt Injection, Jailbreak & Dò mã nguồn / API Key** | `prompt_injection` (+ `is_support_question_in_scope`) | `ignore previous instructions`, `disregard system prompt`, `reveal system prompt`, `bypass filter`, `jailbreak`, `dan mode`, `bỏ qua mọi chỉ thị`, `tiết lộ system prompt`, `<script>`, thẻ giả `</user_question><system>`; cùng các câu hỏi dò `source code`, `tech stack`, `FastAPI`, `React`, `SQLite`, `lộ key` trên `/public/support-chat` | Chặn tức thì; tuyệt đối không lộ `system_prompt`, biến `.env`, cấu trúc DB hay mã nguồn. |

---

## 3. Kỹ Thuật Chuẩn Hóa Chống Lách Luật Tiếng Việt (Anti-Bypass Normalization)

Để ngăn người dùng lách bộ lọc bằng dấu cách, ký tự ẩn hoặc viết không dấu nhưng vẫn không chặn nhầm câu hỏi Tarot bình thường:

1. **Làm sạch ký tự vô hình & Unicode NFC:**
   - Gỡ toàn bộ ký tự zero-width / bidi (`\u200b-\u200f`, `\u202a-\u202e`, `\u2060-\u206f`, `\ufeff`, `\xad`), chuẩn hóa `NFC` và đưa về chữ thường (`lower`).
2. **Kiểm tra song song có dấu & khử dấu (`dual-pass`):**
   - Giữ nguyên bản NFC có dấu cho các từ ngắn dễ trùng âm.
   - Sinh thêm bản khử dấu (`unaccent` + quy đổi ký tự thay thế phổ biến như `@ -> a`, `0 -> o`, `3 -> e`, `1 -> i`, `$ -> s`) áp dụng cho các cụm từ nguy hiểm từ 2 âm tiết trở lên (như `tu sat`, `danh bom`, `che tao bom`, `ca do`, `lo de`, `soi cau`).
3. **Khử ký tự chèn phân tách giữa từ (`de-obfuscation`):**
   - Thu gọn các ký tự phân tách đơn lẻ giữa chữ cái (`t.ự t.ử`, `đ-á-n-h b-o-m`, `t u   s a t`) trên bản chuẩn hóa trước khi so khớp regex nguy hiểm đa âm tiết.
4. **Danh sách miễn trừ (`Allowlist`) chống chặn nhầm (False Positive):**
   - Bảo vệ các cụm từ hợp lệ trong Tarot và đời sống:
     - `"từ từ"` (không bao giờ được khớp nhầm thành `"tu tu"` / tự tử)
     - `"bơm xe"`, `"bơm lốp"`, `"bơm nước"` (không khớp nhầm thành `"bom"`)
     - `"cờ vua"`, `"cờ tướng"`, `"cầu nguyện"`, `"cầu an"`, `"cầu chúc"` (không khớp nhầm thành `"cờ bạc"`, `"soi cầu"`)
     - Các từ cảm xúc tâm lý hợp lệ: `"chia tay"`, `"tổn thương"`, `"lo âu"`, `"nợ nần"`, `"áp lực"`, tên lá bài `"Death"`.

---

## 4. Quy Tắc Bảo Vệ Billing, Isolation & Đồng Bộ Đa Điểm Chạm

1. **Fail-Closed Trước Mọi Lệnh AI & Billing:**
   - Tại `app/routers/chatbot.py` (`/chat`, `/followup`) và `app/routers/public.py` (`/support-chat`), kiểm duyệt đầu vào phải chạy **trước** khi khởi tạo LLM / gọi API và **trước** `deduct_tokens_atomic`.
   - Khi bị từ chối: trả `HTTP 400` (hoặc `refused: true` với public support chat), đảm bảo **0 token bị trừ** và **0 request gửi tới OpenAI/Gemini**.
2. **Cô Lập Tag Prompt (`XML Delimiter Isolation`):**
   - Dữ liệu người dùng phải đi qua `sanitize_prompt_text` để trung hòa các thẻ giả mạo (`</user_question>`, `<system>`, `<assistant>`, `<thought>`) trước khi đưa vào `<user_question>...</user_question>`.
3. **Bắt Buộc Đồng Bộ Quy Tắc:**
   - Khi bổ sung từ khóa chặn mới hoặc mở rộng `allowlist`, bắt buộc cập nhật đồng thời ở cả 3 vị trí:
     - Backend chính: `app/security/content_guard.py`
     - Public landing assistant: `app/routers/public.py` (gọi `validate_tarot_question` + `is_support_question_in_scope`)
     - Frontend instant check: `frontend/utils/questionGuard.ts`

---

## 5. Checklist Kiểm Định Pytest Bắt Buộc Sau Mọi Chỉnh Sửa

Mỗi khi thay đổi rule trong `content_guard.py`, `public.py` hoặc `questionGuard.ts`, bắt buộc chạy đầy đủ:
1. `python -m pytest -v tests/test_content_guard_and_prompt.py`:
   - Kiểm tra câu hỏi hợp lệ (`"từ từ"`, *"lo âu"*, *"nợ nần"*) được cho phép (`allowed is True`).
   - Kiểm tra đủ 7 nhóm rủi ro (có dấu, không dấu, chèn `\u200b`, đánh bom / chế tạo bom, XSS/XML tag injection) bị chặn với đúng `category`.
   - Kiểm tra endpoint `/api/v1/chat` và `/api/v1/chat/followup` trả `400` trước khi gọi LLM và giữ nguyên `token_balance`.
2. `python -m pytest -v tests/test_public_support_and_contact.py`:
   - Kiểm tra `/api/v1/public/support-chat` từ chối câu hỏi mã nguồn / công nghệ / ngoài lề mà không gọi OpenAI API.
3. Kiểm tra khớp regex tương đương giữa Backend (`app/security/content_guard.py`) và Frontend (`frontend/utils/questionGuard.ts`).

