import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { View } from '../types';
import { BrandIconMark } from './common/BrandLogo';
import { APP_VERSION } from '../utils/version';
import {
  Sparkles, ShieldCheck, Scale, FileText, Zap,
  ArrowUp, Lock, CheckCircle2, Heart, BookOpen, Compass
} from 'lucide-react';

export interface FooterProps {
  onNavigatePolicy: (slug: string) => void;
  onNavigateView?: (view: View) => void;
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigatePolicy,
  onNavigateView,
  className = '',
}) => {
  const { language } = useLanguage();
  const lang = language === 'en' ? 'en' : 'vi';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={`w-full bg-white/90 dark:bg-[#080711]/95 border-t border-black/10 dark:border-white/10 backdrop-blur-2xl text-stone-700 dark:text-gray-300 transition-colors duration-300 relative z-20 ${className}`}>
      {/* ── Top Ambient Light Line ── */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-500/40 dark:via-purple-500/60 to-transparent" />

      {/* ── 4-Column Luxury Grid Container ── */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 md:gap-10">
        
        {/* Column 1: Brand & Cosmic Vision (Col span 4) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl border border-[#d4af5a]/45 bg-[#141220] flex items-center justify-center text-[#d4af5a] shrink-0">
              <BrandIconMark className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold text-[#1e1435] dark:text-[#f2ede4] font-serif tracking-[0.12em]">
                CHATBOT TAROT
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-[#d4af5a]">
                {lang === 'en' ? 'Unveil Your Destiny' : 'Thấu Hiểu Vận Mệnh'}
              </p>
            </div>
          </div>

          <p className="text-xs md:text-sm text-stone-600 dark:text-gray-400 leading-relaxed">
            {lang === 'en'
              ? 'Harmonizing 78 classical Tarot archetypes with advanced Artificial Intelligence. Illuminating your subconscious, inspiring conscious reflection, and revealing cosmic insights.'
              : 'Giao thoa giữa nghệ thuật 78 lá bài Tarot cổ điển và Trí Tuệ Nhân Tạo (AI) hiện đại. Khơi mở tiềm thức, dẫn lối trực giác và thấu tỏ những thông điệp vũ trụ dành riêng cho bạn.'}
          </p>

          {/* Trust & Security Badges */}
          <div className="pt-2 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-stone-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/20">
              <Lock className="w-3 h-3 text-emerald-500" />
              SSL 256-bit
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/20">
              <ShieldCheck className="w-3 h-3 text-purple-500" />
              Google OAuth 2.0
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/20">
              <Zap className="w-3 h-3 text-amber-500" />
              VietQR SePay
            </span>
          </div>
        </div>

        {/* Column 2: Legal & Compliance (Col span 3) */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-stone-900 dark:text-purple-200 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-500" />
            <span>{lang === 'en' ? 'Legal & Compliance' : 'Chính Sách & Pháp Lý'}</span>
          </h3>

          <ul className="space-y-2 text-xs md:text-sm">
            <li>
              <a
                href="#/policy/terms"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigatePolicy('terms');
                  }
                }}
                className="hover:text-purple-600 dark:hover:text-purple-300 transition-colors flex items-center gap-2 cursor-pointer group text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500/40 group-hover:bg-purple-500 transition-colors" />
                <span>{lang === 'en' ? 'Terms of Service' : 'Điều Khoản Dịch Vụ'}</span>
              </a>
            </li>
            <li>
              <a
                href="#/policy/privacy"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigatePolicy('privacy');
                  }
                }}
                className="hover:text-purple-600 dark:hover:text-purple-300 transition-colors flex items-center gap-2 cursor-pointer group text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500/40 group-hover:bg-purple-500 transition-colors" />
                <span>{lang === 'en' ? 'Privacy Policy (GDPR)' : 'Chính Sách Bảo Mật (GDPR)'}</span>
              </a>
            </li>
            <li>
              <a
                href="#/policy/disclaimer"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigatePolicy('disclaimer');
                  }
                }}
                className="hover:text-purple-600 dark:hover:text-purple-300 transition-colors flex items-center gap-2 cursor-pointer group text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500/40 group-hover:bg-purple-500 transition-colors" />
                <span>{lang === 'en' ? 'Tarot & Spiritual Disclaimer' : 'Miễn Trừ Trách Nhiệm'}</span>
              </a>
            </li>
            <li>
              <a
                href="#/policy/payment-policy"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigatePolicy('payment-policy');
                  }
                }}
                className="hover:text-purple-600 dark:hover:text-purple-300 transition-colors flex items-center gap-2 cursor-pointer group text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500/40 group-hover:bg-purple-500 transition-colors" />
                <span>{lang === 'en' ? 'Token & Refund Policy' : 'Nạp & Hoàn Năng Lượng'}</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Column 3: Features & Journey (Col span 2) */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-stone-900 dark:text-purple-200 flex items-center gap-2">
            <Compass className="w-4 h-4 text-pink-500" />
            <span>{lang === 'en' ? 'Experiences' : 'Trải Nghiệm'}</span>
          </h3>

          <ul className="space-y-2 text-xs md:text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigateView?.('chat')}
                className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors flex items-center gap-2 cursor-pointer group text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500/40 group-hover:bg-pink-500 transition-colors" />
                <span>{lang === 'en' ? 'Begin Tarot Reading' : 'Trải Bài Định Mệnh'}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView?.('history')}
                className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors flex items-center gap-2 cursor-pointer group text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500/40 group-hover:bg-pink-500 transition-colors" />
                <span>{lang === 'en' ? 'Destiny Archive' : 'Kho Lưu Trữ Lịch Sử'}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView?.('payment')}
                className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors flex items-center gap-2 cursor-pointer group text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500/40 group-hover:bg-pink-500 transition-colors" />
                <span>{lang === 'en' ? 'Energy Packages' : 'Nạp Năng Lượng'}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView?.('profile')}
                className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors flex items-center gap-2 cursor-pointer group text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500/40 group-hover:bg-pink-500 transition-colors" />
                <span>{lang === 'en' ? 'Soul Profile' : 'Hồ Sơ Cá Nhân'}</span>
              </button>
            </li>
          </ul>
        </div>

        {/* Column 4: Wisdom & System Status (Col span 3) */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-stone-900 dark:text-purple-200 flex items-center gap-2">
            <Heart className="w-4 h-4 text-amber-500" />
            <span>{lang === 'en' ? 'Cosmic Wisdom' : 'Lời Nhắc Tâm Thức'}</span>
          </h3>

          <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-purple-950/30 border border-amber-500/20 dark:border-purple-500/20 text-xs text-stone-700 dark:text-purple-200/90 leading-relaxed italic">
            "{lang === 'en'
              ? 'Tarot does not dictate an unalterable fate. The celestial tapestry of tomorrow is forever woven by your conscious choices today.'
              : 'Tarot không ấn định số phận bất biến. Tấm thảm vận mệnh tương lai luôn được dệt nên bởi ý chí, sự lựa chọn và hành động tỉnh thức của chính bạn.'}"
          </div>

          {/* System Pulse Live Indicator */}
          <div className="pt-1 flex items-center justify-between text-[11px] text-stone-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{lang === 'en' ? 'SePay Gateway: Active' : 'Cổng SePay: Hoạt Động'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              <span>{lang === 'en' ? 'AI LLM: Online' : 'AI LLM: Sẵn Sàng'}</span>
            </div>
          </div>
        </div>

      </div>

      {/* ── Bottom Bar: Copyright & Back-to-Top ── */}
      <div className="border-t border-black/5 dark:border-white/5 bg-stone-100/50 dark:bg-black/40 py-4 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500 dark:text-gray-400 text-center sm:text-left">
          <div>
            © 2026 <strong className="font-bold text-stone-800 dark:text-gray-200">Chatbot Tarot</strong> • <span className="font-mono text-[11px] opacity-85">v{APP_VERSION}</span> • {lang === 'en' ? 'Touch Your Destiny. All rights reserved.' : 'Thấu Hiểu Vận Mệnh. Bảo lưu mọi quyền.'}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[11px] opacity-80">
              {lang === 'en' ? 'Crafted with cosmic passion' : 'Kiến tạo từ tâm thức vũ trụ'}
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="p-1.5 rounded-lg bg-white dark:bg-white/5 hover:bg-stone-200 dark:hover:bg-white/10 text-stone-600 dark:text-gray-300 transition-all cursor-pointer shadow-sm"
              title={lang === 'en' ? 'Back to top' : 'Lên đầu trang'}
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
