import React, { useState } from 'react';
import { Send, MessageSquareQuote, Sparkles, Loader2, Bot, User as UserIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import { api } from '../../api';
import { validateQuestionInput, MAX_QUESTION_LENGTH } from '../../utils/questionGuard';

interface FollowupItem {
  id: string;
  question: string;
  answer: string;
  timestamp: Date;
  tokensCharged?: number;
}

interface FollowupChatSectionProps {
  originalQuestion: string;
  originalAnswer: string;
  cards: string[];
  language?: string;
  userTokenBalance?: number;
  onBalanceUpdated?: (newBalance: number) => void;
  customApiKey?: string;
  customKeyType?: string;
}

const DEFAULT_SUGGESTIONS_VI = [
  'Tôi nên bắt đầu bằng hành động cụ thể nào trong 7 ngày tới?',
  'Dấu hiệu nào trong thực tế cho thấy tôi đang đi đúng hướng?',
  'Làm sao để hóa giải nỗi sợ và năng lượng do dự bên trong?'
];

const DEFAULT_SUGGESTIONS_EN = [
  'What concrete action should I take over the next 7 days?',
  'What signs indicate that I am aligned with my true path?',
  'How can I gently overcome lingering fear and hesitation?'
];

export const FollowupChatSection: React.FC<FollowupChatSectionProps> = ({
  originalQuestion,
  originalAnswer,
  cards,
  language = 'vi',
  userTokenBalance = 0,
  onBalanceUpdated,
  customApiKey,
  customKeyType
}) => {
  const isEn = language === 'en';
  const [messages, setMessages] = useState<FollowupItem[]>([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const suggestions = isEn ? DEFAULT_SUGGESTIONS_EN : DEFAULT_SUGGESTIONS_VI;

  const handleSend = async (questionText: string) => {
    const cleanQ = questionText.trim();
    if (!cleanQ || isLoading) return;

    const validation = validateQuestionInput(cleanQ, language);
    if (!validation.valid) {
      toast.error(validation.message || (isEn ? 'Invalid question.' : 'Câu hỏi không hợp lệ.'));
      return;
    }

    if (!customApiKey && userTokenBalance <= 0) {
      toast.error(
        isEn
          ? 'Energy tokens depleted. Please top up or use BYOK.'
          : 'Số dư năng lượng đã hết. Vui lòng nạp thêm token hoặc dùng Key cá nhân.'
      );
      return;
    }

    setIsLoading(true);
    setInputQuestion('');

    try {
      const domainMatch = (originalQuestion || '').match(/(?:Domain|Lĩnh vực)\s*:\s*([^|]+)/i);
      const parsedField = domainMatch ? domainMatch[1].trim() : 'Tổng quan';

      const res = await api.askFollowup({
        original_question: originalQuestion,
        original_answer: originalAnswer,
        cards,
        field: parsedField,
        followup_question: cleanQ,
        language,
        custom_key_type: customKeyType,
        custom_api_key: customApiKey
      });

      const newItem: FollowupItem = {
        id: `fu-${Date.now()}`,
        question: cleanQ,
        answer: res.answer,
        timestamp: new Date(),
        tokensCharged: res.tokens_charged
      };

      setMessages((prev) => [...prev, newItem]);

      if (onBalanceUpdated && res.user_token_balance !== undefined) {
        onBalanceUpdated(res.user_token_balance);
      }
    } catch (err: any) {
      toast.error(err?.message || (isEn ? 'Failed to get follow-up answer' : 'Lỗi gửi câu hỏi tiếp nối'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-8 pt-6 border-t border-purple-800/40">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-purple-900/40 border border-purple-700/50 flex items-center justify-center text-amber-300">
          <MessageSquareQuote className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            {isEn ? 'Deep Inquiry & Follow-up Dialogue' : 'Đối Thoại Sâu & Thấu Suốt Quẻ Bài'}
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300">
              Interactive AI
            </span>
          </h4>
          <p className="text-xs text-stone-400">
            {isEn
              ? 'Ask follow-up questions while preserving the full reading context'
              : 'Đặt câu hỏi đào sâu hoặc làm rõ thắc mắc mà không làm mất ngữ cảnh trải bài'}
          </p>
        </div>
      </div>

      {/* Suggested Quick Question Chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        {suggestions.map((s, idx) => (
          <button
            key={idx}
            type="button"
            disabled={isLoading}
            onClick={() => handleSend(s)}
            className="text-xs bg-stone-900/70 hover:bg-purple-950/60 border border-stone-800 hover:border-purple-700/60 text-stone-300 hover:text-white px-3 py-1.5 rounded-xl transition-all text-left flex items-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            <span>{s}</span>
          </button>
        ))}
      </div>

      {/* Follow-up Message History */}
      {messages.length > 0 && (
        <div className="space-y-4 mb-5">
          {messages.map((item) => (
            <div key={item.id} className="space-y-2.5">
              {/* User question */}
              <div className="flex justify-end items-start gap-2">
                <div className="bg-purple-900/60 border border-purple-700/50 text-white text-xs md:text-sm px-4 py-2.5 rounded-2xl rounded-tr-none max-w-xl shadow-md">
                  {item.question}
                </div>
                <div className="w-6 h-6 rounded-full bg-purple-700 flex items-center justify-center text-white shrink-0">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* AI answer */}
              <div className="flex justify-start items-start gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-600 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-purple-900/30">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex-1 bg-stone-900/90 border border-purple-800/40 text-stone-200 text-xs md:text-sm p-4 rounded-2xl rounded-tl-none shadow-xl leading-relaxed prose prose-invert prose-xs max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {item.answer}
                  </ReactMarkdown>
                  {item.tokensCharged !== undefined && item.tokensCharged > 0 && (
                    <div className="mt-2 pt-2 border-t border-stone-800 text-[10px] text-stone-400 font-mono text-right">
                      Charged: {item.tokensCharged.toFixed(2)} tokens
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputQuestion);
        }}
        className="relative flex items-center"
      >
        <input
          type="text"
          value={inputQuestion}
          maxLength={MAX_QUESTION_LENGTH}
          onChange={(e) => setInputQuestion(e.target.value)}
          placeholder={
            isEn
              ? 'Ask the Oracle another question about these cards...'
              : 'Hỏi thêm nhà thông thái về các khía cạnh khác của quẻ bài này...'
          }
          disabled={isLoading}
          className="w-full bg-stone-950/80 border border-purple-800/50 focus:border-amber-400/80 focus:ring-1 focus:ring-amber-400/50 text-white placeholder-stone-500 text-xs md:text-sm rounded-2xl py-3 pl-4 pr-12 shadow-inner transition-all outline-none"
        />
        <button
          type="submit"
          disabled={isLoading || !inputQuestion.trim()}
          className="absolute right-2 p-2 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-black font-bold disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md active:scale-95"
          title={isEn ? 'Send question' : 'Gửi câu hỏi'}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </form>
    </div>
  );
};

