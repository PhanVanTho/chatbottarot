export type ThemeMode = 'dark' | 'light';
export type LanguageCode = 'vi' | 'en';
export type ByokProvider = 'gemini' | 'openai';

export interface User {
  id: number;
  username: string;
  email: string;
  token_balance: number;
  is_admin: boolean;
  full_name?: string;
  picture_url?: string;
  created_at?: string;
  has_password?: boolean;
  auth_provider?: 'google' | 'password';
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface TokenHistoryItem {
  id: number;
  user_id?: number;
  type: 'in' | 'out';
  amount: number;
  description: string;
  created_at: string;
}

export interface SiteConfig {
  logo_url: string;
  site_title: string;
  maintenance_banner_enabled?: boolean;
  maintenance_banner_text?: string;
}

export interface TarotCardData {
  name: string;
  number?: string;
  arcana?: string;
  suit?: string;
  img: string;
  backdrop_url?: string;
  Elemental?: string;
  keywords?: string[];
  fortune_telling?: string[];
  meanings?: {
    light?: string[];
    shadow?: string[];
  };
}

export interface TarotReadingPayload {
  cards: string[];
  field: string;
  context: string;
  language?: LanguageCode;
  custom_key_type?: ByokProvider;
  custom_api_key?: string;
}

export interface TarotReadingResponse {
  answer: string;
  tokens_charged: number;
  user_token_balance: number;
  is_byok?: boolean;
}

export interface FollowupPayload {
  original_question: string;
  original_answer: string;
  cards: string[];
  field?: string;
  followup_question: string;
  language?: LanguageCode;
  custom_key_type?: ByokProvider;
  custom_api_key?: string;
}

export interface FollowupResponse {
  answer: string;
  tokens_charged: number;
  user_token_balance: number;
  is_byok?: boolean;
}

export interface DailyReading {
  id?: number;
  user_id?: number;
  card_name: string;
  card_image?: string;
  reading_date?: string;
  energy_title: string;
  message: string;
  dos: string[] | string;
  donts: string[] | string;
  created_at?: string;
}

export interface DailyStatusResponse {
  has_drawn_today: boolean;
  reading: DailyReading | null;
  seconds_until_next_reset?: number;
  next_reset_seconds?: number;
}

export interface DrawDailyCardResponse {
  has_drawn_today: boolean;
  reading: DailyReading;
  seconds_until_next_reset?: number;
  next_reset_seconds?: number;
  tokens_charged?: number;
}

export interface ChatHistoryRawMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  tokens_charged?: number;
}

export interface HistoryReadingSession {
  id: string;
  question: string;
  answer: string;
  cards: string[];
  field: string;
  context: string;
  tokens_charged?: number;
  created_at: string;
  isFollowup: boolean;
}

export interface PaymentPackage {
  id: number;
  name: string;
  tokens: number;
  amount_vnd: number;
  description?: string;
}

export interface PaymentCreateResponse {
  payment_id: number;
  amount_vnd: number;
  tokens: number;
  note: string;
  qr_url: string;
  bank_account: string;
  bank_brand: string;
  account_holder: string;
}

export interface PaymentStatusResponse {
  status: string;
  tokens: number;
  amount_vnd: number;
}

export type PolicySlug = 'terms' | 'privacy' | 'disclaimer' | 'payment-policy';

export interface PolicyItem {
  id: number;
  slug: string;
  title_vi: string;
  title_en: string;
  content_vi?: string;
  content_en?: string;
  is_published?: boolean | number;
  updated_at?: string;
}

export type RootTabParamList = {
  Reading: undefined;
  DailyOracle: undefined;
  History: undefined;
  Payment: undefined;
  Profile: undefined;
};
