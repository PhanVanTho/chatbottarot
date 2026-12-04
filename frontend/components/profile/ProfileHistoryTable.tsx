import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

interface ProfileHistoryTableProps {
  history: any[];
  isLoading: boolean;
  onViewTx: (tx: any) => void;
}

const ProfileHistoryTable: React.FC<ProfileHistoryTableProps> = ({
  history,
  isLoading,
  onViewTx,
}) => {
  const { t, language } = useLanguage();

  return (
    <div className="bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 rounded-3xl shadow-sm border border-[#e2d6bc] dark:border-[#d4af5a]/20 overflow-hidden text-[#1e1435] dark:text-[#f2ede4]">
      <div className="px-5 sm:px-6 py-4 border-b border-[#e2d6bc]/80 dark:border-white/10 bg-[#f8f6f0] dark:bg-white/[0.02]">
        <h3 className="font-serif font-bold text-base sm:text-lg text-[#1e1435] dark:text-[#f2ede4]">
          {t('profile.tx_history')}
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm">
          <thead className="bg-[#f3efe6] dark:bg-white/[0.03] text-[#5e5374] dark:text-[#b4adc2] border-b border-[#e2d6bc]/80 dark:border-white/10">
            <tr>
              <th className="px-4 md:px-6 py-3 text-left font-bold uppercase tracking-wider text-[11px]">
                {t('profile.tx_date')}
              </th>
              <th className="px-4 md:px-6 py-3 text-left font-bold uppercase tracking-wider text-[11px]">
                {t('profile.tx_type')}
              </th>
              <th className="px-4 md:px-6 py-3 text-right font-bold uppercase tracking-wider text-[11px]">
                {t('profile.tx_amount')}
              </th>
              <th className="hidden md:table-cell px-6 py-3 text-left font-bold uppercase tracking-wider text-[11px]">
                {t('profile.tx_desc')}
              </th>
              <th className="px-4 md:px-6 py-3 text-center font-bold uppercase tracking-wider text-[11px]">
                {t('profile.tx_action')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2d6bc]/60 dark:divide-white/10">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-[#5e5374] dark:text-[#b4adc2]">
                  {t('profile.tx_loading')}
                </td>
              </tr>
            ) : history.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-[#5e5374] dark:text-[#b4adc2]">
                  {t('profile.tx_empty')}
                </td>
              </tr>
            ) : (
              history.map((h, i) => (
                <tr
                  key={h.id || i}
                  onClick={() => onViewTx(h)}
                  className="hover:bg-[#b45309]/[0.05] dark:hover:bg-[#d4af5a]/[0.06] transition-colors cursor-pointer"
                >
                  <td className="px-4 md:px-6 py-3.5 whitespace-nowrap text-[#5e5374] dark:text-[#b4adc2] tabular-nums">
                    {new Date(h.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'vi-VN')}
                  </td>
                  <td className="px-4 md:px-6 py-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        h.type === 'in'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-[#b45309]/15 text-[#b45309] dark:bg-[#d4af5a]/15 dark:text-[#d4af5a]'
                      }`}
                    >
                      {h.type === 'in' ? t('profile.tx_in') : t('profile.tx_out')}
                    </span>
                  </td>
                  <td
                    className={`px-4 md:px-6 py-3.5 text-right font-bold tabular-nums ${
                      h.type === 'in'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[#b45309] dark:text-[#d4af5a]'
                    }`}
                  >
                    {h.type === 'in' ? '+' : '-'}
                    {h.amount}
                  </td>
                  <td className="hidden md:table-cell px-6 py-3.5 text-[#5e5374] dark:text-[#b4adc2] max-w-[180px] truncate">
                    {h.description}
                  </td>
                  <td className="px-4 md:px-6 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewTx(h);
                      }}
                      className="min-h-[36px] min-w-[44px] text-xs font-bold text-[#b45309] dark:text-[#d4af5a] bg-[#b45309]/10 dark:bg-[#d4af5a]/10 border border-[#b45309]/25 dark:border-[#d4af5a]/25 px-3 py-1.5 rounded-xl hover:opacity-85 transition-opacity cursor-pointer"
                    >
                      {t('profile.tx_view')}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProfileHistoryTable;
