import React, { useState } from 'react';
import { api } from '../../api';
import toast from 'react-hot-toast';

interface PaymentReportModalProps {
  onClose: () => void;
}

const PaymentReportModal: React.FC<PaymentReportModalProps> = ({ onClose }) => {
  const [reportNote, setReportNote] = useState('');
  const [reportPaymentId, setReportPaymentId] = useState('');

  const handleSubmit = async () => {
    const trimmedId = reportPaymentId.trim().replace(/^#/, '');
    if (!trimmedId || !reportNote.trim()) {
      toast.error('Vui lòng điền đầy đủ thông tin.');
      return;
    }
    if (!/^\d+$/.test(trimmedId)) {
      toast.error('Mã đơn hàng (ID) phải là chữ số nguyên (ví dụ: 7).');
      return;
    }

    const loadingToast = toast.loading('Đang gửi tâm nguyện...');
    try {
      await api.createPaymentReport(parseInt(trimmedId, 10), reportNote.trim());
      toast.success('Gửi thành công! Admin sẽ kiểm tra sớm.');
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Không thể gửi báo cáo');
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-[60]">
       <div className="bg-white dark:bg-[#121020] border border-amber-500/20 dark:border-purple-500/30 text-stone-900 dark:text-stone-100 rounded-[32px] p-8 max-w-md w-full relative animate-in zoom-in duration-300 shadow-2xl">
          <button 
              onClick={onClose}
              className="absolute top-6 right-6 text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-white/10 transition-all hover:rotate-90"
              aria-label="Đóng"
          >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
          </button>

          <h3 className="text-2xl font-serif font-bold text-amber-800 dark:text-amber-400 mb-2">Báo Cáo Sự Cố</h3>
          <p className="text-stone-500 dark:text-purple-200/75 text-[10px] uppercase tracking-widest font-black mb-8 px-1">Tâm nguyện của bạn sẽ được giải quyết sớm</p>

          <div className="space-y-6">
             <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-stone-600 dark:text-stone-300 block mb-2 px-1">Mã đơn hàng (ID)</label>
                <input 
                  type="text"
                  inputMode="numeric"
                  placeholder="Ví dụ: 7 (số #ID trên hóa đơn VietQR)"
                  className="w-full bg-stone-50 dark:bg-stone-900/80 border border-stone-200 dark:border-white/10 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 rounded-2xl p-4 text-sm focus:outline-none focus:border-amber-500 transition-all font-mono"
                  value={reportPaymentId}
                  onChange={(e) => setReportPaymentId(e.target.value)}
                />
             </div>
             <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-stone-600 dark:text-stone-300 block mb-2 px-1">Mô tả chi tiết</label>
                <textarea 
                  rows={3}
                  placeholder="Mô tả sự cố bạn gặp phải..."
                  className="w-full bg-stone-50 dark:bg-stone-900/80 border border-stone-200 dark:border-white/10 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 rounded-2xl p-4 text-sm focus:outline-none focus:border-amber-500 transition-all"
                  value={reportNote}
                  onChange={(e) => setReportNote(e.target.value)}
                />
             </div>

             <button 
                onClick={handleSubmit}
                className="w-full bg-stone-900 hover:bg-stone-800 dark:bg-gradient-to-r dark:from-amber-500 dark:to-amber-600 dark:hover:from-amber-400 dark:hover:to-amber-500 text-white dark:text-black py-4 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all active:scale-95 cursor-pointer"
             >
                Gửi Báo Cáo
             </button>
          </div>
       </div>
    </div>
  );
};

export default PaymentReportModal;
