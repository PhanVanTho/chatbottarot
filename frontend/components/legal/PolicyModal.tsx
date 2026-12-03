import React, { useState, useEffect } from 'react';
import {
  X, ShieldCheck, FileText, AlertTriangle, Zap,
  CheckCircle2, Scale, Clock, Lock, ExternalLink
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { LEGAL_CONTENT, PolicyTabId, PolicyDocument } from '../../utils/legalContent';

export interface PolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: PolicyTabId;
  onOpenFullPolicy?: (slug: string) => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'terms',
  onOpenFullPolicy,
}) => {
  const { language } = useLanguage();
  const lang = (language === 'en' ? 'en' : 'vi') as 'vi' | 'en';
  const [activeTab, setActiveTab] = useState<PolicyTabId>(initialTab);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs: Array<{ id: PolicyTabId; slug: string; label: string; icon: React.ReactNode }> = [
    {
      id: 'terms',
      slug: 'terms',
      label: lang === 'en' ? 'Terms of Service' : 'Điều Khoản Dịch Vụ',
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: 'privacy',
      slug: 'privacy',
      label: lang === 'en' ? 'Privacy Policy' : 'Chính Sách Bảo Mật',
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      id: 'disclaimer',
      slug: 'disclaimer',
      label: lang === 'en' ? 'Disclaimer' : 'Miễn Trừ Trách Nhiệm',
      icon: <Scale className="w-4 h-4" />,
    },
    {
      id: 'refund',
      slug: 'payment-policy',
      label: lang === 'en' ? 'Token & Refund' : 'Nạp & Hoàn Năng Lượng',
      icon: <Zap className="w-4 h-4" />,
    },
  ];

  const currentDoc: PolicyDocument = LEGAL_CONTENT[lang][activeTab];
  const currentTabMeta = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-6 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#1e1435]/60 dark:bg-black/80 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Modal Window */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="policy-modal-title"
        className="relative w-full max-w-4xl max-h-[90dvh] flex flex-col bg-[#fbf9f4] dark:bg-[#0e0c18] rounded-3xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 shadow-2xl overflow-hidden z-10 text-[#1e1435] dark:text-[#f2ede4]"
      >
        {/* Header */}
        <div className="px-5 md:px-6 py-4 md:py-5 border-b border-[#e2d6bc] dark:border-white/10 flex items-center justify-between gap-3 bg-[#f8f6f0] dark:bg-[#07060d]/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="policy-modal-title"
                className="text-lg md:text-xl font-bold font-serif text-[#1e1435] dark:text-[#f2ede4] truncate"
              >
                {lang === 'en' ? 'Legal & Compliance Center' : 'Trung Tâm Pháp Lý & Chính Sách'}
              </h2>
              <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] font-medium truncate">
                Tarot Talk • {lang === 'en' ? 'Official Documentation' : 'Văn Bản Quy Chế Chính Thức'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={lang === 'en' ? 'Close modal' : 'Đóng cửa sổ'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Tabs Navigation Bar */}
        <div className="px-4 md:px-6 pt-2.5 pb-0 border-b border-[#e2d6bc] dark:border-white/10 flex gap-1.5 overflow-x-auto no-scrollbar bg-[#f3efe6] dark:bg-[#07060d]/50">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs md:text-sm font-semibold transition-colors border-b-2 shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#b45309] dark:border-[#d4af5a] text-[#b45309] dark:text-[#d4af5a] bg-[#fbf9f4] dark:bg-[#0e0c18]'
                    : 'border-transparent text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Document Content Area */}
        <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-5">
          {/* Document Header Banner */}
          <div className="p-5 rounded-2xl bg-[#f8f6f0] dark:bg-[#141122] border border-[#e2d6bc] dark:border-[#d4af5a]/20 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-xl md:text-2xl font-bold font-serif text-[#1e1435] dark:text-[#f2ede4]">
                {currentDoc.title}
              </h3>
              <p className="text-xs md:text-sm text-[#5e5374] dark:text-[#b4adc2] mt-1">
                {currentDoc.subtitle}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#b45309]/10 dark:bg-[#d4af5a]/10 border border-[#b45309]/20 dark:border-[#d4af5a]/25 text-[11px] font-semibold text-[#b45309] dark:text-[#d4af5a] self-start md:self-auto shrink-0">
              <Clock className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Updated: ' : 'Cập nhật: '}{currentDoc.lastUpdated}</span>
            </div>
          </div>

          {/* TL;DR Summary Box */}
          {currentDoc.tldr.length > 0 && (
            <div className="p-4 md:p-5 rounded-2xl bg-amber-500/[0.06] dark:bg-[#d4af5a]/[0.06] border border-[#b45309]/25 dark:border-[#d4af5a]/25 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#b45309] dark:text-[#d4af5a]">
                {lang === 'en' ? 'Quick Summary (TL;DR)' : 'Tóm Tắt Nhanh (TL;DR)'}
              </p>
              <ul className="space-y-1.5 text-xs md:text-sm text-[#1e1435] dark:text-[#f2ede4]">
                {currentDoc.tldr.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#b45309] dark:bg-[#d4af5a] shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Highlight Callout for Disclaimer Tab */}
          {activeTab === 'disclaimer' && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-[#b45309]/30 dark:border-[#d4af5a]/30 flex items-start gap-3 text-[#1e1435] dark:text-[#f2ede4] text-xs md:text-sm leading-relaxed">
              <AlertTriangle className="w-5 h-5 text-[#b45309] dark:text-[#d4af5a] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  {lang === 'en' ? 'Important Notice Regarding Free Will & Responsibility' : 'Khuyến Cáo Quan Trọng Về Ý Chí Tự Do & Trách Nhiệm Cá Nhân'}
                </p>
                <p className="mt-1 text-xs text-[#5e5374] dark:text-[#b4adc2]">
                  {lang === 'en'
                    ? 'Tarot interpretations are psychological and spiritual reflections powered by AI. They are NOT professional medical, psychological, financial, or legal advice.'
                    : 'Các quẻ bài Tarot phản ánh tiềm thức và định hướng tâm lý cá nhân. Đây TUYỆT ĐỐI KHÔNG phải tư vấn y tế, tâm thần, pháp lý hay đầu tư tài chính.'}
                </p>
              </div>
            </div>
          )}

          {/* Document Sections */}
          <div className="space-y-4">
            {currentDoc.sections.map((sec, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#f8f6f0] dark:bg-white/[0.02] border border-[#e2d6bc] dark:border-white/10 space-y-2.5"
              >
                <h4 className="text-sm md:text-base font-bold text-[#1e1435] dark:text-[#f2ede4] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a] shrink-0" />
                  <span>{sec.heading}</span>
                </h4>
                <div className="space-y-2 pl-6">
                  {sec.content.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-xs md:text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed font-normal"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 md:px-6 py-3.5 border-t border-[#e2d6bc] dark:border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#f8f6f0] dark:bg-[#07060d]/70">
          <div className="flex items-center gap-2 text-[11px] text-[#5e5374] dark:text-[#b4adc2]">
            <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'en' ? 'Google OAuth 2.0 • AES-256 • GDPR' : 'Bảo mật chuẩn Google OAuth 2.0 • AES-256 • GDPR'}</span>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {onOpenFullPolicy && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullPolicy(currentTabMeta.slug);
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] hover:border-[#b45309] dark:hover:border-[#d4af5a] transition-colors cursor-pointer"
              >
                <span>{lang === 'en' ? 'Full Page View' : 'Xem Toàn Trang'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-6 py-2 rounded-xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 font-bold text-xs md:text-sm transition-opacity cursor-pointer"
            >
              {lang === 'en' ? 'I Understand' : 'Tôi Đã Hiểu'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyModal;
