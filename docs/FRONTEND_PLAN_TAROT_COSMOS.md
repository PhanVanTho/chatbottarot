# KẾ HOẠCH TÍCH HỢP "TAROT COSMOS" VÀO FRONTEND (PC + MOBILE WEB + APP)

> Phạm vi: đưa trải nghiệm Demo 2 (`scratch/ui_demos/demo-2-webgl-orb-cosmos.html`) và bộ ảnh nền phong cảnh theo từng lá (`Tarot_Deck/backgrounds/*.webp`) vào `frontend/` (React 19 + Vite + Tailwind v4 + Capacitor) và định hướng cho `mobile/` (Expo / React Native).
> Ngày lập: 24/11/2026. Trạng thái ảnh nền: **30/78 lá** (22 Major + c01-c08), còn 48 lá.

---

## 1. Hiện trạng đã khảo sát

| Hạng mục | Hiện trạng | Hệ quả cho kế hoạch |
| :-- | :-- | :-- |
| Web (`frontend/`) | React 19, Vite 6, Tailwind v4, Capacitor 8 (Android), `lucide-react`, i18n VI/EN, Theme dark/light | Tích hợp thẳng, không thêm framework lớn |
| Chọn bài | `components/chat/TarotReadingForm.tsx` (~91 KB) gồm phase `idle → deck → shuffling → spread → complete`, 2 viewMode `arc` / `ribbon`, đã có `isMobile` | Đây là file cần tách nhỏ và thay phần "spread" bằng Cosmos |
| Nền theo lá | **Đã có hạ tầng**: `common/AmbientCardBackdrop.tsx`, `utils/tarotBackdrop.ts` (`backdrop_url` → fallback ảnh lá → gradient theo nguyên tố), `types.ts` có `backdrop_url?` | Chỉ cần cấp dữ liệu và tinh chỉnh, không viết lại |
| Phục vụ ảnh | Backend `app.mount("/tarot", StaticFiles("Tarot_Deck"))`, `GET` deck đọc `tarot-images.json` (`routers/chatbot.py`) | Ảnh nền phục vụ qua `/tarot/backgrounds/...`; `backdrop_url` hiện lưu dạng `/Tarot_Deck/backgrounds/...` -> **cần chuẩn hóa thành `/tarot/backgrounds/...`** |
| Mobile (`mobile/`) | Expo 58, RN 0.88, Reanimated 4, có `ReadingScreen`, `TarotSpreadView`, `AmbientCardBackdrop`, `tarotBackdrop.ts` riêng | Có bản song song; logic dùng chung nên rút ra module chia sẻ |
| Demo 2 | 78 lá trong quả cầu 5 vòng (10+18+22+18+10), auto-orbit, xáo 3 pha, bay lá vào 3 bệ, dome collapse, 2 cột đọc, 2 theme | Là "đặc tả hành vi" để port, không copy nguyên HTML |

> [!IMPORTANT]
> Bug tiềm ẩn cần sửa ngay ở Giai đoạn 0: đường dẫn `backdrop_url` trong `tarot-images.json` đang là `/Tarot_Deck/backgrounds/...` trong khi static mount là `/tarot`. Nếu không chuẩn hóa, web/app sẽ 404 và âm thầm rơi về fallback.

---

## 2. Nguyên tắc thiết kế

1. **Một nguồn dữ liệu**: `tarot-images.json` là nguồn duy nhất cho `img` và `backdrop_url`; web, app và demo cùng đọc.
2. **Graceful degradation 3 tầng**: ảnh nền riêng -> ảnh lá làm mờ -> gradient nguyên tố (đã có). Thiếu 48 lá vẫn chạy đẹp.
3. **Hiệu năng trước hiệu ứng**: mobile web mục tiêu 60 FPS trên máy tầm trung; mọi animation chỉ dùng `transform`/`opacity`.
4. **Tôn trọng `prefers-reduced-motion`** và cho phép tắt auto-orbit.
5. **Không emoji, không `<select>` native** (đúng doctrine đang dùng trong Demo 2); listbox tùy biến có điều khiển bàn phím.
6. **Không lộ bí mật**: API key không vào mã nguồn/commit.

---

## 3. Kiến trúc đề xuất

```
frontend/
  components/
    cosmos/                       (MỚI)
      CosmosReading.tsx           container: điều phối phase
      CosmosSphere.tsx            78 lá, 5 vòng, orbit + drag/wheel
      CosmosCard.tsx              1 lá (memo), lazy ảnh
      RitualShuffle.tsx           gather -> cut/interleave -> redeal
      PedestalTray.tsx            3 bệ I/II/III + lá bay (flying proxy)
      DomeCollapse.tsx            3 lá phóng to + lật 3D
      ReadingLayer.tsx            2 cột (PC) / 1 cột cuộn (mobile)
      TopicListbox.tsx            listbox tùy biến (a11y)
      useCosmosLayout.ts          tính vị trí theo breakpoint
      useOrbitControls.ts         pointer events + inertia
      cosmos.css                  token + keyframes
  utils/tarotBackdrop.ts          (GIỮ, bổ sung chuẩn hóa URL)
  components/common/AmbientCardBackdrop.tsx   (GIỮ, thêm preload + decode)
shared/ (đề xuất)                 tarotDeck.ts, backdropResolver.ts, ritualMachine.ts
```

**Máy trạng thái (dùng chung web + app):**

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> gather: chạm / giữ để xáo
  gather --> cutInterleave
  cutInterleave --> redeal
  redeal --> sphere: 78 lá vào 5 vòng
  sphere --> picking: chọn lá 1..3
  picking --> picking: lá bay vào bệ
  picking --> collapse: đủ 3 lá
  collapse --> reading: lật 3D xong
  reading --> sphere: Xáo lại
  reading --> [*]: Vào luận giải
```

`ritualMachine.ts` là reducer thuần (không phụ thuộc DOM/RN) để cả `frontend` lẫn `mobile` dùng lại, tránh lệch logic.

---

## 4. Thiết kế đáp ứng (PC / Tablet / Mobile)

### 4.1 Breakpoint và hành vi

| Thiết bị | Rộng | Sphere | Điều khiển | Reading Layer |
| :-- | :-- | :-- | :-- | :-- |
| Mobile | 360-430 | 3 vòng hiển thị (giảm số lá render cùng lúc), bán kính ~ 0.9 x viewport | Vuốt, giữ để xáo, chạm chọn | 1 cột, bottom sheet kéo lên, thanh hành động dính đáy |
| Tablet | 768-1023 | 5 vòng, bán kính vừa | Vuốt + chạm | 1-2 cột tùy hướng xoay |
| PC | 1024-1920 | 5 vòng đầy đủ, hover làm chậm orbit | Chuột kéo, lăn chuột, hover, phím | 2 cột cố định, tiêu đề + nội dung song song |

Quy tắc chung: dùng `100dvh`, `env(safe-area-inset-*)`, vùng chạm tối thiểu 44x44 px, chữ không nhỏ hơn 14 px ở mobile.

### 4.2 Chiến lược hiển thị 78 lá
- Chỉ **render DOM cho lá trong vùng nhìn thấy** (~ nửa quả cầu) trên mobile; lá phía sau dùng một lớp tĩnh (không tương tác).
- `will-change: transform` chỉ gắn trong lúc kéo/xáo, gỡ khi idle.
- Ảnh mặt lưng dùng 1 sprite chung; ảnh mặt lá chỉ tải khi lá được chọn/hover (lazy).
- Thiết bị yếu (`navigator.hardwareConcurrency <= 4` hoặc FPS đo < 40): tự hạ xuống chế độ **ribbon** (đã có sẵn `viewMode`) làm phương án dự phòng.

### 4.3 Ảnh nền
- Định dạng `.webp` 1280x720, <= 200 KB. Thêm bản nhỏ 640x360 (<= 60 KB) cho mobile qua `srcset`/`image-set`.
- Crossfade 400-600 ms khi lá thay đổi; luôn có scrim theo theme để chữ đạt tương phản WCAG AA (>= 4.5:1).
- Preload ảnh nền của lá đang hover/được chọn kế tiếp; không preload cả 78 ảnh.
- Theme sáng (Alabaster): giảm độ sáng ảnh + overlay ngà, không đảo ngược ảnh.

---

## 5. Lộ trình triển khai

### Giai đoạn 0 - Dữ liệu và hạ tầng ảnh (0.5-1 ngày)
- [ ] Chuẩn hóa `backdrop_url` -> `/tarot/backgrounds/<file>.webp` (script một lần + test).
- [ ] Backend: thêm header `Cache-Control: public, max-age=31536000, immutable` cho `/tarot/backgrounds`; (tùy chọn) gzip/brotli ở `nginx.conf`.
- [ ] Sinh bản `-sm.webp` 640x360 cho mọi ảnh hiện có (script Pillow trong `scripts/`).
- [ ] Hoàn tất 48 ảnh còn lại (xem mục 7) - **không chặn** các giai đoạn sau nhờ fallback.
- [ ] Test: mọi `backdrop_url` trả HTTP 200, kích thước <= 200 KB, đúng 1280x720.

### Giai đoạn 1 - Lõi logic dùng chung (1-2 ngày)
- [ ] `ritualMachine.ts` (reducer + test Vitest/Jest): các phase, chọn tối đa 3, hủy/xáo lại.
- [ ] `useCosmosLayout.ts`: sinh tọa độ 5 vòng từ `(width, height, deviceClass)`.
- [ ] `useOrbitControls.ts`: pointer events, quán tính, dampening khi hover, dừng khi tab ẩn (`visibilitychange`).

### Giai đoạn 2 - UI Cosmos trên web (3-4 ngày)
- [ ] Port `CosmosSphere`, `CosmosCard`, `RitualShuffle` (giữ 3 pha và "giữ để xáo").
- [ ] `PedestalTray` + lá bay (FLIP bằng `getBoundingClientRect` + Web Animations API).
- [ ] `DomeCollapse` + lật 3D; `ReadingLayer` 2 cột/1 cột; `TopicListbox` (ARIA listbox, phím mũi tên/Home/End/Esc).
- [ ] Nối `AmbientCardBackdrop`: lá đang hover/được chọn -> `activeCard`.
- [ ] Giữ i18n VI/EN (thêm khóa vào `utils/i18n.ts`), âm thanh qua `soundManager`, rung qua `haptics`.
- [ ] Feature flag `VITE_COSMOS_UI=1`; mặc định giữ luồng `TarotReadingForm` cũ để rollback tức thì.

### Giai đoạn 3 - Tích hợp luồng và tối ưu (2 ngày)
- [ ] Thay phần spread của `ChatView`/`TarotReadingForm` bằng `CosmosReading` (tách form 91 KB thành các module nhỏ trong cùng lúc).
- [ ] Tải lười (`React.lazy`) cho `cosmos/*` để không tăng bundle trang đăng nhập.
- [ ] Đo: LCP, INP, CLS; FPS orbit (Chrome Performance) trên máy tầm trung + thiết bị Android thật.
- [ ] Reduced-motion: tắt auto-orbit và bay lá, thay bằng fade.

### Giai đoạn 4 - Capacitor (Android) (1 ngày)
- [ ] `capacitor.config.ts`: rà `androidScheme`, `cleartext`/`allowMixedContent` chỉ bật ở debug.
- [ ] Safe-area + `StatusBar` theo theme; haptics qua `@capacitor/haptics` (đã có).
- [ ] Kiểm tra WebView cũ (Android 8-10): fallback ribbon khi thiếu `backdrop-filter`/`dvh`.
- [ ] Ảnh nền lấy từ server (không nhúng vào APK) để giữ APK nhẹ; cache bằng HTTP cache của WebView.

### Giai đoạn 5 - App native `mobile/` (Expo) (4-6 ngày, sau khi web ổn định)
- [ ] Giữ `ritualMachine.ts`, `tarotDeck`, `backdropResolver` dùng chung (monorepo workspace hoặc thư mục `shared/`).
- [ ] Sphere bằng `react-native-reanimated` + `react-native-gesture-handler` (vòng carousel 3D bằng transform `rotateY/perspective`), **không dùng WebGL** để tương thích Expo Go.
- [ ] `expo-image` (cache đĩa, crossfade) thay `Image` cho ảnh nền; `expo-linear-gradient` cho scrim.
- [ ] `ReadingScreen`: bottom sheet cho Reading Layer; tab bar giữ nguyên.
- [ ] Bundle: `mobile/src/utils/tarotBackdrop.ts` và `frontend/utils/tarotBackdrop.ts` hợp nhất logic chọn nguyên tố/fallback.

### Giai đoạn 6 - QA, phát hành (2 ngày)
- [ ] Lint doctrine: `check_no_emoji.py`, `lint_native_select.py` trên `frontend/components/cosmos`.
- [ ] a11y: điều hướng bàn phím toàn bộ luồng, `aria-live` thông báo lá đã chọn, focus trap ở modal, tương phản.
- [ ] Ma trận thiết bị: iPhone SE/14, Pixel 6, iPad, laptop 1366x768, desktop 1920x1080, 2 theme x 2 ngôn ngữ.
- [ ] Rollout: bật flag cho admin -> 10% -> 100%; theo dõi lỗi ảnh 404 và FPS.

---

## 6. Tiêu chí nghiệm thu

| Chỉ số | Mục tiêu |
| :-- | :-- |
| FPS orbit (mobile tầm trung) | >= 50 FPS trung bình, không rớt < 30 liên tục |
| LCP trang đọc bài | <= 2.5 s (4G) |
| CLS | <= 0.05 |
| Bundle tăng thêm (gzip, chunk cosmos) | <= 60 KB, JS ban đầu không tăng |
| Ảnh nền | 100% URL 200 OK, <= 200 KB, 16:9 |
| Tương phản chữ trên nền | >= 4.5:1 cả 2 theme |
| Vùng chạm | >= 44x44 px |
| Rollback | Tắt flag là về luồng cũ trong < 1 phút |

---

## 7. Hoàn thiện 48 ảnh còn lại

Còn thiếu: `c09-c14`, `s01-s14`, `w01-w14`, `p01-p14`.

| Phương án | Chi phí ước tính | Ghi chú |
| :-- | :-- | :-- |
| Chờ quota miễn phí của công cụ tạo ảnh hồi, chạy từng lá | 0 đồng | Chậm, bị giới hạn theo phiên; dùng `/schedule` |
| Gemini/Imagen có billing | ~ \$0.03/ảnh, ~ \$1.5 cho 48 ảnh | Cần key có billing (2 key hiện tại là free tier, quota ảnh = 0) |
| OpenAI ảnh | ~ \$0.04-0.08/ảnh, ~ \$2-4 cho 48 ảnh | Phong cách khó khớp tuyệt đối, cần thử 2-3 ảnh trước |
| Ảnh tải trên mạng | 0 đồng | **Không khuyến nghị**: lệch phong cách, rủi ro bản quyền |

Quy trình mỗi ảnh: tạo -> `scratch/compress_backdrop.py` (crop 16:9, 1280x720, WebP <= 200 KB) -> cập nhật `backdrop_url` -> `scratch/sync_demo2_backdrops.py`.

---

## 8. Rủi ro và giảm thiểu

| Rủi ro | Mức | Giảm thiểu |
| :-- | :-: | :-- |
| 78 lá 3D giật trên máy yếu | Cao | Culling theo vùng nhìn, tự hạ ribbon, đo FPS runtime |
| Thiếu 48 ảnh khi ra mắt | Trung bình | Fallback 3 tầng đã có; ra mắt theo flag |
| `TarotReadingForm` 91 KB khó sửa | Trung bình | Tách module song song với Giai đoạn 3, giữ test hành vi |
| Lệch logic web và app | Trung bình | Dùng chung `ritualMachine` và resolver |
| Tăng dung lượng/băng thông | Thấp | Cache immutable, bản `-sm`, lazy preload |
| Safari/WebView cũ thiếu API | Thấp | Feature detect, fallback ribbon |

---

## 9. Hướng phát triển frontend cho app (sau MVP)

1. **Chia sẻ mã**: chuyển sang monorepo (`packages/core`, `apps/web`, `apps/mobile`) để dùng chung types, API client, i18n, ritual logic.
2. **Design tokens** (DTCG -> CSS variables cho web, `theme/colors.ts` cho RN) để hai nền tảng đồng bộ Mystic Dark / Celestial Ivory.
3. **PWA**: manifest + service worker cache ảnh nền theo lá đã xem, dùng được offline cho lịch sử.
4. **Trải nghiệm native**: haptics theo từng pha xáo, thông báo "lá bài mỗi ngày", chia sẻ ảnh kết quả (`react-native-view-shot` đã có).
5. **Cá nhân hóa nền**: người dùng chọn "Mật độ hiệu ứng" (Đầy đủ / Nhẹ / Tĩnh) lưu cục bộ.
6. **Đo lường**: sự kiện ẩn danh (thời gian xáo, tỉ lệ hoàn tất 3 lá, lỗi ảnh) để tối ưu.
7. **Kiểm thử tự động**: Playwright (web, 3 viewport), Detox/Maestro (app) cho luồng xáo -> chọn 3 lá -> luận giải.

---

## 10. Ước tính tổng

| Giai đoạn | Công |
| :-- | :-: |
| 0 Dữ liệu/ảnh | 0.5-1 ngày |
| 1 Lõi logic | 1-2 ngày |
| 2 UI web | 3-4 ngày |
| 3 Tích hợp/tối ưu | 2 ngày |
| 4 Capacitor | 1 ngày |
| 5 App Expo | 4-6 ngày |
| 6 QA/phát hành | 2 ngày |
| **Tổng** | **~ 14-18 ngày** (web hoàn chỉnh sau giai đoạn 0-4: ~ 8-10 ngày) |

## 11. Việc cần bạn quyết định

1. Cách hoàn tất 48 ảnh còn lại (chờ miễn phí / key có billing / OpenAI).
2. Ưu tiên: ra **web + Capacitor trước** (đề xuất) hay làm song song app Expo.
3. Có đồng ý **feature flag** để triển khai dần thay vì thay thẳng luồng cũ không.

