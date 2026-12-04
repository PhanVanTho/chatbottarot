import React, { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FileText, ShieldCheck, Scale, Zap, Home,
  Clock, CheckCircle, Copy, Check, Menu,
  ChevronRight, Lock, Sparkles, UserCheck, History, MessageSquareWarning
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../api';
import { Policy, View } from '../../types';
import {
  getFallbackPolicyDoc,
  policyDocToMarkdown,
  slugifyHeading,
} from '../../utils/legalContent';
import toast from 'react-hot-toast';
import ThemeLanguageControls from '../ThemeLanguageControls';
import Footer from '../Footer';

export interface PolicyPageProps {
  initialSlug?: string;
  onNavigateBack: () => void;
  onSelectPolicy?: (slug: string) => void;
  onOpenDrawer?: () => void;
  onNavigateView?: (view: View) => void;
  onNavigateContact?: () => void;
  onOpenAuth?: () => void;
  isLoggedIn?: boolean;
}

const POLICY_METADATA = [
  {
    slug: 'terms',
    label_vi: 'Điều Khoản Dịch Vụ',
    label_en: 'Terms of Service',
    icon: <FileText className="w-4 h-4" />,
    badge_vi: 'Quy Chế Sử Dụng',
    badge_en: 'Usage Guidelines',
  },
  {
    slug: 'privacy',
    label_vi: 'Chính Sách Bảo Mật',
    label_en: 'Privacy Policy',
    icon: <ShieldCheck className="w-4 h-4" />,
    badge_vi: 'Google OAuth & GDPR',
    badge_en: 'Google OAuth & GDPR',
  },
  {
    slug: 'disclaimer',
    label_vi: 'Miễn Trừ Trách Nhiệm',
    label_en: 'Disclaimer',
    icon: <Scale className="w-4 h-4" />,
    badge_vi: 'Pháp Lý & Tâm Lý',
    badge_en: 'Legal & Reflective',
  },
  {
    slug: 'payment-policy',
    label_vi: 'Nạp & Hoàn Năng Lượng',
    label_en: 'Token & Refund Policy',
    icon: <Zap className="w-4 h-4" />,
    badge_vi: 'VietQR SePay',
    badge_en: 'VietQR SePay',
  },
];

function extractNodeText(children: React.ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(extractNodeText).join('');
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(children)) {
    return extractNodeText(children.props.children);
  }
  return '';
}

export const PolicyPage: React.FC<PolicyPageProps> = ({
  initialSlug = 'terms',
  onNavigateBack,
  onSelectPolicy,
  onOpenDrawer,
  onNavigateView,
  onNavigateContact,
  onOpenAuth,
  isLoggedIn = false,
}) => {
  const { language } = useLanguage();
  const lang = language === 'en' ? 'en' : 'vi';

  const normalizedInitial = initialSlug === 'refund' ? 'payment-policy' : initialSlug;
  const [activeSlug, setActiveSlug] = useState<string>(normalizedInitial);
  const [policyData, setPolicyData] = useState<Policy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialSlug) {
      const s = initialSlug === 'refund' ? 'payment-policy' : initialSlug;
      setActiveSlug(s);
    }
  }, [initialSlug]);

  useEffect(() => {
    let isMounted = true;
    const fetchPolicy = async () => {
      setIsLoading(true);
      setPolicyData(null);
      try {
        const data = await api.getPolicy(activeSlug);
        if (isMounted) {
          setPolicyData(data);
          setIsLoading(false);
        }
      } catch (err) {
        console.warn(`Failed to fetch policy '${activeSlug}' from API, using local fallback.`, err);
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchPolicy();
    return () => {
      isMounted = false;
    };
  }, [activeSlug]);

  const handleSelectTab = (slug: string) => {
    const s = slug === 'refund' ? 'payment-policy' : slug;
    setActiveSlug(s);
    onSelectPolicy?.(s);
    window.location.hash = `#/policy/${s}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success(lang === 'en' ? 'Policy link copied to clipboard!' : 'Đã sao chép liên kết chính sách!');
    setTimeout(() => setCopied(false), 2000);
  };

  const fallbackDoc = useMemo(() => getFallbackPolicyDoc(activeSlug, lang), [activeSlug, lang]);

  const title = useMemo(() => {
    if (policyData) {
      const apiTitle = lang === 'en' ? policyData.title_en : policyData.title_vi;
      if (apiTitle?.trim()) return apiTitle;
    }
    return fallbackDoc.title;
  }, [policyData, lang, fallbackDoc]);

  const content = useMemo(() => {
    const apiContent = policyData
      ? (lang === 'en' ? policyData.content_en : policyData.content_vi)?.trim()
      : '';
    if (apiContent) return apiContent;
    return policyDocToMarkdown(fallbackDoc);
  }, [policyData, lang, fallbackDoc]);

  // Extract Table of Contents (TOC) from Markdown ## headings using NFD accent-preserving slug
  const tableOfContents = useMemo(() => {
    if (!content) return [];
    const lines = content.split('\n');
    const items: Array<{ id: string; text: string }> = [];

    lines.forEach((line) => {
      const match = line.match(/^##\s+(.+)$/);
      if (match) {
        const rawText = match[1].replace(/\*\*/g, '').trim();
        items.push({ id: slugifyHeading(rawText), text: rawText });
      }
    });

    return items;
  }, [content]);

  const currentMeta = POLICY_METADATA.find((m) => m.slug === activeSlug) || POLICY_METADATA[0];
  const backLabel = lang === 'en' ? 'Back to Home' : 'Quay Lại Trang Chủ';
  const backLabelShort = lang === 'en' ? 'Home' : 'Trang Chủ';

  const handleGdprProtectedView = (target: 'profile' | 'history') => {
    if (isLoggedIn) {
      onNavigateView?.(target);
      return;
    }
    onOpenAuth?.();
  };

  return (
    <div className="flex-1 w-full overflow-y-auto overflow-x-hidden bg-[#f8f6f0] dark:bg-[#07060d] text-[#1e1435] dark:text-[#f2ede4] transition-colors duration-300">
      {/* Unified Single Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 backdrop-blur-md border-b border-[#e2d6bc] dark:border-white/10 pt-[max(env(safe-area-inset-top),0.45rem)] pb-2.5 px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          {onOpenDrawer && (
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label={lang === 'en' ? 'Open navigation menu' : 'Mở thanh điều hướng'}
              className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] rounded-xl border border-[#e2d6bc] dark:border-white/10 bg-[#f8f6f0] dark:bg-white/5 hover:border-[#b45309]/60 dark:hover:border-[#d4af5a]/50 text-[#1e1435] dark:text-[#f2ede4] flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={onNavigateBack}
            aria-label={backLabel}
            title={backLabel}
            className="min-w-[40px] min-h-[40px] sm:min-h-[44px] group inline-flex items-center justify-center gap-2 px-2.5 sm:px-4 rounded-full border border-[#b45309]/40 dark:border-[#d4af5a]/40 bg-[#b45309]/10 dark:bg-[#d4af5a]/10 hover:bg-[#b45309] dark:hover:bg-[#d4af5a] text-[#b45309] dark:text-[#d4af5a] hover:text-white dark:hover:text-[#07060d] font-semibold text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline md:hidden whitespace-nowrap">{backLabelShort}</span>
            <span className="hidden md:inline whitespace-nowrap">{backLabel}</span>
          </button>

          <div
            className="hidden md:flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity shrink-0 pl-1"
            onClick={onNavigateBack}
          >
            <div className="w-7 h-7 rounded-lg border border-[#b45309]/30 dark:border-[#d4af5a]/35 bg-[#b45309]/10 dark:bg-[#d4af5a]/15 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a]">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="font-serif font-bold text-sm text-[#1e1435] dark:text-[#f2ede4] tracking-wide">
              Tarot Talk
            </span>
          </div>

          <span className="text-[#c5b99e] dark:text-white/20 hidden lg:inline">/</span>
          <span className="text-[#5e5374] dark:text-[#b4adc2] text-xs hidden lg:inline shrink-0">
            {lang === 'en' ? 'Legal & Trust' : 'Pháp Lý & Minh Bạch'}
          </span>
          <span className="text-[#c5b99e] dark:text-white/20 hidden xl:inline">/</span>
          <span className="font-semibold text-[#b45309] dark:text-[#d4af5a] text-xs truncate hidden xl:inline">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyLink}
            className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-xl bg-[#f8f6f0] dark:bg-white/5 hover:border-[#b45309]/50 dark:hover:border-[#d4af5a]/40 text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] text-xs font-semibold transition-colors cursor-pointer border border-[#e2d6bc] dark:border-white/10"
            title={lang === 'en' ? 'Share link' : 'Sao chép liên kết'}
            aria-label={lang === 'en' ? 'Share policy link' : 'Sao chép liên kết chính sách'}
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span className="hidden sm:inline">{copied ? (lang === 'en' ? 'Copied' : 'Đã Chép') : (lang === 'en' ? 'Share' : 'Chia Sẻ')}</span>
          </button>

          <ThemeLanguageControls compact />
        </div>
      </header>

      {/* Policy Selector Tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-2">
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2" role="tablist">
          {POLICY_METADATA.map((tab) => {
            const isActive = activeSlug === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tab.slug)}
                className={`min-h-[44px] flex items-center gap-2 px-4 md:px-5 py-2.5 rounded-2xl text-xs md:text-sm font-semibold transition-all shrink-0 cursor-pointer border ${
                  isActive
                    ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] border-transparent shadow-sm'
                    : 'bg-[#fbf9f4] dark:bg-[#0e0c18] text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] border-[#e2d6bc] dark:border-white/10 hover:border-[#b45309]/50 dark:hover:border-[#d4af5a]/40'
                }`}
              >
                {tab.icon}
                <span>{lang === 'en' ? tab.label_en : tab.label_vi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Container: 2-Column Layout */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-9 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Sticky Sidebar (Document Overview + Sticky TOC) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          {/* Document Overview Card */}
          <div className="p-6 rounded-3xl bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-[#d4af5a]/20 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/25 text-[#b45309] dark:text-[#d4af5a] text-[11px] font-bold uppercase tracking-wider">
                <Lock className="w-3 h-3" />
                {lang === 'en' ? currentMeta.badge_en : currentMeta.badge_vi}
              </span>
              <span className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] flex items-center gap-1 font-medium shrink-0">
                <Clock className="w-3 h-3" />
                {policyData?.updated_at
                  ? new Date(policyData.updated_at).toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN')
                  : fallbackDoc.lastUpdated}
              </span>
            </div>

            <h1 className="text-xl md:text-2xl font-bold font-serif text-[#1e1435] dark:text-[#f2ede4] leading-snug">
              {title}
            </h1>

            <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
              {lang === 'en'
                ? 'Official legal documentation for Tarot Talk. Audited for Google OAuth 2.0, GDPR data stewardship, and SePay VietQR compliance.'
                : 'Văn bản quy chế chính thức của Tarot Talk, tuân thủ tiêu chuẩn Google OAuth 2.0, bảo vệ dữ liệu GDPR và đối soát thanh toán VietQR.'}
            </p>

            <div className="pt-3 border-t border-[#e2d6bc]/80 dark:border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{lang === 'en' ? 'Google OAuth Minimal Scope & GDPR' : 'Google OAuth tối thiểu & chuẩn GDPR'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#b45309] dark:text-[#d4af5a]">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{lang === 'en' ? 'Fernet AES-256 & BYOK sessionStorage' : 'Fernet AES-256 & BYOK sessionStorage'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#1e1435] dark:text-[#f2ede4]">
                <CheckCircle className="w-4 h-4 shrink-0 text-[#b45309] dark:text-[#d4af5a]" />
                <span>{lang === 'en' ? '7-Group Pre-LLM Safety Guardrails' : 'Lớp kiểm duyệt an toàn AI 7 nhóm'}</span>
              </div>
            </div>
          </div>

          {/* Sticky Table of Contents (TOC) */}
          {tableOfContents.length > 0 && (
            <div className="p-6 rounded-3xl bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-white/10 shadow-sm space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#5e5374] dark:text-[#b4adc2]">
                {lang === 'en' ? 'Table of Contents' : 'Mục Lục Điều Hướng'}
              </h2>
              <nav className="space-y-1" aria-label={lang === 'en' ? 'Document sections' : 'Mục lục điều khoản'}>
                {tableOfContents.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(item.id);
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className="min-h-[40px] flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium text-[#5e5374] dark:text-[#b4adc2] hover:text-[#b45309] dark:hover:text-[#d4af5a] hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#b45309]/70 dark:text-[#d4af5a]/70 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    <span className="truncate">{item.text}</span>
                  </a>
                ))}
              </nav>
            </div>
          )}
        </aside>

        {/* Right Content Column */}
        <section className="lg:col-span-8 p-5 sm:p-8 md:p-10 rounded-3xl bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-[#d4af5a]/20 shadow-sm">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-4">
              <div className="w-10 h-10 border-4 border-[#d4af5a] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] font-medium">
                {lang === 'en' ? 'Loading policy document...' : 'Đang nạp văn bản chính sách...'}
              </p>
            </div>
          ) : (
            <div className="max-w-[68ch] mx-auto space-y-7">
              {/* TL;DR Summary Block */}
              <div className="p-5 rounded-2xl bg-amber-500/[0.06] dark:bg-[#d4af5a]/[0.06] border border-[#b45309]/25 dark:border-[#d4af5a]/25 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#b45309] dark:text-[#d4af5a]">
                  {lang === 'en' ? 'At a Glance (TL;DR)' : 'Tóm Tắt Nhanh (TL;DR)'}
                </p>
                <ul className="space-y-2 text-[14px] md:text-[15px] text-[#1e1435] dark:text-[#f2ede4]">
                  {fallbackDoc.tldr.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#b45309] dark:bg-[#d4af5a] shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Markdown Article Body */}
              <article className="prose prose-stone dark:prose-invert max-w-none font-sans">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ node, ...props }) => (
                      <h1
                        className="text-2xl md:text-3xl font-bold font-serif text-[#1e1435] dark:text-[#f2ede4] pb-4 border-b border-[#e2d6bc] dark:border-white/10 leading-snug"
                        {...props}
                      />
                    ),
                    h2: ({ node, ...props }) => {
                      const plainText = extractNodeText(props.children).trim();
                      const headingId = slugifyHeading(plainText);
                      return (
                        <h2
                          id={headingId}
                          className="text-lg md:text-xl font-bold font-serif text-[#1e1435] dark:text-[#d4af5a] mt-8 mb-3 pt-5 border-t border-[#e2d6bc]/80 dark:border-white/10 scroll-mt-24"
                          {...props}
                        />
                      );
                    },
                    h3: ({ node, ...props }) => (
                      <h3
                        className="text-base font-bold text-[#1e1435] dark:text-[#f2ede4] mt-5 mb-2"
                        {...props}
                      />
                    ),
                    p: ({ node, ...props }) => (
                      <p
                        className="text-[15px] md:text-base text-[#3b2f4a] dark:text-[#d6d0e0] leading-relaxed mb-4"
                        {...props}
                      />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul
                        className="space-y-2 my-4 list-disc list-inside text-[15px] md:text-base text-[#3b2f4a] dark:text-[#d6d0e0]"
                        {...props}
                      />
                    ),
                    li: ({ node, ...props }) => (
                      <li className="leading-relaxed pl-1" {...props} />
                    ),
                    blockquote: ({ node, ...props }) => (
                      <blockquote
                        className="my-6 p-4 md:p-5 rounded-2xl bg-amber-500/[0.08] dark:bg-[#d4af5a]/10 border-l-4 border-[#b45309] dark:border-[#d4af5a] not-italic text-sm text-[#1e1435] dark:text-[#f2ede4]"
                        {...props}
                      />
                    ),
                    strong: ({ node, ...props }) => (
                      <strong className="font-bold text-[#1e1435] dark:text-[#f2ede4]" {...props} />
                    ),
                    hr: () => (
                      <hr className="my-8 border-[#e2d6bc] dark:border-white/10" />
                    ),
                  }}
                >
                  {content}
                </ReactMarkdown>
              </article>

              {/* GDPR Self-Service Rights Panel */}
              <div className="p-5 md:p-6 rounded-2xl bg-[#f8f6f0] dark:bg-[#141122] border border-[#e2d6bc] dark:border-[#d4af5a]/25 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#b45309] dark:text-[#d4af5a]">
                    {lang === 'en' ? 'GDPR Data Stewardship & Self-Service' : 'Quyền Tự Chủ Dữ Liệu (GDPR Self-Service)'}
                  </p>
                  <p className="text-xs md:text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
                    {lang === 'en'
                      ? 'Inspect your personal reading records, clear reading archives immediately, or contact administration for permanent account deletion.'
                      : 'Chủ động xem lại dữ liệu cá nhân, xóa toàn bộ lịch sử trải bài ngay lập tức hoặc gửi yêu cầu xóa vĩnh viễn tài khoản qua kênh hỗ trợ chính thức.'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleGdprProtectedView('profile')}
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-[#fbf9f4] dark:bg-white/5 hover:border-[#b45309] dark:hover:border-[#d4af5a] text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] transition-colors cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a]" />
                    <span>
                      {isLoggedIn
                        ? (lang === 'en' ? 'Manage Profile' : 'Quản Lý Hồ Sơ')
                        : (lang === 'en' ? 'Sign In to Manage Profile' : 'Đăng Nhập Để Quản Lý Hồ Sơ')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGdprProtectedView('history')}
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-[#fbf9f4] dark:bg-white/5 hover:border-[#b45309] dark:hover:border-[#d4af5a] text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] transition-colors cursor-pointer"
                  >
                    <History className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a]" />
                    <span>{lang === 'en' ? 'Reading Archive & Erasure' : 'Kho Lịch Sử & Xóa Bản Ghi'}</span>
                  </button>

                  {onNavigateContact && (
                    <button
                      type="button"
                      onClick={onNavigateContact}
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#b45309]/35 dark:border-[#d4af5a]/35 bg-[#b45309]/10 dark:bg-[#d4af5a]/10 hover:bg-[#b45309]/20 dark:hover:bg-[#d4af5a]/20 text-xs font-semibold text-[#b45309] dark:text-[#d4af5a] transition-colors cursor-pointer"
                    >
                      <MessageSquareWarning className="w-4 h-4" />
                      <span>{lang === 'en' ? 'Request Erasure / Contact Support' : 'Yêu Cầu Xóa Dữ Liệu / Liên Hệ'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Document Footer CTA */}
              <div className="pt-6 border-t border-[#e2d6bc] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-[#5e5374] dark:text-[#b4adc2] text-center sm:text-left">
                  <p className="font-semibold text-[#1e1435] dark:text-[#f2ede4]">
                    {lang === 'en' ? 'Need help with policies or payments?' : 'Cần giải đáp quy chế hoặc đối soát giao dịch?'}
                  </p>
                  <p>
                    {lang === 'en'
                      ? 'Reach our team directly via the Home Contact & Disputes form.'
                      : 'Gửi yêu cầu trực tiếp qua biểu mẫu Liên Hệ & Khiếu Nại tại Trang Chủ.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {onNavigateContact && (
                    <button
                      type="button"
                      onClick={onNavigateContact}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#e2d6bc] dark:border-white/15 hover:border-[#b45309] dark:hover:border-[#d4af5a] text-[#1e1435] dark:text-[#f2ede4] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      {lang === 'en' ? 'Contact & Disputes' : 'Liên Hệ & Khiếu Nại'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onNavigateBack}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 font-bold text-xs sm:text-sm transition-opacity cursor-pointer"
                  >
                    {backLabel}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* 4-Column Footer */}
      <Footer
        onNavigatePolicy={handleSelectTab}
        onNavigateView={(view) => {
          if (view === 'landing') {
            onNavigateBack();
            return;
          }
          if (isLoggedIn) {
            onNavigateView?.(view);
          } else {
            onOpenAuth?.();
          }
        }}
        className="mt-12"
      />
    </div>
  );
};

export default PolicyPage;
