import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import ViewShot, { ViewShotRef } from 'react-native-view-shot';
import { Download, Share2, Sparkles, X } from 'lucide-react-native';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { resolveCardImage } from '../../services/api';
import { triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../../utils/haptics';
import { cleanAiResponse } from '../../utils/tarotParser';
import { normalizeVietnameseNFC } from '../../utils/i18n';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PREVIEW_WIDTH = Math.min(SCREEN_WIDTH - 48, 336);

export interface StoryCardSlot {
  name: string;
  img?: string;
  position?: string;
}

export interface StoryCardModalProps {
  visible: boolean;
  onClose: () => void;
  // Adaptive: 3 lá (DestinyShowcase) hoặc 1 lá (DailyCardScreen)
  cards?: StoryCardSlot[];
  cardName?: string;
  cardImage?: string;
  energyTitle?: string;
  quote?: string;
  keywords?: string[];
  seekerName?: string;
  readingDate?: string;
  field?: string;
  takeaway?: string;
  elementalSummary?: string;
}

const STORY_STARS = [
  { top: '5%', left: '12%', size: 2.5, opacity: 0.7 },
  { top: '8%', left: '84%', size: 3, opacity: 0.85 },
  { top: '14%', left: '28%', size: 2, opacity: 0.55 },
  { top: '18%', left: '72%', size: 2, opacity: 0.65 },
  { top: '29%', left: '8%', size: 2.5, opacity: 0.7 },
  { top: '34%', left: '91%', size: 2, opacity: 0.6 },
  { top: '52%', left: '10%', size: 2, opacity: 0.5 },
  { top: '58%', left: '88%', size: 2.5, opacity: 0.75 },
  { top: '76%', left: '16%', size: 2, opacity: 0.65 },
  { top: '82%', left: '82%', size: 2.5, opacity: 0.7 },
] as const;

export const StoryCardModal: React.FC<StoryCardModalProps> = ({
  visible,
  onClose,
  cards,
  cardName,
  cardImage,
  energyTitle,
  quote,
  keywords,
  seekerName,
  readingDate,
  field,
  takeaway,
  elementalSummary,
}) => {
  const { colors } = useTheme();
  const { language, t } = useLanguage();
  const viewShotRef = useRef<ViewShotRef | null>(null);
  const [isExporting, setIsExporting] = useState<'save' | 'share' | null>(null);

  const isEn = language === 'en';
  const isThreeCardMode = Boolean(cards && cards.length >= 2);

  const displayCards: StoryCardSlot[] = useMemo(() => {
    if (cards && cards.length >= 2) {
      return cards.slice(0, 3);
    }
    if (cards && cards.length === 1) {
      return cards;
    }
    return [
      {
        name: cardName || (isEn ? 'Destiny Card' : 'Quẻ Định Mệnh'),
        img: cardImage,
        position: isEn ? 'DAILY ORACLE' : 'QUẺ NGÀY MỚI',
      },
    ];
  }, [cards, cardImage, cardName, isEn]);

  const effectiveDate = useMemo(() => {
    if (readingDate) return normalizeVietnameseNFC(readingDate);
    return new Date().toLocaleDateString(isEn ? 'en-US' : 'vi-VN');
  }, [isEn, readingDate]);

  const cleanField = useMemo(() => normalizeVietnameseNFC(field), [field]);
  const cleanEnergyTitle = useMemo(() => normalizeVietnameseNFC(energyTitle), [energyTitle]);
  const cleanSeeker = useMemo(
    () => normalizeVietnameseNFC(seekerName || (isEn ? 'Destined Seeker' : 'Lữ Khách Hữu Duyên')),
    [isEn, seekerName]
  );
  const cleanElementalSummary = useMemo(
    () => normalizeVietnameseNFC(elementalSummary),
    [elementalSummary]
  );
  const cleanBodyQuote = useMemo(() => {
    const raw = takeaway || quote || (isThreeCardMode ? t('storyThreeQuoteFallback') : t('storyDailyQuoteFallback'));
    return cleanAiResponse(raw);
  }, [isThreeCardMode, quote, t, takeaway]);

  const captureStoryPng = async (): Promise<string> => {
    if (!viewShotRef.current) {
      throw new Error('Story view is not ready');
    }
    return viewShotRef.current.capture();
  };

  const handleSaveToLibrary = async () => {
    if (isExporting) return;
    triggerMediumHaptic();
    setIsExporting('save');

    try {
      const permission = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
      if (!permission.granted) {
        Alert.alert(t('storySaveDeniedTitle'), t('storySaveDeniedDesc'));
        return;
      }

      const uri = await captureStoryPng();
      await MediaLibrary.Asset.create(uri);
      triggerSuccessHaptic();
      Alert.alert(t('storySaveSuccessTitle'), t('storySaveSuccessDesc'));
    } catch (err: any) {
      Alert.alert(t('storyErrorTitle'), err?.message || t('storyErrorTitle'));
    } finally {
      setIsExporting(null);
    }
  };

  const handleShare = async () => {
    if (isExporting) return;
    triggerMediumHaptic();
    setIsExporting('share');

    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert(t('storyErrorTitle'), isEn ? 'Sharing is not supported on this device.' : 'Thiết bị chưa hỗ trợ chia sẻ trực tiếp.');
        return;
      }
      const uri = await captureStoryPng();
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: isThreeCardMode ? t('storyTagThree') : t('storyTagSingle'),
      });
      triggerSuccessHaptic();
    } catch (err: any) {
      Alert.alert(t('storyErrorTitle'), err?.message || t('storyErrorTitle'));
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <ScrollView
          contentContainerStyle={styles.modalScroll}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={[styles.sheetCard, { backgroundColor: '#0e091b', borderColor: colors.borderAccent }]}>
            <TouchableOpacity
              onPress={() => {
                triggerLightHaptic();
                onClose();
              }}
              style={styles.closeBtn}
              accessibilityLabel="Close"
            >
              <X size={18} color="#e2e8f0" />
            </TouchableOpacity>

            <View style={styles.modalHead}>
              <View style={styles.modalBadge}>
                <Sparkles size={13} color="#fbbf24" />
                <Text style={styles.modalBadgeText}>
                  {isThreeCardMode ? t('storyTagThree') : t('storyTagSingle')}
                </Text>
              </View>
              <Text style={styles.modalSubtitle}>{t('storySubtitle')}</Text>
            </View>

            {/* Thẻ Story Tỷ Lệ 9:16 Được Chụp PNG */}
            <ViewShot
              ref={viewShotRef}
              options={{ format: 'png', quality: 1 }}
              style={styles.storyShotWrap}
            >
              <LinearGradient
                colors={['#1d1038', '#0c0719', '#05030a']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.storyCanvas}
                collapsable={false}
              >
                {/* Hạt sao trang trí */}
                {STORY_STARS.map((star, idx) => (
                  <View
                    key={idx}
                    pointerEvents="none"
                    style={[
                      styles.starDot,
                      {
                        top: star.top,
                        left: star.left,
                        width: star.size,
                        height: star.size,
                        borderRadius: star.size / 2,
                        opacity: star.opacity,
                      },
                    ]}
                  />
                ))}

                {/* Khung viền vàng đôi sang trọng */}
                <View pointerEvents="none" style={styles.outerGoldFrame}>
                  <View style={styles.innerGoldFrame} />
                </View>

                {/* Header Story */}
                <View style={styles.storyHeader}>
                  <Text style={styles.storyBrand}>✦ TAROT TALK ✦</Text>
                  <Text style={styles.storySubBrand}>
                    {isThreeCardMode ? t('storyHeaderSubThree') : t('storyHeaderSubSingle')}
                  </Text>
                  {Boolean(cleanField) && (
                    <View style={styles.domainPill}>
                      <Text style={styles.domainPillText}>
                        {t('storyDomainPrefix').toUpperCase()} {cleanField.toUpperCase()}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Nội Dung Chính Adaptive: 1 Lá hoặc 3 Lá */}
                {isThreeCardMode ? (
                  <View style={styles.threeCardsArea}>
                    <View style={styles.threeCardsRow}>
                      {displayCards.map((c, idx) => (
                        <View key={`${c.name}-${idx}`} style={styles.threeCardCol}>
                          <View style={styles.posPill}>
                            <Text style={styles.posPillText} numberOfLines={1}>
                              {normalizeVietnameseNFC(c.position || `#${idx + 1}`).toUpperCase()}
                            </Text>
                          </View>
                          <View style={styles.threeCardFrame}>
                            <Image
                              source={{ uri: resolveCardImage(c.img) }}
                              style={styles.cardFillImg}
                              resizeMode="cover"
                            />
                          </View>
                          <Text style={styles.threeCardName} numberOfLines={2}>
                            {normalizeVietnameseNFC(c.name)}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {Boolean(cleanElementalSummary) && (
                      <View style={styles.elementsBar}>
                        <Text style={styles.elementsText} numberOfLines={1}>
                          ✦ {t('storyElementsPrefix')} {cleanElementalSummary} ✦
                        </Text>
                      </View>
                    )}

                    <View style={styles.quoteBox}>
                      <Text style={styles.quoteBoxTitle}>{t('storyGuidanceTitle')}</Text>
                      <Text style={styles.quoteBoxBody} numberOfLines={5}>
                        {cleanBodyQuote}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.singleCardArea}>
                    <View style={styles.singleCardAura}>
                      <View style={styles.singleCardFrame}>
                        <Image
                          source={{ uri: resolveCardImage(displayCards[0]?.img) }}
                          style={styles.cardFillImg}
                          resizeMode="cover"
                        />
                      </View>
                    </View>

                    <Text style={styles.singleCardName} numberOfLines={1}>
                      {normalizeVietnameseNFC(displayCards[0]?.name || cardName).toUpperCase()}
                    </Text>

                    {Boolean(cleanEnergyTitle) && (
                      <Text style={styles.singleEnergyTitle} numberOfLines={2}>
                        “{cleanEnergyTitle}”
                      </Text>
                    )}

                    {keywords && keywords.length > 0 && (
                      <Text style={styles.singleKeywords} numberOfLines={1}>
                        {keywords.slice(0, 3).map((k) => `✦ ${normalizeVietnameseNFC(k)}`).join('  ')} ✦
                      </Text>
                    )}

                    <View style={styles.quoteBox}>
                      <Text style={styles.quoteBoxBody} numberOfLines={4}>
                        {cleanBodyQuote}
                      </Text>
                    </View>
                  </View>
                )}

                {/* Footer Seeker & Watermark */}
                <View style={styles.storyFooter}>
                  <Text style={styles.seekerText} numberOfLines={1}>
                    {t('storySeekerPrefix')} {cleanSeeker} • {effectiveDate}
                  </Text>
                  <Text style={styles.watermarkText}>{t('storyWatermark')}</Text>
                </View>
              </LinearGradient>
            </ViewShot>

            {/* Thanh Nút Hành Động Lưu & Chia Sẻ */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                onPress={handleSaveToLibrary}
                disabled={isExporting !== null}
                activeOpacity={0.85}
                style={styles.actionBtnWrap}
              >
                <LinearGradient
                  colors={['#f59e0b', '#d97706']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.actionBtn, isExporting !== null && styles.disabledBtn]}
                >
                  {isExporting === 'save' ? (
                    <ActivityIndicator size="small" color="#111827" />
                  ) : (
                    <Download size={16} color="#111827" />
                  )}
                  <Text style={[styles.actionBtnText, { color: '#111827' }]}>
                    {isExporting === 'save' ? t('storySaving') : t('storySaveBtn')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleShare}
                disabled={isExporting !== null}
                activeOpacity={0.85}
                style={[styles.shareBtn, isExporting !== null && styles.disabledBtn]}
              >
                {isExporting === 'share' ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Share2 size={16} color="#e9d5ff" />
                )}
                <Text style={[styles.actionBtnText, { color: '#ffffff' }]}>
                  {isExporting === 'share' ? t('storySaving') : t('storyShareBtn')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 3, 10, 0.88)',
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 14,
  },
  sheetCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(30, 20, 50, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  modalHead: {
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 30,
    gap: 4,
  },
  modalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: 'rgba(126, 34, 206, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.45)',
  },
  modalBadgeText: {
    color: '#e9d5ff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  modalSubtitle: {
    color: '#94a3b8',
    fontSize: 11,
    textAlign: 'center',
  },
  storyShotWrap: {
    width: CARD_PREVIEW_WIDTH,
    aspectRatio: 9 / 16,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  storyCanvas: {
    flex: 1,
    width: '100%',
    height: '100%',
    paddingHorizontal: 16,
    paddingVertical: 18,
    justifyContent: 'space-between',
  },
  starDot: {
    position: 'absolute',
    backgroundColor: '#fef3c7',
  },
  outerGoldFrame: {
    position: 'absolute',
    top: 8,
    right: 8,
    bottom: 8,
    left: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(230, 200, 117, 0.35)',
    padding: 4,
  },
  innerGoldFrame: {
    flex: 1,
    borderRadius: 11,
    borderWidth: 0.8,
    borderColor: 'rgba(230, 200, 117, 0.6)',
  },
  storyHeader: {
    alignItems: 'center',
    paddingTop: 6,
    gap: 3,
  },
  storyBrand: {
    color: '#f5d061',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2.5,
  },
  storySubBrand: {
    color: '#c4b5fd',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.1,
    textAlign: 'center',
  },
  domainPill: {
    marginTop: 2,
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  domainPillText: {
    color: '#fcd34d',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  threeCardsArea: {
    flex: 1,
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  threeCardsRow: {
    flexDirection: 'row',
    gap: 7,
    alignItems: 'flex-start',
  },
  threeCardCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  posPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(46, 22, 78, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(230, 200, 117, 0.45)',
  },
  posPillText: {
    color: '#fef08a',
    fontSize: 7.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  threeCardFrame: {
    width: '100%',
    aspectRatio: 0.6,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#d4af37',
    overflow: 'hidden',
    backgroundColor: '#130924',
  },
  threeCardName: {
    color: '#f8fafc',
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 12,
  },
  elementsBar: {
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(32, 18, 56, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.45)',
  },
  elementsText: {
    color: '#fde047',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  singleCardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  singleCardAura: {
    padding: 5,
    borderRadius: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  singleCardFrame: {
    width: 132,
    aspectRatio: 0.6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e6c875',
    overflow: 'hidden',
    backgroundColor: '#130924',
  },
  cardFillImg: {
    width: '100%',
    height: '100%',
  },
  singleCardName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
  singleEnergyTitle: {
    color: '#f5d061',
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  singleKeywords: {
    color: '#c4b5fd',
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
  quoteBox: {
    width: '100%',
    borderRadius: 12,
    backgroundColor: 'rgba(20, 12, 38, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.42)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  quoteBoxTitle: {
    color: '#e6c875',
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.7,
  },
  quoteBoxBody: {
    color: '#f1f5f9',
    fontSize: 10.5,
    lineHeight: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  storyFooter: {
    alignItems: 'center',
    paddingBottom: 4,
    gap: 3,
  },
  seekerText: {
    color: '#a89bc4',
    fontSize: 8.5,
    fontWeight: '600',
  },
  watermarkText: {
    color: '#d4af37',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 14,
  },
  actionBtnWrap: {
    flex: 1,
  },
  actionBtn: {
    minHeight: 46,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
  },
  shareBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: '#5b21b6',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
  },
  disabledBtn: {
    opacity: 0.55,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
});
