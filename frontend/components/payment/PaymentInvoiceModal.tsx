import React, { useState } from 'react';
import { PaymentInvoice } from '../../types';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { Copy, Check, RefreshCw, X, Sparkles, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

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
  statusMsg,
}) => {
  const { t, language } = useLanguage();
  const [isChecking, setIsChecking] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);

  const handleCopyNote = () => {
    navigator.clipboard.writeText(invoice.note);
    setCopiedNote(true);
    toast.success(t('payment.copy_note_success'));
    setTimeout(() => setCopiedNote(false), 2000);
  };

  const handleCheck = async () => {
    setIsChecking(true);
    const loadingToast = toast.loading(t('payment.checking'));
    try {
      const res = await api.getPaymentStatus(invoice.payment_id);
      if (res.status === 'completed') {
        toast.success(t('payment.success_toast').replace('{tokens}', String(res.tokens)));
        onSuccess(res.tokens);
      } else {
        toast(t('payment.pending_notice'));
      }
    } catch (err: any) {
      toast.error(err.message || t('payment.pending_notice'));
    } finally {
      setIsChecking(false);
      toast.dismiss(loadingToast);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#1e1435]/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div
        role="dialog"
        aria-modal="true"
        className="bg-[#fbf9f4] dark:bg-[#0e0c18] border border-[#e2d6bc] dark:border-[#d4af5a]/30 text-[#1e1435] dark:text-[#f2ede4] rounded-3xl p-6 md:p-8 max-w-sm w-full text-center relative shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] absolute top-3 right-3 text-[#5e5374] hover:text-[#1e1435] dark:text-[#b4adc2] dark:hover:text-[#f2ede4] rounded-xl hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          aria-label={t('profile.close')}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 text-[#b45309] dark:text-[#d4af5a] mb-2 border border-[#b45309]/25 dark:border-[#d4af5a]/30">
          <Sparkles className="w-5 h-5" />
        </div>

        <h3 className="text-xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4] mb-1">
          {t('payment.invoice_title')}
        </h3>
        <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] mb-5 leading-relaxed">
          {t('payment.invoice_subtitle')}
        </p>

        <div className="bg-white p-3 rounded-2xl mb-5 inline-block border border-[#e2d6bc] shadow-inner">
          <img
            src={invoice.qr_url}
            alt="VietQR Code"
            className="w-52 h-52 max-w-full rounded-xl object-contain mx-auto"
          />
        </div>

        <div className="text-left space-y-2.5 mb-5 text-xs p-4 rounded-2xl bg-[#f8f6f0] dark:bg-black/40 border border-[#e2d6bc] dark:border-white/10">
          <div className="flex justify-between items-center">
            <span className="text-[#5e5374] dark:text-[#b4adc2]">{t('payment.order_id')}:</span>
            <span className="font-bold text-[#1e1435] dark:text-[#f2ede4] font-mono">
              #{invoice.payment_id}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#5e5374] dark:text-[#b4adc2]">{t('payment.amount')}:</span>
            <span className="font-bold text-[#b45309] dark:text-[#d4af5a] font-mono text-sm">
              {invoice.amount_vnd.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN')} VNĐ
            </span>
          </div>
          <div className="flex justify-between items-center gap-2">
            <span className="text-[#5e5374] dark:text-[#b4adc2] shrink-0">{t('payment.transfer_note')}:</span>
            <button
              type="button"
              onClick={handleCopyNote}
              className="min-h-[36px] inline-flex items-center gap-1.5 font-bold text-[#b45309] dark:text-[#d4af5a] font-mono bg-[#b45309]/10 dark:bg-[#d4af5a]/10 px-2.5 py-1 rounded-lg border border-[#b45309]/25 dark:border-[#d4af5a]/30 hover:opacity-85 transition-opacity cursor-pointer"
            >
              <span>{invoice.note}</span>
              {copiedNote ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            disabled={isChecking}
            onClick={handleCheck}
            className="w-full min-h-[48px] bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 text-xs sm:text-sm font-bold py-3 px-4 rounded-2xl shadow-md transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isChecking ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{t('payment.checking')}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>{t('payment.check_btn')}</span>
              </>
            )}
          </button>
          <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2]">
            {t('payment.auto_poll_hint')}
          </p>
        </div>

        {statusMsg && (
          <div className="mt-4 p-3 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-medium rounded-xl border border-emerald-500/25">
            {statusMsg}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentInvoiceModal;
