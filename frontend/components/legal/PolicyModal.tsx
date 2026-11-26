import React, { useState, useEffect } from 'react';
import {
  X, ShieldCheck, FileText, AlertTriangle, Zap,
  CheckCircle2, Scale, Clock, Lock
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { LEGAL_CONTENT, PolicyTabId, PolicyDocument } from '../../utils/legalContent';

export interface PolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: PolicyTabId;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'terms',
}) => {
  const { language } = useLanguage();
  const lang = (language === 'en' ? 'en' : 'vi') as 'vi' | 'en';
  const [activeTab, setActiveTab] = useState<PolicyTabId>(initialTab);

  // Sync initialTab when modal opens or initialTab changes
  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Handle ESC key to close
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

  const tabs: Array<{ id: PolicyTabId; label: string; icon: React.ReactNode }> = [
    {
      id: 'terms',
      label: lang === 'en' ? 'Terms of Service' : 'Điều Khoản Dịch Vụ',
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: 'privacy',
      label: lang === 'en' ? 'Privacy Policy' : 'Chính Sách Bảo Mật',
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      id: 'disclaimer',
      label: lang === 'en' ? 'Disclaimer' : 'Miễn Trừ Trách Nhiệm',
      icon: <Scale className="w-4 h-4" />,
    },
    {
      id: 'refund',
      label: lang === 'en' ? 'Token & Refund' : 'Chính Sách Nạp Token',
      icon: <Zap className="w-4 h-4" />,
    },
  ];

  const currentDoc: PolicyDocument = LEGAL_CONTENT[lang][activeTab];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-6 overflow-hidden">
      {/* ── Backdrop ── */}
      <div
        className="absolute inset-0 bg-black/75 dark:bg-black/85 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      {/* ── Modal Window ── */}
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-white dark:bg-[#0d0d16] rounded-3xl border border-amber-500/30 dark:border-purple-500/30 shadow-[0_20px_70px_rgba(0,0,0,0.5)] dark:shadow-[0_0_80px_rgba(147,51,234,0.25)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-10 text-stone-900 dark:text-gray-100">

        {/* ── Header ── */}
        <div className="px-6 py-5 border-b border-black/10 dark:border-white/10 flex items-center justify-between bg-stone-50/80 dark:bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white shadow-md shadow-purple-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-black bg-gradient-to-r from-purple-600 via-pink-600 to-amber-600 dark:from-purple-300 dark:via-pink-300 dark:to-amber-300 bg-clip-text text-transparent font-title">
                {lang === 'en' ? 'Legal & Compliance Center' : 'Trung Tâm Pháp Lý & Chính Sách'}
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-gray-400 font-medium">
                Tarot Talk • {lang === 'en' ? 'Official Documentation' : 'Văn Bản Quy Chế Chính Thức'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/10 transition-all cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── 4 Tabs Navigation Bar ── */}
        <div className="px-6 pt-3 pb-0 border-b border-black/5 dark:border-white/5 flex gap-2 overflow-x-auto no-scrollbar bg-stone-100/50 dark:bg-[#0a0a12]/50">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-t-xl text-xs md:text-sm font-bold transition-all border-b-2 shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-purple-600 text-purple-600 dark:border-purple-400 dark:text-purple-400 bg-white dark:bg-[#0d0d16] shadow-sm'
                    : 'border-transparent text-stone-600 dark:text-gray-400 hover:text-stone-900 dark:hover:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Document Content Area ── */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {/* Document Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-500/10 via-pink-500/5 to-amber-500/10 border border-purple-500/20 dark:border-purple-500/30 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-xl md:text-2xl font-black text-purple-900 dark:text-purple-200">
                {currentDoc.title}
              </h3>
              <p className="text-xs md:text-sm text-stone-600 dark:text-gray-400 mt-1">
                {currentDoc.subtitle}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-200/60 dark:bg-white/10 text-[11px] font-semibold text-stone-700 dark:text-gray-300 self-start md:self-auto shrink-0">
              <Clock className="w-3.5 h-3.5 text-purple-500" />
              <span>{lang === 'en' ? 'Effective Date: ' : 'Hiệu lực: '} {currentDoc.lastUpdated}</span>
            </div>
          </div>

          {/* Highlight Callout for Disclaimer Tab */}
          {activeTab === 'disclaimer' && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-amber-900 dark:text-amber-200 text-xs md:text-sm leading-relaxed">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  {lang === 'en' ? 'Important Notice Regarding Free Will & Responsibility' : 'Khuyến Cáo Quan Trọng Về Ý Chí Tự Do & Trách Nhiệm Cá Nhân'}
                </p>
                <p className="mt-1 text-xs opacity-90">
                  {lang === 'en'
                    ? 'Tarot interpretations are psychological and spiritual reflections powered by AI. They are NOT professional medical, psychological, financial, or legal advice. You maintain complete autonomy over your life choices.'
                    : 'Các quẻ bài Tarot phản ánh tiềm thức và định hướng tâm lý cá nhân. Đây TUYỆT ĐỐI KHÔNG phải tư vấn y tế, tâm thần, pháp lý hay đầu tư tài chính. Bạn luôn nắm quyền quyết định tối cao đối với cuộc sống của mình.'}
                </p>
              </div>
            </div>
          )}

          {/* Document Sections List */}
          <div className="space-y-6">
            {currentDoc.sections.map((sec, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-stone-50/70 dark:bg-white/[0.02] border border-black/5 dark:border-white/5 space-y-2.5"
              >
                <h4 className="text-sm md:text-base font-bold text-stone-900 dark:text-purple-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-500 shrink-0" />
                  <span>{sec.heading}</span>
                </h4>
                <div className="space-y-2 pl-6">
                  {sec.content.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-xs md:text-sm text-stone-700 dark:text-gray-300 leading-relaxed font-normal"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="px-6 py-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between bg-stone-50/80 dark:bg-white/[0.02]">
          <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-gray-400">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>{lang === 'en' ? 'Verified Compliance • Google OAuth 2.0 & GDPR' : 'Bảo mật chuẩn Google OAuth 2.0 & GDPR'}</span>
          </div>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs md:text-sm shadow-md shadow-purple-500/25 transition-all active:scale-95 cursor-pointer"
          >
            {lang === 'en' ? 'I Understand' : 'Tôi Đã Hiểu'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default PolicyModal;

