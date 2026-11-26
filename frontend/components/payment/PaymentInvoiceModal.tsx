import React, { useState } from 'react';
import { PaymentInvoice } from '../../types';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { Copy, Check, RefreshCw, X, Sparkles, ShieldCheck } from 'lucide-react';

interface PaymentInvoiceModalProps {
  invoice: PaymentInvoice;
  onClose: () => void;
  onSuccess: (tokens: number) => void;
  statusMsg?: string;
}

const PaymentInvoiceModal: React.FC<PaymentInvoiceModalProps> = ({ 
  invoice, 
  onClose, 
  onSuccess,
  statusMsg 
}) => {
  const [isChecking, setIsChecking] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);

  const handleCopyNote = () => {
    navigator.clipboard.writeText(invoice.note);
    setCopiedNote(true);
    toast.success('Đã sao chép nội dung chuyển khoản!');
    setTimeout(() => setCopiedNote(false), 2000);
  };

  const handleCheck = async () => {
    setIsChecking(true);
    const loadingToast = toast.loading('Đang kích hoạt đối soát SePay...');
    try {
      const res = await api.getPaymentStatus(invoice.payment_id);
      if (res.status === 'completed') {
        toast.success('Hệ thống đã ghi nhận thanh toán thành công!');
        onSuccess(res.tokens);
      } else {
        toast.error('Giao dịch chưa được tìm thấy hoặc đang xử lý từ ngân hàng.', { icon: '⏳' });
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi kiểm tra thanh toán');
    } finally {
      setIsChecking(false);
      toast.dismiss(loadingToast);
    }
  };

  const subtitleText = "Kết nối năng lượng, khơi nguồn vận mệnh".normalize('NFC');

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-[#121020] border border-amber-500/20 dark:border-purple-500/30 rounded-3xl p-6 md:p-8 max-w-sm w-full text-center relative shadow-2xl animate-in zoom-in duration-300">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-white/10 transition-colors"
          title="Đóng modal"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-amber-500/10 dark:bg-purple-500/10 text-amber-600 dark:text-purple-400 mb-2 border border-amber-500/20">
          <Sparkles className="w-5 h-5" />
        </div>

        <h3 className="text-xl font-black text-stone-800 dark:text-stone-100 mb-1">
          Nạp Năng Lượng Token
        </h3>
        <p className="text-xs text-stone-500 dark:text-purple-200/70 mb-5 font-sans italic">
          "{subtitleText}"
        </p>
        
        <div className="bg-stone-50 dark:bg-black/50 p-3.5 rounded-2xl mb-5 inline-block border border-stone-200 dark:border-white/10 shadow-inner">
          <img 
            src={invoice.qr_url} 
            alt="VietQR Code" 
            className="w-56 h-56 max-w-full rounded-xl object-contain mx-auto" 
          />
        </div>

        <div className="text-left space-y-2.5 mb-6 text-xs p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/60 border border-stone-100 dark:border-white/5">
          <div className="flex justify-between items-center">
            <span className="text-stone-400">Mã đơn hàng:</span>
            <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">#{invoice.payment_id}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-stone-400">Số tiền:</span>
            <span className="font-black text-amber-600 dark:text-amber-400 font-mono text-sm">
              {invoice.amount_vnd.toLocaleString('vi-VN')} đ
            </span>
          </div>
          <div className="flex justify-between items-center gap-2">
            <span className="text-stone-400 shrink-0">Nội dung CK:</span>
            <button
              type="button"
              onClick={handleCopyNote}
              className="inline-flex items-center gap-1 font-bold text-purple-600 dark:text-purple-300 font-mono bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800/50 hover:bg-purple-100 transition-colors cursor-pointer"
              title="Nhấn để sao chép"
            >
              <span>{invoice.note}</span>
              {copiedNote ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3 text-purple-400" />}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            type="button"
            disabled={isChecking}
            onClick={handleCheck}
            className="w-full bg-gradient-to-r from-amber-600 via-purple-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white text-xs font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-purple-900/30 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isChecking ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Đang quét SePay API...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>Kiểm tra thanh toán</span>
              </>
            )}
          </button>
          <p className="text-[10px] text-stone-400 italic">
            Hệ thống tự động kiểm tra mỗi 3 giây hoặc bạn có thể nhấn nút trên để đối soát ngay.
          </p>
        </div>
        
        {statusMsg && (
          <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-medium rounded-xl border border-emerald-200 dark:border-emerald-800">
            {statusMsg}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentInvoiceModal;
