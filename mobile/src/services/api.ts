import { API_BASE_URL, API_ROOT } from '../config/env';
import {
  AuthResponse,
  ChatHistoryRawMessage,
  DailyStatusResponse,
  DrawDailyCardResponse,
  FollowupPayload,
  FollowupResponse,
  LanguageCode,
  PaymentCreateResponse,
  PaymentPackage,
  PaymentStatusResponse,
  PolicyItem,
  SiteConfig,
  TarotCardData,
  TarotReadingPayload,
  TarotReadingResponse,
  TokenHistoryItem,
  User,
} from '../types';
import { AppStorage } from './storage';

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(message: string, status: number = 0, detail?: string) {
    super(message);
    this.status = status;
    this.detail = detail || message;
  }
}

const getAuthHeaders = async (): Promise<Record<string, string>> => {
  const token = await AppStorage.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const parseErrorDetail = async (response: Response, fallback: string): Promise<string> => {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') return data.detail;
  } catch {
    // Ignore non-JSON error body
  }
  return fallback;
};

export const CARD_BACK_IMAGE = `${API_ROOT}/tarot/mat_sau.png`;

export const resolveCardImage = (imgPath?: string | null): string => {
  if (!imgPath) return CARD_BACK_IMAGE;
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) return imgPath;
  if (imgPath.startsWith('/')) return `${API_ROOT}${imgPath}`;
  return `${API_ROOT}/tarot/cards/${imgPath}`;
};

export const mobileApi = {
  async login(username: string, password: string): Promise<AuthResponse> {
    const body = new URLSearchParams({
      username: username.trim(),
      password,
    }).toString();

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Đăng nhập thất bại');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async register(
    username: string,
    email: string,
    password: string,
    language: LanguageCode = 'vi'
  ): Promise<{
    message: string;
    requires_verification?: boolean;
    email?: string;
    cooldown_seconds?: number;
  }> {
    const body = new URLSearchParams({
      username: username.trim(),
      email: email.trim(),
      password,
      language,
    }).toString();

    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Đăng ký thất bại');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async verifyEmailOtp(email: string, otp: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/verify-email-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
    });
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Xác thực OTP thất bại');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async resendOtp(
    email: string,
    purpose: 'register' | 'reset_password' = 'register',
    language: LanguageCode = 'vi'
  ): Promise<{ message: string; cooldown_seconds?: number }> {
    const response = await fetch(`${API_BASE_URL}/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), purpose, language }),
    });
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể gửi lại mã OTP');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async forgotPassword(
    email: string,
    language: LanguageCode = 'vi'
  ): Promise<{ message: string; cooldown_seconds?: number }> {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), language }),
    });
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể gửi mã OTP khôi phục');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async verifyResetOtp(email: string, otp: string): Promise<{ message: string; reset_token: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/verify-reset-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
    });
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Mã OTP khôi phục không hợp lệ');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async resetPassword(payload: {
    email: string;
    new_password: string;
    otp?: string;
    reset_token?: string;
  }): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Đặt lại mật khẩu thất bại');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async checkAuth(): Promise<User> {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/auth/check`, { headers });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Phiên đăng nhập đã hết hạn');
      throw new ApiError(detail, response.status, detail);
    }
    const data = await response.json();
    return data.user;
  },

  async updateProfile(payload: {
    full_name?: string;
    picture_url?: string;
    current_password?: string;
    new_password?: string;
  }): Promise<{ message: string }> {
    const authHeaders = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Cập nhật hồ sơ thất bại');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async getTokenHistory(): Promise<{ history: TokenHistoryItem[] }> {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/auth/tokens/history`, { headers });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể tải lịch sử năng lượng');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async getSiteConfig(): Promise<SiteConfig> {
    const response = await fetch(`${API_BASE_URL}/config`);
    if (!response.ok) {
      throw new ApiError('Không thể tải cấu hình hệ thống', response.status);
    }
    return response.json();
  },

  async getDeck(): Promise<{ cards: TarotCardData[] }> {
    const response = await fetch(`${API_BASE_URL}/deck`);
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể tải bộ bài 78 lá');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async sendTarotReading(payload: TarotReadingPayload): Promise<TarotReadingResponse> {
    const authHeaders = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể kết nối AI Tarot');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async sendFollowup(payload: FollowupPayload): Promise<FollowupResponse> {
    const authHeaders = await getAuthHeaders();
    const body = JSON.stringify(payload);
    let response = await fetch(`${API_BASE_URL}/chat/followup`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
      },
      body,
    });

    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/chat/followup`, {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json',
        },
        body,
      });
    }

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể gửi câu hỏi tiếp nối');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async getDailyStatus(): Promise<DailyStatusResponse> {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/chat/daily/status`, { headers });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể kiểm tra trạng thái Quẻ Ngày');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async drawDailyCard(language: LanguageCode = 'vi'): Promise<DrawDailyCardResponse> {
    const authHeaders = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/chat/daily`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ language }),
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể rút Quẻ Ngày mới');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async getHistory(): Promise<{ history: ChatHistoryRawMessage[] }> {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/history`, { headers });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể tải lịch sử trải bài');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async deleteHistory(): Promise<{ message: string }> {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/history`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể xóa lịch sử trải bài');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async getPackages(): Promise<{ packages: PaymentPackage[] }> {
    const response = await fetch(`${API_BASE_URL}/payment/packages`);
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể tải danh sách gói nạp');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async createPayment(packageId: number): Promise<PaymentCreateResponse> {
    const authHeaders = await getAuthHeaders();
    const body = new URLSearchParams({
      package_id: String(packageId),
    }).toString();

    const response = await fetch(`${API_BASE_URL}/payment/create`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể khởi tạo hóa đơn nạp tiền');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async checkPaymentStatus(paymentId: number): Promise<PaymentStatusResponse> {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/payment/status/${paymentId}`, { headers });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể kiểm tra trạng thái thanh toán');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async reportPayment(paymentId: number, description: string): Promise<{ message: string }> {
    const authHeaders = await getAuthHeaders();
    const body = new URLSearchParams({
      payment_id: String(paymentId),
      description: description.trim() || 'Thanh toán bị lỗi hoặc chưa cộng Token',
    }).toString();

    const response = await fetch(`${API_BASE_URL}/payment/report`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể gửi báo cáo sự cố');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async getPolicies(): Promise<PolicyItem[]> {
    const response = await fetch(`${API_BASE_URL}/policies`);
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể tải danh sách chính sách');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },

  async getPolicyBySlug(slug: string): Promise<PolicyItem> {
    const response = await fetch(`${API_BASE_URL}/policies/${slug}`);
    if (!response.ok) {
      const detail = await parseErrorDetail(response, 'Không thể tải nội dung chính sách');
      throw new ApiError(detail, response.status, detail);
    }
    return response.json();
  },
};
