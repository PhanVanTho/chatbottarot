---
name: tarot-policy-service-pro
description: Quy chuẩn thiết kế, nội dung pháp lý và UX chuyển đổi cho các trang Chính Sách (PolicyPage, PolicyModal, legalContent) và trang Dịch Vụ (PaymentView, PackageCard, ProfileView, HistoryView, DailyCardView) của Tarot Talk chuẩn Mystic Dark & Celestial Ivory, song ngữ VI/EN và GDPR/OAuth compliance.
---

# SKILL: Tarot Policy & Service Pages Pro

## 1. Phạm Vi Áp Dụng
Áp dụng khi thiết kế, tái cấu trúc hoặc nâng cấp:
- **Nhóm Trang Chính Sách (`Legal & Trust`):** `PolicyPage.tsx`, `PolicyModal.tsx`, `legalContent.ts`, `Footer.tsx`, endpoint `/api/v1/policies/*`.
- **Nhóm Trang Dịch Vụ (`Core Service Views`):** `PaymentView.tsx`, `PackageCard.tsx`, `PaymentInvoiceModal.tsx`, `PaymentReportModal.tsx`, `ProfileView.tsx`, `HistoryView.tsx`, `DailyCardView.tsx`.

> Kết hợp 4 skill GitHub bổ trợ trong `.agent/skills/`: `gdpr-compliant`, `legal-advisor`, `pricing-strategy`, `copywriting`.

---

## 2. Quy Chuẩn Trang Chính Sách (`PolicyPage` & `PolicyModal`)

1. **Loại Bỏ Double Header & Lệch Tông Màu:**
   - Trong `App.tsx`, khi `currentView === 'policy'`, ẩn thanh header phụ lặp lại (chỉ giữ 1 thanh điều hướng thống nhất của `PolicyPage` có nút mở Drawer `Menu` + nút quay lại thông minh theo ngữ cảnh: *"Quay Lại Trang Chủ"* nếu `!user` hoặc từ Landing, *"Quay Lại Trải Bài"* nếu từ 3D Dome).
   - Bỏ hoàn toàn gradient tím-hồng (`from-purple-600 to-pink-600`, `bg-clip-text` cầu vồng). Đồng bộ bảng màu **Mystic Dark** (`#07060d`, `#0e0c18`, `#d4af5a`, `#f2ede4`) và **Celestial Ivory** (`#f8f6f0`, `#fbf9f4`, `#1e1435`, `#b45309`).
2. **Cấu Trúc Văn Bản Chuẩn Stripe / Linear / OpenAI:**
   - **Khối Tóm Tắt Nhanh (TL;DR Summary Card)** ngay đầu mỗi chính sách (3 gạch đầu dòng ngắn gọn bằng ngôn ngữ dễ hiểu).
   - **Mục Lục Sticky Chuẩn Tiếng Việt:** Tạo slug ID bằng hàm chuẩn hóa NFD loại dấu tiếng Việt (`normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')`) để click TOC cuộn chính xác tới từng điều khoản.
   - **Độ rộng đọc lý tưởng:** `max-w-[68ch]` (khoảng `680px–720px`) với `font-sans` kích thước `15px–16px`, `leading-relaxed`.
   - **Self-Service Action Links:** Chèn nút mở thẳng **Hồ Sơ / Xóa Lịch Sử**, **Mục Liên Hệ & Khiếu Nại (`#landing-contact`)**, tránh dẫn tới tên tab cũ không tồn tại (*"Báo Cáo Sự Cố"*).
3. **Đồng Bộ Một Nguồn Chân Lý Pháp Lý (`Single Source of Truth`):**
   - `PolicyPage.tsx` (API `/policies/{slug}`) và `PolicyModal.tsx` (`legalContent.ts`) phải phản ánh đúng kiến trúc hiện hành: Google OAuth 2.0 scope tối thiểu, Bcrypt mật khẩu, Fernet AES-256 cho khóa hệ thống, BYOK lưu tạm `sessionStorage`, SePay VietQR 24/7, Kiểm duyệt an toàn nội dung 7 nhóm trước khi gọi LLM, và Chatbot hỗ trợ công khai không lưu lịch sử cá nhân.

---

## 3. Quy Chuẩn Các Trang Dịch Vụ (`Payment`, `Profile`, `History`, `Daily`)

1. **Dual-Theme Bắt Buộc 100% (`Mystic Dark` & `Celestial Ivory`):**
   - Tuyệt đối **cấm** hardcode `bg-white` hay `text-white` không kèm biến thể `dark:` / light token (lỗi nghiêm trọng hiện tại ở `PaymentView`, `PackageCard`, `ProfileView`).
   - Mọi card dùng bề mặt kính chuẩn (`bg-[#fbf9f4]/90 dark:bg-[#0e0c18]/85 border-[#e2d6bc] dark:border-white/10`), chữ chính `#1e1435` / `#f2ede4`, chữ phụ `#5e5374` / `#b4adc2`.
2. **Song Ngữ VI / EN & Kiểu Chữ Tiếng Việt Chuẩn:**
   - 100% nhãn, nút, modal, toast, trạng thái trống phải dùng từ điển `useLanguage()`.
   - Tiêu đề `font-serif` (`Lora`) tối đa `font-bold`, tuyệt đối không dùng `font-black italic uppercase` gây lệch dấu tiếng Việt.
3. **Trang Nạp Năng Lượng (`PaymentView` & `PackageCard` - chuẩn `pricing-strategy`):**
   - Hiển thị **Số dư Token hiện tại** & cam kết đối soát SePay VietQR tự động (`5–30s`, `0` phí ẩn) ở đầu trang.
   - Gắn nhãn trực quan gói **Phổ Biến / Tiết Kiệm Nhất**, hiển thị ước tính số lượt trải bài 3 lá tương ứng/gói và đặt liên kết **Chính Sách Nạp & Hoàn Năng Lượng** ngay cạnh nút thanh toán để giảm ma sát do dự.
4. **Trang Hồ Sơ (`ProfileView` - chuẩn `gdpr-compliant`):**
   - Thay `promptInput` SweetAlert lạc tông bằng form inline / modal thiết kế chuẩn app; bổ sung khu vực **Quyền Dữ Liệu & Bảo Mật (GDPR)** gồm liên kết tới Chính Sách Bảo Mật, tải/xem lịch sử và hướng dẫn yêu cầu xóa tài khoản.
5. **Trang Lịch Sử (`HistoryView`) & Quẻ Ngày Mới (`DailyCardView`):**
   - Giữ vùng chạm `>= 44x44px`, `0px` tràn ngang trên `375px`, bỏ `backdrop-blur-2xl` nặng GPU trên container lớn.

