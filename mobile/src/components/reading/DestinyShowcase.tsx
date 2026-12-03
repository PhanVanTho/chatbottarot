import React, { useMemo, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { BookOpen, CheckCircle2, Compass, Layers, RotateCcw, Share2, Sparkles } from 'lucide-react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { resolveCardImage } from '../../services/api';
import { ByokProvider, TarotCardData } from '../../types';
import { triggerLightHaptic, triggerMediumHaptic } from '../../utils/haptics';
import { getCardElementInfo, parseTarotReading } from '../../utils/tarotParser';
import { StoryCardModal, StoryCardSlot } from '../story/StoryCardModal';
import { ElementalBalanceChart } from './ElementalBalanceChart';
import { FollowupChat } from './FollowupChat';

interface DestinyShowcaseProps {
  rawAnswer: string;
  deck: TarotCardData[];
  selectedCards: TarotCardData[];
  field: string;
  question: string;
  tokensCharged: number;
  isByok?: boolean;
  userTokenBalance: number;
  onBalanceUpdated: (newBalance: number) => void;
  customApiKey?: string;
  customKeyType?: ByokProvider;
  onNewReading: () => void;
}

type ReadMode = 'cards' | 'full';

export const DestinyShowcase: React.FC<DestinyShowcaseProps> = ({
  rawAnswer,
  deck,
  selectedCards,
  field,
  question,
  tokensCharged,
  isByok,
  userTokenBalance,
  onBalanceUpdated,
  customApiKey,
  customKeyType,
  onNewReading,
}) => {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { language, t } = useLanguage();
  const [readMode, setReadMode] = useState<ReadMode>('cards');
  const [storyVisible, setStoryVisible] = useState<boolean>(false);

  const parsed = useMemo(() => parseTarotReading(rawAnswer, deck, language), [rawAnswer, deck, language]);
  const positionLabels = [t('slotPast'), t('slotPresent'), t('slotFuture')];
  const cardNames = selectedCards.map((c) => c.name);

  const storyCards: StoryCardSlot[] = useMemo(
    () =>
      selectedCards.map((card, idx) => ({
        name: card.name,
        img: card.img,
        position: positionLabels[idx] || `#${idx + 1}`,
      })),
    [positionLabels, selectedCards]
  );

  const elementalSummary = useMemo(() => {
    const counts = new Map<string, number>();
    selectedCards.forEach((c) => {
      const info = getCardElementInfo(c, language);
      const shortLabel = info.label.split(' ')[0];
      counts.set(shortLabel, (counts.get(shortLabel) || 0) + 1);
    });
    const total = Math.max(1, selectedCards.length);
    return Array.from(counts.entries())
      .map(([name, count]) => `${name} ${Math.round((count / total) * 100)}%`)
      .join(' • ');
  }, [language, selectedCards]);

  const mdStyles = useMemo(
    () => ({
      body: { color: colors.textPrimary, fontSize: 15, lineHeight: 24 },
      heading2: {
        color: colors.accentGold,
        fontSize: 18,
        fontWeight: '700' as const,
        marginTop: 14,
        marginBottom: 6,
      },
      heading3: {
        color: colors.accentPurple,
        fontSize: 16,
        fontWeight: '700' as const,
        marginTop: 12,
        marginBottom: 4,
      },
      strong: { color: colors.accentGold, fontWeight: '700' as const },
      bullet_list: { marginVertical: 4 },
      ordered_list: { marginVertical: 4 },
    }),
    [colors]
  );

  return (
    <View style={styles.container}>
      {/* Tag + Header Summary */}
      <View style={styles.topRow}>
        <View style={[styles.tagPill, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.borderAccent }]}>
          <Sparkles size={13} color={colors.accentGold} />
          <Text style={[styles.tagText, { color: colors.accentGold }]}>{t('destinyTag')}</Text>
        </View>
        <Text style={[styles.costBadge, { color: colors.textMuted }]}>
          {isByok ? 'BYOK Free' : `-${tokensCharged.toFixed(2)} ${t('tokens')}`}
        </Text>
      </View>

      {/* Thanh 3 Lá Bài Tổng Quan */}
      {selectedCards.length > 0 && (
        <View style={[styles.cardsStrip, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
          {selectedCards.map((card, idx) => {
            const element = getCardElementInfo(card, language);
            const keywords = (card.keywords || []).slice(0, 2);

            return (
              <View key={`${card.name}-${idx}`} style={styles.cardCol}>
                <Text style={[styles.posLabel, { color: colors.accentGold }]} numberOfLines={1}>
                  {positionLabels[idx] || `#${idx + 1}`}
                </Text>
                <View style={[styles.cardFrame, { borderColor: colors.borderAccent }]}>
                  <Image
                    source={{ uri: resolveCardImage(card.img) }}
                    style={styles.cardImg}
                    resizeMode="cover"
                  />
                </View>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                  {card.name}
                </Text>
                <View style={[styles.elPill, { backgroundColor: element.bg }]}>
                  <Text style={[styles.elText, { color: element.color }]} numberOfLines={1}>
                    {element.label.split(' ')[0]}
                  </Text>
                </View>
                {keywords.length > 0 && (
                  <Text style={[styles.keywordText, { color: colors.textMuted }]} numberOfLines={2}>
                    {keywords.join(' • ')}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* Hộp Thông Điệp Vũ Trụ (5s Takeaway) */}
      {Boolean(parsed.cosmicTakeaway) && (
        <View
          style={[
            styles.takeawayBox,
            { backgroundColor: colors.accentGoldSoft, borderColor: colors.accentGold },
          ]}
        >
          <View style={styles.takeawayHeader}>
            <Compass size={16} color={colors.accentGold} />
            <Text style={[styles.takeawayTitle, { color: colors.accentGold }]}>
              {t('cosmicTakeawayTitle')}
            </Text>
          </View>
          <Text style={[styles.takeawayBody, { color: colors.textPrimary }]}>{parsed.cosmicTakeaway}</Text>
        </View>
      )}

      {/* Bộ chuyển chế độ đọc: Theo Thẻ | Toàn Văn */}
      {parsed.isStructured && (
        <View style={[styles.modeSwitch, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
          <TouchableOpacity
            onPress={() => {
              triggerLightHaptic();
              setReadMode('cards');
            }}
            style={[
              styles.modeBtn,
              readMode === 'cards' && { backgroundColor: colors.accentPurple },
            ]}
          >
            <Layers size={15} color={readMode === 'cards' ? '#ffffff' : colors.textSecondary} />
            <Text style={[styles.modeText, { color: readMode === 'cards' ? '#ffffff' : colors.textSecondary }]}>
              {t('readModeCards')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              triggerLightHaptic();
              setReadMode('full');
            }}
            style={[
              styles.modeBtn,
              readMode === 'full' && { backgroundColor: colors.accentPurple },
            ]}
          >
            <BookOpen size={15} color={readMode === 'full' ? '#ffffff' : colors.textSecondary} />
            <Text style={[styles.modeText, { color: readMode === 'full' ? '#ffffff' : colors.textSecondary }]}>
              {t('readModeFull')}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Nội Dung Luận Giải */}
      {readMode === 'full' || !parsed.isStructured ? (
        <View style={[styles.readingCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
          <Markdown style={mdStyles}>{parsed.cleanedMarkdown}</Markdown>
        </View>
      ) : (
        <View style={styles.structuredWrap}>
          {/* Tổng quan năng lượng */}
          {Boolean(parsed.overview) && (
            <View style={[styles.readingCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
              <Text style={[styles.sectionHeading, { color: colors.accentGold }]}>✦ {t('overviewTitle')}</Text>
              <Markdown style={mdStyles}>{parsed.overview}</Markdown>
            </View>
          )}

          {/* Luận giải từng lá */}
          {parsed.cards.map((c, idx) => (
            <View
              key={`${c.cardName}-${idx}`}
              style={[styles.readingCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}
            >
              <Text style={[styles.cardStepBadge, { color: colors.accentPurple }]}>{c.positionLabel}</Text>
              <Text style={[styles.cardSectionName, { color: colors.accentGold }]}>{c.cardName}</Text>
              <Markdown style={mdStyles}>{c.body}</Markdown>
            </View>
          ))}

          {/* Lời khuyên & Hành động */}
          {(Boolean(parsed.adviceNarrative) || parsed.actionItems.length > 0 || Boolean(parsed.conclusion)) && (
            <View style={[styles.readingCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
              <Text style={[styles.sectionHeading, { color: colors.accentGold }]}>✦ {t('adviceTitle')}</Text>
              {Boolean(parsed.adviceNarrative) && <Markdown style={mdStyles}>{parsed.adviceNarrative}</Markdown>}

              {parsed.actionItems.map((act, aIdx) => (
                <View
                  key={aIdx}
                  style={[styles.actionRow, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}
                >
                  <CheckCircle2 size={16} color={colors.success} style={{ marginTop: 2 }} />
                  <View style={styles.actionTextWrap}>
                    <Text style={[styles.actionTitle, { color: colors.textPrimary }]}>{act.title}</Text>
                    {Boolean(act.description) && (
                      <Text style={[styles.actionDesc, { color: colors.textSecondary }]}>{act.description}</Text>
                    )}
                  </View>
                </View>
              ))}

              {Boolean(parsed.conclusion) && (
                <View style={{ marginTop: 8 }}>
                  <Markdown style={mdStyles}>{parsed.conclusion}</Markdown>
                </View>
              )}
            </View>
          )}
        </View>
      )}

      {/* Biểu đồ Cân Bằng 4 Nguyên Tố */}
      <ElementalBalanceChart cards={cardNames} />

      {/* Đối Thoại Sâu Follow-up */}
      <FollowupChat
        originalQuestion={question}
        originalAnswer={parsed.cleanedMarkdown}
        cards={cardNames}
        field={field}
        userTokenBalance={userTokenBalance}
        onBalanceUpdated={onBalanceUpdated}
        customApiKey={customApiKey}
        customKeyType={customKeyType}
      />

      {/* Nút Xuất Thẻ Story 9:16 (Chế độ 3 lá) */}
      {selectedCards.length > 0 && (
        <TouchableOpacity
          onPress={() => {
            triggerMediumHaptic();
            setStoryVisible(true);
          }}
          activeOpacity={0.85}
          style={[styles.storyExportBtn, { backgroundColor: colors.accentGoldSoft, borderColor: colors.accentGold }]}
        >
          <Share2 size={17} color={colors.accentGold} />
          <Text style={[styles.newReadingText, { color: colors.accentGold }]}>{t('dailyExportStoryBtn')}</Text>
        </TouchableOpacity>
      )}

      {/* Nút Bắt Đầu Trải Bài Mới */}
      <TouchableOpacity
        onPress={() => {
          triggerMediumHaptic();
          onNewReading();
        }}
        activeOpacity={0.85}
        style={[styles.newReadingBtn, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.accentPurple }]}
      >
        <RotateCcw size={17} color={colors.accentPurple} />
        <Text style={[styles.newReadingText, { color: colors.textPrimary }]}>{t('newReadingBtn')}</Text>
      </TouchableOpacity>

      {/* Modal Xuất Thẻ Story 9:16 Adaptive (3 lá) */}
      <StoryCardModal
        visible={storyVisible}
        onClose={() => setStoryVisible(false)}
        cards={storyCards}
        field={field}
        takeaway={parsed.cosmicTakeaway}
        elementalSummary={elementalSummary}
        seekerName={user?.full_name || user?.username}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingBottom: 24,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  costBadge: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardsStrip: {
    flexDirection: 'row',
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  cardCol: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  posLabel: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  cardFrame: {
    width: '100%',
    aspectRatio: 0.62,
    borderRadius: 10,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  cardImg: {
    width: '100%',
    height: '100%',
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  elPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  elText: {
    fontSize: 10,
    fontWeight: '700',
  },
  keywordText: {
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 13,
  },
  takeawayBox: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 15,
    gap: 8,
  },
  takeawayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  takeawayTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  takeawayBody: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 21,
  },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
  },
  modeBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  structuredWrap: {
    gap: 14,
  },
  readingCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  cardStepBadge: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  cardSectionName: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 8,
  },
  actionTextWrap: {
    flex: 1,
    gap: 2,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  actionDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  storyExportBtn: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  newReadingBtn: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  newReadingText: {
    fontSize: 15,
    fontWeight: '800',
  },
});

