import React from 'react';
import { PaymentPackage } from '../../types';
import { Sparkles, Check, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export type PackageBadgeType = 'popular' | 'bestValue' | null;

interface PackageCardProps {
  pkg: PaymentPackage;
  onSelect: (pkgId: number) => void;
  isProcessing: boolean;
  badgeType?: PackageBadgeType;
  mode?: 'package' | 'topup';
}

const PackageCard: React.FC<PackageCardProps> = ({
  pkg,
  onSelect,
  isProcessing,
  badgeType = null,
  mode = 'package',
}) => {
  const { t, language } = useLanguage();
  const isHighlighted = Boolean(badgeType);
  const minEst = Math.max(1, Math.floor(pkg.tokens / 2));
  const maxEst = Math.max(1, Math.floor(pkg.tokens));
  const estCopy =
    pkg.tokens <= 1
      ? t('payment.est_reading_single').replace('{count}', '1')
      : t('payment.est_readings')
          .replace('{min}', String(minEst))
          .replace('{max}', String(maxEst));
  const pricePerToken = Math.round(pkg.amount_vnd / Math.max(1, pkg.tokens)).toLocaleString(
    language === 'en' ? 'en-US' : 'vi-VN'
  );

  return (
    <div
      className={`relative rounded-3xl p-6 sm:p-8 transition-all flex flex-col border ${
        isHighlighted
          ? 'bg-[#fbf9f4] dark:bg-[#131022] border-[#b45309]/60 dark:border-[#d4af5a]/65 shadow-[0_14px_38px_rgba(180,83,9,0.08)] dark:shadow-[0_14px_38px_rgba(212,175,90,0.08)]'
          : 'bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border-[#e2d6bc] dark:border-white/10 shadow-sm hover:border-[#b45309]/45 dark:hover:border-[#d4af5a]/40'
      } text-[#1e1435] dark:text-[#f2ede4]`}
    >
      {badgeType && (
        <span
          className={`absolute -top-3 right-6 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm ${
            badgeType === 'bestValue'
              ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d]'
              : 'bg-[#b45309] text-white dark:bg-[#d4af5a]/20 dark:text-[#d4af5a] dark:border dark:border-[#d4af5a]/50'
          }`}
        >
          {badgeType === 'bestValue' ? t('payment.best_value') : t('payment.popular')}
        </span>
      )}

      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="w-12 h-12 rounded-2xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <span className="text-[11px] font-semibold text-[#5e5374] dark:text-[#b4adc2] bg-black/[0.04] dark:bg-white/[0.05] px-2.5 py-1 rounded-lg">
          {t('payment.per_token').replace('{price}', pricePerToken)}
        </span>
      </div>

      <h3 className="text-xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4] mb-1.5">
        {pkg.name}
      </h3>

      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-4xl font-bold text-[#b45309] dark:text-[#d4af5a] tabular-nums">
          {pkg.tokens}
        </span>
        <span className="text-[#5e5374] dark:text-[#b4adc2] text-xs font-bold uppercase tracking-widest">
          Tokens
        </span>
      </div>

      <p className="text-xs font-medium text-[#b45309] dark:text-[#d4af5a]/90 mb-5 pb-4 border-b border-[#e2d6bc]/80 dark:border-white/10">
        {estCopy}
      </p>

      <ul className="space-y-2.5 mb-7 text-xs sm:text-sm text-[#5e5374] dark:text-[#b4adc2]">
        <li className="flex items-center gap-2.5">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{t('payment.benefit_lifetime')}</span>
        </li>
        <li className="flex items-center gap-2.5">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{t('payment.benefit_instant')}</span>
        </li>
        <li className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a] shrink-0" />
          <span>{t('payment.benefit_safe')}</span>
        </li>
      </ul>

      <button
        type="button"
        onClick={() => onSelect(pkg.id)}
        disabled={isProcessing}
        className={`mt-auto w-full min-h-[52px] py-3 px-4 rounded-2xl font-bold transition-all flex flex-col items-center justify-center cursor-pointer disabled:opacity-50 ${
          isHighlighted
            ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 shadow-md'
            : 'bg-[#b45309] text-white dark:bg-white/10 dark:text-[#f2ede4] dark:border dark:border-[#d4af5a]/40 hover:opacity-95 dark:hover:bg-[#d4af5a] dark:hover:text-[#07060d]'
        }`}
      >
        <span className="text-sm sm:text-base tabular-nums">
          {pkg.amount_vnd.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN')} VNĐ
        </span>
        <span className="text-[11px] opacity-85 font-medium tracking-wide">
          {mode === 'topup'
            ? language === 'en'
              ? 'Transfer & Exchange Credits'
              : 'Chọn mức chuyển khoản đổi điểm'
            : t('payment.pay_vietqr')}
        </span>
      </button>
    </div>
  );
};

export default PackageCard;
