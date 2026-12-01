import React from 'react';
import { Sparkles, Pencil, Trash2, Plus } from 'lucide-react';

interface PackagesTabProps {
  packages: any[];
  onCreatePackage: () => void;
  onUpdatePackage: (pkg: any) => void;
  onDeletePackage: (id: number) => void;
}

const PackagesTab: React.FC<PackagesTabProps> = ({
  packages,
  onCreatePackage,
  onUpdatePackage,
  onDeletePackage,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 p-5 shadow-sm">
        <div>
          <h3 className="text-xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4]">
            Quản Lý Các Mức Nạp & Gói Token
          </h3>
          <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] mt-1">
            Danh sách các mức quy đổi VNĐ → Token dùng khi người dùng nạp chuyển khoản (từ lần thứ 4 hoặc khi Admin bật hiển thị gói).
          </p>
        </div>
        <button
          type="button"
          onClick={onCreatePackage}
          className="min-h-[44px] bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] px-5 py-2.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo Mức Nạp Mới</span>
        </button>
      </div>

      {packages.length === 0 ? (
        <div className="rounded-3xl border border-[#e2d6bc] dark:border-white/10 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 p-12 text-center text-sm text-[#5e5374] dark:text-[#b4adc2]">
          Chưa có mức nạp hoặc gói Token nào được tạo.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {packages.map((p: any) => (
            <div
              key={p.id}
              className="rounded-3xl p-6 border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 shadow-sm hover:border-[#b45309]/50 dark:hover:border-[#d4af5a]/50 relative transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdatePackage(p)}
                    aria-label={`Sửa ${p.name}`}
                    className="min-w-[38px] min-h-[38px] rounded-lg border border-[#e2d6bc] dark:border-white/10 text-[#5e5374] dark:text-[#b4adc2] hover:text-[#b45309] dark:hover:text-[#d4af5a] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePackage(p.id)}
                    aria-label={`Xóa ${p.name}`}
                    className="min-w-[38px] min-h-[38px] rounded-lg border border-[#e2d6bc] dark:border-white/10 text-[#5e5374] dark:text-[#b4adc2] hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h4 className="font-serif text-lg font-bold text-[#1e1435] dark:text-[#f2ede4] mb-1">
                  {p.name}
                </h4>
                <div className="text-3xl font-bold text-[#b45309] dark:text-[#d4af5a] tabular-nums">
                  {p.tokens}{' '}
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
                    Tokens
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#e2d6bc]/70 dark:border-white/10 flex items-center justify-between text-xs">
                <span className="text-[#5e5374] dark:text-[#b4adc2]">Giá chuyển khoản:</span>
                <span className="font-bold text-[#1e1435] dark:text-[#f2ede4] tabular-nums">
                  {Number(p.amount_vnd || 0).toLocaleString('vi-VN')} VNĐ
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PackagesTab;
