import React, { useState } from 'react';
import { API_ROOT } from '../../api';
import { Settings, Sparkles, Gift, AlertTriangle, ShieldCheck, Upload, RefreshCw, Eye, EyeOff, Globe, Lock, CreditCard, Activity, Copy, Check, Mail, Send } from 'lucide-react';

interface SettingsTabProps {
  data: any;
  onSave: (e: React.FormEvent) => void;
  onSaveGoogleAuth?: (googleData: {
    enabled: boolean;
    client_id: string;
    client_secret: string;
    redirect_uri: string;
  }) => Promise<void>;
  onSaveSepay?: (sepayData: {
    enabled: boolean;
    bank_brand: string;
    account_number: string;
    account_holder: string;
    api_key: string;
  }) => Promise<void>;
  onTestSepay?: () => Promise<void>;
  isTestingSepay?: boolean;
  onSaveEmail?: (emailData: {
    email_otp_enabled: boolean;
    email_provider: string;
    smtp_host: string;
    smtp_port: number;
    smtp_user: string;
    smtp_password?: string;
    smtp_from_name: string;
    email_api_key?: string;
  }) => Promise<void>;
  onTestEmail?: (toEmail: string) => Promise<void>;
  isTestingEmail?: boolean;
  onSync: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onUploadLogo: (file: File) => Promise<void>;
  onUploadFavicon: (file: File) => Promise<void>;
}

const SettingsTab: React.FC<SettingsTabProps> = ({ 
  data, 
  onSave, 
  onSaveGoogleAuth,
  onSaveSepay,
  onTestSepay,
  isTestingSepay,
  onSaveEmail,
  onTestEmail,
  isTestingEmail,
  onSync, 
  onChange, 
  onUploadLogo,
  onUploadFavicon
}) => {
  const [showSecret, setShowSecret] = useState(false);
  const [showSepayKey, setShowSepayKey] = useState(false);
  const [showSmtpPassword, setShowSmtpPassword] = useState(false);
  const [showEmailApiKey, setShowEmailApiKey] = useState(false);
  const [isSavingGoogle, setIsSavingGoogle] = useState(false);
  const [isSavingSepay, setIsSavingSepay] = useState(false);
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [testEmailRecipient, setTestEmailRecipient] = useState('');
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  return (
    <div className="bg-stone-900/70 rounded-3xl border border-purple-900/40 p-6 md:p-8 shadow-2xl max-w-2xl mx-auto backdrop-blur-xl animate-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 pb-6 border-b border-purple-900/30">
        <div className="w-12 h-12 bg-purple-900/40 border border-purple-700/50 rounded-2xl flex items-center justify-center shrink-0 text-purple-300">
          <Settings className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-xl font-black text-white tracking-wide">Cấu Hình Toàn Hệ Thống</h3>
            <button 
              type="button" 
              onClick={onSync}
              className="text-xs font-bold text-purple-300 hover:text-white bg-purple-950/60 hover:bg-purple-900/60 px-3 py-1.5 rounded-xl border border-purple-700/40 transition-all flex items-center gap-1.5"
              title="Lấy nội dung SEO hiện tại từ file index.html"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sync từ HTML
            </button>
          </div>
          <p className="text-xs text-stone-400">Điều chỉnh Google OAuth, token thưởng, thông báo bảo trì, SEO và tỷ lệ token Tarot Talk.</p>
        </div>
      </div>

      <form onSubmit={onSave} className="space-y-6">
        {/* MODULE: CẤU HÌNH GOOGLE OAUTH 2.0 */}
        <div className="bg-gradient-to-r from-blue-950/40 via-purple-950/30 to-stone-950/60 border border-blue-900/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-blue-900/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  Cấu Hình Đăng Nhập Google OAuth 2.0
                </h4>
                <p className="text-[11px] text-stone-400">
                  Xác thực 1-chạm cho người dùng • Bảo mật AES-256
                </p>
              </div>
            </div>
            
            {/* Toggle Bật / Tắt */}
            <label className="flex items-center gap-2.5 cursor-pointer bg-stone-950/60 px-3 py-1.5 rounded-xl border border-stone-800">
              <input 
                name="google_auth_enabled"
                type="checkbox"
                checked={data.google_auth_enabled !== false}
                onChange={(e) => {
                  onChange({
                    target: {
                      name: 'google_auth_enabled',
                      value: e.target.checked
                    }
                  } as any);
                }}
                className="w-4 h-4 rounded border-stone-700 bg-stone-950 text-blue-600 focus:ring-blue-500"
              />
              <span className={`text-xs font-bold ${data.google_auth_enabled !== false ? 'text-blue-400' : 'text-stone-500'}`}>
                {data.google_auth_enabled !== false ? 'Đang Bật' : 'Tạm Tắt'}
              </span>
            </label>
          </div>

          {/* Client ID */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
              Google Client ID
            </label>
            <input 
              name="google_client_id"
              type="text"
              value={data.google_client_id || ''}
              onChange={onChange}
              className="w-full bg-stone-950 border border-blue-900/50 focus:border-blue-500 p-3 rounded-xl focus:outline-none text-xs text-blue-200 placeholder-stone-600 font-mono"
              placeholder="...apps.googleusercontent.com"
            />
          </div>

          {/* Client Secret */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-pink-400" />
                Google Client Secret (Mã hóa AES-256)
              </label>
              {data.google_client_secret_masked && (
                <span className="text-[10px] text-amber-400 font-mono">
                  Đã lưu: {data.google_client_secret_masked}
                </span>
              )}
            </div>
            <div className="relative">
              <input 
                name="google_client_secret"
                type={showSecret ? "text" : "password"}
                value={data.google_client_secret || ''}
                onChange={onChange}
                className="w-full bg-stone-950 border border-purple-900/50 focus:border-purple-500 p-3 pr-10 rounded-xl focus:outline-none text-xs text-pink-200 placeholder-stone-600 font-mono"
                placeholder={data.google_client_secret_masked ? "Nhập mã secret mới nếu muốn cập nhật..." : "GOCSPX-..."}
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer"
              >
                {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-stone-400 italic">
              Khóa này được mã hóa bảo mật Fernet AES-256 trước khi ghi vào cơ sở dữ liệu. Để trống để giữ nguyên khóa hiện hành.
            </p>
          </div>

          {/* Redirect URI */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-stone-400" />
              Google Redirect URI (Callback)
            </label>
            <input 
              name="google_redirect_uri"
              type="text"
              value={data.google_redirect_uri || ''}
              onChange={onChange}
              className="w-full bg-stone-950/80 border border-stone-800 focus:border-stone-600 p-3 rounded-xl focus:outline-none text-xs text-stone-300 placeholder-stone-600 font-mono"
              placeholder="https://tarottalk.adhightech.com/api/v1/auth/google/callback"
            />
            <p className="text-[10px] text-stone-500">
              Đường dẫn callback chuyển tiếp sau khi người dùng xác thực Google hoàn tất.
            </p>
          </div>

          {/* Nút lưu riêng cho Google Auth */}
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              disabled={isSavingGoogle}
              onClick={async () => {
                if (onSaveGoogleAuth) {
                  setIsSavingGoogle(true);
                  try {
                    await onSaveGoogleAuth({
                      enabled: data.google_auth_enabled !== false,
                      client_id: data.google_client_id || '',
                      client_secret: data.google_client_secret || '',
                      redirect_uri: data.google_redirect_uri || ''
                    });
                  } finally {
                    setIsSavingGoogle(false);
                  }
                }
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-blue-900/30 transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              {isSavingGoogle ? 'Đang lưu...' : 'Lưu Cấu Hình Google Auth'}
            </button>
          </div>
        </div>

        {/* MODULE: CẤU HÌNH CỔNG THANH TOÁN SEPAY (VIETQR) */}
        <div className="bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-stone-950/60 border border-emerald-900/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-emerald-900/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  Cấu Hình Thanh Toán SePay (VietQR)
                </h4>
                <p className="text-[11px] text-stone-400">
                  Nạp năng lượng tự động qua VietQR • Bảo mật AES-256 API Key
                </p>
              </div>
            </div>
            
            {/* Toggle Bật / Tắt SePay */}
            <label className="flex items-center gap-2.5 cursor-pointer bg-stone-950/60 px-3 py-1.5 rounded-xl border border-stone-800">
              <input 
                name="sepay_enabled"
                type="checkbox"
                checked={data.sepay_enabled !== false}
                onChange={(e) => {
                  onChange({
                    target: {
                      name: 'sepay_enabled',
                      value: e.target.checked
                    }
                  } as any);
                }}
                className="w-4 h-4 rounded border-stone-700 bg-stone-950 text-emerald-600 focus:ring-emerald-500"
              />
              <span className={`text-xs font-bold ${data.sepay_enabled !== false ? 'text-emerald-400' : 'text-stone-500'}`}>
                {data.sepay_enabled !== false ? 'Đang Bật' : 'Tạm Tắt'}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Ngân hàng */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Ngân Hàng Nhận Tiền
              </label>
              <select
                name="sepay_bank_brand"
                value={data.sepay_bank_brand || 'MBBank'}
                onChange={onChange as any}
                className="w-full bg-stone-950 border border-emerald-900/50 focus:border-emerald-500 p-3 rounded-xl focus:outline-none text-xs text-emerald-200 font-bold"
              >
                <option value="MBBank">MBBank (Ngân hàng Quân Đội)</option>
                <option value="Vietcombank">Vietcombank (VCB)</option>
                <option value="Techcombank">Techcombank (TCB)</option>
                <option value="ACB">ACB (Á Châu)</option>
                <option value="VPBank">VPBank</option>
                <option value="TPBank">TPBank (Tiên Phong)</option>
                <option value="VietinBank">VietinBank (Công Thương)</option>
                <option value="BIDV">BIDV</option>
                <option value="Agribank">Agribank</option>
                <option value="OCB">OCB (Phương Đông)</option>
                <option value="Sacombank">Sacombank</option>
                <option value="HDBank">HDBank</option>
                <option value="SHB">SHB</option>
                <option value="MSB">MSB</option>
                <option value="VIB">VIB</option>
                <option value="SeABank">SeABank</option>
              </select>
            </div>

            {/* Số tài khoản */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                Số Tài Khoản Nhận Tiền
              </label>
              <input 
                name="sepay_account_number"
                type="text"
                value={data.sepay_account_number || ''}
                onChange={onChange}
                className="w-full bg-stone-950 border border-emerald-900/50 focus:border-emerald-500 p-3 rounded-xl focus:outline-none text-xs text-emerald-200 placeholder-stone-600 font-mono font-bold"
                placeholder="0327152710"
              />
            </div>
          </div>

          {/* Tên chủ tài khoản */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              Tên Chủ Tài Khoản (In hoa không dấu)
            </label>
            <input 
              name="sepay_account_holder"
              type="text"
              value={data.sepay_account_holder || ''}
              onChange={onChange}
              className="w-full bg-stone-950 border border-stone-800 focus:border-emerald-500 p-3 rounded-xl focus:outline-none text-xs text-stone-200 placeholder-stone-600 font-bold uppercase tracking-wider"
              placeholder="PHAN VAN THO"
            />
          </div>

          {/* SePay API Key */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                SePay API Key (Mã hóa AES-256)
              </label>
              {data.sepay_api_key_masked && (
                <span className="text-[10px] text-emerald-400 font-mono">
                  Đã lưu: {data.sepay_api_key_masked}
                </span>
              )}
            </div>
            <div className="relative">
              <input 
                name="sepay_api_key"
                type={showSepayKey ? "text" : "password"}
                value={data.sepay_api_key || ''}
                onChange={onChange}
                className="w-full bg-stone-950 border border-emerald-900/50 focus:border-emerald-500 p-3 pr-10 rounded-xl focus:outline-none text-xs text-emerald-200 placeholder-stone-600 font-mono"
                placeholder={data.sepay_api_key_masked ? "Nhập API Key SePay mới nếu muốn cập nhật..." : "GN27NQ..."}
              />
              <button
                type="button"
                onClick={() => setShowSepayKey(!showSepayKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer"
              >
                {showSepayKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-stone-400 italic">
              Key được mã hóa bảo vệ bằng Fernet AES-256. Để trống để giữ nguyên key hiện tại.
            </p>
          </div>

          {/* SePay Webhook Endpoint URL */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              SePay Webhook URL (Cổng tiếp nhận biến động số dư tự động)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={`${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:2643'}/api/v1/payment/webhook`}
                className="w-full bg-stone-950/80 border border-emerald-900/40 p-2.5 rounded-xl text-xs text-emerald-300 font-mono select-all focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/api/v1/payment/webhook`;
                  navigator.clipboard.writeText(url);
                  setCopiedWebhook(true);
                  setTimeout(() => setCopiedWebhook(false), 2000);
                }}
                className="bg-emerald-900/40 hover:bg-emerald-800/60 text-emerald-300 hover:text-emerald-100 px-3 py-2.5 rounded-xl border border-emerald-700/50 flex items-center gap-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer active:scale-95"
              >
                {copiedWebhook ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copiedWebhook ? 'Đã chép!' : 'Sao chép URL'}
              </button>
            </div>
            <p className="text-[10px] text-stone-400 italic">
              Dán URL này vào mục <strong>Cấu hình Webhook</strong> trên trang quản trị <strong>my.sepay.vn</strong> để kích hoạt nạp token tự động tức thì.
            </p>
          </div>

          {/* Buttons: Test kết nối & Lưu cấu hình SePay */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-900/30">
            <button
              type="button"
              disabled={isTestingSepay}
              onClick={onTestSepay}
              className="bg-stone-800 hover:bg-stone-700 text-emerald-300 hover:text-emerald-200 text-xs font-bold px-4 py-2.5 rounded-xl border border-emerald-700/40 transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <Activity className="w-4 h-4 text-emerald-400" />
              {isTestingSepay ? 'Đang kiểm tra kết nối...' : 'Kiểm Tra Kết Nối SePay'}
            </button>

            <button
              type="button"
              disabled={isSavingSepay}
              onClick={async () => {
                if (onSaveSepay) {
                  setIsSavingSepay(true);
                  try {
                    await onSaveSepay({
                      enabled: data.sepay_enabled !== false,
                      bank_brand: data.sepay_bank_brand || 'MBBank',
                      account_number: data.sepay_account_number || '',
                      account_holder: data.sepay_account_holder || '',
                      api_key: data.sepay_api_key || ''
                    });
                  } finally {
                    setIsSavingSepay(false);
                  }
                }
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-900/30 transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              {isSavingSepay ? 'Đang lưu...' : 'Lưu Cấu Hình Thanh Toán'}
            </button>
          </div>
        </div>

        {/* MODULE 4: PHẦN THƯỞNG ĐĂNG KÝ MỚI */}
        <div className="bg-gradient-to-r from-purple-950/40 to-stone-950/60 border border-purple-800/40 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-pink-400" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Token Tặng Thưởng Đăng Ký Mới
            </h4>
          </div>
          <p className="text-xs text-stone-400">
            Số lượng token nạp sẵn vào số dư tài khoản khi người dùng đăng ký mới (hoặc đăng nhập lần đầu bằng Google).
          </p>
          <div>
            <input 
              name="signup_bonus_tokens"
              type="number"
              step="0.5"
              min="0"
              max="1000"
              value={data.signup_bonus_tokens ?? 1.0}
              onChange={onChange}
              className="w-full bg-stone-950 border border-purple-900/60 focus:border-purple-500 p-3 rounded-xl focus:outline-none font-bold text-pink-300 text-sm"
              placeholder="1.0"
            />
            <span className="text-[10px] text-stone-500 mt-1 block">
              Mặc định: 1.0 Token (Người dùng được tặng đủ cho duy nhất 1 lần trải bài Tarot đầu tiên trước khi nạp thêm).
            </span>
          </div>
        </div>

        {/* MODULE 4: THÔNG BÁO BẢO TRÌ TOÀN TRANG */}
        <div className="bg-gradient-to-r from-amber-950/30 to-stone-950/60 border border-amber-900/40 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                Thông Báo Bảo Trì Toàn Trang (Banner)
              </h4>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                name="maintenance_banner_enabled"
                type="checkbox"
                checked={!!data.maintenance_banner_enabled}
                onChange={(e) => {
                  const target = e.target;
                  onChange({
                    target: {
                      name: 'maintenance_banner_enabled',
                      value: target.checked
                    }
                  } as any);
                }}
                className="w-4 h-4 rounded border-stone-700 bg-stone-950 text-amber-600 focus:ring-amber-500"
              />
              <span className="text-xs font-semibold text-amber-300">
                {data.maintenance_banner_enabled ? 'Đang Bật' : 'Tắt'}
              </span>
            </label>
          </div>
          <p className="text-xs text-stone-400">
            Khi bật, một thanh banner cảnh báo màu vàng đồng sẽ hiển thị ở đầu trang chủ cho toàn bộ người dùng.
          </p>
          <div>
            <input 
              name="maintenance_banner_text"
              value={data.maintenance_banner_text || ''}
              onChange={onChange}
              className="w-full bg-stone-950 border border-amber-900/40 focus:border-amber-500 p-3 rounded-xl focus:outline-none text-xs text-amber-200 placeholder-stone-600"
              placeholder="Ví dụ: Hệ thống sẽ tiến hành nâng cấp model AI từ 00:00 - 01:00 đêm nay..."
            />
          </div>
        </div>

        {/* TỶ LỆ TOKEN HỆ THỐNG */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase text-stone-400 tracking-wider block">
            Tỷ Lệ Tiêu Hao Token (Tokens / 1.000 Tokens LLM)
          </label>
          <input 
            name="rate"
            type="number"
            step="0.01"
            value={data.rate || 1.0}
            onChange={onChange}
            className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 p-3 rounded-xl focus:outline-none font-bold text-purple-300 text-sm"
          />
          <p className="text-[11px] text-stone-500 italic">
            Mức phí này tính trên tổng độ dài câu hỏi và lời luận giải Tarot (Prompt + Completion).
          </p>
        </div>

        {/* CẤU HÌNH THƯƠNG HIỆU & SEO */}
        <div className="pt-4 border-t border-purple-900/30 space-y-4">
          <h4 className="text-xs font-bold uppercase text-purple-300 tracking-wider">
            Thương Hiệu & SEO
          </h4>

          {/* Tiêu đề */}
          <div>
            <label className="text-xs font-semibold text-stone-400 mb-1.5 block">Tiêu đề Website (Site Title)</label>
            <input 
              name="site_title"
              value={data.site_title || ''}
              onChange={onChange}
              className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 p-3 rounded-xl focus:outline-none text-xs text-white"
              placeholder="Tarot Talk - Thấu Suốt Quá Khứ, Định Hình Tương Lai"
            />
          </div>

          {/* Mô tả SEO */}
          <div>
            <label className="text-xs font-semibold text-stone-400 mb-1.5 block">Mô tả Website (SEO Description)</label>
            <textarea 
              name="seo_description"
              value={data.seo_description || ''}
              onChange={onChange}
              rows={2}
              className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 p-3 rounded-xl focus:outline-none text-xs text-white"
              placeholder="Mô tả website..."
            />
          </div>

          {/* Từ khóa & Tác giả */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-400 mb-1 block">Từ khóa SEO</label>
              <input 
                name="seo_keywords"
                value={data.seo_keywords || ''}
                onChange={onChange}
                className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 p-2.5 rounded-xl text-xs text-white"
                placeholder="tarot, boi bai, gemini..."
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-400 mb-1 block">Tác giả</label>
              <input 
                name="seo_author"
                value={data.seo_author || ''}
                onChange={onChange}
                className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 p-2.5 rounded-xl text-xs text-white"
                placeholder="Tarot Talk Team"
              />
            </div>
          </div>

          {/* Logo Upload */}
          <div>
            <label className="text-xs font-semibold text-stone-400 mb-1.5 block">Logo Website</label>
            <div className="flex gap-4 items-center">
              <input 
                name="logo_url"
                value={data.logo_url || ''}
                onChange={onChange}
                className="flex-1 bg-stone-950 border border-stone-800 focus:border-purple-500 p-2.5 rounded-xl text-xs text-white"
                placeholder="Đường dẫn logo..."
              />
              <label className="cursor-pointer bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/50 px-3 py-2 rounded-xl text-xs font-bold text-purple-200 transition-all flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                Tải Logo
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadLogo(file);
                  }}
                />
              </label>
            </div>
          </div>

          {/* Favicon Upload */}
          <div>
            <label className="text-xs font-semibold text-stone-400 mb-1.5 block">Favicon Website</label>
            <div className="flex gap-4 items-center">
              <input 
                name="favicon_url"
                value={data.favicon_url || ''}
                onChange={onChange}
                className="flex-1 bg-stone-950 border border-stone-800 focus:border-purple-500 p-2.5 rounded-xl text-xs text-white"
                placeholder="/favicon.svg"
              />
              <label className="cursor-pointer bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/50 px-3 py-2 rounded-xl text-xs font-bold text-purple-200 transition-all flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                Tải Favicon
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadFavicon(file);
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Fallback khi không tìm thấy câu trả lời */}
        <div className="pt-4 border-t border-purple-900/30">
          <label className="text-xs font-semibold text-stone-400 mb-1.5 block">
            Câu Trả Lời Mặc Định (Fallback)
          </label>
          <textarea 
            name="no_answer_fallback"
            value={data.no_answer_fallback || ''}
            onChange={onChange}
            rows={3}
            className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 p-3 rounded-xl focus:outline-none text-xs italic text-stone-300"
            placeholder="Rất tiếc, các lá bài hiện chưa cho thấy câu trả lời rõ ràng..."
          />
        </div>

        {/* MODULE: CẤU HÌNH EMAIL & XÁC THỰC OTP */}
        <div className="bg-gradient-to-r from-amber-950/35 via-purple-950/30 to-stone-950/60 border border-amber-700/35 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-700/25">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                  Cấu hình Email & Xác thực OTP
                </h4>
                <p className="text-[11px] text-stone-400">
                  Gmail SMTP / Resend / Brevo • Mã hóa AES-256 tài khoản & mật khẩu trong DB
                </p>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer bg-stone-950/70 px-3 py-1.5 rounded-xl border border-stone-800">
              <input
                name="email_otp_enabled"
                type="checkbox"
                checked={Boolean(data.email_otp_enabled)}
                onChange={(e) => {
                  onChange({
                    target: {
                      name: 'email_otp_enabled',
                      value: e.target.checked,
                    },
                  } as any);
                }}
                className="w-4 h-4 rounded border-stone-700 bg-stone-950 text-amber-500 focus:ring-amber-500"
              />
              <span className={`text-xs font-bold ${data.email_otp_enabled ? 'text-emerald-400' : 'text-stone-400'}`}>
                {data.email_otp_enabled ? 'Bắt buộc OTP đăng ký' : 'Đăng ký nhanh (Tắt OTP)'}
              </span>
            </label>
          </div>

          {/* Nhà cung cấp & Tên người gửi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 block">Nhà cung cấp gửi Email</label>
              <select
                name="email_provider"
                value={data.email_provider || 'smtp'}
                onChange={onChange}
                className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 p-2.5 rounded-xl text-xs text-white focus:outline-none"
              >
                <option value="smtp">Gmail / Custom SMTP</option>
                <option value="resend">Resend API</option>
                <option value="brevo">Brevo API</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 block">Tên người gửi (From Name)</label>
              <input
                name="smtp_from_name"
                type="text"
                value={data.smtp_from_name ?? 'Tarot Talk AI'}
                onChange={onChange}
                placeholder="Tarot Talk AI"
                className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 p-2.5 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {(data.email_provider || 'smtp') === 'smtp' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-stone-300 block">SMTP Host</label>
                <input
                  name="smtp_host"
                  type="text"
                  value={data.smtp_host ?? 'smtp.gmail.com'}
                  onChange={onChange}
                  placeholder="smtp.gmail.com"
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 p-2.5 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300 block">SMTP Port</label>
                <input
                  name="smtp_port"
                  type="number"
                  value={data.smtp_port ?? 587}
                  onChange={onChange}
                  placeholder="587"
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 p-2.5 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Tài khoản Email gửi */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-300 block">
              Tài khoản Email gửi {(data.email_provider || 'smtp') === 'smtp' ? '(SMTP User)' : '(Sender Email)'}
            </label>
            <input
              name="smtp_user"
              type="email"
              autoComplete="off"
              value={data.smtp_user || ''}
              onChange={onChange}
              placeholder="sender@example.com"
              className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 p-2.5 rounded-xl text-xs text-white focus:outline-none"
            />
          </div>

          {/* Mật khẩu ứng dụng (SMTP) hoặc API Key (Resend / Brevo) */}
          {(data.email_provider || 'smtp') === 'smtp' ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-300">Mật khẩu ứng dụng (App Password)</label>
                {data.has_smtp_password && (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full">
                    Đã lưu mã hóa ({data.smtp_password_masked || '••••••••'})
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  name="smtp_password"
                  type={showSmtpPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={data.smtp_password || ''}
                  onChange={onChange}
                  placeholder={data.has_smtp_password ? 'Để trống nếu giữ nguyên mật khẩu đã mã hóa cũ' : 'Nhập mật khẩu ứng dụng 16 ký tự...'}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 p-2.5 pr-10 rounded-xl text-xs text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowSmtpPassword(!showSmtpPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white p-1"
                  aria-label="Hiện/ẩn mật khẩu SMTP"
                >
                  {showSmtpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-300">Email API Key ({(data.email_provider || '').toUpperCase()})</label>
                {data.has_email_api_key && (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full">
                    Đã lưu mã hóa ({data.email_api_key_masked || '••••••••'})
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  name="email_api_key"
                  type={showEmailApiKey ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={data.email_api_key || ''}
                  onChange={onChange}
                  placeholder={data.has_email_api_key ? 'Để trống nếu giữ nguyên API key cũ' : 'Nhập API Key...'}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 p-2.5 pr-10 rounded-xl text-xs text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowEmailApiKey(!showEmailApiKey)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white p-1"
                  aria-label="Hiện/ẩn Email API key"
                >
                  {showEmailApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Lưu riêng Email & Gửi Mail Test */}
          <div className="pt-2 space-y-3 border-t border-amber-700/20">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={testEmailRecipient}
                onChange={(e) => setTestEmailRecipient(e.target.value)}
                placeholder="Nhập email nhận thử (ví dụ: test@gmail.com)..."
                className="flex-1 bg-stone-950 border border-stone-800 focus:border-amber-500 p-2.5 rounded-xl text-xs text-white focus:outline-none"
              />
              {onTestEmail && (
                <button
                  type="button"
                  disabled={isTestingEmail || !testEmailRecipient.trim()}
                  onClick={() => onTestEmail(testEmailRecipient.trim())}
                  className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isTestingEmail ? 'Đang gửi...' : 'Gửi Mail Test'}
                </button>
              )}
            </div>
            {onSaveEmail && (
              <button
                type="button"
                disabled={isSavingEmail}
                onClick={async () => {
                  setIsSavingEmail(true);
                  try {
                    await onSaveEmail({
                      email_otp_enabled: Boolean(data.email_otp_enabled),
                      email_provider: data.email_provider || 'smtp',
                      smtp_host: data.smtp_host || 'smtp.gmail.com',
                      smtp_port: Number(data.smtp_port) || 587,
                      smtp_user: data.smtp_user || '',
                      smtp_password: data.smtp_password || undefined,
                      smtp_from_name: data.smtp_from_name || 'Tarot Talk AI',
                      email_api_key: data.email_api_key || undefined,
                    });
                  } finally {
                    setIsSavingEmail(false);
                  }
                }}
                className="w-full py-2.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {isSavingEmail ? 'Đang lưu cấu hình Email...' : 'Lưu Riêng Cấu Hình Email & OTP'}
              </button>
            )}
          </div>
        </div>

        {/* Save Button */}
        <button 
          type="submit"
          className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-500 hover:to-pink-500 text-white py-3.5 rounded-2xl font-bold shadow-xl shadow-purple-900/40 transition-all hover:scale-[1.01] active:scale-[0.98]"
        >
          Lưu Tất Cả Cấu Hình Hệ Thống
        </button>
      </form>
    </div>
  );
};

export default SettingsTab;
