import React, { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FileText, ShieldCheck, Scale, Zap, ArrowLeft,
  Clock, CheckCircle, AlertTriangle, Share2, Copy, Check,
  ChevronRight, Lock, ExternalLink, Sparkles
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../api';
import { Policy } from '../../types';
import toast from 'react-hot-toast';
import ThemeLanguageControls from '../ThemeLanguageControls';
import Footer from '../Footer';

export interface PolicyPageProps {
  initialSlug?: string;
  onNavigateBack: () => void;
  onSelectPolicy?: (slug: string) => void;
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
    badge_vi: 'Pháp Lý & Tâm Linh',
    badge_en: 'Legal & Spiritual',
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

export const PolicyPage: React.FC<PolicyPageProps> = ({
  initialSlug = 'terms',
  onNavigateBack,
  onSelectPolicy,
}) => {
  const { language } = useLanguage();
  const lang = language === 'en' ? 'en' : 'vi';

  // Normalize slug in case someone passes 'refund'
  const normalizedInitial = initialSlug === 'refund' ? 'payment-policy' : initialSlug;
  const [activeSlug, setActiveSlug] = useState<string>(normalizedInitial);
  const [policyData, setPolicyData] = useState<Policy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Sync when initialSlug prop updates
  useEffect(() => {
    if (initialSlug) {
      const s = initialSlug === 'refund' ? 'payment-policy' : initialSlug;
      setActiveSlug(s);
    }
  }, [initialSlug]);

  // Fetch policy from backend database
  useEffect(() => {
    let isMounted = true;
    const fetchPolicy = async () => {
      setIsLoading(true);
      try {
        const data = await api.getPolicy(activeSlug);
        if (isMounted) {
          setPolicyData(data);
          setIsLoading(false);
        }
      } catch (err) {
        console.warn(`Failed to fetch policy '${activeSlug}' from API, using fallback.`, err);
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

  // Get current content based on language
  const title = useMemo(() => {
    if (policyData) {
      return lang === 'en' ? policyData.title_en : policyData.title_vi;
    }
    const meta = POLICY_METADATA.find((m) => m.slug === activeSlug);
    return meta ? (lang === 'en' ? meta.label_en : meta.label_vi) : 'Chính Sách';
  }, [policyData, lang, activeSlug]);

  const content = useMemo(() => {
    if (policyData) {
      return lang === 'en' ? policyData.content_en : policyData.content_vi;
    }
    return '';
  }, [policyData, lang]);

  // Extract Table of Contents (TOC) from Markdown ## headings
  const tableOfContents = useMemo(() => {
    if (!content) return [];
    const lines = content.split('\n');
    const items: Array<{ id: string; text: string }> = [];

    lines.forEach((line) => {
      const match = line.match(/^##\s+(.+)$/);
      if (match) {
        const rawText = match[1].trim();
        const id = 'sec-' + rawText.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        items.push({ id, text: rawText });
      }
    });

    return items;
  }, [content]);

  const currentMeta = POLICY_METADATA.find((m) => m.slug === activeSlug) || POLICY_METADATA[0];

  return (
    <div className="flex-1 w-full overflow-y-auto bg-[#faf8f5] dark:bg-[#0a0a0f] text-stone-900 dark:text-gray-100 transition-colors duration-300">
      
      {/* ── Top Navigation Bar / Breadcrumb ── */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-[#0d0d16]/90 backdrop-blur-md border-b border-black/5 dark:border-white/10 px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Left: Glowing Back Button & Brand Logo */}
        <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm">
          <button
            onClick={onNavigateBack}
            className="group flex items-center gap-2 px-3.5 py-1.5 md:px-4 md:py-2 rounded-2xl bg-gradient-to-r from-purple-600/15 to-pink-600/15 hover:from-purple-600 hover:to-pink-600 border border-purple-500/30 text-purple-700 dark:text-purple-300 hover:text-white font-bold text-xs md:text-sm shadow-sm hover:shadow-lg hover:shadow-purple-500/25 transition-all duration-300 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>{lang === 'en' ? 'Back to Readings' : 'Quay Lại Trải Bài'}</span>
          </button>

          <div
            className="hidden sm:flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={onNavigateBack}
          >
            <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-purple-600 to-amber-500 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            </div>
            <span className="font-black text-sm bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 dark:from-purple-300 dark:via-pink-300 dark:to-amber-300 bg-clip-text text-transparent font-title tracking-tight">
              TAROT TALK
            </span>
          </div>

          <span className="text-stone-300 dark:text-white/20 hidden md:inline">/</span>
          <span className="text-stone-500 dark:text-gray-400 text-xs hidden md:inline">
            {lang === 'en' ? 'Legal Policies' : 'Văn Bản Pháp Lý'}
          </span>
          <span className="text-stone-300 dark:text-white/20 hidden sm:inline">/</span>
          <span className="font-bold text-purple-600 dark:text-purple-400 text-xs truncate max-w-[120px] md:max-w-none">
            {title}
          </span>
        </div>

        {/* Right: Share / Copy Link & Theme/Language Controls */}
        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-white/5 hover:bg-stone-200 dark:hover:bg-white/10 text-stone-600 dark:text-gray-300 text-xs font-semibold transition-all cursor-pointer border border-black/5 dark:border-white/5"
            title={lang === 'en' ? 'Share link' : 'Sao chép liên kết'}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{copied ? (lang === 'en' ? 'Copied' : 'Đã Chép') : (lang === 'en' ? 'Share' : 'Chia Sẻ')}</span>
          </button>

          <ThemeLanguageControls />
        </div>
      </div>

      {/* ── Policy Selector Tabs ── */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {POLICY_METADATA.map((tab) => {
            const isActive = activeSlug === tab.slug;
            return (
              <button
                key={tab.slug}
                onClick={() => handleSelectTab(tab.slug)}
                className={`flex items-center gap-2.5 px-4 md:px-5 py-3 rounded-2xl text-xs md:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25 scale-[1.02]'
                    : 'bg-white/80 dark:bg-[#120f24] text-stone-600 dark:text-gray-400 hover:text-stone-900 dark:hover:text-white border border-black/5 dark:border-white/5'
                }`}
              >
                {tab.icon}
                <span>{lang === 'en' ? tab.label_en : tab.label_vi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Main Container: 2-Column Layout ── */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ── Left Sticky Sidebar (Table of Contents & Trust Badges) ── */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
          
          {/* Document Overview Card */}
          <div className="p-6 rounded-3xl bg-white/90 dark:bg-[#0e0b1c]/90 backdrop-blur-xl border border-amber-500/20 dark:border-purple-500/20 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.4)] space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 text-[11px] font-black uppercase tracking-wider">
                <Lock className="w-3 h-3" />
                {lang === 'en' ? currentMeta.badge_en : currentMeta.badge_vi}
              </span>
              <span className="text-[11px] text-stone-400 dark:text-gray-500 flex items-center gap-1 font-medium">
                <Clock className="w-3 h-3" />
                {policyData?.updated_at ? new Date(policyData.updated_at).toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN') : '03/11/2026'}
              </span>
            </div>

            <h1 className="text-xl md:text-2xl font-black text-stone-900 dark:text-purple-100 font-title leading-tight">
              {title}
            </h1>

            <p className="text-xs text-stone-500 dark:text-gray-400 leading-relaxed">
              {lang === 'en'
                ? 'Official legal policy document governing Tarot Talk. Verified for Google OAuth 2.0 & payment compliance.'
                : 'Văn bản quy chế pháp lý chính thức của Tarot Talk. Tuân thủ tiêu chuẩn Google OAuth 2.0 và quy định ngân hàng.'}
            </p>

            <div className="pt-2 border-t border-black/5 dark:border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{lang === 'en' ? 'GDPR & Privacy Verified' : 'Bảo mật GDPR & Quyền Riêng Tư'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{lang === 'en' ? 'AES-256 Symmetric Encryption' : 'Mã hóa API Key chuẩn AES-256'}</span>
              </div>
            </div>
          </div>

          {/* Table of Contents (TOC) */}
          {tableOfContents.length > 0 && (
            <div className="p-6 rounded-3xl bg-white/80 dark:bg-[#0e0b1c]/80 backdrop-blur-xl border border-black/5 dark:border-white/5 shadow-sm space-y-3">
              <h2 className="text-xs font-black uppercase tracking-widest text-stone-400 dark:text-gray-400">
                {lang === 'en' ? 'Table of Contents' : 'Mục Lục Điều Hướng'}
              </h2>
              <nav className="space-y-1.5">
                {tableOfContents.map((item, idx) => (
                  <a
                    key={idx}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(item.id);
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className="flex items-center gap-2 p-2 rounded-xl text-xs font-medium text-stone-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-black/5 dark:hover:bg-white/5 transition-all group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-purple-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    <span className="truncate">{item.text}</span>
                  </a>
                ))}
              </nav>
            </div>
          )}

        </aside>

        {/* ── Right Content Column (Markdown Article) ── */}
        <main className="lg:col-span-8 p-6 md:p-10 rounded-3xl bg-white/95 dark:bg-[#0e0b1c]/95 backdrop-blur-2xl border border-amber-500/20 dark:border-purple-500/20 shadow-[0_15px_45px_rgba(0,0,0,0.05)] dark:shadow-[0_15px_60px_rgba(0,0,0,0.4)]">
          
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-4">
              <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-stone-400 dark:text-gray-400 font-medium">
                {lang === 'en' ? 'Loading policy document...' : 'Đang nạp văn bản chính sách...'}
              </p>
            </div>
          ) : (
            <article className="prose prose-stone dark:prose-invert max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ node, ...props }) => (
                    <h1
                      className="text-2xl md:text-3xl font-black text-stone-900 dark:text-purple-100 pb-4 border-b border-black/10 dark:border-white/10 font-title tracking-tight"
                      {...props}
                    />
                  ),
                  h2: ({ node, ...props }) => {
                    const textContent = String(props.children || '');
                    const headingId = 'sec-' + textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                    return (
                      <h2
                        id={headingId}
                        className="text-lg md:text-xl font-bold text-purple-900 dark:text-purple-200 mt-8 mb-3 pt-4 border-t border-black/5 dark:border-white/5 scroll-mt-24 flex items-center gap-2"
                        {...props}
                      />
                    );
                  },
                  h3: ({ node, ...props }) => (
                    <h3
                      className="text-base font-bold text-stone-800 dark:text-purple-300 mt-5 mb-2"
                      {...props}
                    />
                  ),
                  p: ({ node, ...props }) => (
                    <p
                      className="text-sm md:text-base text-stone-700 dark:text-gray-300 leading-relaxed mb-4"
                      {...props}
                    />
                  ),
                  ul: ({ node, ...props }) => (
                    <ul className="space-y-2 my-4 list-disc list-inside text-sm md:text-base text-stone-700 dark:text-gray-300" {...props} />
                  ),
                  li: ({ node, ...props }) => (
                    <li className="leading-relaxed pl-1" {...props} />
                  ),
                  blockquote: ({ node, ...props }) => (
                    <blockquote
                      className="my-6 p-4 md:p-5 rounded-2xl bg-amber-500/10 dark:bg-purple-950/40 border-l-4 border-amber-500 dark:border-purple-500 not-italic text-sm text-stone-800 dark:text-purple-200 shadow-sm"
                      {...props}
                    />
                  ),
                  strong: ({ node, ...props }) => (
                    <strong className="font-bold text-stone-900 dark:text-amber-300" {...props} />
                  ),
                  hr: () => (
                    <hr className="my-8 border-black/10 dark:border-white/10" />
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            </article>
          )}

          {/* Document Footer Call-To-Action */}
          <div className="mt-12 pt-8 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-stone-500 dark:text-gray-400 text-center sm:text-left">
              <p className="font-semibold text-stone-700 dark:text-gray-300">
                {lang === 'en' ? 'Questions regarding our policies?' : 'Bạn có thắc mắc về các điều khoản?'}
              </p>
              <p>{lang === 'en' ? 'Contact our administration via the Reports tab.' : 'Liên hệ Ban Quản Trị qua mục Báo Cáo Sự Cố.'}</p>
            </div>

            <button
              onClick={onNavigateBack}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-sm shadow-lg shadow-purple-500/25 transition-all active:scale-95 cursor-pointer"
            >
              {lang === 'en' ? 'Back to Readings' : 'Trở Về Trải Bài'}
            </button>
          </div>

        </main>
      </div>

      {/* ── 4-Column Luxury Footer ── */}
      <Footer
        onNavigatePolicy={handleSelectTab}
        onNavigateView={() => onNavigateBack()}
        className="mt-16"
      />
    </div>
  );
};

export default PolicyPage;

