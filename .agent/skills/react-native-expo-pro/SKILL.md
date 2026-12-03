---
name: react-native-expo-pro
description: Kiến trúc chuẩn mực phát triển React Native (Expo + TypeScript) tương thích Expo Go, kết nối FastAPI Backend, hoạt ảnh 60 FPS với Reanimated và Haptics.
---

# SKILL: React Native & Expo Pro (60 FPS Tarot Mobile Architecture)

## 1. Skill Overview
Skill này định nghĩa kiến trúc và quy chuẩn kỹ thuật để xây dựng ứng dụng di động **Tarot Talk** bằng **React Native + Expo + TypeScript** (tại thư mục `mobile/`), đảm bảo chạy mượt mà trên cả **Expo Go** (để test nhanh qua mã QR/LAN/Ngrok) lẫn bản build độc lập (EAS Build / APK), kết nối thông suốt với FastAPI Backend (`run_api.py` cổng `2643`) và đạt tốc độ khung hình **60 FPS** cho các hoạt ảnh trải bài, lật bài 3D và hiệu ứng rung xúc giác.

---

## 2. When to Use This Skill
- Khi khởi tạo hoặc phát triển ứng dụng React Native / Expo trong thư mục `mobile/`.
- Khi cài đặt thư viện native tương thích với SDK của ứng dụng **Expo Go**.
- Khi xây dựng tầng kết nối mạng FastAPI, xác thực JWT qua `AsyncStorage`, xử lý ảnh 78 lá bài và câu trả lời Markdown từ AI Tarot.
- Khi thiết kế hoạt ảnh lật lá bài Tarot 3D, hiệu ứng rút bài mượt mà 60 FPS kết hợp Haptic Feedback.
- Khi chuyển đổi các tính năng đặc thù của Web (Canvas xuất ảnh Story 9:16, Web Audio âm thanh thiền 432Hz, React Markdown) sang API Native tương ứng.

---

## 3. Core Principles & Architecture Rules

### 3.1 Quản Lý Thư Viện Chuẩn Expo Go
- **Luôn dùng `npx expo install` thay cho `npm install`** đối với mọi gói có mã native hoặc phụ thuộc phiên bản Expo SDK:
  - `expo-haptics`, `expo-av` (hoặc `expo-audio`), `expo-constants`, `expo-sharing`, `expo-file-system`, `expo-status-bar`.
  - `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`.
  - `react-native-view-shot`, `@react-native-async-storage/async-storage`, `react-native-markdown-display`.
- Mục đích: `npx expo install` tự động chọn đúng phiên bản khớp ABI với Expo Go hiện hành, ngăn chặn hoàn toàn lỗi crash *"Native module version mismatch"* hoặc *"TurboModuleRegistry.getEnforcing(...) could not be found"*.

### 3.2 Cấu Hình Mạng Đa Môi Trường (`env.ts`)
- **Tuyệt đối không hardcode `localhost` hay IP cá nhân** trong code gọi API.
- Tự động phân giải `API_ROOT` theo thứ tự ưu tiên chuẩn:
  1. `process.env.EXPO_PUBLIC_API_URL` (URL Ngrok HTTPS khi test từ xa hoặc Domain Production HTTPS thật).
  2. `Constants.expoConfig?.hostUri` (lấy động địa chỉ IP của máy tính đang chạy Metro Bundler khi mở bằng **Expo Go** trên điện thoại thật cùng Wi-Fi, ghép với cổng `2643` của FastAPI).
  3. Fallback theo nền tảng Simulator/Emulator: `http://10.0.2.2:2643` cho **Android Emulator** và `http://localhost:2643` cho **iOS Simulator**.

### 3.3 Hoạt Ảnh 60 FPS & Tương Tác Tarot
- Toàn bộ hoạt ảnh lật thẻ bài 3D, kéo vuốt dải bài và hiệu ứng bay vào 3 ô *Quá khứ - Hiện tại - Tương lai* phải chạy trên **UI Thread** thông qua **`react-native-reanimated`** (`useSharedValue`, `useAnimatedStyle`, `withSpring`, `withTiming`, `interpolate`) kết hợp **`GestureDetector`** (`react-native-gesture-handler`).
- **Tuyệt đối không** dùng `Animated` API mặc định với `useNativeDriver: false` cho các hiệu ứng 3D phức tạp.
- Kết hợp **`expo-haptics`** (`ImpactFeedbackStyle.Light` khi chạm/lướt qua lá bài, `ImpactFeedbackStyle.Medium` khi chọn rút bài, `NotificationFeedbackType.Success` khi hoàn tất 3 lá).

### 3.4 Lưu Trữ & Vòng Đời Form Native
- Lưu JWT token (`tarot_token` / `access_token`) và tùy chọn ngôn ngữ/theme bất đồng bộ bằng **`@react-native-async-storage/async-storage`** (không dùng `localStorage` của trình duyệt).
- Mọi màn hình có ô nhập liệu (Đăng nhập, Đăng ký, Nhập bối cảnh/câu hỏi Tarot, Chat tiếp nối Follow-up, Nạp token) **bắt buộc** bọc trong **`SafeAreaView`** và **`KeyboardAvoidingView`** (`behavior={Platform.OS === 'ios' ? 'padding' : 'height'}`), kèm `ScrollView` có `keyboardShouldPersistTaps="handled"` để bàn phím ảo không che khuất nút bấm.
- Tách biệt hoàn toàn Business Logic (API service, Custom Hooks) ra khỏi Presentation Components.

### 3.5 Bảng Ánh Xạ Web API Sang Native API Cho Tarot Talk

| Tính năng trên Web (`frontend/`) | Giải pháp Native trên Expo (`mobile/`) |
| :--- | :--- |
| `<canvas>` xuất thẻ Story 9:16 (`StoryCardModal`) | **`react-native-view-shot`** (`captureRef`) chụp React View ➔ **`expo-sharing`** (`Sharing.shareAsync`) |
| Web Audio API / `<audio>` nhạc 432Hz & chuông Tây Tạng | **`expo-av`** (`Audio.Sound.createAsync`) hoặc **`expo-audio`** với cấu hình `playsInSilentModeIOS: true` |
| `react-markdown` + `remark-gfm` | **`react-native-markdown-display`** với custom rules & stylesheet Mystic Dark |
| `localStorage` lưu JWT | **`@react-native-async-storage/async-storage`** |
| CSS `perspective` + `rotateY` hover/click | **`react-native-reanimated`** (`perspective: 1000`, `rotateY` nội suy 0° ➔ 180°) + `backfaceVisibility: 'hidden'` |

---

## 4. Concrete Code Patterns

### 4.1 Cài Đặt Thư Viện Chuẩn Expo Go
```bash
# Khởi tạo dự án nếu chưa có
npx create-expo-app@latest mobile --template blank-typescript
cd mobile

# Luôn dùng npx expo install để khớp SDK Expo Go
npx expo install expo-constants expo-haptics expo-av expo-sharing expo-status-bar
npx expo install react-native-reanimated react-native-gesture-handler react-native-safe-area-context
npx expo install @react-native-async-storage/async-storage react-native-view-shot react-native-markdown-display
```

### 4.2 Tầng Cấu Hình Mạng Tự Động Đa Môi Trường (`mobile/src/utils/env.ts`)
```typescript
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const BACKEND_PORT = 2643;

/**
 * Tự động xác định URL gốc của FastAPI Backend cho Expo Go, Emulator và Production.
 */
export const getApiRoot = (): string => {
  // 1. Ưu tiên biến môi trường công khai (Ngrok HTTPS hoặc Production Domain)
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  // 2. Expo Go trên điện thoại thật: trích xuất IP máy tính chạy Metro Bundler
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const metroHost = hostUri.split(':')[0];
    // Loại trừ tunnel domain của Expo để tránh trỏ nhầm vào cổng 2643 trên server Expo
    if (metroHost && !metroHost.includes('exp.direct') && !metroHost.includes('ngrok')) {
      return `http://${metroHost}:${BACKEND_PORT}`;
    }
  }

  // 3. Fallback cho Android Studio Emulator & iOS Simulator
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${BACKEND_PORT}`;
  }
  return `http://localhost:${BACKEND_PORT}`;
};

export const API_ROOT = getApiRoot();
export const API_BASE_URL = `${API_ROOT}/api/v1`;

export const resolveAssetUrl = (path?: string): string => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_ROOT}${normalized}`;
};
```

### 4.3 Thẻ Bài Tarot Lật 3D 60 FPS Với Reanimated & Haptics (`TarotFlipCard.tsx`)
```tsx
import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

interface TarotFlipCardProps {
  frontImageUrl: string;
  backImageUrl: string;
  isFlipped: boolean;
  onSelect: () => void;
}

export const TarotFlipCard: React.FC<TarotFlipCardProps> = ({
  frontImageUrl,
  backImageUrl,
  isFlipped,
  onSelect,
}) => {
  const spin = useSharedValue(isFlipped ? 1 : 0);
  const scale = useSharedValue(1);

  React.useEffect(() => {
    spin.value = withTiming(isFlipped ? 1 : 0, { duration: 550 });
  }, [isFlipped, spin]);

  const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(spin.value, [0, 1], [180, 360]);
    return {
      transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }, { scale: scale.value }],
    };
  });

  const backAnimatedStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(spin.value, [0, 1], [0, 180]);
    return {
      transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }, { scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.94);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    if (!isFlipped) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      onSelect();
    }
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={styles.cardContainer}
    >
      {/* Mặt sau lá bài (Úp) */}
      <Animated.View style={[styles.cardFace, backAnimatedStyle]}>
        <Image source={{ uri: backImageUrl }} style={styles.cardImage} resizeMode="cover" />
      </Animated.View>

      {/* Mặt trước lá bài (Ngửa) */}
      <Animated.View style={[styles.cardFace, styles.cardFront, frontAnimatedStyle]}>
        <Image source={{ uri: frontImageUrl }} style={styles.cardImage} resizeMode="cover" />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: 96,
    height: 156,
  },
  cardFace: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(245, 158, 11, 0.55)',
    backgroundColor: '#13111c',
  },
  cardFront: {
    borderColor: '#f59e0b',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
});
```

### 4.4 Lưu Trữ JWT Với AsyncStorage & Bọc Form Với KeyboardAvoidingView
```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const TokenStorage = {
  async getToken(): Promise<string | null> {
    return (await AsyncStorage.getItem('tarot_token')) || (await AsyncStorage.getItem('access_token'));
  },
  async setToken(token: string): Promise<void> {
    await AsyncStorage.setItem('tarot_token', token);
  },
  async clearToken(): Promise<void> {
    await AsyncStorage.multiRemove(['tarot_token', 'access_token']);
  },
};

// Mẫu bọc màn hình nhập câu hỏi Tarot / Đăng nhập
export const TarotFormScreenWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SafeAreaView style={formStyles.safeArea} edges={['top', 'bottom']}>
    <KeyboardAvoidingView
      style={formStyles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        contentContainerStyle={formStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const formStyles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0a0a0f' },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 32 },
});
```

### 4.5 Chụp Thẻ Story 9:16 & Chia Sẻ Native (`ViewShot` + `expo-sharing`)
```tsx
import React, { useRef } from 'react';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

export const useNativeStoryExport = () => {
  const storyViewRef = useRef<ViewShot | null>(null);

  const exportStoryCard = async () => {
    if (!storyViewRef.current) return;
    const uri = await captureRef(storyViewRef, {
      format: 'png',
      quality: 1.0,
      result: 'tmpfile',
    });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Chia sẻ Thông Điệp Tarot Talk',
      });
    }
  };

  return { storyViewRef, exportStoryCard };
};
```

---

## 5. Common Pitfalls & Anti-Patterns to Avoid
1. **Dùng `npm install react-native-reanimated` trực tiếp:** Dễ cài nhầm phiên bản không khớp với Expo Go SDK gây crash ngay khi mở app. Luôn phải dùng `npx expo install`.
2. **Quên thêm plugin `react-native-reanimated/plugin` ở cuối mảng `plugins` trong `babel.config.js`:** Khiến Reanimated báo lỗi *"Worklets failed to initialize"* hoặc lag toàn bộ UI. (Lưu ý: từ Expo SDK 50+, `babel-preset-expo` tự động cấu hình nếu không custom `babel.config.js`, nhưng nếu có file `babel.config.js`, `react-native-reanimated/plugin` bắt buộc đứng cuối cùng).
3. **Truy cập `http://localhost:2643` trong ứng dụng Expo Go:** Trên điện thoại thật, `localhost` là chính chiếc điện thoại đó chứ không phải máy tính chạy FastAPI. Bắt buộc dùng `getApiRoot()` đọc từ `Constants.expoConfig?.hostUri` hoặc `EXPO_PUBLIC_API_URL`.
4. **Dùng `window`, `document`, `localStorage`, `<canvas>` trong `mobile/`:** Gây lỗi `ReferenceError` trên Hermes JS Engine. Phải thay bằng `AsyncStorage`, `ViewShot`, `expo-av`.
5. **Thiếu `backfaceVisibility: 'hidden'` khi làm thẻ bài 3D:** Làm mặt trước và mặt sau lá bài bị lồng đè chớp nháy khi xoay qua góc `90deg`.

---

## 6. Verification Checklist
- [ ] Mọi package native trong `mobile/package.json` được cài qua `npx expo install` và tương thích với Expo Go.
- [ ] `env.ts` phân giải đúng `API_ROOT` cho cả 3 kịch bản: Expo Go Wi-Fi (`hostUri`), Android Emulator (`10.0.2.2:2643`), và `EXPO_PUBLIC_API_URL` (Ngrok/Production).
- [ ] Hoạt ảnh trải/lật 3 lá bài dùng `react-native-reanimated` chạy mượt 60 FPS kết hợp `expo-haptics`.
- [ ] JWT token lưu trữ an toàn qua `AsyncStorage`, không gọi `localStorage`.
- [ ] Các màn hình form đều bọc `SafeAreaView` + `KeyboardAvoidingView` + `keyboardShouldPersistTaps="handled"`.
- [ ] Tính năng xuất Story 9:16 dùng `react-native-view-shot` + `expo-sharing`, âm thanh dùng `expo-av`/`expo-audio`, Markdown dùng `react-native-markdown-display`.

