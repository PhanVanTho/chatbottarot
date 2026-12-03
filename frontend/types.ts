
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

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tokens_charged?: number;
  sources?: string[];
}

export interface TarotCard {
  name: string;
  img: string;
  number?: string;
  arcana?: string;
  suit?: string;
  Elemental?: string;
  keywords?: string[];
  backdrop_url?: string;
}

export interface TarotRequest {
  cards: string[];
  field: string;
  context: string;
  custom_key_type?: 'gemini' | 'openai' | 'deepseek';
  custom_api_key?: string;
  language?: 'vi' | 'en';
}

export interface ChatResponse {
  answer: string;
  tokens_charged: number;
  user_token_balance: number;
  is_byok?: boolean;
  sources?: string[];
}

export interface PaymentPackage {
  id: number;
  name: string;
  tokens: number;
  amount_vnd: number;
}

export interface PaymentInvoice {
  payment_id: number;
  amount_vnd: number;
  qr_url: string;
  note: string;
}

export interface PaymentStatus {
  status: 'pending' | 'completed' | 'failed';
  tokens: number;
}

export interface HistoryReadingSession {
  id: string | number;
  question: string;
  answer: string;
  tokens_charged?: number;
  created_at: string;
  cards?: string[];
  field?: string;
  context?: string;
  isFollowup?: boolean;
}

export type View = 'chat' | 'history' | 'payment' | 'profile' | 'admin' | 'policy' | 'daily' | 'landing';

export interface DailyReading {
  id: number;
  user_id: number;
  card_name: string;
  card_image: string;
  reading_date: string;
  energy_title: string;
  message: string;
  dos: string[];
  donts: string[];
  created_at?: string;
}

export interface DailyCardStatusResponse {
  has_drawn_today: boolean;
  reading: DailyReading | null;
  seconds_until_next_reset: number;
  tokens_charged?: number;
}

export interface FollowupResponse {
  answer: string;
  tokens_charged: number;
  user_token_balance: number;
  is_byok?: boolean;
}

export interface Policy {
  id: number;
  slug: string;
  title_vi: string;
  title_en: string;
  content_vi: string;
  content_en: string;
  is_published: boolean;
  updated_at: string;
}

export interface PolicyUpdateData {
  title_vi: string;
  title_en: string;
  content_vi: string;
  content_en: string;
  is_published: boolean;
}

export interface ModelPreset {
  id: string;
  name: string;
  badge: string;
  desc: string;
}

export interface AiModelConfigResponse {
  success: boolean;
  provider: 'gemini' | 'openai' | 'deepseek';
  model: string;
  temperature: number;
  max_tokens: number;
  available_models: {
    gemini: ModelPreset[];
    openai: ModelPreset[];
    deepseek?: ModelPreset[];
  };
  key_counts: {
    gemini: number;
    openai: number;
    deepseek?: number;
  };
}

export interface AiModelConfigUpdate {
  provider: string;
  model: string;
  temperature?: number;
  max_tokens?: number;
}

export interface AiModelTestResult {
  success: boolean;
  is_alive?: boolean;
  latency_ms?: number;
  provider?: string;
  model?: string;
  message: string;
}
