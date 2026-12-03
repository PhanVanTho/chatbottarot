import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Brain,
  Briefcase,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Eye,
  EyeOff,
  GraduationCap,
  Heart,
  Key,
  Sparkles,
} from 'lucide-react-native';
import { CosmicHeader } from '../components/CosmicHeader';
import { AmbientCardBackdrop } from '../components/AmbientCardBackdrop';
import { CosmicHeroPortal } from '../components/reading/CosmicHeroPortal';
import { DestinyShowcase } from '../components/reading/DestinyShowcase';
import { TarotSpreadView } from '../components/reading/TarotSpreadView';
import { useAudio } from '../contexts/AudioContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { TABLET_CONTENT_MAX_WIDTH, useSerifFontStyle } from '../theme/colors';
import { ApiError, mobileApi, resolveCardImage } from '../services/api';
import { AppStorage } from '../services/storage';
import { ByokProvider, TarotCardData } from '../types';
import { triggerErrorHaptic, triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../utils/haptics';
import { getMobileCardBackdropTheme } from '../utils/tarotBackdrop';

type ReadingPhase = 'hero' | 'shuffling' | 'spread' | 'context' | 'loading' | 'result';

const shuffleArray = <T,>(items: T[]): T[] => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const MysticLoadingState: React.FC<{ cards: TarotCardData[] }> = ({ cards }) => {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [msgIndex, setMsgIndex] = useState(0);
  const rotation = useSharedValue(0);

  const messages = [t('loadingMsg1'), t('loadingMsg2'), t('loadingMsg3'), t('loadingMsg4')];

  useEffect(() => {
    rotation.value = withRepeat(withTiming(360, { duration: 4000, easing: Easing.linear }), -1, false);
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % 4);
    }, 2500);
    return () => clearInterval(timer);
  }, [rotation]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <LinearGradient colors={colors.gradientHero} style={[styles.loadingCard, { borderColor: colors.borderSubtle }]}>
      <View style={styles.loadingOrbitWrap}>
        <Animated.View style={[styles.loadingRing, { borderColor: colors.accentGold }, ringStyle]} />
        <View style={styles.loadingThumbRow}>
          {cards.map((c, idx) => (
            <View
              key={`${c.name}-${idx}`}
              style={[
                styles.loadingThumb,
                { borderColor: colors.accentGold, transform: [{ rotate: `${(idx - 1) * 10}deg` }] },
              ]}
            >
              <Image source={{ uri: resolveCardImage(c.img) }} style={styles.loadingThumbImg} resizeMode="cover" />
            </View>
          ))}
        </View>
      </View>

      <ActivityIndicator size="small" color={colors.accentGold} style={{ marginBottom: 10 }} />
      <Text style={[styles.loadingTitle, { color: colors.accentGold }]}>{t('loadingTitle')}</Text>
      <Text style={[styles.loadingMessage, { color: colors.textSecondary }]}>{messages[msgIndex]}</Text>
    </LinearGradient>
  );
};

export const ReadingScreen: React.FC = () => {
  const { user, updateTokenBalance } = useAuth();
  const { playFlipSfx } = useAudio();
  const { colors, isDark } = useTheme();
  const { language, t } = useLanguage();
  const serifStyle = useSerifFontStyle();

  const [phase, setPhase] = useState<ReadingPhase>('hero');
  const [deck, setDeck] = useState<TarotCardData[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [revealedSlots, setRevealedSlots] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [activeBackdropIndex, setActiveBackdropIndex] = useState<number | null>(null);
  const [field, setField] = useState<string>('Tình cảm');
  const [contextText, setContextText] = useState<string>('');
  const [byokOpen, setByokOpen] = useState(false);
  const [byokProvider, setByokProvider] = useState<ByokProvider>('gemini');
  const [byokKey, setByokKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [readingResult, setReadingResult] = useState<{
    answer: string;
    tokensCharged: number;
    isByok: boolean;
    cards: TarotCardData[];
    question: string;
    field: string;
  } | null>(null);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    mobileApi
      .getDeck()
      .then((res) => {
        if (res.cards && res.cards.length > 0) {
          setDeck(res.cards);
        }
      })
      .catch(() => {});

    AppStorage.getByokConfig().then((cfg) => {
      setByokProvider(cfg.provider);
      setByokKey(cfg.apiKey);
    });
  }, []);

  const ensureDeckLoaded = useCallback(async (): Promise<TarotCardData[]> => {
    if (deck.length > 0) return deck;
    const res = await mobileApi.getDeck();
    const cards = res.cards || [];
    setDeck(cards);
    return cards;
  }, [deck]);

  const startShuffleFlow = useCallback(async () => {
    setErrorMsg(null);
    try {
      const currentDeck = await ensureDeckLoaded();
      const shuffled = shuffleArray(currentDeck);
      setDeck(shuffled);
      setSelectedIndices([]);
      setRevealedSlots([false, false, false]);
      setActiveBackdropIndex(null);
      setPhase('shuffling');

      triggerLightHaptic();
      setTimeout(() => triggerLightHaptic(), 350);
      setTimeout(() => triggerLightHaptic(), 700);
      setTimeout(() => {
        setPhase('spread');
      }, 1200);
    } catch (err: any) {
      triggerErrorHaptic();
      setErrorMsg(err instanceof ApiError ? err.detail : t('errNetwork'));
    }
  }, [ensureDeckLoaded, t]);

  const handleSelectCard = useCallback((index: number) => {
    setSelectedIndices((prev) => {
      if (prev.includes(index) || prev.length >= 3) return prev;
      return [...prev, index];
    });
  }, []);

  const handleDeselectSlot = useCallback((slotPos: number) => {
    setSelectedIndices((prev) => prev.filter((_, idx) => idx !== slotPos));
    setRevealedSlots([false, false, false]);
    setActiveBackdropIndex(null);
  }, []);

  const handlePressSlot = useCallback(
    (slotIdx: number) => {
      const cardIdx = selectedIndices[slotIdx];
      if (cardIdx === undefined || !deck[cardIdx]) return;

      if (!revealedSlots[slotIdx]) {
        triggerMediumHaptic();
        playFlipSfx();
        setRevealedSlots((prev) => {
          const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
          next[slotIdx] = true;
          if (next.every(Boolean)) {
            triggerSuccessHaptic();
          }
          return next;
        });
        setActiveBackdropIndex(slotIdx);
      } else {
        triggerLightHaptic();
        setActiveBackdropIndex(slotIdx);
      }
    },
    [selectedIndices, deck, revealedSlots, playFlipSfx]
  );

  const handleRevealAll = useCallback(() => {
    if (selectedIndices.length < 3) return;
    triggerSuccessHaptic();
    playFlipSfx();
    setRevealedSlots([true, true, true]);
    setActiveBackdropIndex((prev) => (prev !== null ? prev : 2));
  }, [selectedIndices.length, playFlipSfx]);

  const handleSaveByok = (provider: ByokProvider, keyVal: string) => {
    setByokProvider(provider);
    setByokKey(keyVal);
    AppStorage.setByokConfig(provider, keyVal).catch(() => {});
  };

  const domains = [
    { key: 'Tình cảm', label: t('domainLove'), icon: Heart, color: '#fb7185' },
    { key: 'Sự nghiệp', label: t('domainCareer'), icon: Briefcase, color: '#60a5fa' },
    { key: 'Tài chính', label: t('domainFinance'), icon: DollarSign, color: '#fbbf24' },
    { key: 'Học tập', label: t('domainStudy'), icon: GraduationCap, color: '#34d399' },
    { key: 'Tâm lý', label: t('domainPsychology'), icon: Brain, color: '#c084fc' },
  ];

  const handleSubmitReading = async () => {
    setErrorMsg(null);
    const chosenCards = selectedIndices.map((idx) => deck[idx]).filter(Boolean);
    if (chosenCards.length < 3 || !revealedSlots.every(Boolean)) return;

    const cleanKey = byokKey.trim();
    const isByok = Boolean(cleanKey);

    if (!isByok && (user?.token_balance ?? 0) <= 0) {
      triggerErrorHaptic();
      setErrorMsg(t('errNoTokens'));
      return;
    }

    const finalContext =
      contextText.trim() ||
      (language === 'en' ? 'Seeking general spiritual guidance for this moment.' : 'Xin thông điệp dẫn lối tổng quan cho hiện tại.');

    triggerMediumHaptic();
    setPhase('loading');
    scrollRef.current?.scrollTo({ y: 0, animated: true });

    try {
      const res = await mobileApi.sendTarotReading({
        cards: chosenCards.map((c) => c.name),
        field,
        context: finalContext,
        language,
        custom_key_type: isByok ? byokProvider : undefined,
        custom_api_key: isByok ? cleanKey : undefined,
      });

      if (res.user_token_balance !== undefined) {
        updateTokenBalance(res.user_token_balance);
      }

      setReadingResult({
        answer: res.answer,
        tokensCharged: res.tokens_charged,
        isByok: Boolean(res.is_byok ?? isByok),
        cards: chosenCards,
        question: finalContext,
        field,
      });
      triggerSuccessHaptic();
      setPhase('result');
    } catch (err: any) {
      triggerErrorHaptic();
      const msg = err instanceof ApiError ? err.detail : t('errNetwork');
      setErrorMsg(msg);
      setPhase('context');
    }
  };

  const handleNewReading = () => {
    setReadingResult(null);
    setSelectedIndices([]);
    setRevealedSlots([false, false, false]);
    setActiveBackdropIndex(null);
    setContextText('');
    setErrorMsg(null);
    setPhase('hero');
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const selectedCards = selectedIndices.map((idx) => deck[idx]).filter(Boolean);
  const allRevealed = selectedIndices.length === 3 && revealedSlots.every(Boolean);
  const activeBackdropCard =
    phase !== 'hero' &&
    phase !== 'shuffling' &&
    activeBackdropIndex !== null &&
    revealedSlots[activeBackdropIndex] &&
    selectedIndices[activeBackdropIndex] !== undefined
      ? deck[selectedIndices[activeBackdropIndex]] ?? null
      : null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <AmbientCardBackdrop activeCard={activeBackdropCard} isRevealed={Boolean(activeBackdropCard)} />
      <CosmicHeader title={t('tabReading')} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            (phase === 'shuffling' || phase === 'spread') && styles.spreadScrollContent,
          ]}
          scrollEnabled={phase !== 'spread' || selectedIndices.length === 3}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {errorMsg && (
            <View style={[styles.tabletWrap, styles.errorBanner, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}>
              <Text style={[styles.errorText, { color: colors.danger }]}>{errorMsg}</Text>
            </View>
          )}

          {phase === 'hero' && (
            <View style={styles.tabletWrap}>
              <CosmicHeroPortal onStart={startShuffleFlow} />
            </View>
          )}

          {(phase === 'shuffling' || phase === 'spread') && (
            <TarotSpreadView
              deck={deck}
              selectedIndices={selectedIndices}
              revealedSlots={revealedSlots}
              activeBackdropIndex={activeBackdropIndex}
              isShuffling={phase === 'shuffling'}
              onSelectCard={handleSelectCard}
              onDeselectSlot={handleDeselectSlot}
              onPressSlot={handlePressSlot}
              onRevealAll={handleRevealAll}
              onReshuffle={startShuffleFlow}
              onProceedToContext={() => {
                setPhase('context');
                scrollRef.current?.scrollTo({ y: 0, animated: true });
              }}
            />
          )}

          {phase === 'context' && (
            <View style={styles.contextWrap}>
              <TouchableOpacity
                onPress={() => {
                  triggerLightHaptic();
                  setPhase('spread');
                }}
                style={styles.backBtn}
              >
                <Text style={[styles.backBtnText, { color: colors.accentPurple }]}>{t('backToSpreadBtn')}</Text>
              </TouchableOpacity>

              {/* Preview 3 lá bài đã mở (chạm để đổi background tương ứng) */}
              <View
                style={[
                  styles.previewStrip,
                  {
                    backgroundColor: isDark ? 'rgba(9, 8, 18, 0.25)' : 'rgba(248, 246, 240, 0.35)',
                    borderColor: isDark ? 'rgba(168, 85, 247, 0.24)' : colors.borderSubtle,
                  },
                ]}
              >
                {selectedCards.map((c, idx) => {
                  const isSlotActive = activeBackdropIndex === idx;
                  const slotAccent = getMobileCardBackdropTheme(c).accentColor;
                  return (
                    <TouchableOpacity
                      key={`${c.name}-${idx}`}
                      activeOpacity={0.8}
                      onPress={() => handlePressSlot(idx)}
                      style={styles.previewCardItem}
                    >
                      <Image
                        source={{ uri: resolveCardImage(c.img) }}
                        style={[
                          styles.previewThumb,
                          {
                            borderColor: isSlotActive ? slotAccent : colors.accentGold,
                            borderWidth: isSlotActive ? 2.5 : 1.5,
                          },
                        ]}
                        resizeMode="cover"
                      />
                      <Text
                        style={[
                          styles.previewName,
                          { color: isSlotActive ? slotAccent : colors.textPrimary },
                        ]}
                        numberOfLines={1}
                      >
                        {c.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View
                style={[
                  styles.formCard,
                  {
                    backgroundColor: isDark ? 'rgba(13, 11, 24, 0.80)' : 'rgba(255, 255, 255, 0.86)',
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Text style={[styles.formTitle, serifStyle, { color: colors.textPrimary }]}>{t('contextHeaderTitle')}</Text>

                {/* 5 Domains */}
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{t('domainLabel')}</Text>
                <View style={styles.domainsRow}>
                  {domains.map((d) => {
                    const IconComp = d.icon;
                    const active = field === d.key;
                    return (
                      <TouchableOpacity
                        key={d.key}
                        onPress={() => {
                          triggerLightHaptic();
                          setField(d.key);
                        }}
                        style={[
                          styles.domainChip,
                          {
                            backgroundColor: active ? colors.accentPurpleSoft : colors.bgInput,
                            borderColor: active ? colors.accentPurple : colors.borderSubtle,
                          },
                        ]}
                      >
                        <IconComp size={15} color={active ? colors.accentGold : d.color} />
                        <Text style={[styles.domainText, { color: active ? colors.textPrimary : colors.textSecondary }]}>
                          {d.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Context TextArea */}
                <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 14 }]}>
                  {t('questionLabel')}
                </Text>
                <TextInput
                  style={[
                    styles.textArea,
                    { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle, color: colors.textPrimary },
                  ]}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  value={contextText}
                  onChangeText={setContextText}
                  placeholder={t('questionPlaceholder')}
                  placeholderTextColor={colors.textMuted}
                />

                {/* BYOK Accordion */}
                <TouchableOpacity
                  onPress={() => {
                    triggerLightHaptic();
                    setByokOpen((o) => !o);
                  }}
                  style={[styles.byokHeader, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}
                >
                  <View style={styles.byokTitleRow}>
                    <Key size={15} color={byokKey.trim() ? colors.success : colors.accentGold} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.byokTitle, { color: colors.textPrimary }]}>{t('byokToggleTitle')}</Text>
                      <Text style={[styles.byokSub, { color: byokKey.trim() ? colors.success : colors.textMuted }]}>
                        {byokKey.trim() ? t('byokUsingCustom') : t('byokUsingSystem')}
                      </Text>
                    </View>
                  </View>
                  {byokOpen ? (
                    <ChevronUp size={18} color={colors.textMuted} />
                  ) : (
                    <ChevronDown size={18} color={colors.textMuted} />
                  )}
                </TouchableOpacity>

                {byokOpen && (
                  <View style={[styles.byokBody, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                    <Text style={[styles.byokLabel, { color: colors.textMuted }]}>{t('byokProviderLabel')}</Text>
                    <View style={styles.providerRow}>
                      {(['gemini', 'openai'] as const).map((prov) => (
                        <TouchableOpacity
                          key={prov}
                          onPress={() => {
                            triggerLightHaptic();
                            handleSaveByok(prov, byokKey);
                          }}
                          style={[
                            styles.providerBtn,
                            {
                              backgroundColor: byokProvider === prov ? colors.accentPurpleSoft : colors.bgCard,
                              borderColor: byokProvider === prov ? colors.accentPurple : colors.borderSubtle,
                            },
                          ]}
                        >
                          <Text style={[styles.providerText, { color: colors.textPrimary }]}>
                            {prov === 'gemini' ? 'Google Gemini' : 'OpenAI GPT'}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={[styles.byokLabel, { color: colors.textMuted, marginTop: 10 }]}>
                      {t('byokKeyLabel')}
                    </Text>
                    <View
                      style={[
                        styles.keyInputWrap,
                        { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle },
                      ]}
                    >
                      <TextInput
                        style={[styles.keyInput, { color: colors.textPrimary }]}
                        value={byokKey}
                        onChangeText={(val) => handleSaveByok(byokProvider, val)}
                        placeholder={t('byokKeyPlaceholder')}
                        placeholderTextColor={colors.textMuted}
                        secureTextEntry={!showKey}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                      <TouchableOpacity onPress={() => setShowKey((s) => !s)} style={styles.eyeBtn}>
                        {showKey ? (
                          <EyeOff size={17} color={colors.textMuted} />
                        ) : (
                          <Eye size={17} color={colors.textMuted} />
                        )}
                      </TouchableOpacity>
                    </View>

                    {Boolean(byokKey.trim()) && (
                      <TouchableOpacity
                        onPress={() => {
                          triggerLightHaptic();
                          handleSaveByok(byokProvider, '');
                        }}
                        style={styles.clearKeyBtn}
                      >
                        <Text style={[styles.clearKeyText, { color: colors.danger }]}>{t('byokClearBtn')}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Submit CTA (chỉ kích hoạt khi cả 3 lá đã mở) */}
                {allRevealed && (
                  <TouchableOpacity onPress={handleSubmitReading} activeOpacity={0.85} style={styles.revealWrapper}>
                    <LinearGradient
                      colors={colors.gradientButton}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.revealBtn}
                    >
                      <Sparkles size={18} color="#ffffff" />
                      <Text style={styles.revealText}>{t('revealDestinyBtn')}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {phase === 'loading' && (
            <View style={styles.tabletWrap}>
              <MysticLoadingState cards={selectedCards} />
            </View>
          )}

          {phase === 'result' && readingResult && (
            <View style={styles.tabletWrap}>
              <DestinyShowcase
                rawAnswer={readingResult.answer}
                deck={deck}
                selectedCards={readingResult.cards}
                field={readingResult.field}
                question={readingResult.question}
                tokensCharged={readingResult.tokensCharged}
                isByok={readingResult.isByok}
                userTokenBalance={user?.token_balance ?? 0}
                onBalanceUpdated={updateTokenBalance}
                customApiKey={byokKey.trim() || undefined}
                customKeyType={byokProvider}
                onNewReading={handleNewReading}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 32,
  },
  spreadScrollContent: {
    flexGrow: 1,
    paddingHorizontal: 0,
    paddingTop: 10,
    paddingBottom: 0,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  tabletWrap: {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  contextWrap: {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    gap: 12,
  },
  backBtn: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  previewStrip: {
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  previewCardItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  previewThumb: {
    width: 60,
    height: 96,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  previewName: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  formCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  formTitle: {
    fontSize: 17,
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  domainsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  domainChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  domainText: {
    fontSize: 13,
    fontWeight: '700',
  },
  textArea: {
    minHeight: 104,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  byokHeader: {
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
  },
  byokTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  byokTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  byokSub: {
    fontSize: 11,
    marginTop: 1,
  },
  byokBody: {
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  byokLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  providerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  providerBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  keyInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  keyInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 8,
  },
  eyeBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -6,
  },
  clearKeyBtn: {
    marginTop: 8,
    alignSelf: 'flex-end',
    paddingVertical: 4,
  },
  clearKeyText: {
    fontSize: 12,
    fontWeight: '700',
  },
  revealWrapper: {
    marginTop: 18,
  },
  revealBtn: {
    minHeight: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  revealText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  loadingCard: {
    borderRadius: 26,
    borderWidth: 1,
    paddingVertical: 44,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  loadingOrbitWrap: {
    width: 210,
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  loadingRing: {
    position: 'absolute',
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 2,
    borderStyle: 'dashed',
    opacity: 0.75,
  },
  loadingThumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  loadingThumb: {
    width: 52,
    height: 84,
    borderRadius: 8,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  loadingThumbImg: {
    width: '100%',
    height: '100%',
  },
  loadingTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingMessage: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
});
