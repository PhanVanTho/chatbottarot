
import { AuthResponse, ChatResponse, PaymentPackage, PaymentInvoice, PaymentStatus, User, TarotRequest, Policy, PolicyUpdateData, DailyCardStatusResponse, FollowupResponse, AiModelConfigResponse, AiModelConfigUpdate, AiModelTestResult } from './types';
import { API_ROOT, API_BASE_URL, resolveAssetUrl } from './utils/env';

export { API_ROOT, API_BASE_URL, resolveAssetUrl };
const BASE_URL = API_BASE_URL;

const getHeaders = () => {
  const token = localStorage.getItem('access_token') || localStorage.getItem('tarot_token');
  return {
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

const buildHttpError = (responseStatus: number, errBody: any, fallbackMessage: string): any => {
  const error: any = new Error(errBody?.detail || fallbackMessage);
  error.status = responseStatus;
  error.detail = errBody?.detail || fallbackMessage;
  error.code = errBody?.code;
  error.requires_bank_transfer = errBody?.requires_bank_transfer;
  error.free_readings_limit = errBody?.free_readings_limit;
  error.current_balance = errBody?.current_balance;
  error.package_selector_hidden = errBody?.package_selector_hidden;
  error.pricing_options = errBody?.pricing_options;
  error.bank_transfer_info = errBody?.bank_transfer_info;
  error.response = { status: responseStatus, data: errBody };
  return error;
};

export const api = {
  // Auth
  async login(formData: FormData): Promise<AuthResponse> {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      let detail = 'Đăng nhập thất bại';
      try {
        const err = await response.json();
        if (err.detail) detail = err.detail;
      } catch (e) {}
      const error: any = new Error(detail);
      error.status = response.status;
      error.detail = detail;
      error.response = { status: response.status, data: { detail } };
      throw error;
    }
    return response.json();
  },

  async register(formData: FormData): Promise<{
    message: string;
    requires_verification?: boolean;
    email?: string;
    cooldown_seconds?: number;
  }> {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      let detail = 'Đăng ký thất bại';
      try {
        const err = await response.json();
        if (err.detail) detail = err.detail;
      } catch (e) {}
      const error: any = new Error(detail);
      error.status = response.status;
      error.detail = detail;
      error.response = { status: response.status, data: { detail } };
      throw error;
    }
    return response.json();
  },

  async verifyEmailOtp(email: string, otp: string): Promise<AuthResponse> {
    const response = await fetch(`${BASE_URL}/auth/verify-email-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    if (!response.ok) {
      let detail = 'Xác thực OTP thất bại';
      try {
        const err = await response.json();
        if (err.detail) detail = err.detail;
      } catch (e) {}
      const error: any = new Error(detail);
      error.status = response.status;
      error.detail = detail;
      throw error;
    }
    return response.json();
  },

  async resendOtp(
    email: string,
    purpose: 'register' | 'reset_password' = 'register',
    language: 'vi' | 'en' = 'vi'
  ): Promise<{ message: string; cooldown_seconds?: number }> {
    const response = await fetch(`${BASE_URL}/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, purpose, language }),
    });
    if (!response.ok) {
      let detail = 'Không thể gửi lại mã OTP';
      try {
        const err = await response.json();
        if (err.detail) detail = err.detail;
      } catch (e) {}
      const error: any = new Error(detail);
      error.status = response.status;
      error.detail = detail;
      throw error;
    }
    return response.json();
  },

  async forgotPassword(email: string, language: 'vi' | 'en' = 'vi'): Promise<{ message: string; cooldown_seconds?: number }> {
    const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, language }),
    });
    if (!response.ok) {
      let detail = 'Không thể gửi mã OTP khôi phục';
      try {
        const err = await response.json();
        if (err.detail) detail = err.detail;
      } catch (e) {}
      const error: any = new Error(detail);
      error.status = response.status;
      error.detail = detail;
      throw error;
    }
    return response.json();
  },

  async verifyResetOtp(email: string, otp: string): Promise<{ message: string; reset_token: string }> {
    const response = await fetch(`${BASE_URL}/auth/verify-reset-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    if (!response.ok) {
      let detail = 'Mã OTP khôi phục không hợp lệ';
      try {
        const err = await response.json();
        if (err.detail) detail = err.detail;
      } catch (e) {}
      const error: any = new Error(detail);
      error.status = response.status;
      error.detail = detail;
      throw error;
    }
    return response.json();
  },

  async resetPassword(payload: {
    email: string;
    new_password: string;
    otp?: string;
    reset_token?: string;
  }): Promise<{ message: string }> {
    const response = await fetch(`${BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      let detail = 'Đặt lại mật khẩu thất bại';
      try {
        const err = await response.json();
        if (err.detail) detail = err.detail;
      } catch (e) {}
      const error: any = new Error(detail);
      error.status = response.status;
      error.detail = detail;
      throw error;
    }
    return response.json();
  },

  async checkAuth(): Promise<User> {
    const response = await fetch(`${BASE_URL}/auth/check`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Phiên làm việc hết hạn');
    const data = await response.json();
    return data.user;
  },

  async getGoogleLoginUrl(): Promise<string> {
    const response = await fetch(`${BASE_URL}/auth/google/login`);
    if (!response.ok) {
      let msg = 'Không thể kết nối với dịch vụ Google';
      try {
        const err = await response.json();
        if (err.detail) msg = err.detail;
      } catch (e) {}
      throw new Error(msg);
    }
    const data = await response.json();
    return data.auth_url;
  },

  async exchangeGoogleCode(code: string): Promise<AuthResponse> {
    const response = await fetch(`${BASE_URL}/auth/google/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    if (!response.ok) {
      let detail = 'Không thể hoàn tất đăng nhập Google';
      try {
        const err = await response.json();
        if (err?.detail) detail = err.detail;
      } catch (e) {}
      throw new Error(detail);
    }
    return response.json();
  },

  // Chat
  async sendMessage(request: TarotRequest): Promise<ChatResponse> {
    const response = await fetch(`${BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw buildHttpError(response.status, err, 'Không thể gửi tin nhắn');
    }
    return response.json();
  },

  async chat(
    cards: string[],
    field: string,
    context: string,
    custom_key_type?: string,
    custom_api_key?: string,
    language: string = 'vi'
  ): Promise<ChatResponse> {
    const payload: TarotRequest = {
      cards,
      field,
      context,
      custom_key_type: custom_key_type as TarotRequest['custom_key_type'],
      custom_api_key,
      language: (language === 'en' ? 'en' : 'vi') as TarotRequest['language'],
    };
    return this.sendMessage(payload);
  },

  async getChatHistory(): Promise<{ history: any[] }> {
    const response = await fetch(`${BASE_URL}/history`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải lịch sử chat');
    return response.json();
  },

  async deleteChatHistory(): Promise<{ message: string }> {
    const response = await fetch(`${BASE_URL}/history`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể xóa lịch sử chat');
    return response.json();
  },

  async getSiteConfig(): Promise<{ 
    logo_url: string; 
    site_title: string;
    maintenance_banner_enabled?: boolean;
    maintenance_banner_text?: string;
    package_selector_hidden_by_default?: boolean;
    free_readings_limit?: number;
    signup_bonus_tokens?: number;
  }> {
    const response = await fetch(`${BASE_URL}/config`);
    if (!response.ok) throw new Error('Không thể tải cấu hình website');
    return response.json();
  },

  async getTarotDeck(): Promise<{ cards: any[] }> {
    const response = await fetch(`${BASE_URL}/deck`);
    if (!response.ok) throw new Error('Không thể tải bộ bài');
    return response.json();
  },

  // Daily Card
  async getDailyCardStatus(): Promise<DailyCardStatusResponse> {
    let response = await fetch(`${BASE_URL}/chat/daily/status`, {
      headers: getHeaders(),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/chat/daily/status`, { headers: getHeaders() });
    }
    if (!response.ok) throw new Error('Không thể kiểm tra trạng thái quẻ bài hàng ngày');
    return response.json();
  },

  async drawDailyCard(language: string = 'vi', custom_api_key?: string, custom_key_type?: string): Promise<DailyCardStatusResponse> {
    const payload = { language, custom_api_key, custom_key_type };
    let response = await fetch(`${BASE_URL}/chat/daily`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/chat/daily`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể rút quẻ bài ngày mới');
    }
    return response.json();
  },

  // Follow-up Chat
  async askFollowup(payload: {
    original_question: string;
    original_answer: string;
    cards?: string[];
    field?: string;
    followup_question: string;
    language?: string;
    custom_key_type?: string;
    custom_api_key?: string;
  }): Promise<FollowupResponse> {
    let response = await fetch(`${BASE_URL}/chat/followup`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/chat/followup`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw buildHttpError(response.status, err, 'Không thể gửi câu hỏi tiếp nối');
    }
    return response.json();
  },

  // Payment
  async getPackages(): Promise<{ packages: PaymentPackage[] }> {
    const response = await fetch(`${BASE_URL}/payment/packages`);
    if (!response.ok) throw new Error('Không thể tải gói nạp');
    return response.json();
  },

  async createInvoice(packageId: number): Promise<PaymentInvoice> {
    const formData = new FormData();
    formData.append('package_id', packageId.toString());
    const response = await fetch(`${BASE_URL}/payment/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: formData,
    });
    if (!response.ok) throw new Error('Không thể tạo hóa đơn');
    return response.json();
  },

  async getPaymentStatus(paymentId: number): Promise<PaymentStatus> {
    const response = await fetch(`${BASE_URL}/payment/status/${paymentId}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể kiểm tra trạng thái');
    return response.json();
  },

  async getTokenHistory(): Promise<{ history: any[] }> {
    const response = await fetch(`${BASE_URL}/auth/tokens/history`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải lịch sử giao dịch');
    return response.json();
  },

  // Admin
  async adminGetUsers(): Promise<{ users: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/users`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải danh sách người dùng');
    return response.json();
  },

  async adminUpdateUserBalance(userId: number, adjustment: number | { type: string, amount: number }): Promise<any> {
    const body = typeof adjustment === 'number' ? { token_balance: adjustment } : adjustment;
    const response = await fetch(`${BASE_URL}/admin/users/${userId}/balance`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error('Cập nhật số dư thất bại');
    return response.json();
  },

  async adminDeleteUser(userId: number): Promise<any> {
    const response = await fetch(`${BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) {
      let detail = 'Xóa người dùng thất bại';
      try {
        const err = await response.json();
        if (err?.detail) detail = err.detail;
      } catch {}
      throw new Error(detail);
    }
    return response.json();
  },

  async adminGetUserDetail(userId: number): Promise<{ user: any, token_history: any[], chat_logs: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/users/${userId}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải chi tiết người dùng');
    return response.json();
  },

  async adminUpdateUser(userId: number, data: { full_name?: string, password?: string, token_balance?: number, is_admin?: number }): Promise<any> {
    const response = await fetch(`${BASE_URL}/admin/users/${userId}`, {
      method: 'PUT',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Cập nhật người dùng thất bại');
    return response.json();
  },

  async userProfileUpdate(data: { full_name?: string, picture_url?: string, current_password?: string, new_password?: string }): Promise<any> {
    const response = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.detail || 'Cập nhật hồ sơ thất bại');
    }
    return response.json();
  },

  async adminGetPackages(): Promise<{ packages: PaymentPackage[] }> {
    const response = await fetch(`${BASE_URL}/admin/packages`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải danh sách gói nạp');
    return response.json();
  },

  async adminCreatePackage(pkg: { name: string, tokens: number, amount_vnd: number }): Promise<any> {
    const response = await fetch(`${BASE_URL}/admin/packages`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(pkg),
    });
    if (!response.ok) throw new Error('Tạo gói nạp thất bại');
    return response.json();
  },

  async adminDeletePackage(packageId: number): Promise<any> {
    const response = await fetch(`${BASE_URL}/admin/packages/${packageId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Xóa gói nạp thất bại');
    return response.json();
  },

  async adminUpdatePackage(packageId: number, pkg: { name: string, tokens: number, amount_vnd: number }): Promise<any> {
    const response = await fetch(`${BASE_URL}/admin/packages/${packageId}`, {
      method: 'PUT',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(pkg),
    });
    if (!response.ok) throw new Error('Cập nhật gói nạp thất bại');
    return response.json();
  },

  async adminGetTokenHistory(): Promise<{ history: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/token-history`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải lịch sử token toàn hệ thống');
    return response.json();
  },

  async adminGetPayments(): Promise<{ payments: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/payments`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải lịch sử thanh toán');
    return response.json();
  },

  async adminGetChatLogs(): Promise<{ logs: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/chat-logs`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải lịch sử chat');
    return response.json();
  },

  async adminGetSettings(): Promise<{
    rate: number,
    logo_url: string,
    site_title: string,
    seo_description: string,
    seo_keywords: string,
    seo_author: string,
    favicon_url: string,
    no_answer_fallback: string,
    rate_per_1000: number,
    signup_bonus_tokens?: number,
    package_selector_hidden_by_default?: boolean,
    hide_packages_ui?: boolean,
    maintenance_banner_enabled?: boolean,
    maintenance_banner_text?: string,
    google_auth_enabled?: boolean,
    google_client_id?: string,
    google_client_secret_masked?: string,
    google_redirect_uri?: string,
    sepay_enabled?: boolean,
    sepay_bank_brand?: string,
    sepay_account_number?: string,
    sepay_account_holder?: string,
    sepay_api_key_masked?: string,
    email_otp_enabled?: boolean,
    email_provider?: 'smtp' | 'resend' | 'brevo',
    smtp_host?: string,
    smtp_port?: number,
    smtp_user?: string,
    smtp_password_masked?: string,
    has_smtp_password?: boolean,
    smtp_from_name?: string,
    email_api_key_masked?: string,
    has_email_api_key?: boolean
  }> {
    const response = await fetch(`${BASE_URL}/admin/settings`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải cấu hình hệ thống');
    return response.json();
  },

  async adminSyncFromHtml(): Promise<any> {
    const response = await fetch(`${BASE_URL}/admin/sync-from-html`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Đồng bộ từ link HTML thất bại');
    return response.json();
  },

  async adminUpdateSettings(settings: {
    rate_per_1000?: number,
    logo_url?: string,
    favicon_url?: string,
    site_title?: string,
    seo_description?: string,
    seo_keywords?: string,
    seo_author?: string,
    no_answer_fallback?: string,
    signup_bonus_tokens?: number,
    package_selector_hidden_by_default?: boolean,
    hide_packages_ui?: boolean,
    maintenance_banner_enabled?: boolean,
    maintenance_banner_text?: string,
    google_auth_enabled?: boolean,
    google_client_id?: string,
    google_client_secret?: string,
    google_redirect_uri?: string,
    sepay_enabled?: boolean,
    sepay_bank_brand?: string,
    sepay_account_number?: string,
    sepay_account_holder?: string,
    sepay_api_key?: string,
    email_otp_enabled?: boolean,
    email_provider?: string,
    smtp_host?: string,
    smtp_port?: number | string,
    smtp_user?: string,
    smtp_password?: string,
    smtp_from_name?: string,
    email_api_key?: string
  }): Promise<any> {
    const response = await fetch(`${BASE_URL}/admin/settings`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!response.ok) throw new Error('Cập nhật cấu hình thất bại');
    return response.json();
  },

  async adminSendTestEmail(to_email: string): Promise<{ status: string; provider: string; message: string }> {
    const response = await fetch(`${BASE_URL}/admin/settings/test-email`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ to_email }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.detail || 'Gửi email thử thất bại');
    }
    return data;
  },

  async adminGetGoogleSettings(): Promise<{
    enabled: boolean;
    client_id: string;
    client_secret_masked: string;
    redirect_uri: string;
  }> {
    const response = await fetch(`${BASE_URL}/admin/settings/google`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải cấu hình Google OAuth');
    return response.json();
  },

  async adminSaveGoogleSettings(payload: {
    enabled?: boolean;
    client_id?: string;
    client_secret?: string;
    redirect_uri?: string;
  }): Promise<{ message: string; settings: any }> {
    const response = await fetch(`${BASE_URL}/admin/settings/google`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể lưu cấu hình Google OAuth');
    }
    return response.json();
  },

  async adminGetSepaySettings(): Promise<{
    enabled: boolean;
    bank_brand: string;
    account_number: string;
    account_holder: string;
    api_key_masked: string;
  }> {
    let response = await fetch(`${BASE_URL}/admin/sepay-config`, {
      headers: getHeaders(),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/sepay-config`, {
        headers: getHeaders(),
      });
    }
    if (!response.ok) throw new Error('Không thể tải cấu hình SePay');
    return response.json();
  },

  async adminSaveSepaySettings(payload: {
    enabled?: boolean;
    bank_brand?: string;
    account_number?: string;
    account_holder?: string;
    api_key?: string;
    sepay_enabled?: string;
    sepay_bank_brand?: string;
    sepay_account_number?: string;
    sepay_account_holder?: string;
    sepay_api_key?: string;
  }): Promise<{ message: string; settings?: any; status?: string }> {
    const body = {
      ...payload,
      sepay_enabled: payload.sepay_enabled ?? (payload.enabled !== undefined ? (payload.enabled ? '1' : '0') : '1'),
      sepay_bank_brand: payload.sepay_bank_brand || payload.bank_brand || 'MBBank',
      sepay_account_number: payload.sepay_account_number || payload.account_number || '',
      sepay_account_holder: payload.sepay_account_holder || payload.account_holder || '',
      sepay_api_key: payload.sepay_api_key || payload.api_key || '',
    };
    let response = await fetch(`${BASE_URL}/admin/sepay-config`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/sepay-config`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    }
    if (!response.ok && response.status === 404) {
      response = await fetch(`${BASE_URL}/admin/settings/sepay`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    }
    if (!response.ok && response.status === 404) {
      // Fallback directly to universal admin settings endpoint
      response = await fetch(`${BASE_URL}/admin/settings`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể lưu cấu hình SePay');
    }
    return response.json();
  },

  async adminTestSepayConnection(payload?: {
    bank_brand?: string;
    account_number?: string;
    api_key?: string;
    sepay_bank_brand?: string;
    sepay_account_number?: string;
    sepay_api_key?: string;
  }): Promise<{
    status: 'success' | 'error';
    message: string;
    latency_ms?: number;
    bank_brand?: string;
    account_number?: string;
    transactions_found?: number;
  }> {
    const body = payload ? {
      ...payload,
      sepay_bank_brand: payload.sepay_bank_brand || payload.bank_brand,
      sepay_account_number: payload.sepay_account_number || payload.account_number,
      sepay_api_key: payload.sepay_api_key || payload.api_key,
    } : {};
    let response = await fetch(`${BASE_URL}/admin/sepay-test`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/sepay-test`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    }
    if (!response.ok && response.status === 404) {
      response = await fetch(`${BASE_URL}/admin/settings/sepay-test`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Kiểm tra kết nối SePay thất bại');
    }
    return response.json();
  },

  async adminUploadLogo(file: File): Promise<{ logo_url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${BASE_URL}/admin/upload-logo`, {
      method: 'POST',
      headers: getHeaders(),
      body: formData,
    });
    if (!response.ok) throw new Error('Tải lên logo thất bại');
    return response.json();
  },

  async adminGetActiveUsers(): Promise<{ logins: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/active-users`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải danh sách người dùng online');
    return response.json();
  },

  async adminGetPaymentReports(): Promise<{ reports: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/payment-reports`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải danh sách báo cáo thanh toán');
    return response.json();
  },

  async createPaymentReport(paymentId: number, description?: string): Promise<{ message: string }> {
    const formData = new FormData();
    formData.append('payment_id', paymentId.toString());
    if (description) formData.append('description', description);

    const response = await fetch(`${BASE_URL}/payment/report`, {
      method: 'POST',
      headers: getHeaders(),
      body: formData,
    });
    if (!response.ok) throw new Error('Không thể gửi báo cáo thanh toán');
    return response.json();
  },

  // ==========================================
  // MISSION CONTROL: DASHBOARD, AI KEYS & DISPUTE
  // ==========================================
  async adminGetDashboardStats(): Promise<{
    metrics: {
      all_time_revenue: number;
      today_revenue: number;
      all_time_readings: number;
      today_readings: number;
      all_time_users: number;
      today_users: number;
      byok_readings: number;
      system_readings: number;
      byok_rate_pct: number;
    };
    trend_7d: Array<{ date: string; revenue: number; readings: number }>;
    category_distribution: Array<{ name: string; count: number }>;
  }> {
    const response = await fetch(`${BASE_URL}/admin/dashboard/stats`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải dữ liệu Dashboard');
    return response.json();
  },

  async adminGetAiKeys(): Promise<{ ai_keys: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/ai-keys`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Không thể tải danh sách AI Key');
    return response.json();
  },

  async adminCreateAiKey(data: {
    provider: string;
    key_name: string;
    api_key: string;
    rpm_limit?: number;
    rpd_limit?: number;
    is_active?: boolean;
  }): Promise<{ message: string; id: number; masked_key: string }> {
    const response = await fetch(`${BASE_URL}/admin/ai-keys`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Thêm AI Key thất bại');
    }
    return response.json();
  },

  async adminUpdateAiKey(id: number, data: {
    key_name?: string;
    api_key?: string;
    rpm_limit?: number;
    rpd_limit?: number;
    is_active?: boolean;
  }): Promise<{ message: string }> {
    const response = await fetch(`${BASE_URL}/admin/ai-keys/${id}`, {
      method: 'PUT',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Cập nhật AI Key thất bại');
    }
    return response.json();
  },

  async adminDeleteAiKey(id: number): Promise<{ message: string }> {
    const response = await fetch(`${BASE_URL}/admin/ai-keys/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Xóa AI Key thất bại');
    }
    return response.json();
  },

  async adminTestAiKey(id: number): Promise<{
    is_alive: boolean;
    latency_ms?: number;
    model?: string;
    message: string;
    status_code?: number;
  }> {
    const response = await fetch(`${BASE_URL}/admin/ai-keys/${id}/test`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Kiểm tra AI Key thất bại');
    }
    return response.json();
  },

  async adminManualApprovePayment(paymentId: number): Promise<{
    success: boolean;
    message: string;
    tokens_added?: number;
    balance_after?: number;
  }> {
    const response = await fetch(`${BASE_URL}/admin/payments/${paymentId}/manual-approve`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Duyệt nạp bù thất bại');
    }
    return response.json();
  },

  // ==========================================
  // POLICIES (PUBLIC & ADMIN)
  // ==========================================
  async getPolicies(): Promise<Policy[]> {
    const response = await fetch(`${BASE_URL}/policies`);
    if (!response.ok) throw new Error('Không thể tải danh sách chính sách');
    return response.json();
  },

  async getPolicy(slug: string): Promise<Policy> {
    const response = await fetch(`${BASE_URL}/policies/${slug}`);
    if (!response.ok) throw new Error(`Không thể tải chính sách '${slug}'`);
    return response.json();
  },

  async adminGetPolicies(): Promise<Policy[]> {
    let response = await fetch(`${BASE_URL}/admin/policies`, {
      headers: getHeaders(),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/policies`, {
        headers: getHeaders(),
      });
    }
    if (!response.ok && response.status === 404) {
      response = await fetch(`${BASE_URL}/policies`, {
        headers: getHeaders(),
      });
    }
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/policies`, {
        headers: getHeaders(),
      });
    }
    if (!response.ok) throw new Error('Không thể tải danh sách chính sách quản trị');
    return response.json();
  },

  async adminUpdatePolicy(slug: string, data: PolicyUpdateData): Promise<{ success: boolean; message: string }> {
    let response = await fetch(`${BASE_URL}/admin/policies/${slug}`, {
      method: 'PUT',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/policies/${slug}`, {
        method: 'PUT',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể cập nhật chính sách');
    }
    return response.json();
  },

  async adminResetPolicy(slug: string): Promise<{ success: boolean; message: string }> {
    let response = await fetch(`${BASE_URL}/admin/policies/${slug}/reset`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/policies/${slug}/reset`, {
        method: 'POST',
        headers: getHeaders(),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể khôi phục chính sách');
    }
    return response.json();
  },

  // Dynamic AI Model Switcher (v2.7.0)
  async adminGetAiModelConfig(): Promise<AiModelConfigResponse> {
    let response = await fetch(`${BASE_URL}/admin/ai/model-config`, {
      headers: getHeaders(),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/ai/model-config`, {
        headers: getHeaders(),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể tải cấu hình Model AI');
    }
    return response.json();
  },

  async adminSaveAiModelConfig(data: AiModelConfigUpdate): Promise<{ success: boolean; message: string; config?: any }> {
    let response = await fetch(`${BASE_URL}/admin/ai/model-config`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/ai/model-config`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể lưu cấu hình Model AI');
    }
    return response.json();
  },

  async adminTestAiModel(data: { provider: string; model: string; custom_api_key?: string }): Promise<AiModelTestResult> {
    let response = await fetch(`${BASE_URL}/admin/ai/model-config/test`, {
      method: 'POST',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok && response.status === 404) {
      response = await fetch(`${API_ROOT}/admin/ai/model-config/test`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Kiểm tra Model AI thất bại');
    }
    return response.json();
  },

  // Public Landing Page Support Chatbot & Contact/Complaints
  async getPublicContactInfo(): Promise<{
    site_title: string;
    contact_support_email: string;
    contact_phone: string;
    contact_address: string;
    contact_hours: string;
    contact_facebook: string;
    support_chat_available: boolean;
  }> {
    const response = await fetch(`${BASE_URL}/public/contact-info`);
    if (!response.ok) {
      throw new Error('Không thể tải thông tin liên hệ');
    }
    return response.json();
  },

  async submitPublicContact(data: {
    name: string;
    email: string;
    category: string;
    subject: string;
    message: string;
    language?: string;
  }): Promise<{ success: boolean; ticket_id: number; email_notified: boolean; message: string }> {
    const response = await fetch(`${BASE_URL}/public/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể gửi yêu cầu liên hệ');
    }
    return response.json();
  },

  async askPublicSupportChat(data: {
    message: string;
    history: Array<{ role: 'user' | 'assistant'; content: string }>;
    language?: string;
  }): Promise<{ answer: string; refused?: boolean; model_used?: string }> {
    const response = await fetch(`${BASE_URL}/public/support-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể kết nối trợ lý hỗ trợ');
    }
    return response.json();
  },

  async adminGetContactSupportSettings(): Promise<any> {
    const response = await fetch(`${BASE_URL}/admin/contact-support`, {
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể tải cấu hình Liên Hệ');
    }
    return response.json();
  },

  async adminSaveContactSupportSettings(data: {
    contact_admin_email?: string;
    contact_support_email?: string;
    contact_phone?: string;
    contact_address?: string;
    contact_hours?: string;
    contact_facebook?: string;
    support_openai_key?: string;
    support_openai_model?: string;
  }): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${BASE_URL}/admin/contact-support`, {
      method: 'PUT',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể lưu cấu hình Liên Hệ');
    }
    return response.json();
  },

  async adminGetContactMessages(): Promise<{ messages: any[] }> {
    const response = await fetch(`${BASE_URL}/admin/contact-messages`, {
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể tải danh sách liên hệ');
    }
    return response.json();
  },

  async adminUpdateContactMessageStatus(id: number, status: 'new' | 'in_progress' | 'resolved'): Promise<{ success: boolean }> {
    const response = await fetch(`${BASE_URL}/admin/contact-messages/${id}`, {
      method: 'PATCH',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Không thể cập nhật trạng thái phiếu liên hệ');
    }
    return response.json();
  }
};
