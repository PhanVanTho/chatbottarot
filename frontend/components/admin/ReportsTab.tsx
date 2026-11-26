import React, { useState } from 'react';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { confirmAction } from '../../utils/swal';
import { ShieldAlert, CheckCircle2, Clock, Check, X, AlertTriangle } from 'lucide-react';

interface ReportsTabProps {
  reports: any[];
  onRefresh?: () => void;
}

const ReportsTab: React.FC<ReportsTabProps> = ({ reports, onRefresh }) => {
  const [approvingPaymentId, setApprovingPaymentId] = useState<number | null>(null);

  const handleManualApproveFromReport = async (rep: any) => {
    const confirmed = await confirmAction(
      'Duyệt Nạp Bù Khiếu Nại',
      `Bạn có muốn giải quyết khiếu nại và duyệt bù đơn hàng #${rep.payment_id} cho tài khoản ${rep.username} (${rep.email})?`,
      'Duyệt Nạp Bù',
      '#10b981'
    );
    if (!confirmed) return;

    setApprovingPaymentId(rep.payment_id);
    try {
      const res = await api.adminManualApprovePayment(rep.payment_id);
      toast.success(res.message || 'Đã duyệt bù và chuyển khiếu nại thành Đã giải quyết!');
      if (onRefresh) onRefresh();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi xử lý duyệt nạp bù');
    } finally {
      setApprovingPaymentId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="bg-stone-900/60 rounded-2xl shadow-xl border border-purple-900/30 overflow-hidden backdrop-blur-md">
        <div className="p-4 border-b border-purple-900/30 bg-purple-950/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <h3 className="font-bold text-white text-sm">Danh Sách Khiếu Nại & Báo Cáo Nạp Tiền</h3>
          </div>
          <span className="text-xs text-stone-400">{reports.length} khiếu nại</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-purple-950/10 text-purple-300 text-[10px] font-black uppercase tracking-widest border-b border-purple-900/30">
              <tr>
                <th className="px-5 py-4">Thời Gian</th>
                <th className="px-5 py-4">Người Dùng</th>
                <th className="px-5 py-4">Mã Đơn Nạp</th>
                <th className="px-5 py-4">Mô Tả Khiếu Nại</th>
                <th className="px-5 py-4 text-center">Trạng Thái</th>
                <th className="px-5 py-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 text-xs">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-stone-500">
                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                    Không có khiếu nại thanh toán nào đang chờ xử lý
                  </td>
                </tr>
              ) : (
                reports.map((rep: any) => (
                  <tr key={rep.id} className="hover:bg-purple-950/10 transition-colors">
                    {/* Time */}
                    <td className="px-5 py-4 text-stone-400 text-xs whitespace-nowrap">
                      {new Date(rep.created_at).toLocaleString('vi-VN')}
                    </td>

                    {/* User */}
                    <td className="px-5 py-4">
                      <span className="font-bold text-white">{rep.username}</span>
                      <p className="text-[10px] text-stone-400">{rep.email}</p>
                    </td>

                    {/* Payment ID */}
                    <td className="px-5 py-4">
                      <span className="font-mono font-bold text-purple-300 bg-purple-950/50 px-2 py-0.5 rounded border border-purple-800/40">
                        #{rep.payment_id}
                      </span>
                    </td>

                    {/* Description */}
                    <td className="px-5 py-4 text-stone-300 italic max-w-xs">
                      &quot;{rep.description}&quot;
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        rep.status === 'resolved' 
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/50' 
                          : rep.status === 'ignored' 
                          ? 'bg-stone-800 text-stone-400 border border-stone-700' 
                          : 'bg-amber-950/80 text-amber-400 border border-amber-700/50'
                      }`}>
                        {rep.status === 'resolved' ? 'Đã giải quyết' : rep.status === 'ignored' ? 'Bỏ qua' : 'Đang chờ'}
                      </span>
                    </td>

                    {/* 1-Click Action */}
                    <td className="px-5 py-4 text-center">
                      {rep.status !== 'resolved' ? (
                        <button
                          onClick={() => handleManualApproveFromReport(rep)}
                          disabled={approvingPaymentId === rep.payment_id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-[11px] font-bold shadow-md shadow-emerald-950 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {approvingPaymentId === rep.payment_id ? 'Đang duyệt...' : 'Duyệt Nạp Bù'}
                        </button>
                      ) : (
                        <span className="text-stone-500 text-[11px] italic">Đã xử lý</span>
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

export default ReportsTab;
