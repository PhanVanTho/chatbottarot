---
name: cross-platform-responsive-ui
description: Quy chuẩn thiết kế giao diện thích ứng đa thiết bị (PC Desktop, Mobile Web và React Native App) cho Tarot Talk theo ngôn ngữ Mystic Dark & Celestial Ivory.
---

# SKILL: Cross-Platform Responsive UI (PC Desktop, Mobile Web & React Native)

## 1. Skill Overview
Skill này quy chuẩn hóa hệ thống thiết kế (*Design System*) và bố cục thích ứng (*Responsive Architecture*) cho **Tarot Talk** trên cả 3 bề mặt: **PC Desktop Web**, **Mobile Web / Capacitor WebView** và **React Native App**. Tài liệu bảo đảm trải nghiệm thị giác huyền bí đồng nhất giữa hai giao diện *Mystic Dark* và *Celestial Ivory*, giữ văn bản tiếng Việt sắc nét chuẩn dấu, tương tác cảm ứng chuẩn xác và hoàn toàn tương thích với màn hình tai thỏ / Dynamic Island.

---

## 2. When to Use This Skill
- Khi xây dựng hoặc tinh chỉnh giao diện tại `frontend/components/` (Web/Capacitor) hoặc `mobile/src/` (React Native).
- Khi thiết kế màn hình Trải bài 3D, Vòm cầu 78 lá (`TarotReadingForm`), màn hình Luận giải (*Destiny Showcase* / `TarotInterpretationResult`), Quẻ Ngày Mới (`DailyCardView`), Thanh điều hướng (`Sidebar`), và Nạp Năng Lượng (`PaymentView`).
- Khi xử lý lỗi tràn ngang trên điện thoại, lỗi không cuộn được nội dung trong flex container, hoặc lỗi tách dấu tiếng Việt trên tiêu đề serif.
- Khi thực hiện kiểm thử đa kích thước màn hình từ điện thoại nhỏ (`375px`) đến màn hình desktop rộng (`1440px`).

---

## 3. Core Principles & Design Rules

### 3.1 Hệ Thống Màu Sắc & Typography Thống Nhất
Mọi component trên Web (Tailwind CSS) và React Native (StyleSheet / Design Tokens) phải dùng chung bảng màu chuẩn:

| Token | Mystic Dark (Mặc định) | Celestial Ivory (Light Mode) | Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `bgPrimary` | `#0a0a0f` | `#f8f6f0` | Nền chính toàn trang |
| `bgCard` | `#13111c` | `#ffffff` | Nền thẻ bài, panel luận giải, modal |
| `borderSubtle` | `rgba(168, 85, 247, 0.25)` | `#e8dcc6` | Viền card, vách ngăn nội dung |
| `accentGold` | `#f59e0b` | `#b45309` | Điểm nhấn vàng kim, viền lá bài chọn, tiêu đề nổi bật |
| `textPrimary` | `#f8fafc` | `#1e1435` | Văn bản chính, tiêu đề (đảm bảo tương phản >= 4.5:1) |
| `textSecondary` | `#cbd5e1` / `rgba(216,180,254,0.7)` | `#5e5374` | Mô tả phụ, nhãn ngày giờ, ghi chú |

- **Quy chuẩn Typography Tiếng Việt (Zero Broken Diacritics):**
  1. Toàn bộ chuỗi văn bản nhận từ API/Database hoặc render ở heading phải được chuẩn hóa sang **Unicode NFC** (`.normalize('NFC')`) nhằm loại bỏ dấu tách rời (`Đâ`y` ➔ `Đầy`, `Kiê´m` ➔ `Kiếm`).
  2. Tiêu đề serif sử dụng **`Lora`** (hỗ trợ hoàn mỹ glyph dấu ghép tiếng Việt) kết hợp **`Inter`** cho văn bản nội dung và **`Outfit`** cho tiêu đề hiện đại.
  3. **Tránh dùng `font-black` (weight 900) trên font serif** chỉ cung cấp tới weight 700 (như `Lora` / `Playfair Display`), vì trình duyệt sẽ tự kích hoạt *faux-bold* làm lệch dấu mũ và dấu huyền/sắc. Luôn dùng tối đa `font-bold` (700) cho serif.

### 3.2 Quy Tắc Bố Cục PC vs Mobile
- **Desktop (`>= 1024px`):**
  - Màn hình Luận giải (*Destiny Showcase*) dùng bố cục **2 cột**: Cột trái `lg:sticky lg:top-6` hiển thị 3 lá bài định mệnh + biểu đồ 4 nguyên tố (Lửa - Nước - Khí - Đất); cột phải hiển thị văn bản luận giải AI và khung hỏi đáp tiếp theo.
  - Vòm cầu 3D trải bài (`TarotReadingForm`) mở rộng `h-[74vh]`, bán kính cầu `R = 760px`, thẻ bài `76x122px`, 3 ô chờ `w-28 h-44`.
- **Tablet (`768px - 1023px`):**
  - Vòm cầu 3D `h-[68vh]`, bán kính `R = 600px`, thẻ `64x102px`.
- **Mobile (`< 768px` & React Native):**
  - Tự động chuyển sang **1 cột cuộn dọc** mượt mà (`grid-cols-1`).
  - Vòm cầu 3D `h-[62vh]`, bán kính `R = 460px`, thẻ `52x84px`, 3 ô chờ gọn `w-20 h-32 gap-2.5` để không che khuất quả cầu xoay.
  - Vùng chạm tối thiểu cho mọi nút bấm, thẻ bài, tab điều hướng là **`44x44px`** (`min-w-[44px] min-h-[44px]`, `touch-action: manipulation`).
  - Thanh điều hướng dưới (**Bottom Tabs**): Giữ tối đa 5 mục chính gọn gàng, **không lặp lại mục Hồ Sơ**, nhãn chữ `10px` ngắn gọn vừa khít màn hình `375px`.
  - **Tuyệt đối không phát sinh thanh cuộn ngang** (`overflow-x: hidden` trên `body` và container gốc).

### 3.3 Safe Area & Khuyết Màn Hình (Notch / Dynamic Island / Gesture Bar)
- **Trên Web & Capacitor:**
  - Thẻ `<meta name="viewport">` tại `frontend/index.html` bắt buộc có `viewport-fit=cover`.
  - Bottom Navigation phải chừa đệm đáy an toàn: `pb-[max(env(safe-area-inset-bottom),0.5rem)]`.
  - Các view nội dung cuộn dọc bên trong `<main>` (như `DailyCardView`, `PaymentView`, `HistoryView`) bắt buộc dùng `flex-1 flex flex-col h-full overflow-y-auto pb-28 md:py-10` để nội dung không bị khóa cuộn và nút hành động cuối trang không bị thanh Bottom Nav che khuất.
- **Trên React Native:**
  - Dùng `SafeAreaProvider` ở root và `SafeAreaView` (`react-native-safe-area-context`) hoặc `useSafeAreaInsets()` để cộng đệm `insets.top` / `insets.bottom` cho header và tab bar.

### 3.4 Tiêu Chuẩn Kiểm Thử Đa Màn Hình
Mọi giao diện mới hoặc chỉnh sửa phải được kiểm tra hiển thị đạt chuẩn tại 4 mốc độ phân giải bắt buộc:
- **`375px`** (iPhone SE / Mini — màn hình hẹp nhất, dễ tràn chữ & vỡ Bottom Tabs).
- **`414px`** (Android / iPhone cỡ trung bình phổ biến).
- **`768px`** (iPad / Tablet dọc — kiểm tra chuyển đổi breakpoint `md:`).
- **`1440px`** (Desktop chuẩn — kiểm tra bố cục 2 cột sticky và khoảng thở không gian).

---

## 4. Concrete Code Patterns

### 4.1 Design Tokens Dùng Chung (Web Tailwind & React Native)
```typescript
// Dùng chung triết lý màu cho cả Web CSS variables và React Native Theme
export const TAROT_THEME = {
  dark: {
    bgPrimary: '#0a0a0f',
    bgCard: '#13111c',
    borderSubtle: 'rgba(168, 85, 247, 0.25)',
    accentGold: '#f59e0b',
    textPrimary: '#f8fafc',
    textSecondary: '#cbd5e1',
  },
  light: {
    bgPrimary: '#f8f6f0',
    bgCard: '#ffffff',
    borderSubtle: '#e8dcc6',
    accentGold: '#b45309',
    textPrimary: '#1e1435',
    textSecondary: '#5e5374',
  },
} as const;
```

### 4.2 Bố Cục 2 Cột PC -> 1 Cột Mobile (Destiny Showcase Pattern)
```tsx
// Web React + Tailwind CSS (TarotInterpretationResult pattern)
export const DestinyLayout: React.FC<{ sidebar: React.ReactNode; content: React.ReactNode }> = ({
  sidebar,
  content,
}) => (
  <div className="w-full max-w-6xl mx-auto px-4 md:px-8 pb-28 md:pb-12">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Cột trái: Sticky trên Desktop, cuộn tự nhiên ở đầu trên Mobile */}
      <aside className="lg:col-span-5 lg:sticky lg:top-6 space-y-5">
        {sidebar}
      </aside>

      {/* Cột phải: Nội dung luận giải chi tiết, cỡ chữ tối ưu đọc ban đêm */}
      <section className="lg:col-span-7 text-sm md:text-base leading-relaxed space-y-6">
        {content}
      </section>
    </div>
  </div>
);
```

### 4.3 Container Cuộn An Toàn & Bottom Nav Chống Che Khuất (Web/Capacitor)
```tsx
// Đảm bảo cuộn được 100% khi cha (<main>) là h-screen overflow-hidden
export const ScrollableMobilePage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex-1 flex flex-col h-full w-full overflow-y-auto overflow-x-hidden px-4 pt-6 pb-28 md:py-10">
    {children}
  </div>
);

// Thanh Bottom Nav chuẩn Safe Area (vùng chạm >= 44x44px, không trùng lặp)
export const SafeMobileBottomNav = `
  md:hidden fixed bottom-0 left-0 right-0 z-50
  bg-white/95 dark:bg-[#0d0d16]/95 backdrop-blur-xl
  border-t border-black/10 dark:border-white/10
  px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)]
  flex justify-around items-center
`;
```

### 4.4 Chuẩn Hóa Tiếng Việt NFC Chống Lỗi Tách Dấu
```typescript
export const normalizeVietnameseNFC = (input?: string): string => {
  if (!input) return '';
  return input
    .replace(/â[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) =>
      m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'ầ' : 'ấ'
    )
    .replace(/ê[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) =>
      m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'ề' : 'ế'
    )
    .replace(/ô[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) =>
      m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'ồ' : 'ố'
    )
    .normalize('NFC');
};
```

---

## 5. Common Pitfalls & Anti-Patterns to Avoid
1. **Dùng `min-h-screen` bên trong thẻ cha có `h-screen overflow-hidden`:** Khiến trình duyệt khóa thanh cuộn trên di động (`DailyCardView` từng gặp lỗi không kéo xuống xem phần luận giải). Phải thay bằng `h-full overflow-y-auto`.
2. **Dùng class kích thước Tailwind không tồn tại (như `w-22`, `h-38`, `w-30`, `w-88`):** Khiến thẻ bài 3D bị co về `0px` hoặc biến mất trên màn hình di động. Phải dùng giá trị arbitrary chuẩn như `w-[68px] h-[110px]` hoặc thang đo chuẩn Tailwind (`w-20`, `w-24`, `w-28`).
3. **Dùng `font-serif font-black` với `Playfair Display`:** Gây lỗi dấu ghép tiếng Việt bị tách cạnh chữ (`Đâ`y`). Phải dùng font `Lora` + `font-bold` (700) và chuẩn hóa `.normalize('NFC')`.
4. **Quên khoảng đệm đáy `pb-28` trên các trang có Bottom Nav cố định:** Nút CTA cuối trang ("Rút Quẻ Ngày Mới", "Thanh Toán SePay") sẽ bị thanh điều hướng dưới đè lên không bấm được trên điện thoại.
5. **Đặt chiều rộng cố định vượt quá `375px` (như `w-[420px]` không có `max-w-full`):** Gây tràn ngang và làm vỡ toàn bộ bố cục trên iPhone nhỏ.

---

## 6. Verification Checklist (Multi-Viewport Matrix)
- [ ] **`375px` (Mobile nhỏ):** Không có thanh cuộn ngang (`scrollWidth <= clientWidth`), Bottom Nav gọn gàng, mọi nút bấm chạm >= `44x44px`, 3 lá bài Hero Portal hiển thị sắc nét đúng tỷ lệ.
- [ ] **`414px` (Mobile phổ biến):** Vòm cầu 3D xoay mượt bằng 1 ngón tay, nội dung Quẻ Ngày Mới cuộn hết xuống tận cuối trang mà không bị che nút.
- [ ] **`768px` (Tablet):** Bố cục chuyển tiếp mượt mà giữa Mobile và Desktop, không bị khoảng trống thừa.
- [ ] **`1440px` (Desktop):** Màn hình Luận giải chia 2 cột cân đối, cột thẻ bài `sticky` hoạt động ổn định.
- [ ] Cả 2 chế độ **Mystic Dark** (`#0a0a0f`) và **Celestial Ivory** (`#f8f6f0`) hiển thị chữ tiếng Việt NFC chuẩn dấu, tương phản rõ ràng, không lệch màu nền.
- [ ] Vùng Safe Area (Tai thỏ / Dynamic Island / Thanh cử chỉ đáy) được bảo toàn trên cả Capacitor WebView và React Native.

