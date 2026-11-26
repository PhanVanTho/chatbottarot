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
    <div className="space-y-6 animate-in fade-in">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-stone-900/60 border border-purple-900/30 rounded-2xl p-4 backdrop-blur-md">
        {/* Status Filters */}
        <div className="flex bg-stone-950 p-1 rounded-xl border border-stone-800 w-fit overflow-x-auto">
          {(['all', 'completed', 'pending', 'failed'] as const).map((filter) => {
            const count = filter === 'all' 
              ? payments.length 
              : payments.filter(p => p.status === filter).length;
            return (
              <button
                key={filter}
                onClick={() => setPaymentFilter(filter)}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  paymentFilter === filter 
                    ? 'bg-purple-900 text-purple-200 shadow-md border border-purple-700/50' 
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                {filter === 'all' && 'Tất Cả'}
                {filter === 'completed' && 'Thành Công'}
                {filter === 'pending' && 'Chờ Duyệt'}
                {filter === 'failed' && 'Thất Bại'}
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  paymentFilter === filter ? 'bg-purple-800/80 text-white' : 'bg-stone-800 text-stone-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[280px]">
          <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo Mã đơn, SePay ID, Email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-stone-500 outline-none transition-colors"
          />
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-stone-900/60 rounded-2xl shadow-xl border border-purple-900/30 overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm text-left">
            <thead className="bg-purple-950/20 text-purple-300 text-[10px] font-black uppercase tracking-widest border-b border-purple-900/30">
              <tr>
                <th className="px-5 py-4">Mã Đơn</th>
                <th className="px-5 py-4">Người Dùng</th>
                <th className="px-5 py-4 text-right">Số Tiền (VNĐ)</th>
                <th className="px-5 py-4 text-center">Gói Token</th>
                <th className="px-5 py-4 text-center">Trạng Thái</th>
                <th className="px-5 py-4 text-right">Thời Gian</th>
                <th className="px-5 py-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 text-xs">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-stone-500">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 text-stone-600" />
                    Không tìm thấy đơn nạp tiền nào phù hợp
                  </td>
                </tr>
              ) : (
                filteredPayments.map((pm: any) => (
                  <tr key={pm.id} className="hover:bg-purple-950/10 transition-colors">
                    {/* ID & SePay ID */}
                    <td className="px-5 py-4">
                      <div className="font-mono font-bold text-white">#{pm.id}</div>
                      {pm.sepay_id ? (
                        <div className="text-[10px] font-mono text-emerald-400" title="Mã giao dịch SePay">
                          SePay: {pm.sepay_id}
                        </div>
                      ) : (
                        <div className="text-[10px] text-stone-500">SePay: N/A</div>
                      )}
                    </td>

                    {/* User */}
                    <td className="px-5 py-4">
                      <p className="font-bold text-white">{pm.username}</p>
                      <p className="text-[10px] text-stone-400">{pm.email}</p>
                    </td>

                    {/* Amount */}
                    <td className="px-5 py-4 text-right font-black text-white">
                      {pm.amount_vnd.toLocaleString()} đ
                    </td>

                    {/* Tokens */}
                    <td className="px-5 py-4 text-center">
                      <span className="font-bold text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded-lg border border-amber-800/40">
                        +{pm.tokens} Tokens
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        pm.status === 'completed' 
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/50' 
                          : pm.status === 'pending' 
                          ? 'bg-amber-950/80 text-amber-400 border border-amber-700/50' 
                          : 'bg-rose-950/80 text-rose-400 border border-rose-700/50'
                      }`}>
                        {pm.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                        {pm.status === 'pending' && <Clock className="w-3 h-3" />}
                        {pm.status === 'failed' && <XCircle className="w-3 h-3" />}
                        {pm.status === 'completed' ? 'Thành công' : pm.status === 'pending' ? 'Chờ duyệt' : 'Thất bại'}
                      </span>
                    </td>

                    {/* Created at */}
                    <td className="px-5 py-4 text-right text-stone-400 text-[11px] whitespace-nowrap">
                      {new Date(pm.created_at).toLocaleString('vi-VN')}
                    </td>

                    {/* Action 1-Click Manual Approve */}
                    <td className="px-5 py-4 text-center">
                      {pm.status !== 'completed' ? (
                        <button
                          onClick={() => handleManualApprove(pm)}
                          disabled={approvingId === pm.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-[11px] font-bold shadow-md shadow-emerald-950 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 whitespace-nowrap"
                          title="Duyệt nạp bù đơn hàng ngay lập tức"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {approvingId === pm.id ? 'Đang duyệt...' : 'Duyệt Nạp Bù'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-stone-500 italic">Đã hoàn tất</span>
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
