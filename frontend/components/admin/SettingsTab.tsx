import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Settings,
  Gift,
  AlertTriangle,
  ShieldCheck,
  Upload,
  RefreshCw,
  Eye,
  EyeOff,
  Globe,
  Lock,
  CreditCard,
  Activity,
  Copy,
  Check,
  Mail,
  Send,
  Layers,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';

interface SettingsTabProps {
  data: any;
  onSave: (e: React.FormEvent) => void;
  onTogglePackageSelector?: (nextHidden: boolean) => Promise<void>;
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

type SettingsSection = 'all' | 'display' | 'sepay' | 'auth_email' | 'seo';

const CARD_CLS =
  'rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 p-5 sm:p-6 shadow-sm space-y-4 transition-colors';
const INPUT_CLS =
  'w-full bg-white dark:bg-[#07060d] border border-[#e2d6bc] dark:border-white/15 focus:border-[#b45309] dark:focus:border-[#d4af5a] p-3 rounded-xl focus:outline-none text-xs text-[#1e1435] dark:text-[#f2ede4] placeholder-[#5e5374]/55 dark:placeholder-[#b4adc2]/45 transition-colors';
const LABEL_CLS = 'text-xs font-bold text-[#1e1435] dark:text-[#f2ede4] block';
const MUTED_CLS = 'text-[11px] text-[#5e5374] dark:text-[#b4adc2]';

const SettingsTab: React.FC<SettingsTabProps> = ({
  data,
  onSave,
  onTogglePackageSelector,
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
  onUploadFavicon,
}) => {
  const { t, language } = useLanguage();
  const isEn = language === 'en';
  const [activeSection, setActiveSection] = useState<SettingsSection>('all');
  const [showSecret, setShowSecret] = useState(false);
  const [showSepayKey, setShowSepayKey] = useState(false);
  const [showSmtpPassword, setShowSmtpPassword] = useState(false);
  const [showEmailApiKey, setShowEmailApiKey] = useState(false);
  const [isSavingGoogle, setIsSavingGoogle] = useState(false);
  const [isSavingSepay, setIsSavingSepay] = useState(false);
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [isSavingPkgToggle, setIsSavingPkgToggle] = useState(false);
  const [testEmailRecipient, setTestEmailRecipient] = useState('');
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const isPackagesHidden = data.package_selector_hidden_by_default !== false;

  const showSection = (sec: Exclude<SettingsSection, 'all'>) =>
    activeSection === 'all' || activeSection === sec;

  const sectionTabs: Array<{ id: SettingsSection; label: string; icon: React.ReactNode }> = [
    {
      id: 'all',
      label: isEn ? 'All Settings' : 'Tất Cả',
      icon: <Settings className="w-3.5 h-3.5" />,
    },
    {
      id: 'display',
      label: isEn ? 'Packages & Trial' : 'Hiển Thị & Dùng Thử',
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      id: 'sepay',
      label: 'SePay VietQR',
      icon: <CreditCard className="w-3.5 h-3.5" />,
    },
    {
      id: 'auth_email',
      label: isEn ? 'Google Auth & Email' : 'Google & Email OTP',
      icon: <Mail className="w-3.5 h-3.5" />,
    },
    {
      id: 'seo',
      label: isEn ? 'Brand & SEO' : 'Thương Hiệu & SEO',
      icon: <Sparkles className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Studio Settings Header + Filter Bar */}
      <div className="rounded-3xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-[#1e1435] dark:text-[#f2ede4]">
                {isEn ? 'System Configuration Center' : 'Cấu Hình Toàn Hệ Thống'}
              </h3>
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] mt-0.5">
                {isEn
                  ? 'Manage package visibility, 3-reading free trial credits, SePay VietQR, OAuth, SMTP & SEO.'
                  : 'Quản lý hiển thị gói, điểm dùng thử 3 lần, SePay VietQR, Google OAuth, Email OTP & SEO.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSync}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-[#d4af5a]/30 bg-white dark:bg-white/[0.05] hover:border-[#b45309] dark:hover:border-[#d4af5a] text-xs font-bold text-[#1e1435] dark:text-[#f2ede4] flex items-center gap-2 cursor-pointer transition-colors self-start sm:self-auto"
            title="Lấy nội dung SEO hiện tại từ file index.html"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#b45309] dark:text-[#d4af5a]" />
            <span>{isEn ? 'Sync from HTML' : 'Sync từ HTML'}</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#e2d6bc]/70 dark:border-white/10">
          {sectionTabs.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] shadow-sm'
                    : 'bg-white/75 dark:bg-white/[0.04] border border-[#e2d6bc] dark:border-white/10 text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={onSave} className="space-y-6">
        {/* SECTION 1: HIỂN THỊ GÓI, ĐIỂM THƯỞNG 3 LẦN & BẢO TRÌ */}
        <div className={showSection('display') ? 'space-y-5' : 'hidden'}>
          {/* Package Visibility Toggle (Top Priority) */}
          <div className="rounded-2xl p-5 sm:p-6 border-2 border-[#b45309]/35 dark:border-[#d4af5a]/45 bg-[#fbf9f4] dark:bg-[#0e0c18]/95 text-[#1e1435] dark:text-[#f2ede4] shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-[#1e1435] dark:text-white">
                    {t('admin.pkg_visibility_title')}
                  </h4>
                  <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] mt-1 leading-relaxed max-w-2xl">
                    {t('admin.pkg_visibility_desc')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <input
                  type="checkbox"
                  name="package_selector_hidden_by_default"
                  checked={isPackagesHidden}
                  onChange={(e) => {
                    onChange({
                      target: {
                        name: 'package_selector_hidden_by_default',
                        value: e.target.checked,
                      },
                    } as any);
                  }}
                  className="sr-only"
                  aria-hidden="true"
                  tabIndex={-1}
                />
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPackagesHidden}
                  disabled={isSavingPkgToggle}
                  onClick={async () => {
                    const nextHidden = !isPackagesHidden;
                    if (onTogglePackageSelector) {
                      setIsSavingPkgToggle(true);
                      try {
                        await onTogglePackageSelector(nextHidden);
                      } finally {
                        setIsSavingPkgToggle(false);
                      }
                    } else {
                      onChange({
                        target: {
                          name: 'package_selector_hidden_by_default',
                          value: nextHidden,
                        },
                      } as any);
                    }
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
                    isPackagesHidden
                      ? 'bg-[#1e1435] text-[#fbf9f4] border-[#1e1435] dark:bg-[#d4af5a] dark:text-[#07060d] dark:border-[#d4af5a] shadow-sm'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  {isPackagesHidden ? (
                    <EyeOff className="w-4 h-4 shrink-0" />
                  ) : (
                    <Eye className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {isSavingPkgToggle
                      ? isEn
                        ? 'Saving...'
                        : 'Đang lưu...'
                      : isPackagesHidden
                      ? t('admin.pkg_visibility_hidden')
                      : t('admin.pkg_visibility_visible')}
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#e2d6bc]/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5e5374] dark:text-[#b4adc2]">
              <span>
                {isPackagesHidden
                  ? isEn
                    ? 'Mode: Hidden on Landing & default screen during 3 trials; auto-shows transfer options from 4th reading.'
                    : 'Trạng thái: Đang ẩn gói mặc định; tự hiện thông báo chuyển khoản & mức giá khi hết điểm từ lần 4.'
                  : isEn
                  ? 'Mode: All Token packages are visible immediately on Landing & Top-up screens.'
                  : 'Trạng thái: Đang hiển thị đầy đủ bảng các gói nạp cho toàn bộ người dùng.'}
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/[0.05] dark:bg-white/[0.07]">
                package_selector_hidden_by_default = {isPackagesHidden ? '1' : '0'}
              </span>
            </div>
          </div>

          {/* 2-Column Token Bonus & Consumption Rate */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className={CARD_CLS}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a]">
                  <Gift className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider">
                  {isEn ? 'New Account Trial Credits' : 'Điểm Tặng Đăng Ký Mới'}
                </h4>
              </div>
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2]">
                {isEn
                  ? 'Tokens credited automatically upon email or Google sign-up.'
                  : 'Số token tặng sẵn khi người dùng tạo tài khoản hoặc đăng nhập Google lần đầu.'}
              </p>
              <div>
                <input
                  name="signup_bonus_tokens"
                  type="number"
                  step="0.5"
                  min="0"
                  max="1000"
                  value={data.signup_bonus_tokens ?? 10.0}
                  onChange={onChange}
                  className={`${INPUT_CLS} font-bold text-[#b45309] dark:text-[#d4af5a] text-sm`}
                  placeholder="10.0"
                />
                <span className={`${MUTED_CLS} mt-1.5 block`}>
                  {isEn
                    ? 'Default: 10.0 Tokens (covers 3 free 3-card Tarot readings).'
                    : 'Mặc định: 10.0 Tokens (đủ chi trả ít nhất 3 lần trải bài 3 lá miễn phí).'}
                </span>
              </div>
            </div>

            <div className={CARD_CLS}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <Activity className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider">
                  {isEn ? 'Token Billing Rate' : 'Tỷ Lệ Tiêu Hao Token'}
                </h4>
              </div>
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2]">
                {isEn
                  ? 'Tokens charged per 1,000 LLM BPE tokens (Prompt + Completion).'
                  : 'Mức điểm trừ trên mỗi 1.000 Tokens LLM (bao gồm câu hỏi và bài luận giải).'}
              </p>
              <div>
                <input
                  name="rate"
                  type="number"
                  step="0.01"
                  value={data.rate || 1.0}
                  onChange={onChange}
                  className={`${INPUT_CLS} font-bold text-sm`}
                />
                <span className={`${MUTED_CLS} mt-1.5 block`}>
                  {isEn
                    ? 'Applied uniformly to 3-card spreads and follow-up dialogue.'
                    : 'Áp dụng cho cả trải bài 3 lá và câu hỏi đào sâu tiếp nối.'}
                </span>
              </div>
            </div>
          </div>

          {/* Maintenance Banner */}
          <div className={CARD_CLS}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider">
                    {isEn ? 'Sitewide Maintenance Banner' : 'Thông Báo Bảo Trì Toàn Trang'}
                  </h4>
                  <p className={MUTED_CLS}>
                    {isEn
                      ? 'Displays a sticky notice bar at the top of the app for all visitors.'
                      : 'Khi bật, banner cảnh báo hiển thị ở đầu ứng dụng cho toàn bộ người dùng.'}
                  </p>
                </div>
              </div>

              <label className="min-h-[40px] flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-white dark:bg-[#07060d]">
                <input
                  name="maintenance_banner_enabled"
                  type="checkbox"
                  checked={!!data.maintenance_banner_enabled}
                  onChange={(e) => {
                    onChange({
                      target: {
                        name: 'maintenance_banner_enabled',
                        value: e.target.checked,
                      },
                    } as any);
                  }}
                  className="w-4 h-4 rounded border-[#e2d6bc] dark:border-white/20 text-amber-600 focus:ring-amber-500"
                />
                <span className="text-xs font-bold text-[#b45309] dark:text-[#d4af5a]">
                  {data.maintenance_banner_enabled ? (isEn ? 'Enabled' : 'Đang Bật') : isEn ? 'Off' : 'Đang Tắt'}
                </span>
              </label>
            </div>
            <input
              name="maintenance_banner_text"
              value={data.maintenance_banner_text || ''}
              onChange={onChange}
              className={INPUT_CLS}
              placeholder="Ví dụ: Hệ thống sẽ nâng cấp AI model từ 00:00 - 01:00..."
            />
          </div>
        </div>

        {/* SECTION 2: SEPAY VIETQR */}
        <div className={showSection('sepay') ? CARD_CLS : 'hidden'}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e2d6bc]/80 dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider">
                  {isEn ? 'SePay Payment Gateway (VietQR)' : 'Cấu Hình Thanh Toán SePay (VietQR)'}
                </h4>
                <p className={MUTED_CLS}>
                  {isEn
                    ? 'Automated VietQR top-up reconciliation • AES-256 encrypted API key'
                    : 'Nạp chuyển khoản đổi điểm tự động qua VietQR • Bảo mật AES-256'}
                </p>
              </div>
            </div>

            <label className="min-h-[40px] flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-white dark:bg-[#07060d]">
              <input
                name="sepay_enabled"
                type="checkbox"
                checked={data.sepay_enabled !== false}
                onChange={(e) => {
                  onChange({
                    target: {
                      name: 'sepay_enabled',
                      value: e.target.checked,
                    },
                  } as any);
                }}
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span
                className={`text-xs font-bold ${
                  data.sepay_enabled !== false
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[#5e5374] dark:text-[#b4adc2]'
                }`}
              >
                {data.sepay_enabled !== false ? (isEn ? 'Active' : 'Đang Bật') : isEn ? 'Disabled' : 'Tạm Tắt'}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={LABEL_CLS}>Ngân Hàng Nhận Tiền</label>
              <select
                name="sepay_bank_brand"
                value={data.sepay_bank_brand || 'MBBank'}
                onChange={onChange as any}
                className={`${INPUT_CLS} font-bold`}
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

            <div className="space-y-1.5">
              <label className={LABEL_CLS}>Số Tài Khoản Nhận Tiền</label>
              <input
                name="sepay_account_number"
                type="text"
                value={data.sepay_account_number || ''}
                onChange={onChange}
                className={`${INPUT_CLS} font-mono font-bold`}
                placeholder="0327152710"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={LABEL_CLS}>Tên Chủ Tài Khoản (In hoa không dấu)</label>
              <input
                name="sepay_account_holder"
                type="text"
                value={data.sepay_account_holder || ''}
                onChange={onChange}
                className={`${INPUT_CLS} font-bold uppercase tracking-wider`}
                placeholder="PHAN VAN THO"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center gap-2">
                <label className={`${LABEL_CLS} flex items-center gap-1.5`}>
                  <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>SePay API Key (AES-256)</span>
                </label>
                {data.sepay_api_key_masked && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                    Đã lưu: {data.sepay_api_key_masked}
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  name="sepay_api_key"
                  type={showSepayKey ? 'text' : 'password'}
                  value={data.sepay_api_key || ''}
                  onChange={onChange}
                  className={`${INPUT_CLS} pr-10 font-mono`}
                  placeholder={data.sepay_api_key_masked ? 'Để trống nếu giữ key hiện tại...' : 'GN27NQ...'}
                />
                <button
                  type="button"
                  onClick={() => setShowSepayKey(!showSepayKey)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-white p-1 cursor-pointer"
                >
                  {showSepayKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <label className={`${LABEL_CLS} flex items-center gap-1.5`}>
              <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>SePay Webhook URL</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={`${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:2643'}/api/v1/payment/webhook`}
                className={`${INPUT_CLS} font-mono select-all`}
              />
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/api/v1/payment/webhook`;
                  navigator.clipboard.writeText(url);
                  setCopiedWebhook(true);
                  setTimeout(() => setCopiedWebhook(false), 2000);
                }}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#e2d6bc] dark:border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer hover:bg-emerald-500/20 transition-colors"
              >
                {copiedWebhook ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedWebhook ? 'Đã chép' : 'Sao chép'}</span>
              </button>
            </div>
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2d6bc]/70 dark:border-white/10">
            <button
              type="button"
              disabled={isTestingSepay}
              onClick={onTestSepay}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-white dark:bg-white/[0.05] text-xs font-bold text-[#1e1435] dark:text-[#f2ede4] hover:border-emerald-500 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isTestingSepay ? 'Đang kiểm tra...' : 'Kiểm Tra Kết Nối SePay'}</span>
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
                      api_key: data.sepay_api_key || '',
                    });
                  } finally {
                    setIsSavingSepay(false);
                  }
                }
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSavingSepay ? 'Đang lưu...' : 'Lưu Cấu Hình SePay'}</span>
            </button>
          </div>
        </div>

        {/* SECTION 3: GOOGLE OAUTH & EMAIL OTP */}
        <div className={showSection('auth_email') ? 'space-y-5' : 'hidden'}>
          {/* Google OAuth */}
          <div className={CARD_CLS}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e2d6bc]/80 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider">
                    Cấu Hình Đăng Nhập Google OAuth 2.0
                  </h4>
                  <p className={MUTED_CLS}>Xác thực 1-chạm • Client Secret mã hóa Fernet AES-256</p>
                </div>
              </div>

              <label className="min-h-[40px] flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-white dark:bg-[#07060d]">
                <input
                  name="google_auth_enabled"
                  type="checkbox"
                  checked={data.google_auth_enabled !== false}
                  onChange={(e) => {
                    onChange({
                      target: {
                        name: 'google_auth_enabled',
                        value: e.target.checked,
                      },
                    } as any);
                  }}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
                <span
                  className={`text-xs font-bold ${
                    data.google_auth_enabled !== false
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-[#5e5374] dark:text-[#b4adc2]'
                  }`}
                >
                  {data.google_auth_enabled !== false ? 'Đang Bật' : 'Tạm Tắt'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={LABEL_CLS}>Google Client ID</label>
                <input
                  name="google_client_id"
                  type="text"
                  value={data.google_client_id || ''}
                  onChange={onChange}
                  className={`${INPUT_CLS} font-mono`}
                  placeholder="...apps.googleusercontent.com"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center gap-2">
                  <label className={LABEL_CLS}>Google Client Secret (AES-256)</label>
                  {data.google_client_secret_masked && (
                    <span className="text-[10px] text-[#b45309] dark:text-[#d4af5a] font-mono">
                      Đã lưu: {data.google_client_secret_masked}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    name="google_client_secret"
                    type={showSecret ? 'text' : 'password'}
                    value={data.google_client_secret || ''}
                    onChange={onChange}
                    className={`${INPUT_CLS} pr-10 font-mono`}
                    placeholder={data.google_client_secret_masked ? 'Để trống giữ khóa cũ...' : 'GOCSPX-...'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5374] dark:text-[#b4adc2] p-1 cursor-pointer"
                  >
                    {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={LABEL_CLS}>Google Redirect URI (Callback)</label>
              <input
                name="google_redirect_uri"
                type="text"
                value={data.google_redirect_uri || ''}
                onChange={onChange}
                className={`${INPUT_CLS} font-mono`}
                placeholder="https://tarottalk.adhightech.com/api/v1/auth/google/callback"
              />
            </div>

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
                        redirect_uri: data.google_redirect_uri || '',
                      });
                    } finally {
                      setIsSavingGoogle(false);
                    }
                  }
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSavingGoogle ? 'Đang lưu...' : 'Lưu Cấu Hình Google Auth'}</span>
              </button>
            </div>
          </div>

          {/* Email & OTP */}
          <div className={CARD_CLS}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e2d6bc]/80 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a]">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider">Cấu Hình Email & Xác Thực OTP</h4>
                  <p className={MUTED_CLS}>Gmail SMTP / Resend / Brevo • Mã hóa AES-256</p>
                </div>
              </div>

              <label className="min-h-[40px] flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-white dark:bg-[#07060d]">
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
                  className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <span
                  className={`text-xs font-bold ${
                    data.email_otp_enabled
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[#5e5374] dark:text-[#b4adc2]'
                  }`}
                >
                  {data.email_otp_enabled ? 'Bắt buộc OTP đăng ký' : 'Đăng ký nhanh (Tắt OTP)'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={LABEL_CLS}>Nhà cung cấp gửi Email</label>
                <select
                  name="email_provider"
                  value={data.email_provider || 'smtp'}
                  onChange={onChange}
                  className={INPUT_CLS}
                >
                  <option value="smtp">Gmail / Custom SMTP</option>
                  <option value="resend">Resend API</option>
                  <option value="brevo">Brevo API</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={LABEL_CLS}>Tên người gửi (From Name)</label>
                <input
                  name="smtp_from_name"
                  type="text"
                  value={data.smtp_from_name ?? 'Tarot Talk AI'}
                  onChange={onChange}
                  placeholder="Tarot Talk AI"
                  className={INPUT_CLS}
                />
              </div>
            </div>

            {(data.email_provider || 'smtp') === 'smtp' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className={LABEL_CLS}>SMTP Host</label>
                  <input
                    name="smtp_host"
                    type="text"
                    value={data.smtp_host ?? 'smtp.gmail.com'}
                    onChange={onChange}
                    placeholder="smtp.gmail.com"
                    className={INPUT_CLS}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={LABEL_CLS}>SMTP Port</label>
                  <input
                    name="smtp_port"
                    type="number"
                    value={data.smtp_port ?? 587}
                    onChange={onChange}
                    placeholder="587"
                    className={INPUT_CLS}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={LABEL_CLS}>
                  Tài khoản Email gửi {(data.email_provider || 'smtp') === 'smtp' ? '(SMTP User)' : '(Sender Email)'}
                </label>
                <input
                  name="smtp_user"
                  type="email"
                  autoComplete="off"
                  value={data.smtp_user || ''}
                  onChange={onChange}
                  placeholder="sender@example.com"
                  className={INPUT_CLS}
                />
              </div>

              {(data.email_provider || 'smtp') === 'smtp' ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className={LABEL_CLS}>Mật khẩu ứng dụng (App Password)</label>
                    {data.has_smtp_password && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        Đã mã hóa ({data.smtp_password_masked || '••••••••'})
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
                      placeholder={
                        data.has_smtp_password ? 'Để trống giữ mật khẩu cũ' : 'Nhập mật khẩu ứng dụng...'
                      }
                      className={`${INPUT_CLS} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSmtpPassword(!showSmtpPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5374] dark:text-[#b4adc2] p-1 cursor-pointer"
                      aria-label="Hiện/ẩn mật khẩu SMTP"
                    >
                      {showSmtpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className={LABEL_CLS}>
                      Email API Key ({(data.email_provider || '').toUpperCase()})
                    </label>
                    {data.has_email_api_key && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        Đã mã hóa ({data.email_api_key_masked || '••••••••'})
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
                      placeholder={data.has_email_api_key ? 'Để trống giữ API key cũ' : 'Nhập API Key...'}
                      className={`${INPUT_CLS} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowEmailApiKey(!showEmailApiKey)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5374] dark:text-[#b4adc2] p-1 cursor-pointer"
                      aria-label="Hiện/ẩn Email API key"
                    >
                      {showEmailApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 space-y-3 border-t border-[#e2d6bc]/70 dark:border-white/10">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={testEmailRecipient}
                  onChange={(e) => setTestEmailRecipient(e.target.value)}
                  placeholder="Nhập email nhận thử (ví dụ: test@gmail.com)..."
                  className={INPUT_CLS}
                />
                {onTestEmail && (
                  <button
                    type="button"
                    disabled={isTestingEmail || !testEmailRecipient.trim()}
                    onClick={() => onTestEmail(testEmailRecipient.trim())}
                    className="min-h-[42px] px-4 py-2 bg-[#b45309] dark:bg-[#d4af5a] text-white dark:text-[#07060d] disabled:opacity-50 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isTestingEmail ? 'Đang gửi...' : 'Gửi Mail Test'}</span>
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
                  className="w-full min-h-[42px] py-2 bg-[#b45309]/10 dark:bg-[#d4af5a]/15 hover:bg-[#b45309]/20 dark:hover:bg-[#d4af5a]/25 border border-[#b45309]/35 dark:border-[#d4af5a]/35 text-[#b45309] dark:text-[#d4af5a] rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {isSavingEmail ? 'Đang lưu cấu hình Email...' : 'Lưu Riêng Cấu Hình Email & OTP'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 4: THƯƠNG HIỆU, SEO & FALLBACK */}
        <div className={showSection('seo') ? CARD_CLS : 'hidden'}>
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#b45309] dark:text-[#d4af5a] pb-2 border-b border-[#e2d6bc]/80 dark:border-white/10">
            Thương Hiệu, SEO & Phản Hồi Mặc Định
          </h4>

          <div className="space-y-1.5">
            <label className={LABEL_CLS}>Tiêu đề Website (Site Title)</label>
            <input
              name="site_title"
              value={data.site_title || ''}
              onChange={onChange}
              className={INPUT_CLS}
              placeholder="Tarot Talk - Thấu Suốt Quá Khứ, Định Hình Tương Lai"
            />
          </div>

          <div className="space-y-1.5">
            <label className={LABEL_CLS}>Mô tả Website (SEO Description)</label>
            <textarea
              name="seo_description"
              value={data.seo_description || ''}
              onChange={onChange}
              rows={2}
              className={INPUT_CLS}
              placeholder="Mô tả website..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={LABEL_CLS}>Từ khóa SEO</label>
              <input
                name="seo_keywords"
                value={data.seo_keywords || ''}
                onChange={onChange}
                className={INPUT_CLS}
                placeholder="tarot, boi bai, gemini..."
              />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL_CLS}>Tác giả</label>
              <input
                name="seo_author"
                value={data.seo_author || ''}
                onChange={onChange}
                className={INPUT_CLS}
                placeholder="Tarot Talk Team"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={LABEL_CLS}>Logo Website</label>
              <div className="flex gap-2 items-center">
                <input
                  name="logo_url"
                  value={data.logo_url || ''}
                  onChange={onChange}
                  className={INPUT_CLS}
                  placeholder="Đường dẫn logo..."
                />
                <label className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#e2d6bc] dark:border-[#d4af5a]/35 bg-[#b45309]/10 dark:bg-[#d4af5a]/15 text-[#b45309] dark:text-[#d4af5a] text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer hover:opacity-90">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Tải lên</span>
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

            <div className="space-y-1.5">
              <label className={LABEL_CLS}>Favicon Website</label>
              <div className="flex gap-2 items-center">
                <input
                  name="favicon_url"
                  value={data.favicon_url || ''}
                  onChange={onChange}
                  className={INPUT_CLS}
                  placeholder="/favicon.svg"
                />
                <label className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#e2d6bc] dark:border-[#d4af5a]/35 bg-[#b45309]/10 dark:bg-[#d4af5a]/15 text-[#b45309] dark:text-[#d4af5a] text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer hover:opacity-90">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Tải lên</span>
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

          <div className="space-y-1.5 pt-2">
            <label className={LABEL_CLS}>Câu Trả Lời Mặc Định (Fallback)</label>
            <textarea
              name="no_answer_fallback"
              value={data.no_answer_fallback || ''}
              onChange={onChange}
              rows={3}
              className={`${INPUT_CLS} italic`}
              placeholder="Rất tiếc, các lá bài hiện chưa cho thấy câu trả lời rõ ràng..."
            />
          </div>
        </div>

        {/* Sticky Save Footer */}
        <div className="sticky bottom-3 z-10 rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/30 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/95 backdrop-blur-xl p-3 sm:p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[#5e5374] dark:text-[#b4adc2]">
            {isEn
              ? 'Save all modified fields across every configuration section.'
              : 'Lưu toàn bộ thông số đã chỉnh sửa trên tất cả các nhóm cấu hình.'}
          </p>
          <button
            type="submit"
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 text-xs sm:text-sm font-bold shadow-md transition-opacity cursor-pointer shrink-0"
          >
            {isEn ? 'Save All System Settings' : 'Lưu Tất Cả Cấu Hình Hệ Thống'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsTab;
