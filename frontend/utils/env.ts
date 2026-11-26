/// <reference types="vite/client" />
import { Capacitor } from '@capacitor/core';

/**
 * Tự động xác định URL gốc của Backend theo thứ tự ưu tiên:
 * 1. Biến môi trường VITE_API_URL (dùng cho Production HTTPS hoặc cấu hình ép buộc)
 * 2. Native Android (Capacitor):
 *    - Nếu có VITE_NATIVE_DEV_API_URL (IP LAN khi test máy thật qua Wi-Fi) -> ưu tiên dùng
 *    - Mặc định cho máy giả lập Android Studio -> http://10.0.2.2:2643
 * 3. Native iOS (Capacitor): http://localhost:2643 (hoặc VITE_NATIVE_DEV_API_URL)
 * 4. Web Browser (Dev Vite / Nginx Production): dùng '' (relative path qua proxy) hoặc http://localhost:2643
 */
export const getApiRoot = (): string => {
  const envApiUrl = import.meta.env.VITE_API_URL?.trim();
  const nativeDevUrl = import.meta.env.VITE_NATIVE_DEV_API_URL?.trim();

  if (Capacitor.isNativePlatform()) {
    // Nếu đang build bản Production có domain HTTPS thật
    if (import.meta.env.PROD && envApiUrl && !envApiUrl.includes('localhost')) {
      return envApiUrl.replace(/\/+$/, '');
    }
    // Nếu người dùng cấu hình IP LAN để test trên điện thoại thật cùng Wi-Fi
    if (nativeDevUrl) {
      return nativeDevUrl.replace(/\/+$/, '');
    }
    const platform = Capacitor.getPlatform();
    if (platform === 'android') {
      return 'http://10.0.2.2:2643';
    }
    return 'http://localhost:2643';
  }

  // Trên trình duyệt Web (kể cả DEV lẫn PROD):
  // Tuyệt đối không trả về http://localhost:2643 mà trả về '' (relative path)
  // để mọi request /api/v1/... và /tarot/... đi qua Vite Proxy (khi dev) hoặc Nginx Reverse Proxy (khi prod)
  if (envApiUrl) {
    return envApiUrl.replace(/\/+$/, '');
  }
  return '';
};

export const API_ROOT = getApiRoot();
export const API_BASE_URL = `${API_ROOT}/api/v1`;

/**
 * Feature Flag: Kích hoạt không gian Vòm Cầu 3D Tarot Cosmos mới (mặc định BẬT trên Production).
 * Tắt bằng VITE_COSMOS_UI=0 / false hoặc override nhanh qua ?cosmos=0 / ?cosmos=1 trên URL.
 */
export const isCosmosUiEnabled = (): boolean => {
  if (typeof window !== 'undefined') {
    try {
      const param = new URLSearchParams(window.location.search).get('cosmos');
      if (param === '1' || param === 'true') return true;
      if (param === '0' || param === 'false') return false;
    } catch {
      // ignore invalid URL search
    }
  }
  const flag = import.meta.env.VITE_COSMOS_UI?.trim().toLowerCase();
  if (flag === '0' || flag === 'false') return false;
  return true;
};

/**
 * Chuẩn hóa URL ảnh lá bài Tarot để hoạt động trên cả Web lẫn Capacitor WebView
 */
export const resolveAssetUrl = (path: string): string => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_ROOT}${normalizedPath}`;
};

