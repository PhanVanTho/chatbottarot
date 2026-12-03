import React, { useState } from 'react';
import { Search, Coins } from 'lucide-react';

interface HistoryTabProps {
  history: any[];
}

const HistoryTab: React.FC<HistoryTabProps> = ({ history }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = history.filter((h: any) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      String(h.username || '').toLowerCase().includes(term) ||
      String(h.email || '').toLowerCase().includes(term) ||
      String(h.description || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-[#5e5374] dark:text-[#b4adc2]">
          <Coins className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a]" />
          <span>Tổng {filtered.length} giao dịch điểm</span>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#5e5374] dark:text-[#b4adc2] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tài khoản hoặc lý do..."
            className="w-full bg-white dark:bg-[#07060d] border border-[#e2d6bc] dark:border-white/15 focus:border-[#b45309] dark:focus:border-[#d4af5a] rounded-xl pl-9 pr-3 py-2 text-xs text-[#1e1435] dark:text-[#f2ede4] outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="bg-black/[0.03] dark:bg-white/[0.04] text-[#5e5374] dark:text-[#b4adc2] text-[10px] font-bold uppercase tracking-widest border-b border-[#e2d6bc] dark:border-white/10">
              <tr>
                <th className="px-5 py-4 text-left">Thời Gian</th>
                <th className="px-5 py-4 text-left">Người Dùng</th>
                <th className="px-5 py-4 text-center">Loại Giao Dịch</th>
                <th className="px-5 py-4 text-right">Số Điểm</th>
                <th className="px-5 py-4 text-left">Chi Tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2d6bc]/60 dark:divide-white/10 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-[#5e5374] dark:text-[#b4adc2] italic">
                    Không có giao dịch điểm nào phù hợp...
                  </td>
                </tr>
              ) : (
                filtered.map((h: any, i: number) => (
                  <tr
                    key={h.id ?? i}
                    className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="px-5 py-3.5 text-[#5e5374] dark:text-[#b4adc2] whitespace-nowrap">
                      {new Date(h.created_at).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-[#1e1435] dark:text-[#f2ede4] block">
                        {h.username}
                      </span>
                      <span className="text-[11px] text-[#5e5374] dark:text-[#b4adc2]">{h.email}</span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-bold ${
                          h.type === 'in'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-[#b45309] dark:text-[#d4af5a] border border-amber-500/30'
                        }`}
                      >
                        {h.type === 'in' ? 'Cộng (+)' : 'Sử dụng (-)'}
                      </span>
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-bold tabular-nums ${
                        h.type === 'in'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-[#b45309] dark:text-[#d4af5a]'
                      }`}
                    >
                      {h.type === 'in' ? `+${h.amount}` : `-${h.amount}`}
                    </td>
                    <td className="px-5 py-3.5 text-[#5e5374] dark:text-[#b4adc2] max-w-md">
                      {h.description}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HistoryTab;
