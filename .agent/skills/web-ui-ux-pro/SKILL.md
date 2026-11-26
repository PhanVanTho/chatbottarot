---
name: web-ui-ux-pro
description: Quy chuẩn tối ưu toàn diện UI/UX Web & WebView cho Tarot Talk (React 19 + Vite + Tailwind CSS v4 nội bộ) trên Mobile Web (375px-430px) và PC Desktop (1024px-1920px).
---

# SKILL: Web UI/UX Pro (Tailwind v4 Nội Bộ, Mobile WebView & PC Desktop)

## 1. Skill Overview
Skill này quy chuẩn hóa quy trình thiết kế, tối ưu hiệu năng và xử lý bố cục thích ứng (**Responsive UI/UX**) dành riêng cho ứng dụng Web & Hybrid WebView tại thư mục `frontend/` của **Tarot Talk** (`React 19` + `TypeScript` + `Vite 6` + `Tailwind CSS v4`).

Mục tiêu cốt lõi là chuyển đổi giao diện từ `cdn.tailwindcss.com` sang **Tailwind CSS v4 build-time nội bộ**, mang lại trải nghiệm mượt mà không giật lag (*Zero CLS*, *60 FPS GPU compositing*), hiển thị sắc nét trên mọi trình duyệt di động (**Safari iOS**, **Chrome Android**, **Zalo/Facebook In-App WebView**) ở kích thước `375px–430px`, đồng thời mở rộng không gian thoáng đãng, cân đối cho **PC Desktop** và bảng quản trị **Admin CMS** (`1024px–1920px`) trên cả hai chủ đề **Mystic Dark** và **Celestial Ivory**.

---

## 2. When to Use This Skill
- Khi nâng cấp `frontend/index.html`, `frontend/vite.config.ts`, và `frontend/index.css` để loại bỏ `cdn.tailwindcss.com` sang `@tailwindcss/vite` + `@tailwindcss/typography`.
- Khi tối ưu giao diện trên Mobile Web & In-App WebView (Safari, Chrome, Zalo, Facebook): sửa lỗi thanh địa chỉ che nút (`100dvh`), lỗi cuộn kéo làm reload trình duyệt (`overscroll-behavior-y: contain`), độ trễ chạm 300ms (`touch-action: manipulation`), hoặc vỡ header thành nhiều dòng.
- Khi thiết kế và chuẩn hóa lưới hiển thị 78 lá bài Tarot (`Tarot_Deck/`), modal chi tiết, màn hình Luận giải 2 cột (*Destiny Showcase*), Quẻ Ngày Mới (`DailyCardView`), Lịch Sử (`HistoryView`), Nạp Năng Lượng (`PaymentView`) và Admin CMS (`AdminView`).
- Khi kiểm tra độ tương phản màu chữ/nền WCAG (`>= 4.5:1`), chuẩn hóa dấu tiếng Việt (`NFC`), và nghiệm thu đa màn hình tại 4 mốc chuẩn `375px`, `414px`, `768px`, `1440px`.

---

## 3. Core Architectural & Design Principles

### 3.1 Tailwind CSS v4 Nội Bộ (`@tailwindcss/vite` + `@tailwindcss/typography`)
1. **Loại bỏ hoàn toàn Tailwind CDN (`cdn.tailwindcss.com`):**
   - Bản CDN gây nhấp nháy giao diện (*FOUC*), tải runtime JS nặng (~300KB+), bị chặn hoặc chậm trên mạng 3G/4G di động và không hỗ trợ tree-shaking.
   - Thay thế bằng cài đặt build-time chính thức: `@tailwindcss/vite`, `tailwindcss`, và `@tailwindcss/typography`.
2. **Bảo toàn cơ chế Dark/Light Mode theo class `.dark`:**
   - Hệ thống đang lưu chủ đề tại `localStorage.getItem('tarot_theme')` và gắn class `.dark` hoặc `.light` lên `document.documentElement` (`<html>`).
   - Vì Tailwind CSS v4 mặc định dùng `prefers-color-scheme`, file CSS gốc **bắt buộc** khai báo chỉ thị:
     ```css
     @custom-variant dark (&:where(.dark, .dark *));
     ```
     để giữ nguyên 100% hành vi chuyển đổi **Mystic Dark** (`dark:`) và **Celestial Ivory** (`light`).
3. **Khai báo Design Tokens qua `@theme`:**
   - Định nghĩa trực tiếp `font-serif` (`Lora`, `Playfair Display`, `serif`) và bảng màu `celestial` (`#f8f6f0`, `#ffffff`, `#e8dcc6`, `#1e1435`, `#5e5374`) trong `@theme` của `frontend/index.css` để toàn bộ utility class như `text-celestial-text`, `bg-celestial-bg`, `font-serif` hoạt động đồng bộ mà không cần script inline ở `index.html`.

### 3.2 Quy Chuẩn Mobile Web & In-App WebView (Safari, Chrome, Zalo, Facebook)
1. **Dynamic Viewport Height (`100dvh` thay `100vh`):**
   - Trên Safari iOS và Zalo/Facebook In-App Browser, thanh công cụ động khiến `100vh` cao hơn vùng nhìn thấy thực tế, làm thanh nhập liệu hoặc nút CTA dưới đáy bị che mất.
   - Mọi khung layout gốc (`App.tsx`) và modal toàn màn hình bắt buộc dùng `h-[100dvh]` / `min-h-[100dvh]` (kèm fallback `h-screen` nếu cần).
2. **Kiểm Soát Cuộn & Cảm Ứng (`overscroll-behavior-y` & `touch-action`):**
   - Đặt `overscroll-behavior-y: contain` cho `html, body` và các container cuộn độc lập để ngăn thao tác kéo trong Vòm cầu 3D hoặc Chat làm kích hoạt *pull-to-refresh* / hiệu ứng nảy trang của trình duyệt nhúng Zalo/Safari.
   - Đặt `touch-action: manipulation` cho `button, a, [role="button"]` để triệt tiêu độ trễ chạm `300ms` và tránh zoom nhầm khi chạm liên tiếp trên di động.
3. **Safe Area Insets (`env(safe-area-inset-*)`):**
   - Thẻ `<meta name="viewport">` tại `frontend/index.html` bắt buộc có `viewport-fit=cover`.
   - Header trên mobile tôn trọng `pt-[max(env(safe-area-inset-top),0.75rem)]`; Bottom Navigation và nút cố định dưới đáy dùng `pb-[max(env(safe-area-inset-bottom),0.5rem)]`; mọi trang cuộn bên trong `<main>` có `pb-28 md:pb-10` chống che khuất.
4. **Header 1 Hàng Gọn Gàng (`< 640px`):**
   - Header giữ trên **1 hàng duy nhất** (`flex items-center justify-between gap-2 min-w-0`), tiêu đề gắn `whitespace-nowrap truncate`, ẩn các subtitle trang trí dài dòng bằng `hidden sm:block` hoặc `hidden sm:inline` trên màn hình `< 640px`.
5. **Vùng Chạm Tối Thiểu `>= 44x44px` & Chống Tràn Ngang:**
   - Tất cả nút icon, nút đóng modal (`X`), tab điều hướng, nút chọn lá bài phải đạt tối thiểu `min-w-[44px] min-h-[44px]` (`w-11 h-11`).
   - Đặt `overflow-x: hidden` trên root và không dùng chiều rộng cố định vượt quá `375px` mà thiếu `max-w-full`.

### 3.3 Hiệu Năng Render & Zero CLS (Cumulative Layout Shift)
1. **Cố Định Tỷ Lệ 78 Lá Bài (`aspect-[7/12]`):**
   - Mọi thẻ ảnh bài Tarot (tải từ `Tarot_Deck/` hoặc `mat_sau.png`) bắt buộc bọc trong khung có tỷ lệ cố định `aspect-[7/12]` kèm **Skeleton placeholder** (nền tím/hổ phách nhấp nháy nhẹ) trong lúc chờ `onLoad`.
   - Ảnh dưới màn hình cuộn gắn `loading="lazy" decoding="async"`. Ảnh `mat_sau.png` được preload để tránh chớp trắng khi trải bài.
2. **GPU Compositing 60 FPS:**
   - Hoạt ảnh lật bài 3D, xoay vòm cầu, hover thẻ chỉ animate trên thuộc tính GPU (`transform`, `opacity`) với `will-change: transform` và `[backface-visibility:hidden]`. Tuyệt đối không animate `width`, `height`, `top`, `left`, `margin`.
   - Hỗ trợ `@media (prefers-reduced-motion: reduce)` để tắt animation nặng cho thiết bị yếu hoặc người dùng nhạy cảm chuyển động.

### 3.4 PC Desktop (`1024px–1920px`) & Bảng Quản Trị Admin CMS
1. **Bố Cục 2 Cột Rộng Thoáng & Sticky Reading:**
   - Khung nội dung chính giới hạn hợp lý ở `max-w-7xl mx-auto` để dòng chữ đọc luận giải không quá dài trên màn hình 2K/FHD (`1440px–1920px`).
   - Màn hình Luận giải (*Destiny Showcase*) chia 2 cột trên Desktop (`lg:grid-cols-12`): cột trái `lg:col-span-5 lg:sticky lg:top-6` giữ 3 lá bài + biểu đồ nguyên tố; cột phải `lg:col-span-7` hiển thị bài luận Markdown `prose` tối đa ~`65ch–75ch` dễ đọc.
2. **Bảng Dữ Liệu Admin CMS Chống Vỡ Khung:**
   - Mọi bảng quản trị (`Users`, `Packages`, `Payment Logs`, `Payment Reports`, `Chat Logs`) trong `AdminView.tsx` bắt buộc bọc trong container:
     ```tsx
     <div className="w-full overflow-x-auto rounded-2xl border ...">
       <table className="w-full min-w-[720px] text-left border-collapse">...</table>
     </div>
     ```
     để không bao giờ đẩy bung chiều rộng trang trên Tablet hoặc màn hình cửa sổ hẹp.
3. **Tương Phản WCAG Dual-Theme (Mystic Dark & Celestial Ivory) & Tiếng Việt Chuẩn:**
   - Đảm bảo mọi chữ nội dung, placeholder input, badge trạng thái và modal (kể cả modal báo sự cố, modal chính sách) có tỷ lệ tương phản tối thiểu `4.5:1` trên cả nền tối (`#0a0a0f` / `#13111c`) và nền sáng (`#f8f6f0` / `#ffffff`).
   - Văn bản tiếng Việt qua `.normalize('NFC')`; tiêu đề `font-serif` dùng `Lora` với độ đậm tối đa `font-bold` (tránh `font-black` làm lệch dấu tiếng Việt).

### 3.5 Ambient Mesh Gradient & Dynamic Card Backdrop Responsive Standards (PC & Mobile WebView)
1. **Hiệu Năng GPU Trên Mobile WebView (`375px–430px`) & PC (`1024px–1920px`):**
   - Sử dụng multi-layer `radial-gradient` cố định cho nền màu loang **Mystic Dark** & **Celestial Ivory**; **tuyệt đối không** áp dụng `filter: blur(...)` bán kính lớn trên container toàn màn hình đang cuộn vì gây drop FPS và nóng máy trên iOS/Android In-App WebView.
   - Hiệu ứng crossfade background lá bài khi người dùng chạm mở từng lá chỉ animate bằng `opacity` transition (`600–800ms`, `will-change: opacity`), đặt ảnh nền trong lớp `fixed inset-0 pointer-events-none z-0` tách biệt hoàn toàn khỏi luồng cuộn `100dvh` (`overscroll-behavior-y: contain`).
2. **Bảo Vệ Độ Tương Phản WCAG & Bố Cục 2 Nền Tảng:**
   - Mọi Card Backdrop bắt buộc có lớp phủ **scrim/vignette động theo theme** (tối sâu hơn ở *Mystic Dark* để giữ chữ trắng sáng rõ; dịu sáng có độ đục hợp lý ở *Celestial Ivory* để bảo toàn chữ tím than `#1e1435`) kết hợp `backdrop-blur-md` nhẹ trên thẻ bài và nút CTA để 3 ô bài, văn bản và icon luôn sắc nét.
   - **Mobile (`< 768px`):** 3 ô bài (**Quá khứ – Hiện trạng – Tương lai**) dùng tỷ lệ gọn `aspect-[7/12]`, `gap-2.5`, chừa đủ vùng chạm `>= 44x44px` để chạm mở từng lá dễ dàng mà không bấm nhầm; giữ nguyên Header `56px` 1 hàng và Bottom Nav `safe-bottom`.
   - **PC (`>= 1024px`):** Bố cục trung tâm `max-w-7xl` cân đối giữa vùng 3 ô bài nổi trên nền artwork lá bài (kiểu studio rộng thoáng) và dải bài quạt/cuộn bên dưới, không cắt mất đỉnh lá bài hoặc che nút hành động.

---

## 4. Concrete Code & CSS Patterns

### 4.1 Cấu Hình Tailwind CSS v4 Trong Vite (`vite.config.ts` & `index.css`)
```typescript
// frontend/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // ...giữ nguyên server proxy & allowedHosts hiện có
});
```

```css
/* frontend/index.css */
@import "tailwindcss";
@plugin "@tailwindcss/typography";

/* Giữ nguyên cơ chế bật/tắt class .dark trên <html> từ localStorage('tarot_theme') */
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-serif: "Lora", "Playfair Display", Georgia, serif;
  --font-display: "Outfit", "Inter", sans-serif;

  --color-celestial-bg: #f8f6f0;
  --color-celestial-card: #ffffff;
  --color-celestial-border: #e8dcc6;
  --color-celestial-text: #1e1435;
  --color-celestial-subtext: #5e5374;
}

@layer base {
  html,
  body {
    overscroll-behavior-y: contain;
    overflow-x: hidden;
    -webkit-tap-highlight-color: transparent;
  }

  button,
  a,
  [role="button"] {
    touch-action: manipulation;
  }
}
```

### 4.2 Root Layout `100dvh` & Header 1 Hàng Trên Mobile
```tsx
// App Shell chống che cắt trên Safari / Zalo / Facebook In-App WebView
<div className="flex flex-col md:flex-row h-[100dvh] bg-[#f8f6f0] dark:bg-[#0a0a0f] text-[#1e1435] dark:text-gray-100 overflow-hidden transition-colors duration-300">
  <Sidebar ... />
  <main className="flex-1 flex flex-col min-w-0 relative overflow-hidden pb-16 md:pb-0">
    {/* Header 1 hàng chuẩn Mobile (< 640px) */}
    <header className="shrink-0 flex items-center justify-between gap-2 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 border-b border-black/10 dark:border-white/10">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="font-serif font-bold text-base sm:text-lg whitespace-nowrap truncate">
          Tarot Talk
        </span>
        <span className="hidden sm:inline text-xs text-stone-500 dark:text-gray-400 whitespace-nowrap">
          Thấu Hiểu Vận Mệnh
        </span>
      </div>
      <button
        type="button"
        aria-label="Hành động nhanh"
        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl shrink-0"
      >
        ...
      </button>
    </header>
  </main>
</div>
```

### 4.3 Thẻ Bài Tarot `aspect-[7/12]` Zero-CLS & Skeleton
```tsx
export const TarotImageFrame: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const [loaded, setLoaded] = React.useState(false);

  return (
    <div className="relative w-full aspect-[7/12] rounded-2xl overflow-hidden bg-[#13111c] border border-amber-500/30">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-purple-950/60 via-[#1b162d] to-[#0a0a0f]"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 will-change-transform ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
```

### 4.4 Bảng Admin CMS Chống Tràn Ngang (`AdminView.tsx`)
```tsx
<div className="w-full overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10 bg-white dark:bg-[#13111c] shadow-sm">
  <table className="w-full min-w-[760px] text-sm text-left border-collapse">
    <thead className="bg-stone-100/80 dark:bg-white/5 text-stone-700 dark:text-gray-300 text-xs uppercase tracking-wider">
      <tr>
        <th className="px-4 py-3 whitespace-nowrap">Người dùng</th>
        <th className="px-4 py-3 whitespace-nowrap">Số dư Token</th>
        <th className="px-4 py-3 whitespace-nowrap text-right">Thao tác</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-stone-200/70 dark:divide-white/5">
      {/* rows */}
    </tbody>
  </table>
</div>
```

### 4.5 Ambient Mesh Gradient & Dynamic Card Backdrop Crossfade
```tsx
{/* Fixed GPU-friendly Backdrop Layer (Tách khỏi luồng cuộn 100dvh) */}
<div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
  {/* Multi-layer Ambient Mesh Gradient (Không dùng filter: blur() cỡ lớn khi cuộn) */}
  <div
    className="absolute inset-0 transition-opacity duration-700 bg-[radial-gradient(circle_at_18%_18%,rgba(147,51,234,0.22),transparent_48%),radial-gradient(circle_at_82%_22%,rgba(245,158,11,0.14),transparent_45%),radial-gradient(circle_at_50%_85%,rgba(236,72,153,0.14),transparent_52%)] dark:opacity-100 opacity-70"
  />

  {/* Dynamic Revealed Card Artwork Crossfade */}
  {activeBackdropUrl && (
    <img
      src={activeBackdropUrl}
      alt=""
      className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out will-change-[opacity] opacity-35 dark:opacity-30"
    />
  )}

  {/* Theme-Aware Scrim / Vignette bảo vệ tương phản WCAG */}
  <div className="absolute inset-0 bg-gradient-to-b from-[#f8f6f0]/80 via-[#f8f6f0]/65 to-[#f8f6f0]/90 dark:from-[#0a0a0f]/80 dark:via-[#0a0a0f]/60 dark:to-[#0a0a0f]/95" />
</div>
```

---

## 5. Best Practices
1. **Ưu tiên `min-w-0` trong Flex/Grid:** Mọi phần tử flex con chứa chữ dài (tên người dùng, email, mã đơn hàng SePay, câu hỏi seeker) cần đặt `min-w-0` + `truncate` hoặc `break-words` để tránh phá vỡ lưới trên màn hình `375px`.
2. **Tối ưu đọc Markdown dài (`prose`):** Sử dụng `prose dark:prose-invert prose-sm sm:prose-base max-w-none` cho phần luận giải AI để đảm bảo khoảng cách đoạn văn, danh sách bullet và heading rõ ràng trên cả hai theme.
3. **Tránh giật khung modal trên iOS Safari:** Khi mở `AuthModal`, `PolicyModal`, `PaymentReportModal`, đặt `max-h-[90dvh] overflow-y-auto overscroll-contain` cho nội dung modal để bàn phím ảo iOS không đẩy nút submit ra khỏi tầm nhìn.
4. **Hạn chế re-paint nền mờ quá lớn:** Giữ `backdrop-blur-md` ở các overlay nhỏ hoặc header cố định; tránh lồng nhiều lớp `blur-3xl` chuyển động đồng thời trên Mobile WebView để giữ 60 FPS ổn định.

---

## 6. Common Pitfalls & Anti-Patterns to Avoid
1. **Dùng `h-screen` (`100vh`) ở shell gốc trên Mobile Web:** Khi thanh URL của Safari/Zalo hiện lên, đáy màn hình bị đẩy xuống dưới ~60–100px khiến bottom nav hoặc nút gửi bị che khuất. Phải dùng `h-[100dvh]`.
2. **Quên `@custom-variant dark (&:where(.dark, .dark *));` khi chuyển sang Tailwind CSS v4:** Khi người dùng bấm nút chuyển giao diện Sáng/Tối (`tarot_theme`), toàn bộ class `dark:` sẽ không đổi theo class `.dark` trên `<html>`, dẫn đến kẹt màu chữ lẫn màu nền.
3. **Để bảng Admin hoặc khối `<pre>`/`<code>` không có `overflow-x-auto`:** Trên màn hình `375px–768px`, bảng kéo giãn toàn bộ viewport gây cuộn ngang cho cả trang.
4. **Dùng `w-*` / `h-*` không chuẩn hoặc thiếu `aspect-[7/12]` cho ảnh bài:** Làm chiều cao cột nhảy đột ngột khi 3 ảnh bài tải xong (*CLS cao*).
5. **Nút bấm nhỏ dưới `44x44px` hoặc sát mép đáy thiếu `env(safe-area-inset-bottom)`:** Gây khó bấm trên ngón tay cái và chạm nhầm thanh Home Indicator của iPhone / Gesture Bar của Android.

---

## 7. Security & Accessibility (a11y) Considerations
- **Tương phản WCAG AA (`>= 4.5:1`):** Kiểm tra kỹ màu chữ trong input, textarea và badge trên cả nền sáng **Celestial Ivory** (`#f8f6f0` / `#ffffff`) và nền tối **Mystic Dark** (`#0a0a0f` / `#13111c`) để chữ không bao giờ bị chìm vào nền.
- **Tôn trọng `prefers-reduced-motion`:** Tắt các hiệu ứng xoay/nhấp nháy không cần thiết khi hệ điều hành bật chế độ giảm chuyển động.
- **Khả năng truy cập bàn phím & Screen Reader:** Mọi nút icon chỉ có SVG phải có `aria-label` rõ nghĩa bằng ngôn ngữ đang chọn (`vi`/`en`), có `type="button"` nếu không phải nút submit form, và giữ focus ring rõ ràng (`focus-visible:ring-2 focus-visible:ring-purple-500`).
- **Sanitize Markdown đầu ra AI:** Giữ cấu hình `react-markdown` + `remark-gfm` không render raw HTML nguy hiểm từ response LLM.

---

## 8. Multi-Viewport Testing & Verification Guidelines

Trước khi kết thúc mỗi giai đoạn tối ưu UI/UX cho `frontend/`, bắt buộc kiểm tra đầy đủ bộ tiêu chí sau:

### 8.1 Checklist Kiểm Thử 4 Mốc Màn Hình Bắt Buộc
- [ ] **`375px` (iPhone SE / Mini — Mốc hẹp nhất):**
  - `document.documentElement.scrollWidth <= window.innerWidth` (0px tràn ngang ở mọi tab: Trải Bài, Quẻ Ngày Mới, Lịch Sử, Nạp Năng Lượng, Hồ Sơ, Chính Sách).
  - Header nằm gọn 1 hàng, không rớt chữ, không đè nút.
  - Mọi nút bấm, tab bottom nav, nút đóng modal có vùng chạm `>= 44x44px`.
- [ ] **`414px` (Mobile phổ biến — Android / iPhone Pro):**
  - Toàn bộ container dùng `h-[100dvh]` và cuộn mượt không kích hoạt pull-to-refresh ngoài ý muốn (`overscroll-behavior-y: contain`).
  - Các nút CTA cuối trang có đệm an toàn `pb-28` + `env(safe-area-inset-bottom)`, không bị Bottom Nav che khuất.
- [ ] **`768px` (iPad / Tablet dọc — Mốc chuyển breakpoint `md:`):**
  - Sidebar desktop xuất hiện cân đối hoặc chuyển tiếp gọn gàng, không tạo khoảng trống thừa.
  - Bảng trong Admin CMS cuộn ngang cục bộ trong `overflow-x-auto`, không làm vỡ layout chung.
- [ ] **`1440px` (PC Desktop chuẩn):**
  - Khung nội dung `max-w-7xl` cân đối; màn hình Luận giải 2 cột (`lg:sticky lg:top-6`) hoạt động ổn định.
  - Cả **Mystic Dark** và **Celestial Ivory** đều đạt tương phản rõ ràng, font `Lora` tiếng Việt chuẩn dấu NFC.

### 8.2 Kiểm Tra Build, Zero CDN & Ma Trận Playwright Bắt Buộc
- [ ] `frontend/index.html` không còn thẻ `<script src="https://cdn.tailwindcss.com...">`.
- [ ] Chạy `cd frontend && npx tsc --noEmit && npm run build` thành công với exit code `0`, file CSS đã được Vite bundle và minify hoàn chỉnh trong `frontend/dist/assets/*.css`.
- [ ] Chạy **Playwright Chromium** trên ma trận đầy đủ: **4 mốc** (`375x667`, `414x896`, `768x1024`, `1440x900`) × **2 theme** (*Mystic Dark* & *Celestial Ivory*) × **2 trạng thái** (*Chưa mở bài* & *Đã mở lá bài đổi backdrop*), xác nhận `scrollWidth === innerWidth` (`0px` tràn ngang) và độ rõ chữ trên nền động.

---

## 9. Tarot Talk Specific Integration Notes
- **Các file mục tiêu chính trong `frontend/`:**
  - Hạ tầng style & viewport: `frontend/index.html`, `frontend/index.css`, `frontend/vite.config.ts`, `frontend/package.json`.
  - Khung điều hướng & Auth: `frontend/App.tsx`, `frontend/components/Sidebar.tsx`, `frontend/components/Footer.tsx`, `frontend/components/AuthView.tsx`, `frontend/components/AuthModal.tsx`.
  - Trải bài & Luận giải: `frontend/components/ChatView.tsx`, `frontend/components/chat/CosmicHeroPortal.tsx`, `frontend/components/chat/TarotReadingForm.tsx`, `frontend/components/chat/TarotInterpretationResult.tsx`.
  - Các màn hình chức năng: `frontend/components/DailyCardView.tsx`, `frontend/components/HistoryView.tsx`, `frontend/components/PaymentView.tsx`, `frontend/components/payment/PaymentReportModal.tsx`, `frontend/components/ProfileView.tsx`, `frontend/components/AdminView.tsx`.
- **Tương thích Capacitor Android WebView:** Mọi nâng cấp Tailwind CSS v4 nội bộ và `100dvh` / `env(safe-area-inset-*)` đồng thời cải thiện hiệu năng offline khi chạy `npx cap sync android` cho `frontend/android/`.
- **Ranh giới nhánh Git:** Chỉ chỉnh sửa `frontend/` trên nhánh `PhanVanTho_webtarot` hoặc `PhanVanTho_web_ui`; tuyệt đối không đụng tới `mobile/` hoặc `app/` trên nhánh Web UI.

---

## 10. Reference Documentation
- Tailwind CSS v4 Vite Guide: https://tailwindcss.com/docs/installation/using-vite
- Tailwind CSS Typography Plugin: https://github.com/tailwindlabs/tailwindcss-typography
- MDN Viewport `dvh` & `overscroll-behavior`: https://developer.mozilla.org/en-US/docs/Web/CSS/overscroll-behavior
- Apple Human Interface Guidelines (Touch Targets & Safe Area): https://developer.apple.com/design/human-interface-guidelines/layout
- WCAG 2.1 Contrast Guidelines: https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html
