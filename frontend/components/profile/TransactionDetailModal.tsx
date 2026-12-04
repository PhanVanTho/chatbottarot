import React from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface TransactionDetailModalProps {
  tx: any;
  onClose: () => void;
}

const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({ tx, onClose }) => {
  const { t, language } = useLanguage();

  return (
    <div className="fixed inset-0 bg-[#1e1435]/60 dark:bg-black/75 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="bg-[#fbf9f4] dark:bg-[#0e0c18] border border-[#e2d6bc] dark:border-[#d4af5a]/30 text-[#1e1435] dark:text-[#f2ede4] rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="bg-[#f8f6f0] dark:bg-[#07060d]/80 px-6 py-5 border-b border-[#e2d6bc] dark:border-white/10 flex justify-between items-center">
          <h3 className="text-xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4]">
            {t('profile.tx_modal_title')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('profile.close')}
            className="min-w-[44px] min-h-[44px] rounded-xl text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex justify-between items-end border-b border-[#e2d6bc]/80 dark:border-white/10 pb-4 gap-3">
            <div>
              <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] uppercase tracking-wider font-bold mb-1">
                {t('profile.tx_date')}
              </p>
              <p className="text-sm font-medium text-[#1e1435] dark:text-[#f2ede4]">
                {new Date(tx.created_at).toLocaleString(language === 'en' ? 'en-US' : 'vi-VN')}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] uppercase tracking-wider font-bold mb-1">
                Status
              </p>
              <span className="px-2.5 py-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold rounded-full uppercase">
                {t('profile.tx_status_ok')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="bg-[#f8f6f0] dark:bg-white/[0.03] border border-[#e2d6bc]/80 dark:border-white/10 p-4 rounded-2xl">
              <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] uppercase tracking-wider font-bold mb-1">
                {t('profile.tx_type')}
              </p>
              <p
                className={`text-sm font-bold ${
                  tx.type === 'in'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[#b45309] dark:text-[#d4af5a]'
                }`}
              >
                {tx.type === 'in' ? t('profile.tx_type_in') : t('profile.tx_type_out')}
              </p>
            </div>
            <div className="bg-[#f8f6f0] dark:bg-white/[0.03] border border-[#e2d6bc]/80 dark:border-white/10 p-4 rounded-2xl">
              <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] uppercase tracking-wider font-bold mb-1">
                {t('profile.tx_amount')}
              </p>
              <p
                className={`text-xl font-bold tabular-nums ${
                  tx.type === 'in'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[#b45309] dark:text-[#d4af5a]'
                }`}
              >
                {tx.type === 'in' ? '+' : '-'}
                {tx.amount}{' '}
                <span className="text-[11px] font-semibold text-[#5e5374] dark:text-[#b4adc2]">
                  Tokens
                </span>
              </p>
            </div>
          </div>

          <div>
            <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] uppercase tracking-wider font-bold mb-2">
              {t('profile.tx_desc')}
            </p>
            <div className="bg-[#f8f6f0] dark:bg-white/[0.03] border border-[#e2d6bc]/80 dark:border-white/10 p-4 rounded-2xl text-[#3b2f4a] dark:text-[#d6d0e0] text-sm leading-relaxed">
              {tx.description}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 font-bold py-3 rounded-2xl transition-opacity shadow-sm cursor-pointer"
          >
            {t('profile.close')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionDetailModal;
