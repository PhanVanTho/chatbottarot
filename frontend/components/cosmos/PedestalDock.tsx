import React from 'react';
import { TarotCard } from '../../types';
import { resolveAssetUrl } from '../../api';
import {
  SPREAD_POSITIONS_VI,
  SPREAD_POSITIONS_EN,
  SpreadSlotIndex,
} from '../../utils/cosmos/ritualMachine';
import TopicListbox, { ListboxOption } from './TopicListbox';
import { validateQuestionInput, MAX_QUESTION_LENGTH } from '../../utils/questionGuard';
import { Shuffle, Key, Eye, EyeOff, ShieldCheck, Zap, Sparkles, RotateCcw, AlertCircle } from 'lucide-react';

interface PedestalDockProps {
  deck: TarotCard[];
  pickedIndices: number[];
  revealedSlots: [boolean, boolean, boolean];
  activeSlot: SpreadSlotIndex | null;
  landedSlot: number;
  backImageUrl: string;
  selectedField: string;
  context: string;
  language: 'vi' | 'en';
  isShuffling: boolean;
  isDeckReady: boolean;
  keyMode: 'system' | 'custom';
  customProvider: 'gemini' | 'openai' | 'deepseek';
  customApiKey: string;
  showByokPanel: boolean;
  onToggleByokPanel: () => void;
  onKeyModeChange: (mode: 'system' | 'custom') => void;
  onProviderChange: (provider: 'gemini' | 'openai' | 'deepseek') => void;
  onApiKeyChange: (key: string) => void;
  onSelectField: (field: string) => void;
  onContextChange: (text: string) => void;
  onActivateSlot: (slot: SpreadSlotIndex) => void;
  onShuffleTap: () => void;
  onShuffleHoldStart: () => void;
  onShuffleHoldEnd: () => void;
  onMainActionClick: () => void;
}

export const PedestalDock: React.FC<PedestalDockProps> = ({
  deck,
  pickedIndices,
  revealedSlots,
  activeSlot,
  landedSlot,
  backImageUrl,
  selectedField,
  context,
  language,
  isShuffling,
  isDeckReady,
  keyMode,
  customProvider,
  customApiKey,
  showByokPanel,
  onToggleByokPanel,
  onKeyModeChange,
  onProviderChange,
  onApiKeyChange,
  onSelectField,
  onContextChange,
  onActivateSlot,
  onShuffleTap,
  onShuffleHoldStart,
  onShuffleHoldEnd,
  onMainActionClick,
}) => {
  const [showApiKey, setShowApiKey] = React.useState(false);

  const positions = language === 'en' ? SPREAD_POSITIONS_EN : SPREAD_POSITIONS_VI;
  const romanLabels = ['I', 'II', 'III'] as const;

  const topicOptions: ListboxOption[] = [
    { value: 'Tình cảm', label: language === 'en' ? 'Love' : 'Tình cảm' },
    { value: 'Sự nghiệp', label: language === 'en' ? 'Career' : 'Sự nghiệp' },
    { value: 'Tài chính', label: language === 'en' ? 'Finance' : 'Tài chính' },
    { value: 'Học tập', label: language === 'en' ? 'Studies' : 'Học tập' },
    { value: 'Tâm lý', label: language === 'en' ? 'Soul' : 'Tâm lý' },
  ];

  const providerOptions: ListboxOption<'gemini' | 'openai' | 'deepseek'>[] = [
    { value: 'gemini', label: 'Google Gemini (2.5 Flash Lite)' },
    { value: 'openai', label: 'OpenAI (GPT-4o Mini)' },
    { value: 'deepseek', label: 'DeepSeek (deepseek-chat)' },
  ];

  const pickedCount = pickedIndices.length;
  const revealedCount = revealedSlots.filter(Boolean).length;
  const questionValidation = validateQuestionInput(context, language);
  const isQuestionInvalid = !questionValidation.valid;

  // Primary CTA is ALWAYS actionable once deck is loaded:
  // 0 picked -> Quick pick 3 cards
  // 1-2 picked -> Complete remaining picks to 3
  // 3 picked, <3 revealed -> Reveal all 3 cards
  // 3 revealed -> Enter AI Reading
  const mainCtaLabel =
    pickedCount === 0
      ? language === 'en'
        ? 'Draw 3 Cards'
        : 'Rút nhanh 3 lá'
      : pickedCount < 3
      ? language === 'en'
        ? `Pick Rest (${pickedCount}/3)`
        : `Rút tiếp (${pickedCount}/3)`
      : revealedCount < 3
      ? language === 'en'
        ? `Reveal All (${revealedCount}/3)`
        : `Lật mở (${revealedCount}/3)`
      : language === 'en'
      ? 'Start Reading'
      : 'Vào luận giải';

  return (
    <div className="w-full max-w-[1060px] mx-auto px-2.5 sm:px-5">
      <div className="rounded-[22px] sm:rounded-[24px] border border-[var(--cosmos-line)] bg-[var(--cosmos-glass-strong)] sm:bg-[var(--cosmos-glass)] backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.72)] p-2.5 sm:px-4 sm:py-3 flex flex-col gap-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 lg:gap-3.5">
          {/* Row 1 (Mobile) / Left Section (Desktop): 3 Mini Pedestals + Mobile Quick Utility */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {([0, 1, 2] as const).map((s) => {
                const idx = pickedIndices[s];
                const card = idx !== undefined ? deck[idx] : null;
                const isOpen = Boolean(card && revealedSlots[s]);
                const isActive = activeSlot === s;
                const isJustLanded = landedSlot === s;
                const frontImg = card?.img
                  ? resolveAssetUrl(`/tarot/cards/${card.img}`)
                  : backImageUrl;

                return (
                  <button
                    key={s}
                    type="button"
                    data-cosmos-pedestal={s}
                    disabled={!card}
                    onClick={() => card && onActivateSlot(s)}
                    aria-label={
                      !card
                        ? `${positions[s]} (${language === 'en' ? 'empty' : 'trống'})`
                        : isOpen
                        ? `${positions[s]}: ${card.name}`
                        : `${positions[s]} — ${language === 'en' ? 'Flip' : 'Lật mở'}`
                    }
                    className={`cosmos-pedestal relative w-[36px] h-[62px] sm:w-[50px] sm:h-[86px] rounded-lg sm:rounded-xl grid place-items-center transition-all cursor-pointer disabled:cursor-default disabled:opacity-75 ${
                      card
                        ? 'border border-[var(--cosmos-line-accent)] bg-transparent'
                        : 'border border-dashed border-[var(--cosmos-line-accent)] bg-[rgba(212,175,90,0.05)]'
                    } ${isOpen ? 'is-open' : ''} ${
                      isActive
                        ? 'ring-2 ring-[var(--cosmos-accent)] shadow-[0_0_18px_rgba(212,175,90,0.45)]'
                        : ''
                    } ${isJustLanded ? 'just-landed' : ''}`}
                    style={{ perspective: '700px' }}
                  >
                    {!card ? (
                      <span className="font-serif text-sm sm:text-base font-semibold text-[var(--cosmos-muted)]">
                        {romanLabels[s]}
                      </span>
                    ) : (
                      <span className="cosmos-pedestal-flip">
                        <span className="cosmos-pedestal-face">
                          <img src={backImageUrl} alt="" className="w-full h-full object-cover block" />
                        </span>
                        <span className="cosmos-pedestal-face front">
                          <img src={frontImg} alt={card.name} className="w-full h-full object-cover block" />
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mobile right cluster: Topic + Shuffle + BYOK */}
            <div className="flex lg:hidden items-center gap-1.5 min-w-0">
              <TopicListbox
                value={selectedField}
                options={topicOptions}
                ariaLabel={language === 'en' ? 'Select reading topic' : 'Chọn chủ đề trải bài'}
                onChange={onSelectField}
              />

              <button
                type="button"
                disabled={isShuffling || !isDeckReady}
                onPointerDown={onShuffleHoldStart}
                onPointerUp={onShuffleHoldEnd}
                onPointerCancel={onShuffleHoldEnd}
                onClick={onShuffleTap}
                aria-label={language === 'en' ? 'Shuffle deck' : 'Xáo lại bài'}
                className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] text-[var(--cosmos-ink)] hover:border-[var(--cosmos-accent)] hover:text-[var(--cosmos-accent)] flex items-center justify-center cursor-pointer disabled:opacity-50 shrink-0"
              >
                {pickedCount === 3 ? (
                  <RotateCcw className={`w-4 h-4 ${isShuffling ? 'animate-spin' : ''}`} />
                ) : (
                  <Shuffle className={`w-4 h-4 ${isShuffling ? 'animate-spin' : ''}`} />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleByokPanel}
                aria-expanded={showByokPanel}
                aria-label={language === 'en' ? 'Personal API Key' : 'Key cá nhân'}
                className={`min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center cursor-pointer shrink-0 ${
                  keyMode === 'custom'
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400'
                    : 'border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] text-[var(--cosmos-ink)] hover:border-[var(--cosmos-accent)]'
                }`}
              >
                <Key className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Row 2 (Mobile) / Right Section (Desktop): Topic + Question Input + Actions */}
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <div className="hidden lg:block shrink-0">
              <TopicListbox
                value={selectedField}
                options={topicOptions}
                prefixLabel={language === 'en' ? 'Topic' : 'Chủ đề'}
                ariaLabel={language === 'en' ? 'Select reading topic' : 'Chọn chủ đề trải bài'}
                onChange={onSelectField}
              />
            </div>

            <div className="flex-1 min-w-0 relative">
              <input
                type="text"
                value={context}
                maxLength={MAX_QUESTION_LENGTH}
                onChange={(e) => onContextChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (!isShuffling && isDeckReady) {
                      onMainActionClick();
                    }
                  }
                }}
                placeholder={
                  language === 'en'
                    ? 'Ask your question...'
                    : 'Nhập câu hỏi của bạn...'
                }
                aria-label={language === 'en' ? 'Reading question' : 'Câu hỏi trải bài'}
                aria-invalid={isQuestionInvalid}
                className={`w-full min-w-0 min-h-[44px] rounded-xl sm:rounded-2xl border bg-[var(--cosmos-input-bg)] text-[var(--cosmos-ink)] placeholder:text-[var(--cosmos-muted)] px-3.5 ${
                  context.length >= 400 ? 'pr-14' : ''
                } text-sm outline-none transition-colors ${
                  isQuestionInvalid
                    ? 'border-rose-500/80 focus:border-rose-400'
                    : 'border-[var(--cosmos-line)] focus:border-[var(--cosmos-accent)]'
                }`}
              />
              {context.length >= 400 && (
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[var(--cosmos-muted)]">
                  {context.length}/{MAX_QUESTION_LENGTH}
                </span>
              )}
            </div>

            {/* Desktop Shuffle & BYOK buttons */}
            <button
              type="button"
              disabled={isShuffling || !isDeckReady}
              onPointerDown={onShuffleHoldStart}
              onPointerUp={onShuffleHoldEnd}
              onPointerCancel={onShuffleHoldEnd}
              onClick={onShuffleTap}
              aria-label={
                pickedCount === 3
                  ? language === 'en'
                    ? 'Reshuffle 78 cards'
                    : 'Xáo lại 78 lá'
                  : language === 'en'
                  ? 'Shuffle deck (Tap or hold)'
                  : 'Xáo bài (Chạm hoặc nhấn giữ)'
              }
              title={
                pickedCount === 3
                  ? language === 'en'
                    ? 'Reshuffle and pick again'
                    : 'Xáo lại để chọn bài mới'
                  : language === 'en'
                  ? 'Tap to shuffle or press & hold'
                  : 'Chạm để xáo hoặc nhấn giữ để truyền trực giác'
              }
              className="hidden lg:flex min-w-[44px] min-h-[44px] px-3 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] hover:border-[var(--cosmos-accent)] text-[var(--cosmos-ink)] hover:text-[var(--cosmos-accent)] items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 shrink-0"
            >
              {pickedCount === 3 ? (
                <>
                  <RotateCcw className={`w-4 h-4 ${isShuffling ? 'animate-spin' : ''}`} />
                  <span>{language === 'en' ? 'Reshuffle' : 'Xáo lại'}</span>
                </>
              ) : (
                <Shuffle className={`w-4 h-4 ${isShuffling ? 'animate-spin' : ''}`} />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleByokPanel}
              aria-expanded={showByokPanel}
              aria-label={language === 'en' ? 'Energy source & Personal API key' : 'Nguồn năng lượng / Key cá nhân'}
              title={language === 'en' ? 'Energy Source / Personal Key (BYOK)' : 'Nguồn năng lượng / Key cá nhân (Miễn phí)'}
              className={`hidden lg:flex min-w-[44px] min-h-[44px] rounded-xl border items-center justify-center cursor-pointer transition-colors shrink-0 ${
                keyMode === 'custom'
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400'
                  : 'border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] text-[var(--cosmos-ink)] hover:border-[var(--cosmos-accent)] hover:text-[var(--cosmos-accent)]'
              }`}
            >
              <Key className="w-4 h-4" />
            </button>

            {/* Primary CTA — Always clear and actionable */}
            <button
              type="button"
              disabled={!isDeckReady || isShuffling}
              onClick={onMainActionClick}
              data-testid="cosmos-main-cta"
              className="min-h-[44px] px-3.5 sm:px-5 rounded-xl border border-[var(--cosmos-line-accent)] bg-[var(--cosmos-accent)] text-[var(--cosmos-accent-ink)] font-bold text-xs sm:text-sm tracking-wide whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed shrink-0 shadow-lg"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{mainCtaLabel}</span>
            </button>
          </div>
        </div>

        {/* Inline Sensitive Keyword / Length Guard Warning */}
        {isQuestionInvalid && questionValidation.message && (
          <div
            role="alert"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300 text-xs"
          >
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{questionValidation.message}</span>
          </div>
        )}

        {/* Collapsible BYOK Energy Source Drawer */}
        {showByokPanel && (
          <div className="pt-2.5 border-t border-[var(--cosmos-line)] space-y-2.5 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cosmos-accent)]">
                {language === 'en' ? 'Energy Source' : 'Nguồn năng lượng'}
              </span>
              <div className="flex p-1 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] gap-1">
                <button
                  type="button"
                  onClick={() => onKeyModeChange('system')}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    keyMode === 'system'
                      ? 'bg-[var(--cosmos-accent)] text-[var(--cosmos-accent-ink)]'
                      : 'text-[var(--cosmos-muted)] hover:text-[var(--cosmos-ink)]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'Tarot Talk Tokens' : 'Năng Lượng Tarot Talk'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onKeyModeChange('custom')}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    keyMode === 'custom'
                      ? 'bg-emerald-600 text-white'
                      : 'text-[var(--cosmos-muted)] hover:text-[var(--cosmos-ink)]'
                  }`}
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'Personal Key (Free)' : 'Key Cá Nhân (Miễn phí)'}</span>
                </button>
              </div>
            </div>

            {keyMode === 'system' ? (
              <div className="text-xs text-[var(--cosmos-muted)] flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--cosmos-input-bg)] border border-[var(--cosmos-line)]">
                <ShieldCheck className="w-4 h-4 text-[var(--cosmos-accent)] shrink-0" />
                <span>
                  {language === 'en'
                    ? 'Uses your account token balance with optimal coordinated AI.'
                    : 'Sử dụng số dư token tài khoản của bạn. Hệ thống tự động điều phối AI tối ưu nhất.'}
                </span>
              </div>
            ) : (
              <div className="grid sm:grid-cols-3 gap-2.5">
                <TopicListbox
                  value={customProvider}
                  options={providerOptions}
                  ariaLabel={language === 'en' ? 'AI Provider' : 'Nhà cung cấp AI'}
                  onChange={onProviderChange}
                />
                <div className="sm:col-span-2 relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={customApiKey}
                    onChange={(e) => onApiKeyChange(e.target.value)}
                    placeholder={
                      customProvider === 'gemini'
                        ? 'Gemini API Key (AIzaSy...)'
                        : customProvider === 'deepseek'
                        ? 'DeepSeek API Key (sk-...)'
                        : 'OpenAI API Key (sk-...)'
                    }
                    className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] text-[var(--cosmos-ink)] placeholder:text-[var(--cosmos-muted)] text-xs font-mono outline-none focus:border-[var(--cosmos-accent)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey((prev) => !prev)}
                    aria-label={showApiKey ? 'Hide key' : 'Show key'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-[var(--cosmos-muted)] hover:text-[var(--cosmos-ink)] cursor-pointer"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PedestalDock;
