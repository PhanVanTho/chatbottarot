import React, { useEffect } from 'react';
import { HistoryReadingSession } from '../types';
import TarotInterpretationResult from './chat/TarotInterpretationResult';
import { X, Calendar, Sparkles, User } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HistoryDetailModalProps {
  session: HistoryReadingSession | null;
  isOpen: boolean;
  onClose: () => void;
  tarotDeck?: any[];
  onNewReading?: () => void;
}

const HistoryDetailModal: React.FC<HistoryDetailModalProps> = ({
  session,
  isOpen,
  onClose,
  tarotDeck,
  onNewReading,
}) => {
  const { t, language } = useLanguage();

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !session) return null;

  const formattedDate = session.created_at
    ? new Date(session.created_at).toLocaleString(language === 'en' ? 'en-US' : 'vi-VN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92dvh] flex flex-col bg-[#f8f6f0] dark:bg-[#0c0c16] text-[#1e1435] dark:text-gray-100 rounded-[2rem] md:rounded-[2.5rem] border border-amber-400/40 dark:border-white/10 shadow-2xl shadow-purple-950/40 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Modal Header */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 md:px-8 md:py-5 border-b border-amber-400/20 dark:border-white/10 bg-white/80 dark:bg-[#0e0e1a]/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-amber-500 flex items-center justify-center text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">
                  {t('history.modal_title')}
                </span>
                {session.isFollowup ? (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm border border-blue-400/40">
                    💬 {language === 'en' ? 'FOLLOW-UP' : 'HỎI THÊM'}
                  </span>
                ) : session.field ? (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-100 dark:bg-purple-900/40 border border-purple-400/40 dark:border-purple-500/30 text-purple-700 dark:text-purple-300">
                    {session.field}
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-amber-100/70 hover:bg-amber-200 dark:bg-white/10 dark:hover:bg-white/20 text-[#2d1b4e] dark:text-gray-300 transition-all active:scale-95 shadow-sm"
            title="Đóng (ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth">
          {/* Seeker Question / Context Card */}
          {session.question && (
            <div className="max-w-3xl mx-auto p-5 md:p-6 rounded-3xl bg-amber-100/60 dark:bg-white/5 border border-amber-300/60 dark:border-white/10 text-center shadow-sm">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 text-[10px] font-bold uppercase tracking-wider mb-2">
                <User className="w-3 h-3" />
                {t('chat.seeker_inquiry')}
              </div>
              <p className="text-base md:text-lg font-medium text-purple-950 dark:text-purple-200 italic leading-relaxed">
                "{session.context || session.question}"
              </p>
            </div>
          )}

          {/* Full Reading Dossier */}
          <TarotInterpretationResult
            content={session.answer}
            tarotDeck={tarotDeck}
            onNewReading={() => {
              onClose();
              if (onNewReading) onNewReading();
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default HistoryDetailModal;
