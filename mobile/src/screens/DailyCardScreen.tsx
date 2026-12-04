import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CheckCircle2,
  Clock,
  Share2,
  Sparkles,
  Sun,
  XCircle,
} from 'lucide-react-native';
import { CosmicHeader } from '../components/CosmicHeader';
import { AmbientCardBackdrop } from '../components/AmbientCardBackdrop';
import { CardBackGraphic } from '../components/reading/CardBackGraphic';
import { StoryCardModal } from '../components/story/StoryCardModal';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { TABLET_CONTENT_MAX_WIDTH, useSerifFontStyle } from '../theme/colors';
import { mobileApi, resolveCardImage } from '../services/api';
import { DailyReading, RootTabParamList, TarotCardData } from '../types';
import { triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../utils/haptics';
import { cleanAiResponse } from '../utils/tarotParser';
import { normalizeVietnameseNFC } from '../utils/i18n';

const parseStringList = (val?: string[] | string | null): string[] => {
  if (Array.isArray(val)) return val.map((item) => cleanAiResponse(String(item || ''))).filter(Boolean);
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => cleanAiResponse(String(item || ''))).filter(Boolean);
      }
    } catch {
      // Fallback to raw string
    }
    const cleaned = cleanAiResponse(val);
    return cleaned ? [cleaned] : [];
  }
  return [];
};

const formatCountdown = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export const DailyCardScreen: React.FC = () => {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const { user } = useAuth();
  const { colors } = useTheme();
  const { language, t } = useLanguage();
  const serifStyle = useSerifFontStyle();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [hasDrawnToday, setHasDrawnToday] = useState<boolean>(false);
  const [reading, setReading] = useState<DailyReading | null>(null);
  const [deck, setDeck] = useState<TarotCardData[]>([]);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(0);
  const [loadError, setLoadError] = useState<string>('');
  const [storyVisible, setStoryVisible] = useState<boolean>(false);

  // Reanimated 3D Flip + Breathing Halo
  const flipDeg = useSharedValue(0);
  const haloPulse = useSharedValue(0.6);

  useEffect(() => {
    haloPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.55, { duration: 1800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [haloPulse]);

  const fetchDailyState = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoading(true);
      setLoadError('');
      try {
        const [statusRes, deckRes] = await Promise.all([
          mobileApi.getDailyStatus(),
          deck.length > 0 ? Promise.resolve({ cards: deck }) : mobileApi.getDeck(),
        ]);

        if (deckRes.cards?.length) {
          setDeck(deckRes.cards);
        }
        setHasDrawnToday(Boolean(statusRes.has_drawn_today && statusRes.reading));
        setReading(statusRes.reading || null);
        setCountdownSeconds(
          statusRes.seconds_until_next_reset ?? statusRes.next_reset_seconds ?? 0
        );

        flipDeg.value = statusRes.has_drawn_today && statusRes.reading ? 180 : 0;
      } catch (err: any) {
        setLoadError(err?.message || t('dailyLoadError'));
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [deck, flipDeg, t]
  );

  useEffect(() => {
    fetchDailyState();
  }, [fetchDailyState]);

  useEffect(() => {
    if (!hasDrawnToday || countdownSeconds <= 0) return;
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          fetchDailyState(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [hasDrawnToday, countdownSeconds, fetchDailyState]);

  const handleDrawDaily = async () => {
    if (isDrawing || hasDrawnToday) return;
    triggerMediumHaptic();
    setIsDrawing(true);

    // Xoay nhẹ trước khi gọi API để tạo nhịp thiền định
    flipDeg.value = withTiming(90, { duration: 320, easing: Easing.in(Easing.cubic) });

    try {
      const res = await mobileApi.drawDailyCard(language);
      setReading(res.reading);
      setHasDrawnToday(true);
      setCountdownSeconds(res.seconds_until_next_reset ?? res.next_reset_seconds ?? 0);

      flipDeg.value = withTiming(180, { duration: 520, easing: Easing.out(Easing.back(1.2)) });
      triggerSuccessHaptic();
    } catch (err: any) {
      flipDeg.value = withTiming(0, { duration: 350, easing: Easing.out(Easing.quad) });
      Alert.alert(t('dailyBadge'), err?.message || t('dailyLoadError'));
    } finally {
      setIsDrawing(false);
    }
  };

  const frontBackStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${flipDeg.value}deg` }],
  }));

  const frontRevealStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${flipDeg.value + 180}deg` }],
  }));

  const haloAnimatedStyle = useAnimatedStyle(() => ({
    opacity: haloPulse.value,
    transform: [{ scale: 0.96 + haloPulse.value * 0.06 }],
  }));

  const resolvedCard = useMemo(() => {
    if (!reading?.card_name) return null;
    const target = reading.card_name.toLowerCase().trim();
    return deck.find((c) => c.name.toLowerCase().trim() === target) || null;
  }, [deck, reading]);

  const resolvedImgUrl = useMemo(() => {
    if (resolvedCard?.img) return resolveCardImage(resolvedCard.img);
    return resolveCardImage(reading?.card_image);
  }, [reading?.card_image, resolvedCard]);

  const cleanCardName = normalizeVietnameseNFC(reading?.card_name || '');
  const cleanEnergyTitle = cleanAiResponse(reading?.energy_title || '');
  const cleanMessage = cleanAiResponse(reading?.message || '');
  const cleanDos = useMemo(() => parseStringList(reading?.dos), [reading?.dos]);
  const cleanDonts = useMemo(() => parseStringList(reading?.donts), [reading?.donts]);

  const storyQuoteExcerpt = useMemo(() => {
    if (!cleanMessage) return '';
    const firstParagraph = cleanMessage.split(/\n+/)[0] || cleanMessage;
    return firstParagraph.length > 190 ? `${firstParagraph.slice(0, 187)}...` : firstParagraph;
  }, [cleanMessage]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <AmbientCardBackdrop />
      <CosmicHeader title={t('tabDaily')} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              setIsRefreshing(true);
              fetchDailyState(true);
            }}
            tintColor={colors.accentGold}
          />
        }
      >
        {/* Hero Header */}
        <View style={styles.heroHeader}>
          <View
            style={[
              styles.badgePill,
              { backgroundColor: colors.accentGoldSoft, borderColor: colors.borderAccent },
            ]}
          >
            <Sun size={14} color={colors.accentGold} />
            <Text style={[styles.badgeText, { color: colors.accentGold }]}>{t('dailyBadge')}</Text>
          </View>
          <Text style={[styles.headingTitle, serifStyle, { color: colors.textPrimary }]}>{t('dailyHeading')}</Text>
          <Text style={[styles.headingDesc, { color: colors.textSecondary }]}>{t('dailyIntro')}</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.accentGold} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              {t('connectingStars')}
            </Text>
          </View>
        ) : loadError && !reading ? (
          <View style={[styles.errorCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
            <Text style={[styles.errorText, { color: colors.textSecondary }]}>{loadError}</Text>
            <TouchableOpacity
              onPress={() => fetchDailyState()}
              style={[styles.retryBtn, { backgroundColor: colors.accentPurple }]}
            >
              <Text style={styles.retryText}>{t('dailyRetryBtn')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.mainBody}>
            {/* Vùng Lá Bài Lật 3D */}
            <View style={styles.cardStage}>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.cardHalo,
                  {
                    backgroundColor: colors.accentPurpleSoft,
                    borderColor: colors.borderAccent,
                  },
                  haloAnimatedStyle,
                ]}
              />

              <Pressable
                disabled={hasDrawnToday || isDrawing}
                onPress={handleDrawDaily}
                style={styles.flipContainer}
              >
                {/* Mặt úp (chưa lật) */}
                <Animated.View style={[styles.flipFace, frontBackStyle]}>
                  <CardBackGraphic
                    borderColor={colors.accentGold}
                    accentColor={colors.accentGold}
                    iconSize={26}
                  />
                  {!hasDrawnToday && (
                    <View style={styles.tapOverlayBadge}>
                      <Text style={styles.tapOverlayText}>{t('dailyTapToReveal')}</Text>
                    </View>
                  )}
                </Animated.View>

                {/* Mặt ngửa (sau khi lật 180°) */}
                <Animated.View
                  style={[
                    styles.flipFace,
                    styles.flipFaceRevealed,
                    { borderColor: colors.accentGold },
                    frontRevealStyle,
                  ]}
                >
                  <Image
                    source={{ uri: resolvedImgUrl }}
                    style={styles.revealedCardImg}
                    resizeMode="cover"
                  />
                  <LinearGradient
                    colors={['rgba(0,0,0,0)', 'rgba(8,6,18,0.88)']}
                    style={styles.revealedOverlay}
                  >
                    <Text style={styles.revealedCardName} numberOfLines={2}>
                      {cleanCardName}
                    </Text>
                  </LinearGradient>
                </Animated.View>
              </Pressable>
            </View>

            {/* Nút hành động chính */}
            {!hasDrawnToday ? (
              <TouchableOpacity
                onPress={handleDrawDaily}
                disabled={isDrawing}
                activeOpacity={0.85}
                style={styles.drawBtnWrap}
              >
                <LinearGradient
                  colors={['#f59e0b', '#d97706']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.drawBtn, isDrawing && styles.disabledBtn]}
                >
                  {isDrawing ? (
                    <ActivityIndicator size="small" color="#111827" />
                  ) : (
                    <Sparkles size={17} color="#111827" />
                  )}
                  <Text style={styles.drawBtnText}>
                    {isDrawing ? t('dailyDrawingBtn') : t('dailyDrawBtn')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <View style={styles.drawnControls}>
                {/* Đồng hồ đếm ngược tới 00:00 */}
                <View
                  style={[
                    styles.countdownPill,
                    { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Clock size={14} color={colors.accentGold} />
                  <Text style={[styles.countdownLabel, { color: colors.textSecondary }]}>
                    {t('dailyCountdownLabel')}{' '}
                  </Text>
                  <Text style={[styles.countdownTime, { color: colors.accentGold }]}>
                    {formatCountdown(countdownSeconds)}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => {
                    triggerMediumHaptic();
                    setStoryVisible(true);
                  }}
                  activeOpacity={0.85}
                  style={styles.drawBtnWrap}
                >
                  <LinearGradient
                    colors={colors.gradientButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.storyTriggerBtn}
                  >
                    <Share2 size={16} color="#ffffff" />
                    <Text style={styles.storyTriggerText}>{t('dailyExportStoryBtn')}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}

            {/* Chi Tiết Luận Giải Quẻ Ngày */}
            {hasDrawnToday && reading && (
              <View style={styles.detailsStack}>
                <View
                  style={[
                    styles.messageCard,
                    { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Text style={[styles.energyTag, { color: colors.accentPurple }]}>
                    ✦ {t('dailyEnergyTag')}
                  </Text>
                  <Text style={[styles.energyTitle, { color: colors.accentGold }]}>
                    {cleanEnergyTitle}
                  </Text>
                  <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
                  <Text style={[styles.messageBody, { color: colors.textPrimary }]}>
                    {cleanMessage}
                  </Text>
                </View>

                {/* Thẻ Nên Làm (Xanh) */}
                {cleanDos.length > 0 && (
                  <View
                    style={[
                      styles.guidanceCard,
                      {
                        backgroundColor: 'rgba(16, 185, 129, 0.08)',
                        borderColor: 'rgba(16, 185, 129, 0.35)',
                      },
                    ]}
                  >
                    <View style={styles.guidanceHead}>
                      <CheckCircle2 size={17} color="#10b981" />
                      <Text style={[styles.guidanceTitle, { color: '#10b981' }]}>
                        {t('dailyDosTitle')}
                      </Text>
                    </View>
                    {cleanDos.map((item, idx) => (
                      <View key={idx} style={styles.bulletRow}>
                        <Text style={[styles.bulletDot, { color: '#10b981' }]}>•</Text>
                        <Text style={[styles.bulletText, { color: colors.textPrimary }]}>
                          {item}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Thẻ Nên Tránh (Đỏ) */}
                {cleanDonts.length > 0 && (
                  <View
                    style={[
                      styles.guidanceCard,
                      {
                        backgroundColor: 'rgba(244, 63, 94, 0.08)',
                        borderColor: 'rgba(244, 63, 94, 0.35)',
                      },
                    ]}
                  >
                    <View style={styles.guidanceHead}>
                      <XCircle size={17} color="#f43f5e" />
                      <Text style={[styles.guidanceTitle, { color: '#f43f5e' }]}>
                        {t('dailyDontsTitle')}
                      </Text>
                    </View>
                    {cleanDonts.map((item, idx) => (
                      <View key={idx} style={styles.bulletRow}>
                        <Text style={[styles.bulletDot, { color: '#f43f5e' }]}>•</Text>
                        <Text style={[styles.bulletText, { color: colors.textPrimary }]}>
                          {item}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Nút chuyển nhanh sang Tab Trải Bài 3 Lá */}
                <TouchableOpacity
                  onPress={() => {
                    triggerLightHaptic();
                    navigation.navigate('Reading');
                  }}
                  activeOpacity={0.85}
                  style={[
                    styles.goSpreadBtn,
                    { backgroundColor: colors.accentPurpleSoft, borderColor: colors.accentPurple },
                  ]}
                >
                  <Sparkles size={16} color={colors.accentPurple} />
                  <Text style={[styles.goSpreadText, { color: colors.textPrimary }]}>
                    {t('dailyGoThreeCardBtn')}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal Xuất Thẻ Story 9:16 (Chế độ 1 lá) */}
      {hasDrawnToday && reading && (
        <StoryCardModal
          visible={storyVisible}
          onClose={() => setStoryVisible(false)}
          cardName={cleanCardName}
          cardImage={resolvedImgUrl}
          energyTitle={cleanEnergyTitle}
          quote={storyQuoteExcerpt}
          keywords={resolvedCard?.keywords?.slice(0, 3)}
          seekerName={user?.full_name || user?.username}
          readingDate={reading.reading_date}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 32,
  },
  heroHeader: {
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 18,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  headingTitle: {
    fontSize: 22,
    textAlign: 'center',
  },
  headingDesc: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 340,
  },
  loadingBox: {
    paddingVertical: 56,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  errorCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  errorText: {
    fontSize: 13,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  mainBody: {
    alignItems: 'center',
    gap: 18,
  },
  cardStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  cardHalo: {
    position: 'absolute',
    width: 214,
    height: 332,
    borderRadius: 24,
    borderWidth: 1,
  },
  flipContainer: {
    width: 192,
    height: 310,
  },
  flipFace: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 16,
    backfaceVisibility: 'hidden',
    overflow: 'hidden',
  },
  flipFaceRevealed: {
    borderWidth: 2,
    backgroundColor: '#090612',
  },
  tapOverlayBadge: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(12, 8, 24, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.5)',
  },
  tapOverlayText: {
    color: '#fcd34d',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  revealedCardImg: {
    width: '100%',
    height: '100%',
  },
  revealedOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 12,
    paddingTop: 28,
    paddingBottom: 12,
    alignItems: 'center',
  },
  revealedCardName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  drawBtnWrap: {
    width: '100%',
    maxWidth: 320,
  },
  drawBtn: {
    minHeight: 50,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  disabledBtn: {
    opacity: 0.65,
  },
  drawBtnText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
  },
  drawnControls: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  countdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  countdownLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  countdownTime: {
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  storyTriggerBtn: {
    minHeight: 48,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  storyTriggerText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  detailsStack: {
    width: '100%',
    gap: 14,
    marginTop: 4,
  },
  messageCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 8,
  },
  energyTag: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  energyTitle: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  messageBody: {
    fontSize: 14.5,
    lineHeight: 23,
  },
  guidanceCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  guidanceHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 2,
  },
  guidanceTitle: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
  },
  bulletText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 21,
  },
  goSpreadBtn: {
    minHeight: 48,
    borderRadius: 15,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  goSpreadText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
