import React, { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { Bot, MessageSquareQuote, Send, Sparkles, User as UserIcon } from 'lucide-react-native';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { ApiError, mobileApi } from '../../services/api';
import { ByokProvider } from '../../types';
import { triggerErrorHaptic, triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../../utils/haptics';
import { cleanAiResponse } from '../../utils/tarotParser';

interface FollowupItem {
  id: string;
  question: string;
  answer: string;
  tokensCharged?: number;
}

interface FollowupChatProps {
  originalQuestion: string;
  originalAnswer: string;
  cards: string[];
  field: string;
  userTokenBalance: number;
  onBalanceUpdated: (newBalance: number) => void;
  customApiKey?: string;
  customKeyType?: ByokProvider;
}

const SUGGESTIONS_VI = [
  'Tôi nên bắt đầu bằng hành động cụ thể nào trong 7 ngày tới?',
  'Dấu hiệu nào cho thấy tôi đang đi đúng hướng?',
  'Làm sao để hóa giải nỗi sợ và sự do dự bên trong?',
];

const SUGGESTIONS_EN = [
  'What concrete step should I take over the next 7 days?',
  'What real-life signs confirm I am on the right path?',
  'How can I release lingering fear and hesitation?',
];

export const FollowupChat: React.FC<FollowupChatProps> = ({
  originalQuestion,
  originalAnswer,
  cards,
  field,
  userTokenBalance,
  onBalanceUpdated,
  customApiKey,
  customKeyType,
}) => {
  const { colors } = useTheme();
  const { language, t } = useLanguage();
  const isEn = language === 'en';

  const [messages, setMessages] = useState<FollowupItem[]>([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const suggestions = isEn ? SUGGESTIONS_EN : SUGGESTIONS_VI;

  const markdownStyles = useMemo(
    () => ({
      body: { color: colors.textPrimary, fontSize: 14, lineHeight: 22 },
      strong: { color: colors.accentGold, fontWeight: '700' as const },
      heading3: { color: colors.accentGold, fontSize: 15, fontWeight: '700' as const, marginTop: 8 },
      bullet_list: { marginVertical: 4 },
    }),
    [colors]
  );

  const handleSend = async (questionText: string) => {
    const cleanQ = questionText.trim();
    if (!cleanQ || isLoading) return;

    setErrorMsg(null);
    if (!customApiKey && userTokenBalance <= 0) {
      triggerErrorHaptic();
      setErrorMsg(t('errNoTokens'));
      return;
    }

    setIsLoading(true);
    setInputQuestion('');
    triggerMediumHaptic();

    try {
      const res = await mobileApi.sendFollowup({
        original_question: originalQuestion,
        original_answer: originalAnswer,
        cards,
        field,
        followup_question: cleanQ,
        language,
        custom_key_type: customApiKey ? customKeyType : undefined,
        custom_api_key: customApiKey || undefined,
      });

      const cleanAnswer = cleanAiResponse(res.answer);
      setMessages((prev) => [
        ...prev,
        {
          id: `fu-${Date.now()}`,
          question: cleanQ,
          answer: cleanAnswer,
          tokensCharged: res.tokens_charged,
        },
      ]);

      if (res.user_token_balance !== undefined) {
        onBalanceUpdated(res.user_token_balance);
      }
      triggerSuccessHaptic();
    } catch (err: any) {
      triggerErrorHaptic();
      const msg = err instanceof ApiError ? err.detail : t('errNetwork');
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
      <View style={styles.headerRow}>
        <View style={[styles.iconBadge, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.borderAccent }]}>
          <MessageSquareQuote size={18} color={colors.accentGold} />
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('followupTitle')}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('followupSubtitle')}</Text>
        </View>
      </View>

      {/* Suggestion Chips */}
      <View style={styles.chipsWrap}>
        {suggestions.map((s, idx) => (
          <TouchableOpacity
            key={idx}
            disabled={isLoading}
            onPress={() => {
              triggerLightHaptic();
              handleSend(s);
            }}
            style={[styles.chipBtn, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}
          >
            <Sparkles size={12} color={colors.accentGold} />
            <Text style={[styles.chipText, { color: colors.textSecondary }]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Messages Thread */}
      {messages.length > 0 && (
        <View style={styles.threadWrap}>
          {messages.map((item) => (
            <View key={item.id} style={styles.exchangeBlock}>
              {/* Seeker Bubble */}
              <View style={styles.userRow}>
                <View style={[styles.userBubble, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.accentPurple }]}>
                  <Text style={[styles.userText, { color: colors.textPrimary }]}>{item.question}</Text>
                </View>
                <View style={[styles.miniAvatar, { backgroundColor: colors.accentPurple }]}>
                  <UserIcon size={12} color="#ffffff" />
                </View>
              </View>

              {/* Oracle Bubble */}
              <View style={styles.aiRow}>
                <View style={[styles.miniAvatar, { backgroundColor: colors.accentGold }]}>
                  <Bot size={13} color="#ffffff" />
                </View>
                <View style={[styles.aiBubble, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                  <Markdown style={markdownStyles}>{item.answer}</Markdown>
                  {item.tokensCharged !== undefined && item.tokensCharged > 0 && (
                    <Text style={[styles.chargedNote, { color: colors.textMuted }]}>
                      -{item.tokensCharged.toFixed(2)} {t('tokens')}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {errorMsg && (
        <View style={[styles.errBox, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}>
          <Text style={[styles.errText, { color: colors.danger }]}>{errorMsg}</Text>
        </View>
      )}

      {/* Input Row */}
      <View style={styles.inputRow}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.bgInput,
              borderColor: colors.borderSubtle,
              color: colors.textPrimary,
            },
          ]}
          value={inputQuestion}
          onChangeText={setInputQuestion}
          placeholder={t('followupPlaceholder')}
          placeholderTextColor={colors.textMuted}
          editable={!isLoading}
          returnKeyType="send"
          onSubmitEditing={() => handleSend(inputQuestion)}
        />
        <TouchableOpacity
          disabled={isLoading || !inputQuestion.trim()}
          onPress={() => handleSend(inputQuestion)}
          style={[
            styles.sendBtn,
            {
              backgroundColor: inputQuestion.trim() ? colors.accentPurple : colors.bgInput,
              borderColor: colors.borderSubtle,
            },
          ]}
          accessibilityLabel="Send follow-up"
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={colors.accentGold} />
          ) : (
            <Send size={18} color={inputQuestion.trim() ? '#ffffff' : colors.textMuted} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: { flex: 1 },
  title: { fontSize: 14, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 2 },
  chipsWrap: {
    gap: 8,
  },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  threadWrap: {
    gap: 14,
  },
  exchangeBlock: {
    gap: 10,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    gap: 8,
  },
  userBubble: {
    maxWidth: '82%',
    borderRadius: 16,
    borderTopRightRadius: 4,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  userText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  aiBubble: {
    flex: 1,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  miniAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  chargedNote: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'right',
    marginTop: 6,
  },
  errBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
  },
  errText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

