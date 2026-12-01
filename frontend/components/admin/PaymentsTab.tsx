import React, { useState } from 'react';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { confirmAction } from '../../utils/swal';
import { 
  DollarSign, Search, CheckCircle2, Clock, 
  XCircle, ArrowUpRight, ShieldAlert, Sparkles, Filter
} from 'lucide-react';

interface PaymentsTabProps {
  payments: any[];
  paymentFilter: 'all' | 'completed' | 'pending' | 'failed';
  setPaymentFilter: (filter: 'all' | 'completed' | 'pending' | 'failed') => void;
  onRefresh?: () => void;
}

const PaymentsTab: React.FC<PaymentsTabProps> = ({ 
  payments, 
  paymentFilter, 
  setPaymentFilter,
  onRefresh 
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [approvingId, setApprovingId] = useState<number | null>(null);

  const handleManualApprove = async (payment: any) => {
    const confirmed = await confirmAction(
      'Duyệt Nạp Bù Thủ Công',
      `Bạn có chắc chắn muốn duyệt nạp bù đơn hàng #${payment.id}?\n\n• Tài khoản: ${payment.username} (${payment.email})\n• Gói nạp: +${payment.tokens} Tokens\n• Số tiền: ${payment.amount_vnd.toLocaleString()} đ`,
      'Duyệt Ngay',
      '#10b981'
    );
    if (!confirmed) return;

    setApprovingId(payment.id);
    try {
      const res = await api.adminManualApprovePayment(payment.id);
      toast.success(res.message || `Đã duyệt bù thành công +${payment.tokens} tokens!`);
      if (onRefresh) onRefresh();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi xử lý duyệt đơn');
    } finally {
      setApprovingId(null);
    }
  };

  const filteredPayments = payments.filter((pm: any) => {
    // Lọc theo trạng thái
    if (paymentFilter !== 'all' && pm.status !== paymentFilter) {
      return false;
    }
    // Lọc theo tìm kiếm (Mã đơn, SePay ID, Email, Username)
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchId = String(pm.id).includes(term);
      const matchSepay = pm.sepay_id ? String(pm.sepay_id).toLowerCase().includes(term) : false;
      const matchEmail = pm.email ? pm.email.toLowerCase().includes(term) : false;
      const matchUser = pm.username ? pm.username.toLowerCase().includes(term) : false;
      return matchId || matchSepay || matchEmail || matchUser;
    }
    return true;
  });

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 p-4 shadow-sm">
        {/* Status Filters */}
        <div className="flex bg-black/[0.04] dark:bg-white/[0.05] p-1 rounded-xl border border-[#e2d6bc] dark:border-white/10 w-fit overflow-x-auto max-w-full">
          {(['all', 'completed', 'pending', 'failed'] as const).map((filter) => {
            const count =
              filter === 'all'
                ? payments.length
                : payments.filter((p) => p.status === filter).length;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setPaymentFilter(filter)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  paymentFilter === filter
                    ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] shadow-sm'
                    : 'text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4]'
                }`}
              >
                {filter === 'all' && 'Tất Cả'}
                {filter === 'completed' && 'Thành Công'}
                {filter === 'pending' && 'Chờ Duyệt'}
                {filter === 'failed' && 'Thất Bại'}
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    paymentFilter === filter
                      ? 'bg-white/20 dark:bg-black/20'
                      : 'bg-black/[0.06] dark:bg-white/10'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-[#5e5374] dark:text-[#b4adc2] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo Mã đơn, SePay ID, Email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-[#07060d] border border-[#e2d6bc] dark:border-white/15 focus:border-[#b45309] dark:focus:border-[#d4af5a] rounded-xl pl-9 pr-4 py-2 text-xs text-[#1e1435] dark:text-[#f2ede4] placeholder-[#5e5374]/60 dark:placeholder-[#b4adc2]/50 outline-none transition-colors"
          />
        </div>
      </div>

      {/* Table Content */}
      <div className="rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm text-left">
            <thead className="bg-black/[0.03] dark:bg-white/[0.04] text-[#5e5374] dark:text-[#b4adc2] text-[10px] font-bold uppercase tracking-widest border-b border-[#e2d6bc] dark:border-white/10">
              <tr>
                <th className="px-5 py-4">Mã Đơn</th>
                <th className="px-5 py-4">Người Dùng</th>
                <th className="px-5 py-4 text-right">Số Tiền (VNĐ)</th>
                <th className="px-5 py-4 text-center">Số Điểm</th>
                <th className="px-5 py-4 text-center">Trạng Thái</th>
                <th className="px-5 py-4 text-right">Thời Gian</th>
                <th className="px-5 py-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2d6bc]/60 dark:divide-white/10 text-xs">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#5e5374] dark:text-[#b4adc2]">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    Không tìm thấy đơn nạp tiền nào phù hợp
                  </td>
                </tr>
              ) : (
                filteredPayments.map((pm: any) => (
                  <tr key={pm.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-mono font-bold text-[#1e1435] dark:text-[#f2ede4]">#{pm.id}</div>
                      {pm.sepay_id ? (
                        <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400" title="Mã giao dịch SePay">
                          SePay: {pm.sepay_id}
                        </div>
                      ) : (
                        <div className="text-[10px] text-[#5e5374] dark:text-[#b4adc2]">SePay: N/A</div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-bold text-[#1e1435] dark:text-[#f2ede4]">{pm.username}</p>
                      <p className="text-[10px] text-[#5e5374] dark:text-[#b4adc2]">{pm.email}</p>
                    </td>

                    <td className="px-5 py-4 text-right font-bold text-[#1e1435] dark:text-[#f2ede4] tabular-nums">
                      {pm.amount_vnd.toLocaleString('vi-VN')} đ
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="font-bold text-[#b45309] dark:text-[#d4af5a] bg-[#b45309]/10 dark:bg-[#d4af5a]/15 px-2.5 py-1 rounded-lg border border-[#b45309]/25 dark:border-[#d4af5a]/30 tabular-nums">
                        +{pm.tokens} Tokens
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          pm.status === 'completed'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : pm.status === 'pending'
                            ? 'bg-amber-500/15 text-[#b45309] dark:text-[#d4af5a] border border-amber-500/30'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {pm.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                        {pm.status === 'pending' && <Clock className="w-3 h-3" />}
                        {pm.status === 'failed' && <XCircle className="w-3 h-3" />}
                        {pm.status === 'completed' ? 'Thành công' : pm.status === 'pending' ? 'Chờ duyệt' : 'Thất bại'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right text-[#5e5374] dark:text-[#b4adc2] text-[11px] whitespace-nowrap">
                      {new Date(pm.created_at).toLocaleString('vi-VN')}
                    </td>

                    <td className="px-5 py-4 text-center">
                      {pm.status !== 'completed' ? (
                        <button
                          type="button"
                          onClick={() => handleManualApprove(pm)}
                          disabled={approvingId === pm.id}
                          className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-sm transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          title="Duyệt nạp bù đơn hàng ngay lập tức"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {approvingId === pm.id ? 'Đang duyệt...' : 'Duyệt Nạp Bù'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#5e5374] dark:text-[#b4adc2]">Đã hoàn tất</span>
                      )}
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

export default PaymentsTab;
