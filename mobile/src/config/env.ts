import Constants from 'expo-constants';
import { Platform } from 'react-native';

const BACKEND_PORT = 2643;

/**
 * Tự động xác định URL gốc của FastAPI Backend theo thứ tự ưu tiên:
 * 1. Biến môi trường EXPO_PUBLIC_API_URL (VD: link Ngrok https://... hoặc domain Production thật)
 * 2. Tự động lấy IP máy tính đang chạy `npx expo start` (từ Expo Go qua LAN Wi-Fi)
 * 3. Fallback cho máy giả lập Android Studio (10.0.2.2) / iOS Simulator (localhost)
 */
export const getApiRoot = (): string => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const hostIp = hostUri.split(':')[0];
    if (hostIp && !hostIp.includes('exp.direct') && !hostIp.includes('ngrok')) {
      return `http://${hostIp}:${BACKEND_PORT}`;
    }
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${BACKEND_PORT}`;
  }
  return `http://localhost:${BACKEND_PORT}`;
};

export const API_ROOT = getApiRoot();
export const API_BASE_URL = `${API_ROOT}/api/v1`;

/**
 * Chuẩn hóa URL tài nguyên tĩnh (ảnh lá bài Tarot, logo, audio) từ Backend
 */
export const resolveAssetUrl = (path?: string | null): string => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_ROOT}${normalized}`;
};

