---
name: react19-typescript
description: Professional React 19, TypeScript strict mode, and Tailwind CSS development guidelines focusing on Tarot UI animations, image asset optimization, mobile-first responsiveness, and headless architectural patterns ready for future mobile app expansion.
---

# SKILL: React 19 & TypeScript (UI Optimization & Mobile-Ready Architecture)

## 1. Skill Overview
Skill này đóng vai trò là bản đặc tả kỹ thuật và cẩm nang kiến trúc chuyên sâu dành cho lập trình viên và AI Coding Agent khi xây dựng, tối ưu hóa và tái cấu trúc giao diện người dùng của **Tarot Talk**. 

Hệ thống frontend của Tarot Talk là sự kết hợp giữa **React 19**, **TypeScript 5.8+** (Strict Mode) và **Tailwind CSS**, mang phong cách huyền bí (*Mystic Dark Theme*). Trọng tâm của tài liệu là thiết lập các tiêu chuẩn:
- **Tối ưu hóa hiệu năng render:** Duy trì 60 FPS ổn định khi xử lý bộ bài 78 lá bài với các hoạt ảnh lật bài 3D, chia bài và vầng sáng phát quang (*Aura Glow*).
- **Pipeline tài nguyên ảnh Tarot:** Nạp ảnh bất đồng bộ, Progressive loading chống giật lag và chống xô lệch giao diện (*Zero CLS*).
- **Thiết kế Mobile-First & Cảm ứng đa điểm:** Trải nghiệm chạm/vuốt mượt mà, hỗ trợ vùng an toàn (*Safe Area Insets*) trên màn hình tai thỏ.
- **Kiến trúc Headless UI sẵn sàng cho Mobile App:** Phân tách 100% giữa Logic nghiệp vụ (*Custom Hooks*) và Tầng trình diễn (*Presentation Components*), tạo tiền đề đóng gói sang iOS & Android qua **Capacitor** hoặc chuyển đổi sang **React Native** mà không cần viết lại logic.

---

## 2. When to Use This Skill
- Khi phát triển, bảo trì hoặc refactor các components hiển thị và trải bài trong `frontend/components/chat/` (`TarotReadingForm.tsx`, `TarotInterpretationResult.tsx`, `ChatMessageItem.tsx`).
- Khi xây dựng các màn hình có hoạt ảnh phức tạp (lật thẻ bài 3D, xáo bài, vầng hào quang chuyển sắc).
- Khi thiết kế các Custom Hooks nghiệp vụ (`useTarotReading`, `useAuth`, `usePayment`).
- Khi tối ưu tốc độ tải trang (Core Web Vitals: LCP, CLS, INP) liên quan đến bộ tài nguyên 78 lá bài tĩnh.
- Khi chuẩn bị mã nguồn frontend cho mục tiêu đóng gói ứng dụng di động (*Mobile App packaging*).

---

## 3. Technical Principles

### 3.1 Nắm Vững Vòng Đời Render Trong React 19
- **Tận dụng Async Transitions:** Sử dụng `startTransition` và `useTransition` cho các tác vụ cập nhật giao diện không khẩn cấp (như lọc danh sách bài, đổi chế độ xem), giữ cho luồng nhập liệu của người dùng luôn tức thì.
- **Form Actions & Optimistic Updates:** Tận dụng `useActionState` và `useOptimistic` để xử lý các hành động gửi form, cập nhật số dư token hoặc chuyển trạng thái lật bài ngay lập tức trước khi server phản hồi.
- **Nguyên tắc Memoization Thực Dụng:** Không bọc `useCallback` hay `useMemo` bừa bãi khi không có phép tính toán đắt đỏ (CPU-heavy). React 19 tối ưu hóa việc phân nhánh component; chỉ memoize khi component con thực sự bị re-render không mong muốn trên danh sách lớn.

### 3.2 Nguyên Tắc Phân Tách Headless UI (Decoupled Logic)
- **Quy tắc 100% Phân Tách:** Component giao diện (UI View) chỉ nhận dữ liệu hiển thị (Props) và gọi hàm callback, **tuyệt đối không chứa trực tiếp logic gọi API, logic xử lý mảng bài hay các biến trạng thái phức tạp**.
- **Headless Hooks:** Toàn bộ trạng thái và phương thức điều khiển được đóng gói trong các Custom Hooks chuyên biệt (`useTarotReading`, `useAuth`, `usePayment`).
- **Browser-Agnostic Core:** Mã nguồn trong hooks và API client không truy cập trực tiếp các biến toàn cục của trình duyệt (`window`, `document`, `localStorage`) mà thông qua tầng trừu tượng (*Storage Adapter / Environment Abstraction*) để sẵn sàng chạy trên runtime của React Native.

### 3.3 Chuẩn Mực Mobile-First & Touch Ergonomics
- **Khu vực bấm ngón tay cái (Thumb-friendly Target):** Mọi nút bấm, lá bài tương tác phải có kích thước vùng chạm tối thiểu `44x44px` (theo chuẩn Apple HIG và Google Material Design).
- **Chống zoom ngoài ý muốn:** Đặt `touch-action: manipulation` trên các phần tử tương tác để loại bỏ độ trễ 300ms khi chạm trên thiết bị di động.
- **Hardware Acceleration:** Luôn ưu tiên animate các thuộc tính `transform` (GPU compositing) và `opacity`, tuyệt đối không animate `top`, `left`, `width`, `height`.

---

## 4. Implementation Guidelines

### 4.1 Component Thẻ Bài Tarot 3D Chuẩn Mực (3D Flip, Zero-CLS, Lazy Load)
Component này giải quyết trọn vẹn: Tỷ lệ khung hình cố định chống xô lệch bố cục, Skeleton/Blur placeholder khi tải ảnh, lật bài 3D mượt mà và hỗ trợ cử chỉ chạm cảm ứng:

```tsx
import React, { useState, useTransition } from 'react';

export interface TarotCardProps {
  id: string;
  name: string;
  frontImage: string;
  backImage: string;
  isFlipped: boolean;
  onCardSelect?: (id: string) => void;
  index?: number;
  disabled?: boolean;
}

export const TarotCard: React.FC<TarotCardProps> = ({
  id,
  name,
  frontImage,
  backImage,
  isFlipped,
  onCardSelect,
  index = 0,
  disabled = false,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleInteraction = () => {
    if (disabled || isFlipped) return;
    startTransition(() => {
      onCardSelect?.(id);
    });
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={`Lá bài ${isFlipped ? name : 'úp'}`}
      aria-pressed={isFlipped}
      onClick={handleInteraction}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleInteraction();
        }
      }}
      className={`
        relative w-full aspect-[7/12] max-w-[160px] md:max-w-[200px]
        cursor-pointer select-none [perspective:1000px] touch-manipulation
        transition-transform duration-300 active:scale-95 group outline-none
        ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
      `}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Vầng hào quang Aura Glow động khi lá bài được kích hoạt */}
      <div
        className={`
          absolute -inset-2.5 rounded-[2rem] blur-xl transition-all duration-700 pointer-events-none
          ${isFlipped 
            ? 'bg-gradient-to-tr from-purple-600/50 via-amber-400/30 to-pink-500/50 opacity-100 animate-pulse' 
            : 'bg-purple-600/20 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
          }
        `}
      />

      {/* Khung xoay 3D (Transform Card Body) */}
      <div
        className={`
          w-full h-full rounded-2xl transition-transform duration-700 ease-out shadow-2xl
          [transform-style:preserve-3d] will-change-transform
          ${isFlipped ? '[transform:rotateY(180deg)]' : '[transform:rotateY(0deg)]'}
        `}
      >
        {/* === MẶT SAU LÁ BÀI (ÚP) === */}
        <div className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden [backface-visibility:hidden] bg-[#0d0d16] border border-purple-500/30 shadow-inner">
          <img
            src={backImage}
            alt="Mặt sau lá bài Tarot"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center transform transition-transform duration-500 group-hover:scale-105"
          />
          {/* Lớp phủ hoa văn vũ trụ cổ điển */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/80 via-transparent to-purple-950/20 pointer-events-none" />
        </div>

        {/* === MẶT TRƯỚC LÁ BÀI (NGỬA) === */}
        <div className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden [backface-visibility:hidden] [transform:rotateY(180deg)] bg-[#0d0d16] border border-amber-400/50 shadow-[0_0_20px_rgba(245,158,11,0.25)]">
          {/* Skeleton Placeholder khi ảnh lá bài đang tải */}
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-950/40 via-purple-900/20 to-black animate-pulse flex items-center justify-center">
              <span className="text-xs text-purple-300/60 font-serif italic">Đang hiển lộ...</span>
            </div>
          )}

          <img
            src={frontImage}
            alt={name}
            loading="lazy"
            decoding="async"
            onLoad={() => setImageLoaded(true)}
            className={`
              w-full h-full object-cover object-center transition-opacity duration-500
              ${imageLoaded ? 'opacity-100' : 'opacity-0'}
            `}
          />

          {/* Nhãn tên lá bài phong cách Gothic / Serif */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/70 to-transparent p-2.5 text-center">
            <span className="block text-[11px] md:text-xs font-bold tracking-widest text-amber-200 uppercase font-serif drop-shadow-md truncate">
              {name}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
```

### 4.2 Custom Hook Headless `useTarotReading` (Decoupled Logic)
Hook này quản lý toàn bộ vòng đời trải bài, độc lập 100% với DOM, sẵn sàng tái sử dụng cho Web, Mobile hoặc Unit Test:

```typescript
import { useState, useCallback, useMemo } from 'react';
import { api } from '../api';
import { TarotRequest, ChatResponse } from '../types';

export interface CardItem {
  name: string;
  img: string;
}

export interface UseTarotReadingOptions {
  onSuccess?: (result: ChatResponse) => void;
  onError?: (error: Error) => void;
}

export function useTarotReading(options?: UseTarotReadingOptions) {
  const [deck, setDeck] = useState<CardItem[]>([]);
  const [selectedCards, setSelectedCards] = useState<CardItem[]>([]);
  const [field, setField] = useState<string>('Tình cảm');
  const [context, setContext] = useState<string>('');
  const [isLoadingDeck, setIsLoadingDeck] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [interpretation, setInterpretation] = useState<ChatResponse | null>(null);

  // Tải danh sách bộ bài và xáo ngẫu nhiên (Fisher-Yates Shuffle)
  const initializeDeck = useCallback(async () => {
    setIsLoadingDeck(true);
    try {
      const response = await api.getTarotDeck();
      if (response && response.cards) {
        const shuffled = [...response.cards];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        setDeck(shuffled);
      }
    } catch (err: any) {
      options?.onError?.(new Error(err?.message || 'Không thể tải bộ bài'));
    } finally {
      setIsLoadingDeck(false);
    }
  }, [options]);

  // Chọn hoặc bỏ chọn một lá bài (Tối đa 3 lá)
  const toggleSelectCard = useCallback((card: CardItem) => {
    setSelectedCards((prev) => {
      const exists = prev.some((c) => c.name === card.name);
      if (exists) {
        return prev.filter((c) => c.name !== card.name);
      }
      if (prev.length >= 3) return prev; // Đã đủ 3 lá
      return [...prev, card];
    });
  }, []);

  // Gửi trải bài lên AI Backend
  const submitReading = useCallback(async () => {
    if (selectedCards.length < 3) {
      throw new Error('Vui lòng chọn đủ 3 lá bài trước khi luận giải');
    }

    setIsSubmitting(true);
    try {
      const payload: TarotRequest = {
        cards: selectedCards.map((c) => c.name),
        field: field.trim(),
        context: context.trim() || 'Người dùng chưa cung cấp bối cảnh cụ thể.'
      };

      const result = await api.sendMessage(payload);
      setInterpretation(result);
      options?.onSuccess?.(result);
      return result;
    } catch (err: any) {
      const errorObj = new Error(err?.message || 'Lỗi xử lý luận giải Tarot');
      options?.onError?.(errorObj);
      throw errorObj;
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedCards, field, context, options]);

  // Khởi tạo lại trạng thái trải bài
  const resetSpread = useCallback(() => {
    setSelectedCards([]);
    setContext('');
    setInterpretation(null);
  }, []);

  const canSubmit = useMemo(() => selectedCards.length === 3 && !isSubmitting, [selectedCards.length, isSubmitting]);

  return {
    deck,
    selectedCards,
    field,
    context,
    isLoadingDeck,
    isSubmitting,
    interpretation,
    canSubmit,
    setField,
    setContext,
    initializeDeck,
    toggleSelectCard,
    submitReading,
    resetSpread,
  };
}
```

### 4.3 Tầng Lưu Trữ Trừu Tượng Cho Xác Thực (Storage Abstraction cho Web & Mobile)
Ngăn chặn gọi trực tiếp `localStorage` trong business logic:

```typescript
// frontend/utils/storageAdapter.ts
export interface KeyValueStorage {
  getItem(key: string): Promise<string | null> | string | null;
  setItem(key: string, value: string): Promise<void> | void;
  removeItem(key: string): Promise<void> | void;
}

// Mặc định trên Web
export const webStorageAdapter: KeyValueStorage = {
  getItem: (key) => (typeof window !== 'undefined' ? localStorage.getItem(key) : null),
  setItem: (key, val) => { if (typeof window !== 'undefined') localStorage.setItem(key, val); },
  removeItem: (key) => { if (typeof window !== 'undefined') localStorage.removeItem(key); },
};

// Sẵn sàng thay thế bằng Capacitor Preferences hoặc React Native SecureStore:
// export const mobileStorageAdapter: KeyValueStorage = { ... }
```

### 4.4 Chuẩn Hóa Design Tokens Cho Tailwind CSS (Dễ Ánh Xạ NativeWind)
Khai báo bảng màu Mystic Dark trong file cấu hình token:

```javascript
// tailwind.config.js / tokens
module.exports = {
  theme: {
    extend: {
      colors: {
        mystic: {
          void: '#0a0a0f',       // Nền đen vũ trụ sâu thẳm
          night: '#0d0d16',      // Nền thẻ card/sidebar
          surface: '#151522',    // Nền bề mặt modal/input
          purple: {
            DEFAULT: '#7c3aed',
            glow: '#a855f7',
            deep: '#3b0764',
          },
          amber: {
            DEFAULT: '#f59e0b',
            glow: '#fbbf24',
          },
        },
      },
      aspectRatio: {
        'tarot': '7 / 12',      // Tỷ lệ chuẩn bài Tarot 70x120mm
      },
      animation: {
        'mystic-pulse': 'mysticPulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        mysticPulse: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
      },
    },
  },
};
```

---

## 5. Best Practices

### 5.1 Pipeline Tối Ưu Hóa Hình Ảnh
1. **Chuyển đổi sang WebP/AVIF:** Định dạng `.webp` giúp giảm 60-80% dung lượng tệp so với `.png`/`.jpg` truyền thống mà không làm suy hao chi tiết nét vẽ cổ điển của bài Tarot.
2. **Luôn đặt `aspect-ratio`:** Bắt buộc mọi thẻ ảnh bài Tarot đều có tỷ lệ `aspect-[7/12]` cố định để trình duyệt giữ chỗ trước khi ảnh tải xong, triệt tiêu hoàn toàn hiện tượng nhảy giao diện (*CLS = 0*).
3. **Thuộc tính tải ảnh tối ưu:**
   - Dùng `loading="lazy"` cho tất cả các lá bài nằm dưới màn hình cuộn (Fold).
   - Dùng `decoding="async"` để giải mã ảnh ngoài luồng xử lý chính (Main thread), tránh giật khung hình khi lật bài.

### 5.2 Xử Lý Safe Area Insets Cho Thiết Bị Di Động
Để thanh điều hướng và nút bấm không bị che bởi tai thỏ (Notch) hay thanh gạt đáy (Home Indicator) trên iPhone/Android:
```html
<!-- index.html -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
```
```css
/* Trong index.css */
.safe-pb {
  padding-bottom: env(safe-area-inset-bottom, 1rem);
}
.safe-pt {
  padding-top: env(safe-area-inset-top, 1rem);
}
```

---

## 6. Common Mistakes to Avoid
- **Truy cập trực tiếp `window` hoặc `localStorage` trong component/hook:** Khiến mã nguồn bị crash khi render trên server (SSR) hoặc khi chuyển đổi sang môi trường React Native.
- **Không đặt `backface-visibility: hidden`:** Khiến nội dung mặt trước bị nhìn xuyên qua mặt sau khi lật thẻ 3D trên trình duyệt Safari iOS.
- **Xáo trộn mảng trực tiếp trong hàm render:** Gọi `deck.sort(() => Math.random() - 0.5)` bên trong component body sẽ kích hoạt việc xáo lại bài mỗi khi người dùng gõ phím vào ô bối cảnh. Việc xáo bài chỉ được phép diễn ra một lần trong hook khởi tạo.
- **Sử dụng thẻ ảnh không có kích thước cố định:** Dẫn đến điểm số Core Web Vitals (CLS) bị đánh giá kém.

---

## 7. Security & Accessibility Considerations
- **Sanitize Markdown Luận Giải:** Nội dung luận giải từ LLM hiển thị qua `react-markdown` phải luôn đi kèm plugin `remark-gfm` và không cho phép chèn thẻ `<script>` hoặc HTML nguy hiểm (`rehype-sanitize`).
- **Khả Năng Tiếp Cận (Accessibility - a11y):**
  - Mọi lá bài tương tác phải có `role="button"`, `tabIndex={0}` và thuộc tính `aria-label` mô tả rõ lá bài đang úp hay ngửa tên gì.
  - Hỗ trợ đầy đủ phím `Enter` và `Space` để lật bài cho người dùng khiếm thị hoặc sử dụng bàn phím hỗ trợ.
- **Tôn Trọng Cài Đặt Giảm Chuyển Động (`prefers-reduced-motion`):**
  ```css
  @media (prefers-reduced-motion: reduce) {
    .transition-transform, .animate-pulse {
      animation: none !important;
      transition: none !important;
    }
  }
  ```

---

## 8. Testing Guidelines
Sử dụng **Vitest** kết hợp **React Testing Library** để kiểm thử giao diện và tương tác:

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TarotCard } from './TarotCard';

describe('TarotCard Component', () => {
  it('Hiển thị nhãn lá bài úp ban đầu và kích hoạt sự kiện lật khi click', () => {
    const handleSelect = vi.fn();
    render(
      <TarotCard
        id="card-1"
        name="The Magician"
        frontImage="/tarot/cards/m01.jpg"
        backImage="/tarot/mat_sau.png"
        isFlipped={false}
        onCardSelect={handleSelect}
      />
    );

    const cardButton = screen.getByRole('button', { name: /Lá bài úp/i });
    expect(cardButton).toBeDefined();

    fireEvent.click(cardButton);
    expect(handleSelect).toHaveBeenCalledWith('card-1');
  });

  it('Hỗ trợ tương tác lật bài bằng bàn phím (Enter)', () => {
    const handleSelect = vi.fn();
    render(
      <TarotCard
        id="card-1"
        name="The Fool"
        frontImage="/tarot/cards/m00.jpg"
        backImage="/tarot/mat_sau.png"
        isFlipped={false}
        onCardSelect={handleSelect}
      />
    );

    const cardButton = screen.getByRole('button');
    fireEvent.keyDown(cardButton, { key: 'Enter', code: 'Enter' });
    expect(handleSelect).toHaveBeenCalledWith('card-1');
  });
});
```

---

## 9. Tarot Talk Specific Considerations

### 9.1 Quản Lý Bộ Tài Nguyên 78 Lá Bài
- Hiện tại, 78 lá bài được lưu trong `Tarot_Deck/cards/` định dạng `.jpg`.
- Khi chuyển đổi sang môi trường Mobile App (Capacitor / React Native):
  - Khuyến nghị tạo script chuyển đổi hàng loạt sang `.webp` (giảm tổng dung lượng bộ ảnh từ ~15MB xuống dưới 3.5MB).
  - Tải trước (Preload) ảnh mặt sau `mat_sau.png` ngay khi ứng dụng khởi chạy vì ảnh này xuất hiện liên tục trong mọi lượt trải bài.

### 9.2 Lộ Trình Đóng Gói Mobile App
1. **Phương án 1 - Capacitor (Web Hybrid):** Giữ nguyên mã nguồn Vite + React 19, bọc bằng `@capacitor/core` + `@capacitor/android` / `@capacitor/ios`. Tận dụng tối đa 100% CSS 3D transforms và Tailwind hiện có.
2. **Phương án 2 - React Native (Pure Native):** Tái sử dụng 100% các custom hooks (`useTarotReading`, `useAuth`, `usePayment`), `api.ts`, `types.ts`. Chỉ cần viết lại các component hiển thị (`TarotCard`, `Layout`) bằng `react-native-reanimated` và NativeWind.

---

## 10. Reference Documentation
- React 19 Official Documentation: https://react.dev/
- Core Web Vitals (CLS & LCP Optimization): https://web.dev/vitals/
- CSS 3D Transforms (MDN): https://developer.mozilla.org/en-US/docs/Web/CSS/transform-style
- Capacitor Framework Guide: https://capacitorjs.com/
