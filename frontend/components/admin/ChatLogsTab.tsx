import React, { useState } from 'react';
import { Search, MessageSquareText } from 'lucide-react';

interface ChatLogsTabProps {
  chatlogs: any[];
  onSelectChat: (log: any) => void;
}

const ChatLogsTab: React.FC<ChatLogsTabProps> = ({ chatlogs, onSelectChat }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = chatlogs.filter((log: any) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      String(log.username || '').toLowerCase().includes(term) ||
      String(log.question || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-[#5e5374] dark:text-[#b4adc2]">
          <MessageSquareText className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a]" />
          <span>{filtered.length} phiên trải bài đã lưu</span>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#5e5374] dark:text-[#b4adc2] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên người hỏi hoặc câu hỏi..."
            className="w-full bg-white dark:bg-[#07060d] border border-[#e2d6bc] dark:border-white/15 focus:border-[#b45309] dark:focus:border-[#d4af5a] rounded-xl pl-9 pr-3 py-2 text-xs text-[#1e1435] dark:text-[#f2ede4] outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-black/[0.03] dark:bg-white/[0.04] text-[#5e5374] dark:text-[#b4adc2] text-[10px] font-bold uppercase tracking-widest border-b border-[#e2d6bc] dark:border-white/10">
              <tr>
                <th className="px-5 py-4 text-left">Thời Gian</th>
                <th className="px-5 py-4 text-left">Người Hỏi</th>
                <th className="px-5 py-4 text-left">Câu Hỏi / Chủ Đề</th>
                <th className="px-5 py-4 text-right">Điểm Trừ</th>
                <th className="px-5 py-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2d6bc]/60 dark:divide-white/10 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 italic text-[#5e5374] dark:text-[#b4adc2]">
                    Chưa có nhật ký luận giải nào phù hợp...
                  </td>
                </tr>
              ) : (
                filtered.map((log: any) => (
                  <tr
                    key={log.id}
                    className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="px-5 py-3.5 text-[#5e5374] dark:text-[#b4adc2] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#1e1435] dark:text-[#f2ede4]">
                      {log.username}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="max-w-[340px] truncate text-[#5e5374] dark:text-[#b4adc2]">
                        {log.question}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                      -{log.tokens_charged}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => onSelectChat(log)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#e2d6bc] dark:border-[#d4af5a]/30 bg-white dark:bg-white/[0.05] text-[11px] font-bold text-[#1e1435] dark:text-[#d4af5a] hover:border-[#b45309] dark:hover:border-[#d4af5a] cursor-pointer transition-colors"
                      >
                        Chi tiết
                      </button>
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

export default ChatLogsTab;
