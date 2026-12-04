import React, { useState, useRef, useEffect } from 'react';
import { api } from '../../api';
import { MessageCircle, X, Send, Sparkles, Loader2, ShieldAlert } from 'lucide-react';
import { BrandIconMark } from '../common/BrandLogo';

interface SupportChatWidgetProps {
  language: 'vi' | 'en';
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  onJumpToContact: () => void;
}

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  refused?: boolean;
}

const getWelcomeContent = (en: boolean) =>
  en
    ? 'Hello. Ask me how Tarot Talk works (3D Dome, Daily Oracle, SePay Token top-ups, BYOK mode, or Complaints).'
    : 'Xin chào. Tôi là trợ lý hỗ trợ Tarot Talk. Bạn cần giải đáp về Vòm Cầu 3D, Quẻ Ngày Mới, nạp Token SePay hay gửi khiếu nại?';

export const SupportChatWidget: React.FC<SupportChatWidgetProps> = ({
  language,
  isOpen,
  onToggle,
  onJumpToContact,
}) => {
  const isEn = language === 'en';
  const [messages, setMessages] = useState<ChatItem[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      content: getWelcomeContent(isEn),
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((item) =>
        item.id === 'welcome' ? { ...item, content: getWelcomeContent(isEn) } : item
      )
    );
  }, [isEn]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const suggestions = isEn
    ? [
        'How does the 3D 78-Card Dome work?',
        'How do I top up via SePay QR?',
        'Is Personal Key (BYOK) free?',
      ]
    : [
        'Vòm Cầu 3D dùng thế nào?',
        'Cách nạp Token qua SePay QR?',
        'Dùng Key cá nhân có mất phí?',
      ];

  const handleSend = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || isSending) return;

    const userTurn: ChatItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
    };

    const nextHistory = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-4)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userTurn]);
    setInput('');
    setIsSending(true);

    try {
      const res = await api.askPublicSupportChat({
        message: clean,
        history: nextHistory,
        language,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.answer,
          refused: Boolean(res.refused),
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content:
            err?.message ||
            (isEn
              ? 'Unable to connect right now. Please try again or use the Contact form.'
              : 'Chưa thể kết nối lúc này. Vui lòng thử lại hoặc gửi tin ở mục Liên Hệ.'),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-[76px] md:bottom-6 right-2.5 sm:right-6 z-50 flex flex-col items-end gap-3 safe-bottom">
      {isOpen && (
        <div
          role="dialog"
          aria-label={isEn ? 'Tarot Talk Support Assistant' : 'Trợ lý hỗ trợ Tarot Talk'}
          className="w-[min(calc(100vw-1.5rem),380px)] h-[min(72dvh,500px)] rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/35 bg-[#f8f6f0]/96 dark:bg-[#110f1a]/96 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.42)] flex flex-col overflow-hidden landing-panel-pop"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-[#e2d6bc] dark:border-white/10 bg-white/80 dark:bg-[#07060d]/80 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl border border-amber-600/35 dark:border-[#d4af5a]/40 bg-amber-500/12 flex items-center justify-center text-[#1e1435] dark:text-[#d4af5a] shrink-0">
                <BrandIconMark className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif font-bold text-sm text-[#1e1435] dark:text-[#f2ede4] truncate">
                  {isEn ? 'Tarot Talk Assistant' : 'Trợ Lý Hệ Thống'}
                </h3>
                <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] truncate">
                  {isEn ? 'Product help & guidance only' : 'Giải đáp tính năng & hướng dẫn'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label={isEn ? 'Close support chat' : 'Đóng hộp chat'}
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#5e5374] dark:text-[#b4adc2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto overscroll-y-contain p-3.5 space-y-3 text-xs sm:text-[13px]"
          >
            {messages.map((item) => (
              <div
                key={item.id}
                className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    item.role === 'user'
                      ? 'bg-[#1e1435] text-[#f8f6f0] dark:bg-[#d4af5a] dark:text-[#07060d] rounded-br-sm font-medium'
                      : item.refused
                      ? 'border border-amber-600/40 dark:border-[#d4af5a]/45 bg-amber-500/10 text-[#1e1435] dark:text-[#f2ede4] rounded-bl-sm'
                      : 'border border-[#e2d6bc] dark:border-white/10 bg-white dark:bg-[#07060d]/70 text-[#1e1435] dark:text-[#f2ede4] rounded-bl-sm'
                  }`}
                >
                  {item.refused && (
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-[#d4af5a] mb-1">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      <span>{isEn ? 'Scope Guard' : 'Giới Hạn Phạm Vi'}</span>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{item.content}</p>
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-[#e2d6bc] dark:border-white/10 bg-white dark:bg-[#07060d]/70 px-3.5 py-2.5 flex items-center gap-2 text-[#5e5374] dark:text-[#b4adc2]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700 dark:text-[#d4af5a]" />
                  <span>{isEn ? 'Thinking...' : 'Đang phản hồi...'}</span>
                </div>
              </div>
            )}

            {/* Quick Suggestion Chips */}
            {messages.length <= 2 && !isSending && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl border border-[#e2d6bc] dark:border-white/12 bg-white/90 dark:bg-white/[0.04] hover:border-amber-600/50 dark:hover:border-[#d4af5a]/50 text-[11px] font-medium text-[#5e5374] dark:text-[#b4adc2] text-left cursor-pointer transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Shortcut to Contact & Form */}
          <div className="px-3.5 py-2 border-t border-[#e2d6bc]/80 dark:border-white/10 bg-white/60 dark:bg-[#07060d]/50 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#5e5374] dark:text-[#b4adc2] truncate">
              {isEn ? 'Need billing or complaint review?' : 'Cần gửi khiếu nại trực tiếp?'}
            </span>
            <button
              type="button"
              onClick={() => {
                onToggle(false);
                onJumpToContact();
              }}
              className="font-bold text-amber-700 dark:text-[#d4af5a] hover:underline whitespace-nowrap cursor-pointer"
            >
              {isEn ? 'Contact Form' : 'Mở Mục Liên Hệ'}
            </button>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-2.5 border-t border-[#e2d6bc] dark:border-white/10 bg-white dark:bg-[#07060d] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              maxLength={400}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isEn ? 'Ask about Tarot Talk...' : 'Hỏi về cách dùng Tarot Talk...'}
              className="flex-1 min-w-0 min-h-[40px] rounded-xl border border-[#e2d6bc] dark:border-white/12 bg-[#f8f6f0] dark:bg-[#110f1a] px-3 text-xs text-[#1e1435] dark:text-[#f2ede4] placeholder:text-[#5e5374] dark:placeholder:text-[#b4adc2]/70 outline-none focus:border-amber-600 dark:focus:border-[#d4af5a]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label={isEn ? 'Send message' : 'Gửi tin nhắn'}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d] flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isEn ? 'Toggle support assistant' : 'Mở trợ lý hỗ trợ'}
        className="group relative min-w-[44px] min-h-[44px] sm:min-h-[52px] px-3 sm:px-4 rounded-full border border-amber-700/40 dark:border-[#d4af5a]/65 bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d] shadow-[0_14px_36px_rgba(0,0,0,0.38)] flex items-center justify-center gap-2.5 cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 active:scale-95"
      >
        {!isOpen && (
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#f8f6f0] dark:border-[#07060d] animate-pulse" />
        )}
        {isOpen ? (
          <X className="w-5 h-5 shrink-0" />
        ) : (
          <MessageCircle className="w-5 h-5 shrink-0" />
        )}
        <span className="hidden sm:inline text-xs font-bold tracking-wide">
          {isOpen ? (isEn ? 'Close' : 'Thu gọn') : isEn ? 'System Help' : 'Hỏi Đáp Hệ Thống'}
        </span>
        {!isOpen && <Sparkles className="w-3.5 h-3.5 opacity-80 hidden sm:inline" />}
      </button>
    </div>
  );
};

export default SupportChatWidget;

