import React from 'react';
import { ChatMessage } from '../../types';
import { User } from 'lucide-react';
import TarotInterpretationResult from './TarotInterpretationResult';
import { useLanguage } from '../../contexts/LanguageContext';

interface ChatMessageItemProps {
  msg: ChatMessage;
  userAvatar?: string;
  botAvatar?: string;
  tarotDeck?: any[];
  onNewReading?: () => void;
}

const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ msg, userAvatar, botAvatar, tarotDeck, onNewReading }) => {
  const [imgError, setImgError] = React.useState(false);
  const { t, language } = useLanguage();
  const avatar = msg.role === 'user' ? userAvatar : botAvatar;
  const username = msg.role === 'user' 
    ? (language === 'en' ? 'Seeker' : 'Gia chủ') 
    : (language === 'en' ? 'Tarot Master' : 'Bậc thầy Tarot');

  if (msg.role === 'assistant') {
    return <TarotInterpretationResult content={msg.content} tarotDeck={tarotDeck} onNewReading={onNewReading} />;
  }

  return (
    <div className="flex flex-col items-center gap-4 mb-12 animate-in fade-in slide-in-from-top-4 duration-1000">
      {/* Seeker's Inquiry Header Badge with High Contrast in Light & Dark Mode */}
      <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-purple-100/70 border border-purple-200/80 dark:bg-white/5 dark:border-white/10 backdrop-blur-md shadow-sm">
        {avatar && !imgError ? (
          <img 
            src={avatar} 
            alt={username} 
            className="w-6 h-6 rounded-full border border-purple-500/30 object-cover" 
            onError={() => setImgError(true)}
          />
        ) : (
          <User className="w-4 h-4 text-purple-700 dark:text-purple-400" />
        )}
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-900 dark:text-purple-300">
          {t('chat.seeker_inquiry')}
        </span>
        <div className="w-1 h-1 rounded-full bg-purple-400/40 dark:bg-white/20"></div>
        <span className="text-[10px] font-medium text-purple-800/60 dark:text-white/40">
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      
      {/* Seeker's Inquiry Question Content */}
      <div className="max-w-2xl text-center px-4">
        <p className="text-lg md:text-xl font-medium text-purple-950 dark:text-purple-200 italic leading-relaxed">
          {msg.content}
        </p>
      </div>
    </div>
  );
};

export default ChatMessageItem;
