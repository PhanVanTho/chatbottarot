import React, { useState } from 'react';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface PaymentReportModalProps {
  onClose: () => void;
}

const PaymentReportModal: React.FC<PaymentReportModalProps> = ({ onClose }) => {
  const { t, language } = useLanguage();
  const [reportNote, setReportNote] = useState('');
  const [reportPaymentId, setReportPaymentId] = useState('');

  const handleSubmit = async () => {
    const trimmedId = reportPaymentId.trim().replace(/^#/, '');
    if (!trimmedId || !reportNote.trim()) {
      toast.error(language === 'en' ? 'Please fill in all fields.' : 'Vui lòng điền đầy đủ thông tin.');
      return;
    }
    if (!/^\d+$/.test(trimmedId)) {
      toast.error(language === 'en' ? 'Order ID must be an integer (e.g., 7).' : 'Mã đơn hàng (ID) phải là số nguyên (ví dụ: 7).');
      return;
    }

    const loadingToast = toast.loading(language === 'en' ? 'Submitting report...' : 'Đang gửi yêu cầu đối soát...');
    try {
      await api.createPaymentReport(parseInt(trimmedId, 10), reportNote.trim());
      toast.success(t('payment.report_success'));
      onClose();
    } catch (err: any) {
      toast.error(err.message || (language === 'en' ? 'Unable to submit report' : 'Không thể gửi báo cáo'));
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#1e1435]/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
      <div
        role="dialog"
        aria-modal="true"
        className="bg-[#fbf9f4] dark:bg-[#0e0c18] border border-[#e2d6bc] dark:border-[#d4af5a]/30 text-[#1e1435] dark:text-[#f2ede4] rounded-3xl p-6 sm:p-8 max-w-md w-full relative shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] absolute top-4 right-4 text-[#5e5374] hover:text-[#1e1435] dark:text-[#b4adc2] dark:hover:text-[#f2ede4] rounded-xl hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          aria-label={t('profile.close')}
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-2xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4] mb-1.5 pr-10">
          {t('payment.report_title')}
        </h3>
        <p className="text-xs font-medium text-[#b45309] dark:text-[#d4af5a] mb-6">
          {t('payment.report_subtitle')}
        </p>

        <div className="space-y-5">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2] block mb-2">
              {t('payment.report_id_label')}
            </label>
            <input
              type="text"
              inputMode="numeric"
              placeholder={t('payment.report_id_placeholder')}
              className="w-full min-h-[44px] bg-[#f8f6f0] dark:bg-black/40 border border-[#e2d6bc] dark:border-white/15 text-[#1e1435] dark:text-[#f2ede4] placeholder:text-[#8c809e] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#b45309] dark:focus:border-[#d4af5a] font-mono"
              value={reportPaymentId}
              onChange={(e) => setReportPaymentId(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2] block mb-2">
              {t('payment.report_note_label')}
            </label>
            <textarea
              rows={3}
              placeholder={t('payment.report_note_placeholder')}
              className="w-full bg-[#f8f6f0] dark:bg-black/40 border border-[#e2d6bc] dark:border-white/15 text-[#1e1435] dark:text-[#f2ede4] placeholder:text-[#8c809e] rounded-2xl p-4 text-sm focus:outline-none focus:border-[#b45309] dark:focus:border-[#d4af5a]"
              value={reportNote}
              onChange={(e) => setReportNote(e.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full min-h-[48px] bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 py-3 rounded-2xl font-bold text-sm transition-opacity cursor-pointer shadow-md"
          >
            {t('payment.report_submit')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentReportModal;
