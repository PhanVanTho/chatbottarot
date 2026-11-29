---
name: tarot-landing-pro
description: Quy chuẩn thiết kế và nâng cấp Landing Page chuẩn studio cho Tarot Talk (React 19 + Tailwind CSS v4 + đồng bộ AmbientCardBackdrop 16:9 đa chủ đề Mystic Dark & Celestial Ivory). Kết hợp chuẩn thiết kế từ GitHub anthropics/skills (frontend-design), vercel-labs/agent-skills (web-design-guidelines) và ui-ux-pro-max.
---

# SKILL: Tarot Talk Landing Page Pro (GitHub Design Standards)

## 1. Bộ Skill GitHub Đã Tích Hợp Trong Workspace
- **Anthropic `frontend-design`** (`.agent/ui-ux-skills/anthropics-skills/skills/frontend-design/SKILL.md`): Định hướng thẩm mỹ studio riêng biệt, tránh mẫu AI đại trà ("AI slop"), ưu tiên nhịp typography (`Lora` serif kết hợp `Inter`), bố cục bất đối xứng, tiết chế hiệu ứng thừa và ngôn ngữ CTA chủ động.
- **Vercel Labs `web-design-guidelines` & `react-best-practices`** (`.agent/ui-ux-skills/vercel-agent-skills/skills/`): Chuẩn khả năng truy cập (WCAG, focus visible, `aria-*`), tối ưu render React 19 và tránh waterfall/layout shift.
- **UI/UX Agent Kit & Pro Max** (`.agent/ui-ux-skills/ux-ui-agent-skills/` & `.agent/ui-ux-skills/ui-ux-pro-max-skill/`): Bộ kiểm tra tĩnh `check_no_emoji.py`, `lint_native_select.py`, `lint_taste.py`.

---

## 2. Quy Chuẩn Đồng Bộ Nền Với Hệ Thống Chính (`AmbientCardBackdrop`)
Tuyệt đối **không** phủ nền màu đặc kín hoặc dùng `filter: blur(...)` bán kính lớn trên container đang cuộn ở trang Landing:
1. Container cuộn của `LandingDemoView` luôn dùng `bg-transparent` để hiển thị trực tiếp lớp nền chung của `App.tsx` (`.ambient-mesh-bg` + `<AmbientCardBackdrop variant="landing" />`).
2. **Đồng bộ tương tác lá bài <-> nền không gian:**
   - Khi người dùng cuộn qua từng phân khu hoặc chạm/lật 3 lá bài ở Hero / Preview (`The Magician`, `Wheel of Fortune`, `The Empress`, `The Chariot`, `Strength`, `Temperance`, `The World`, `The Star`), phát tín hiệu qua `onActiveCardChange(card)` để `AmbientCardBackdrop` crossfade (`opacity` 700ms GPU) đúng bức ảnh 16:9 WebP (`640w/1280w srcSet`) và lớp màu loang nguyên tố (`fire`, `water`, `air`, `earth`, `spirit`).
   - Giữ lớp scrim định hướng (`radial-gradient` + `linear-gradient` theo `Mystic Dark` / `Celestial Ivory`) để chữ và thẻ bài luôn đạt độ tương phản cao mà vẫn nhìn rõ chiều sâu nghệ thuật Rider-Waite.
3. **Bề mặt kính nhất quán:**
   - Sử dụng hệ thống thẻ kính mờ đồng nhất (`bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md` kèm hairline `border-[#e2d6bc]/80 dark:border-white/[0.1]`) và ranh giới phân khu dạng gradient mờ dần hai đầu thay vì vạch ngang cắt cứng.

---

## 3. Ràng Buộc Kỹ Thuật & Kiểm Định Trước Khi Bàn Giao
- **Không Emoji, không Em/En-dash (`—`, `–`), không `<select>` thuần:** Chạy `check_no_emoji.py` và `lint_native_select.py` đạt 0 lỗi.
- **Mobile-first & Safe Area:** Căn lề dưới `pb-20 sm:pb-10` để footer không bị widget Chatbot góc phải che khuất; chạm tối thiểu `>= 44px`.
- **Tôn trọng `prefers-reduced-motion`:** Toàn bộ animation chỉ dùng `transform` và `opacity`.
- **Build & Typecheck:** Bắt buộc chạy `tsc --noEmit` và `vite build` đạt mã thoát `0` sau lần sửa cuối.

