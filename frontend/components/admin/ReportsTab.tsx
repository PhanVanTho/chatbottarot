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
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#e2d6bc] dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <h3 className="font-bold text-[#1e1435] dark:text-[#f2ede4] text-sm">
              Danh Sách Khiếu Nại & Báo Cáo Nạp Tiền
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#5e5374] dark:text-[#b4adc2]">
            {reports.length} khiếu nại
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-sm text-left">
            <thead className="bg-black/[0.03] dark:bg-white/[0.04] text-[#5e5374] dark:text-[#b4adc2] text-[10px] font-bold uppercase tracking-widest border-b border-[#e2d6bc] dark:border-white/10">
              <tr>
                <th className="px-5 py-4">Thời Gian</th>
                <th className="px-5 py-4">Người Dùng</th>
                <th className="px-5 py-4">Mã Đơn Nạp</th>
                <th className="px-5 py-4">Mô Tả Khiếu Nại</th>
                <th className="px-5 py-4 text-center">Trạng Thái</th>
                <th className="px-5 py-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2d6bc]/60 dark:divide-white/10 text-xs">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-[#5e5374] dark:text-[#b4adc2]">
                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                    Không có khiếu nại thanh toán nào đang chờ xử lý
                  </td>
                </tr>
              ) : (
                reports.map((rep: any) => (
                  <tr key={rep.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors">
                    <td className="px-5 py-4 text-[#5e5374] dark:text-[#b4adc2] text-xs whitespace-nowrap">
                      {new Date(rep.created_at).toLocaleString('vi-VN')}
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-bold text-[#1e1435] dark:text-[#f2ede4]">{rep.username}</span>
                      <p className="text-[10px] text-[#5e5374] dark:text-[#b4adc2]">{rep.email}</p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-mono font-bold text-[#b45309] dark:text-[#d4af5a] bg-[#b45309]/10 dark:bg-[#d4af5a]/15 px-2 py-0.5 rounded border border-[#b45309]/25 dark:border-[#d4af5a]/30">
                        #{rep.payment_id}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[#1e1435] dark:text-[#f2ede4] max-w-xs">
                      &quot;{rep.description}&quot;
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          rep.status === 'resolved'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : rep.status === 'ignored'
                            ? 'bg-black/[0.05] dark:bg-white/10 text-[#5e5374] dark:text-[#b4adc2]'
                            : 'bg-amber-500/15 text-[#b45309] dark:text-[#d4af5a] border border-amber-500/30'
                        }`}
                      >
                        {rep.status === 'resolved' ? 'Đã giải quyết' : rep.status === 'ignored' ? 'Bỏ qua' : 'Đang chờ'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      {rep.status !== 'resolved' ? (
                        <button
                          type="button"
                          onClick={() => handleManualApproveFromReport(rep)}
                          disabled={approvingPaymentId === rep.payment_id}
                          className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-sm transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {approvingPaymentId === rep.payment_id ? 'Đang duyệt...' : 'Duyệt Nạp Bù'}
                        </button>
                      ) : (
                        <span className="text-[#5e5374] dark:text-[#b4adc2] text-[11px]">Đã xử lý</span>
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
