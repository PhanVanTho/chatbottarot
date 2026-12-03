import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  Calendar,
  ChevronRight,
  History as HistoryIcon,
  MessageSquarePlus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import { CosmicHeader } from '../components/CosmicHeader';
import { AmbientCardBackdrop } from '../components/AmbientCardBackdrop';
import { HistoryDetailModal } from '../components/history/HistoryDetailModal';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { TABLET_CONTENT_MAX_WIDTH, useSerifFontStyle } from '../theme/colors';
import { mobileApi, resolveCardImage } from '../services/api';
import { ChatHistoryRawMessage, HistoryReadingSession, RootTabParamList, TarotCardData } from '../types';
import { triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../utils/haptics';
import { normalizeVietnameseNFC } from '../utils/i18n';
import { cleanAiResponse, matchCardFromDeck } from '../utils/tarotParser';

type CategoryKey = 'all' | 'tinh_cam' | 'su_nghiep' | 'tai_chinh' | 'hoc_tap' | 'tam_ly';

const CATEGORY_DEFS: Array<{
  key: Exclude<CategoryKey, 'all'>;
  keywords: string[];
}> = [
  { key: 'tinh_cam', keywords: ['tình cảm', 'tinh cam', 'love', 'relationships'] },
  { key: 'su_nghiep', keywords: ['sự nghiệp', 'su nghiep', 'career', 'purpose', 'work', 'công việc'] },
  { key: 'tai_chinh', keywords: ['tài chính', 'tai chinh', 'finance', 'wealth', 'money'] },
  { key: 'hoc_tap', keywords: ['học tập', 'hoc tap', 'study', 'studies', 'growth', 'education'] },
  { key: 'tam_ly', keywords: ['tâm lý', 'tam ly', 'psychology', 'mind', 'soul', 'healing', 'chữa lành'] },
];

const normalizeCategory = (fieldStr?: string): CategoryKey | 'other' => {
  if (!fieldStr) return 'other';
  const lower = fieldStr.toLowerCase().trim();
  for (const cat of CATEGORY_DEFS) {
    if (cat.keywords.some((kw) => lower.includes(kw))) {
      return cat.key;
    }
  }
  return 'other';
};

const parseSessionFromLogs = (
  qLog: ChatHistoryRawMessage | undefined,
  aLog: ChatHistoryRawMessage | undefined
): HistoryReadingSession => {
  const questionText = normalizeVietnameseNFC(qLog?.content || '');
  const answerText = cleanAiResponse(aLog?.content || '');
  const createdAt = qLog?.timestamp || aLog?.timestamp || '';
  const isFollowup = questionText.includes('[Follow-up]');

  let cards: string[] = [];
  let field = '';
  let context = '';

  const cardsMatch = questionText.match(/(?:Cards|Lá bài)\s*:\s*([^|]+)/i);
  if (cardsMatch) {
    cards = cardsMatch[1]
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
  }

  const domainMatch = questionText.match(/(?:Domain|Lĩnh vực)\s*:\s*([^|]+)/i);
  if (domainMatch) {
    field = domainMatch[1].trim();
  }

  if (isFollowup) {
    const fuMatch = questionText.match(/\[Follow-up\](?::|\s*)(.*)$/i);
    context = fuMatch?.[1]?.trim() || questionText.replace(/\[Follow-up\]/gi, '').trim();
  } else {
    const contextMatch = questionText.match(/(?:Context|Bối cảnh)\s*:\s*(.*)$/i);
    context = contextMatch ? contextMatch[1].trim() : !cardsMatch ? questionText : '';
  }

  if (cards.length === 0 && !isFollowup && answerText) {
    const cardRegex = /###\s*(?:(?:Card|Lá bài)\s*\d*[:\-]?\s*|\d+[.)]\s*)?([^\n]+)/gi;
    let m: RegExpExecArray | null;
    while ((m = cardRegex.exec(answerText)) !== null) {
      const raw = m[1].replace(/^(?:Card|Lá bài)\s*\d*[:\-]?\s*/i, '').trim();
      if (raw) cards.push(raw);
      if (cards.length >= 3) break;
    }
  }

  return {
    id: qLog?.id?.replace(/^q-/, '') || aLog?.id?.replace(/^a-/, '') || String(Date.now()),
    question: questionText,
    answer: answerText,
    cards,
    field: field || (isFollowup ? 'Hỏi thêm' : 'Tarot Reading'),
    context: context || questionText,
    tokens_charged: aLog?.tokens_charged,
    created_at: createdAt,
    isFollowup,
  };
};

const formatHistoryTime = (raw?: string): string => {
  if (!raw) return '';
  const parsed = new Date(raw.includes('T') ? raw : raw.replace(' ', 'T') + 'Z');
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const HistoryScreen: React.FC = () => {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const { colors } = useTheme();
  const serifStyle = useSerifFontStyle();
  const { t } = useLanguage();

  const [sessions, setSessions] = useState<HistoryReadingSession[]>([]);
  const [deck, setDeck] = useState<TarotCardData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCat, setSelectedCat] = useState<CategoryKey>('all');
  const [activeSession, setActiveSession] = useState<HistoryReadingSession | null>(null);

  const loadHistory = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoading(true);
      try {
        const [histRes, deckRes] = await Promise.all([
          mobileApi.getHistory(),
          deck.length > 0 ? Promise.resolve({ cards: deck }) : mobileApi.getDeck(),
        ]);

        if (deckRes.cards?.length) {
          setDeck(deckRes.cards);
        }

        const rawList = histRes.history || [];
        const parsedSessions: HistoryReadingSession[] = [];

        for (let i = 0; i < rawList.length; i++) {
          const item = rawList[i];
          if (item.role === 'user') {
            const next = rawList[i + 1];
            if (next && next.role === 'assistant') {
              parsedSessions.push(parseSessionFromLogs(item, next));
              i += 1;
            } else {
              parsedSessions.push(parseSessionFromLogs(item, undefined));
            }
          } else if (item.role === 'assistant') {
            parsedSessions.push(parseSessionFromLogs(undefined, item));
          }
        }

        // Mới nhất lên đầu
        setSessions(parsedSessions.reverse());
      } catch {
        // Giữ danh sách hiện tại nếu tạm rớt mạng
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [deck]
  );

  useFocusEffect(
    useCallback(() => {
      loadHistory(sessions.length > 0);
    }, [loadHistory, sessions.length])
  );

  const filterChips = useMemo(
    () => [
      { key: 'all' as const, label: t('historyFilterAll') },
      { key: 'tinh_cam' as const, label: t('domainLove') },
      { key: 'su_nghiep' as const, label: t('domainCareer') },
      { key: 'tai_chinh' as const, label: t('domainFinance') },
      { key: 'hoc_tap' as const, label: t('domainStudy') },
      { key: 'tam_ly' as const, label: t('domainPsychology') },
    ],
    [t]
  );

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (selectedCat !== 'all' && normalizeCategory(s.field) !== selectedCat) {
        return false;
      }
      if (!q) return true;
      return (
        s.context.toLowerCase().includes(q) ||
        s.field.toLowerCase().includes(q) ||
        s.cards.some((c) => c.toLowerCase().includes(q)) ||
        s.answer.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCat, sessions]);

  const handleClearAll = () => {
    if (sessions.length === 0 || isDeleting) return;
    triggerMediumHaptic();
    Alert.alert(t('historyClearConfirmTitle'), t('historyClearConfirmDesc'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('historyClearConfirmAction'),
        style: 'destructive',
        onPress: async () => {
          setIsDeleting(true);
          try {
            await mobileApi.deleteHistory();
            setSessions([]);
            triggerSuccessHaptic();
          } catch (err: any) {
            Alert.alert('Tarot Talk', err?.message || t('errNetwork'));
          } finally {
            setIsDeleting(false);
          }
        },
      },
    ]);
  };

  const renderSessionCard = ({ item }: { item: HistoryReadingSession }) => {
    const matchedThumbs = item.cards.slice(0, 3).map((name) => {
      const found = matchCardFromDeck(name, deck);
      return { name, img: found?.img || '' };
    });

    return (
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={() => {
          triggerLightHaptic();
          setActiveSession(item);
        }}
        style={[styles.sessionCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}
      >
        <View style={styles.sessionTopRow}>
          <View style={styles.timeWrap}>
            <Calendar size={12} color={colors.accentGold} />
            <Text style={[styles.timeText, { color: colors.textMuted }]}>
              {formatHistoryTime(item.created_at)}
            </Text>
          </View>

          <View style={styles.badgesRight}>
            <View style={[styles.fieldPill, { backgroundColor: colors.accentPurpleSoft }]}>
              <Text style={[styles.fieldPillText, { color: colors.accentPurple }]} numberOfLines={1}>
                {item.isFollowup ? t('historyFilterFollowup') : item.field}
              </Text>
            </View>
            {typeof item.tokens_charged === 'number' && (
              <Text style={[styles.costText, { color: colors.accentGold }]}>
                {item.tokens_charged > 0 ? `-${item.tokens_charged.toFixed(2)}` : 'Free'}
              </Text>
            )}
          </View>
        </View>

        {matchedThumbs.length > 0 ? (
          <View style={styles.thumbsRow}>
            {matchedThumbs.map((card, idx) => (
              <View
                key={`${card.name}-${idx}`}
                style={[styles.thumbItem, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}
              >
                <Image
                  source={{ uri: resolveCardImage(card.img) }}
                  style={styles.thumbImg}
                  resizeMode="cover"
                />
                <Text style={[styles.thumbName, { color: colors.textPrimary }]} numberOfLines={1}>
                  {normalizeVietnameseNFC(card.name)}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={[styles.followupStrip, { backgroundColor: colors.bgInput }]}>
            <MessageSquarePlus size={14} color={colors.accentPurple} />
            <Text style={[styles.followupStripText, { color: colors.textSecondary }]}>
              {t('historyFollowupBadge')}
            </Text>
          </View>
        )}

        <Text style={[styles.contextPreview, { color: colors.textPrimary }]} numberOfLines={2}>
          {item.context}
        </Text>

        <View style={[styles.sessionFooter, { borderTopColor: colors.borderSubtle }]}>
          <Text style={[styles.viewDetailText, { color: colors.accentGold }]}>
            {t('historyViewDetail')}
          </Text>
          <ChevronRight size={15} color={colors.accentGold} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <AmbientCardBackdrop />
      <CosmicHeader title={t('historyHeaderTitle')} />

      {/* Search & Filter Toolbar */}
      <View style={[styles.toolbar, { borderBottomColor: colors.borderSubtle }]}>
        <View style={styles.toolbarInner}>
          <View style={styles.searchRow}>
          <View style={[styles.searchBox, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
            <Search size={16} color={colors.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder={t('historySearchPlaceholder')}
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {Boolean(searchQuery) && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8}>
                <X size={15} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {sessions.length > 0 && (
            <TouchableOpacity
              onPress={handleClearAll}
              disabled={isDeleting}
              style={[styles.deleteAllBtn, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}
              accessibilityLabel={t('historyClearAllBtn')}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color={colors.danger} />
              ) : (
                <Trash2 size={16} color={colors.danger} />
              )}
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {filterChips.map((chip) => {
            const active = selectedCat === chip.key;
            return (
              <TouchableOpacity
                key={chip.key}
                onPress={() => {
                  triggerLightHaptic();
                  setSelectedCat(chip.key);
                }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.accentPurple : colors.bgCard,
                    borderColor: active ? colors.accentPurple : colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? '#ffffff' : colors.textSecondary },
                  ]}
                >
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.accentGold} />
        </View>
      ) : (
        <FlatList
          data={filteredSessions}
          keyExtractor={(item) => item.id}
          renderItem={renderSessionCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => {
                setIsRefreshing(true);
                loadHistory(true);
              }}
              tintColor={colors.accentGold}
            />
          }
          ListHeaderComponent={
            filteredSessions.length > 0 ? (
              <Text style={[styles.countHeader, { color: colors.textMuted }]}>
                {filteredSessions.length} {t('historySessionsCount')}
              </Text>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={[styles.emptyCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
              <View style={[styles.emptyIconWrap, { backgroundColor: colors.accentPurpleSoft }]}>
                <HistoryIcon size={28} color={colors.accentGold} />
              </View>
              <Text style={[styles.emptyTitle, serifStyle, { color: colors.textPrimary }]}>{t('historyEmptyTitle')}</Text>
              <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>{t('historyEmptyDesc')}</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerLightHaptic();
                  navigation.navigate('Reading');
                }}
                style={[styles.goReadingBtn, { backgroundColor: colors.accentPurple }]}
              >
                <Sparkles size={15} color="#ffffff" />
                <Text style={styles.goReadingText}>{t('historyGoReadingBtn')}</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      <HistoryDetailModal
        visible={Boolean(activeSession)}
        session={activeSession}
        deck={deck}
        onClose={() => setActiveSession(null)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  toolbar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  toolbarInner: {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    gap: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    minHeight: 44,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 8,
  },
  deleteAllBtn: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    minHeight: 34,
    paddingHorizontal: 13,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 32,
    gap: 12,
    flexGrow: 1,
  },
  countHeader: {
    fontSize: 11.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  sessionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  sessionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  badgesRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fieldPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    maxWidth: 120,
  },
  fieldPillText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  costText: {
    fontSize: 11,
    fontWeight: '800',
  },
  thumbsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  thumbItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 5,
    borderRadius: 10,
    borderWidth: 1,
  },
  thumbImg: {
    width: 24,
    height: 38,
    borderRadius: 5,
  },
  thumbName: {
    flex: 1,
    fontSize: 10.5,
    fontWeight: '700',
  },
  followupStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  followupStripText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  contextPreview: {
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '500',
  },
  sessionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  viewDetailText: {
    fontSize: 12,
    fontWeight: '800',
  },
  emptyCard: {
    marginTop: 32,
    borderRadius: 22,
    borderWidth: 1,
    padding: 26,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 280,
  },
  goReadingBtn: {
    marginTop: 6,
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  goReadingText: {
    color: '#ffffff',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
