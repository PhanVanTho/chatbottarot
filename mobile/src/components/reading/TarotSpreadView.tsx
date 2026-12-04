import React, { useEffect, useRef } from 'react';
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { RefreshCcw, Sparkles, X } from 'lucide-react-native';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { resolveCardImage } from '../../services/api';
import { TarotCardData } from '../../types';
import { triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../../utils/haptics';
import { getMobileCardBackdropTheme } from '../../utils/tarotBackdrop';
import { CardBackGraphic } from './CardBackGraphic';

// Thông số Vòm Cầu Không Gian Vũ Trụ (Đứng tại tâm nhìn ra thành trong - Inside-Center Panorama)
const R = 480;
const FOCAL = 340;
const CARD_W = 64;
const CARD_H = 102;

// Phân bổ 5 tầng vĩ độ cho 78 lá bài: 10 + 18 + 22 + 18 + 10 = 78
const SPHERE_RINGS = [
  { count: 10, phi: -26 },
  { count: 18, phi: -13 },
  { count: 22, phi: 0 },
  { count: 18, phi: 13 },
  { count: 10, phi: 26 },
];

const CARD_RING_META: Array<{ tierPhiDeg: number; baseThetaDeg: number }> = [];
SPHERE_RINGS.forEach((ring, ringIdx) => {
  const stagger = (ringIdx % 2) * (180 / ring.count);
  for (let c = 0; c < ring.count; c++) {
    CARD_RING_META.push({
      tierPhiDeg: ring.phi,
      baseThetaDeg: (c / ring.count) * 360 + stagger,
    });
  }
});

// Hạt sao tinh vân nền vũ trụ (tĩnh vị trí, lấp lánh nhẹ)
const COSMIC_STARS = [
  { top: '6%', left: '8%', size: 2.5, color: 'rgba(255,255,255,0.85)' },
  { top: '14%', left: '24%', size: 3, color: 'rgba(251,191,36,0.9)' },
  { top: '9%', left: '48%', size: 2, color: 'rgba(216,180,254,0.8)' },
  { top: '16%', left: '74%', size: 3, color: 'rgba(255,255,255,0.85)' },
  { top: '10%', left: '90%', size: 2, color: 'rgba(251,191,36,0.8)' },
  { top: '28%', left: '5%', size: 2, color: 'rgba(216,180,254,0.75)' },
  { top: '32%', left: '36%', size: 2.5, color: 'rgba(255,255,255,0.8)' },
  { top: '26%', left: '62%', size: 3, color: 'rgba(251,191,36,0.85)' },
  { top: '38%', left: '88%', size: 2, color: 'rgba(216,180,254,0.8)' },
  { top: '52%', left: '14%', size: 2.5, color: 'rgba(251,191,36,0.85)' },
  { top: '56%', left: '42%', size: 2, color: 'rgba(255,255,255,0.75)' },
  { top: '50%', left: '79%', size: 3, color: 'rgba(251,191,36,0.9)' },
  { top: '68%', left: '7%', size: 2, color: 'rgba(255,255,255,0.8)' },
  { top: '72%', left: '54%', size: 2.5, color: 'rgba(216,180,254,0.85)' },
  { top: '76%', left: '84%', size: 2.5, color: 'rgba(255,255,255,0.85)' },
  { top: '86%', left: '20%', size: 3, color: 'rgba(251,191,36,0.9)' },
  { top: '88%', left: '66%', size: 2.5, color: 'rgba(216,180,254,0.8)' },
  { top: '92%', left: '91%', size: 2, color: 'rgba(255,255,255,0.8)' },
] as const;

interface SphereCardItemProps {
  index: number;
  tierPhiDeg: number;
  baseThetaDeg: number;
  rotY: SharedValue<number>;
  rotX: SharedValue<number>;
  isSelected: boolean;
  isDragging: SharedValue<boolean>;
  onSelect: (index: number) => void;
  accentGold: string;
}

const SphereCardItem: React.FC<SphereCardItemProps> = React.memo(
  ({ index, tierPhiDeg, baseThetaDeg, rotY, rotX, isSelected, isDragging, onSelect, accentGold }) => {
    const pressScale = useSharedValue(1);
    const burstProgress = useSharedValue(isSelected ? 1 : 0);
    const wasSelectedRef = useRef(isSelected);

    useEffect(() => {
      if (!wasSelectedRef.current && isSelected) {
        wasSelectedRef.current = true;
        burstProgress.value = 0;
        burstProgress.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) });
      } else if (wasSelectedRef.current && !isSelected) {
        wasSelectedRef.current = false;
        burstProgress.value = 0;
        pressScale.value = 1;
      }
    }, [isSelected, burstProgress, pressScale]);

    const animatedStyle = useAnimatedStyle(() => {
      // Góc hiện tại của lá bài trong không gian (đưa theta về khoảng [-180, +180] để biết trước mặt / sau lưng)
      let thetaDeg = (baseThetaDeg + rotY.value) % 360;
      if (thetaDeg > 180) thetaDeg -= 360;
      if (thetaDeg < -180) thetaDeg += 360;

      const phiDeg = Math.max(-60, Math.min(60, tierPhiDeg + rotX.value));
      const theta = (thetaDeg * Math.PI) / 180;
      const phi = (phiDeg * Math.PI) / 180;

      // Tọa độ thành cầu trong hệ camera (Camera tại 0,0,0 nhìn về +Z):
      const posX = R * Math.cos(phi) * Math.sin(theta);
      const posY = R * Math.sin(phi);
      const posZ = R * Math.cos(phi) * Math.cos(theta); // > 0 là phía trước mắt

      // Ẩn toàn bộ các lá ở phía sau lưng hoặc quá sát rìa ngoài tầm nhìn
      if (posZ < 200) {
        return {
          opacity: 0,
          zIndex: 0,
          transform: [{ translateX: -9999 }, { translateY: -9999 }, { scale: 0.1 }],
        };
      }

      // Chiếu phối cảnh chuẩn (Lá ở chính diện Z=480 -> scale ~0.71; lá ở rìa tiến gần -> scale lớn dần ~0.95)
      const scale = FOCAL / posZ;
      const screenX = posX * scale;
      const screenY = posY * scale;

      // Độ mờ dịu ở rìa ngoài để không bị cắt cụt đột ngột
      const edgeFade = Math.min(1, Math.max(0, (posZ - 200) / 140));
      const isAnimatingDraw = isSelected && burstProgress.value < 0.99;

      return {
        opacity: edgeFade,
        zIndex: isAnimatingDraw ? 2000 + index : Math.round(1000 - posZ), // Lá đang bay nổi lên trên cùng
        transform: [
          { perspective: 800 },
          { translateX: screenX },
          { translateY: screenY },
          { scale },
          { rotateY: `${-thetaDeg * 0.75}deg` }, // Hướng mặt lưng vào tâm mắt người xem
          { rotateX: `${phiDeg * 0.6}deg` },
        ],
      };
    }, [index, isSelected, tierPhiDeg, baseThetaDeg]);

    const burstRingStyle = useAnimatedStyle(() => {
      if (!isSelected || burstProgress.value >= 1) {
        return { opacity: 0, transform: [{ scale: 0.5 }] };
      }
      return {
        opacity: Math.max(0, (1 - burstProgress.value * 1.1) * 0.9),
        transform: [{ scale: 0.65 + burstProgress.value * 1.8 }],
      };
    }, [isSelected]);

    const flyCardStyle = useAnimatedStyle(() => {
      if (isSelected) {
        return {
          opacity: Math.max(0, 1 - burstProgress.value * 1.05),
          transform: [
            { translateY: -burstProgress.value * 185 },
            { scale: 1 + burstProgress.value * 0.38 },
            { rotateZ: `${burstProgress.value * 10}deg` },
          ],
        };
      }
      return {
        opacity: 1,
        transform: [{ translateY: 0 }, { scale: pressScale.value }, { rotateZ: '0deg' }],
      };
    }, [isSelected]);

    const animatedProps = useAnimatedProps(() => {
      let thetaDeg = (baseThetaDeg + rotY.value) % 360;
      if (thetaDeg > 180) thetaDeg -= 360;
      if (thetaDeg < -180) thetaDeg += 360;

      const phiDeg = Math.max(-60, Math.min(60, tierPhiDeg + rotX.value));
      const theta = (thetaDeg * Math.PI) / 180;
      const phi = (phiDeg * Math.PI) / 180;
      const posZ = R * Math.cos(phi) * Math.cos(theta);
      const isVisibleFront = posZ >= 200;

      return {
        pointerEvents: isVisibleFront && !isSelected ? ('auto' as const) : ('none' as const),
      };
    }, [isSelected, tierPhiDeg, baseThetaDeg]);

    return (
      <Animated.View style={[styles.sphereCardWrapper, animatedStyle]} animatedProps={animatedProps}>
        {/* Ô bóng ma nét đứt sau khi lá bài đã được rút khỏi vòm cầu */}
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.drawnGhostCard,
            { borderColor: accentGold, opacity: isSelected ? 0.15 : 0 },
          ]}
        />

        {/* Vòng hào quang vàng bùng tỏa tại điểm vừa chạm */}
        <Animated.View
          pointerEvents="none"
          style={[styles.burstRing, { borderColor: accentGold }, burstRingStyle]}
        />

        {/* Lá bài phản hồi nhấn chạm + bay vút lên khi click */}
        <Animated.View style={[styles.sphereCardPressable, flyCardStyle]}>
          <Pressable
            disabled={isSelected}
            onPressIn={() => {
              if (!isSelected) {
                pressScale.value = withSpring(1.16, { damping: 14, stiffness: 260 });
              }
            }}
            onPressOut={() => {
              pressScale.value = withSpring(1, { damping: 14, stiffness: 220 });
            }}
            onPress={() => {
              if (!isSelected && !isDragging.value) {
                onSelect(index);
              }
            }}
            style={styles.sphereCardPressable}
          >
            {/* Tuyệt đối giữ mặt sau úp huyền bí, không hiển thị tên lá bài */}
            <CardBackGraphic borderColor={accentGold} accentColor={accentGold} iconSize={16} />
          </Pressable>
        </Animated.View>
      </Animated.View>
    );
  }
);

interface SlotItemAnimatedProps {
  slotIdx: number;
  label: string;
  card?: TarotCardData;
  isRevealed: boolean;
  isActiveBackdrop: boolean;
  isSelectionComplete: boolean;
  tapToRevealLabel: string;
  accentGold: string;
  borderSubtle: string;
  bgInput: string;
  textMuted: string;
  textPrimary: string;
  isDark: boolean;
  onPressSlot: (slotIdx: number) => void;
  onDeselect: (slotIdx: number) => void;
}

const SlotItemAnimated: React.FC<SlotItemAnimatedProps> = React.memo(
  ({
    slotIdx,
    label,
    card,
    isRevealed,
    isActiveBackdrop,
    isSelectionComplete,
    tapToRevealLabel,
    accentGold,
    borderSubtle,
    bgInput,
    textMuted,
    textPrimary,
    isDark,
    onPressSlot,
    onDeselect,
  }) => {
    const arriveScale = useSharedValue(card ? 1 : 0.85);
    const flipSpin = useSharedValue(isRevealed ? 1 : 0);
    const glowOpacity = useSharedValue(0);
    const hasCardRef = useRef(Boolean(card));

    useEffect(() => {
      if (card && !hasCardRef.current) {
        hasCardRef.current = true;
        arriveScale.value = 0.78;
        arriveScale.value = withSpring(1, { damping: 14, stiffness: 220 });
        glowOpacity.value = withSequence(
          withTiming(1, { duration: 160, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) })
        );
      } else if (!card && hasCardRef.current) {
        hasCardRef.current = false;
        arriveScale.value = 0.85;
        flipSpin.value = 0;
        glowOpacity.value = 0;
      }
    }, [card, arriveScale, flipSpin, glowOpacity]);

    useEffect(() => {
      flipSpin.value = withTiming(isRevealed ? 1 : 0, {
        duration: 550,
        easing: Easing.out(Easing.cubic),
      });
    }, [isRevealed, flipSpin]);

    const backFaceStyle = useAnimatedStyle(() => {
      const rotateY = (flipSpin.value * 180);
      return {
        transform: [{ perspective: 900 }, { rotateY: `${rotateY}deg` }, { scale: arriveScale.value }],
      };
    });

    const frontFaceStyle = useAnimatedStyle(() => {
      const rotateY = 180 + flipSpin.value * 180;
      return {
        transform: [{ perspective: 900 }, { rotateY: `${rotateY}deg` }, { scale: arriveScale.value }],
      };
    });

    const glowBorderStyle = useAnimatedStyle(() => ({
      opacity: glowOpacity.value,
      transform: [{ scale: 1 + glowOpacity.value * 0.06 }],
    }));

    const slotAccent = card && isRevealed ? getMobileCardBackdropTheme(card).accentColor : accentGold;
    const activeBorderColor = isActiveBackdrop
      ? slotAccent
      : card
        ? accentGold
        : borderSubtle;

    return (
      <View style={styles.slotItem}>
        <TouchableOpacity
          activeOpacity={card ? 0.8 : 1}
          disabled={!card}
          onPress={() => {
            if (!card) return;
            if (!isSelectionComplete && !isRevealed) {
              triggerLightHaptic();
              onDeselect(slotIdx);
            } else {
              onPressSlot(slotIdx);
            }
          }}
          style={[
            styles.slotCardBox,
            {
              backgroundColor: card ? 'transparent' : bgInput,
              borderColor: activeBorderColor,
              borderWidth: isActiveBackdrop ? 2.5 : 1.5,
              borderStyle: card ? 'solid' : 'dashed',
            },
          ]}
        >
          {card ? (
            <View style={StyleSheet.absoluteFill}>
              {/* Mặt sau lá bài (Úp cho đến khi người dùng chạm mở) */}
              <Animated.View style={[styles.cardFlipFace, backFaceStyle]}>
                <CardBackGraphic borderColor={accentGold} accentColor={accentGold} iconSize={16} />
                {isSelectionComplete && !isRevealed && (
                  <View style={styles.tapRevealOverlay} pointerEvents="none">
                    <View style={styles.tapRevealPill}>
                      <Text style={styles.tapRevealText} numberOfLines={1}>
                        {tapToRevealLabel}
                      </Text>
                    </View>
                  </View>
                )}
              </Animated.View>

              {/* Mặt trước lá bài (Lộ diện sau khi chạm mở) */}
              <Animated.View style={[styles.cardFlipFace, frontFaceStyle]}>
                <Image
                  source={{ uri: resolveCardImage(card.img) }}
                  style={styles.slotCardImg}
                  resizeMode="cover"
                />
              </Animated.View>

              {!isSelectionComplete && !isRevealed && (
                <View style={styles.removeBadge}>
                  <X size={10} color="#ffffff" />
                </View>
              )}
            </View>
          ) : (
            <Sparkles size={14} color={textMuted} />
          )}
          <Animated.View
            pointerEvents="none"
            style={[styles.slotGlowOverlay, { borderColor: slotAccent }, glowBorderStyle]}
          />
        </TouchableOpacity>

        <Text
          style={[
            styles.slotLabel,
            {
              color: isActiveBackdrop ? slotAccent : card ? accentGold : textMuted,
              textShadowColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.85)',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 4,
            },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {card && isRevealed && (
          <Text
            style={[
              styles.slotCardName,
              {
                color: textPrimary,
                textShadowColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.85)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 4,
              },
            ]}
            numberOfLines={1}
          >
            {card.name}
          </Text>
        )}
      </View>
    );
  }
);

interface TarotSpreadViewProps {
  deck: TarotCardData[];
  selectedIndices: number[];
  revealedSlots: [boolean, boolean, boolean];
  activeBackdropIndex: number | null;
  isShuffling: boolean;
  onSelectCard: (index: number) => void;
  onDeselectSlot: (slotPosition: number) => void;
  onPressSlot: (slotPosition: number) => void;
  onRevealAll: () => void;
  onReshuffle: () => void;
  onProceedToContext: () => void;
}

export const TarotSpreadView: React.FC<TarotSpreadViewProps> = ({
  deck,
  selectedIndices,
  revealedSlots,
  activeBackdropIndex,
  isShuffling,
  onSelectCard,
  onDeselectSlot,
  onPressSlot,
  onRevealAll,
  onReshuffle,
  onProceedToContext,
}) => {
  const { colors, isDark } = useTheme();
  const { language, t } = useLanguage();

  // Shared values trung tâm điều khiển Vòm Cầu 3D 60 FPS (không bao giờ dừng khi rút bài)
  const rotY = useSharedValue(0);
  const rotX = useSharedValue(0);
  const panStartY = useSharedValue(0);
  const panStartX = useSharedValue(0);
  const velY = useSharedValue(0);
  const velX = useSharedValue(0);
  const isDragging = useSharedValue(false);

  // Hoạt ảnh sao lấp lánh nền vũ trụ
  const starPulse = useSharedValue(0.65);

  // Hoạt ảnh xáo bài 2 tụ đan xen
  const shuffleLeftX = useSharedValue(0);
  const shuffleRightX = useSharedValue(0);

  useEffect(() => {
    starPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.45, { duration: 2200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [starPulse]);

  useEffect(() => {
    if (isShuffling) {
      shuffleLeftX.value = withRepeat(
        withSequence(
          withTiming(-46, { duration: 220, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) })
        ),
        3,
        false
      );
      shuffleRightX.value = withRepeat(
        withSequence(
          withTiming(46, { duration: 220, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) })
        ),
        3,
        false
      );
    } else {
      shuffleLeftX.value = withSpring(0);
      shuffleRightX.value = withSpring(0);
    }
  }, [isShuffling, shuffleLeftX, shuffleRightX]);

  // Vòng lặp 60 FPS liên tục trên UI Thread: tự xoay vĩnh cửu (~0.18°/frame) + quán tính sau khi vuốt
  useFrameCallback((frameInfo) => {
    const dt = Math.min(frameInfo.timeSincePreviousFrame ?? 16.67, 50) / 16.67;
    if (!isDragging.value) {
      if (Math.abs(velY.value) > 0.01 || Math.abs(velX.value) > 0.01) {
        rotY.value += velY.value * dt;
        rotX.value = Math.max(-24, Math.min(24, rotX.value + velX.value * dt));
        const damp = Math.pow(0.93, dt);
        velY.value *= damp;
        velX.value *= damp;
      }
      // Quả cầu luôn tự xoay đều bất kể người dùng đã chọn 1, 2 hay 3 lá bài
      rotY.value += 0.18 * dt;
    }
  });

  const panGesture = Gesture.Pan()
    .minDistance(5)
    .onStart(() => {
      isDragging.value = true;
      panStartY.value = rotY.value;
      panStartX.value = rotX.value;
      velY.value = 0;
      velX.value = 0;
    })
    .onUpdate((e) => {
      rotY.value = panStartY.value + e.translationX * 0.32;
      const nextX = panStartX.value + e.translationY * 0.18;
      rotX.value = Math.max(-24, Math.min(24, nextX));
    })
    .onEnd((e) => {
      velY.value = Math.max(-3.6, Math.min(3.6, e.velocityX * 0.004));
      velX.value = Math.max(-1.4, Math.min(1.4, e.velocityY * 0.002));
      isDragging.value = false;
    })
    .onFinalize(() => {
      isDragging.value = false;
    });

  const shuffleLeftStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shuffleLeftX.value }, { rotate: '-5deg' }],
  }));
  const shuffleRightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shuffleRightX.value }, { rotate: '5deg' }],
  }));
  const starsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: starPulse.value,
  }));

  const handleCardPress = (idx: number) => {
    if (selectedIndices.length >= 3 || selectedIndices.includes(idx)) return;
    if (selectedIndices.length === 2) {
      triggerSuccessHaptic();
    } else {
      triggerMediumHaptic();
    }
    onSelectCard(idx);
  };

  const slotLabels = [t('slotPast'), t('slotPresent'), t('slotFuture')];

  if (isShuffling) {
    return (
      <View style={styles.shuffleOuterPad}>
        <View style={[styles.shuffleContainer, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
          <View style={styles.shuffleDeckStage}>
            <Animated.View style={[styles.shufflePile, shuffleLeftStyle]}>
              <CardBackGraphic borderColor={colors.accentPurple} accentColor={colors.accentPurple} />
            </Animated.View>
            <Animated.View style={[styles.shufflePile, shuffleRightStyle]}>
              <CardBackGraphic borderColor={colors.accentGold} accentColor={colors.accentGold} />
            </Animated.View>
          </View>
          <Text style={[styles.shuffleTitle, { color: colors.accentGold }]}>{t('shufflingTitle')}</Text>
          <Text style={[styles.shuffleSubtitle, { color: colors.textSecondary }]}>{t('shufflingSubtitle')}</Text>
        </View>
      </View>
    );
  }

  const isComplete = selectedIndices.length === 3;
  const allRevealed = isComplete && revealedSlots.every(Boolean);
  const activeCard =
    activeBackdropIndex !== null && revealedSlots[activeBackdropIndex] && selectedIndices[activeBackdropIndex] !== undefined
      ? deck[selectedIndices[activeBackdropIndex]]
      : undefined;
  const activeBackdropTheme = activeCard ? getMobileCardBackdropTheme(activeCard) : null;

  return (
    <View style={styles.spreadRoot}>
      {/* Thanh 3 Ô Vận Mệnh (Quá khứ - Hiện tại - Tương lai) với nền trong suốt nhẹ xuyên thấu Backdrop */}
      <View style={[styles.topSectionPad, isComplete && styles.topSectionExpanded]}>
        <View
          style={[
            styles.slotsPanel,
            {
              backgroundColor: isDark ? 'rgba(9, 8, 18, 0.25)' : 'rgba(248, 246, 240, 0.35)',
              borderColor: isDark ? 'rgba(168, 85, 247, 0.24)' : colors.borderSubtle,
            },
          ]}
        >
          <View style={styles.slotsHeader}>
            <Text style={[styles.counterText, { color: colors.accentGold }]}>
              {t('spreadCounterPrefix')} {selectedIndices.length} / 3
            </Text>
            <TouchableOpacity
              onPress={() => {
                triggerLightHaptic();
                onReshuffle();
              }}
              style={[styles.reshuffleBtn, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}
            >
              <RefreshCcw size={13} color={colors.textSecondary} />
              <Text style={[styles.reshuffleText, { color: colors.textSecondary }]}>{t('reshuffleBtn')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.slotsRow}>
            {[0, 1, 2].map((slotIdx) => {
              const cardIdx = selectedIndices[slotIdx];
              const card = cardIdx !== undefined ? deck[cardIdx] : undefined;

              return (
                <SlotItemAnimated
                  key={slotIdx}
                  slotIdx={slotIdx}
                  label={slotLabels[slotIdx]}
                  card={card}
                  isRevealed={Boolean(card && revealedSlots[slotIdx])}
                  isActiveBackdrop={Boolean(card && revealedSlots[slotIdx] && activeBackdropIndex === slotIdx)}
                  isSelectionComplete={isComplete}
                  tapToRevealLabel={t('tapToReveal')}
                  accentGold={colors.accentGold}
                  borderSubtle={colors.borderSubtle}
                  bgInput={colors.bgInput}
                  textMuted={colors.textMuted}
                  textPrimary={colors.textPrimary}
                  isDark={isDark}
                  onPressSlot={onPressSlot}
                  onDeselect={onDeselectSlot}
                />
              );
            })}
          </View>
        </View>

        {isComplete ? (
          allRevealed ? (
            <View style={styles.revealActionsWrap}>
              {activeCard && activeBackdropTheme && (
                <View
                  style={[
                    styles.auraBanner,
                    {
                      backgroundColor: isDark ? 'rgba(19, 17, 28, 0.68)' : 'rgba(255, 255, 255, 0.78)',
                      borderColor: activeBackdropTheme.accentColor,
                    },
                  ]}
                >
                  <Sparkles size={13} color={activeBackdropTheme.accentColor} />
                  <Text style={[styles.auraBannerText, { color: colors.textPrimary }]} numberOfLines={1}>
                    {t('activeBackdropLabel')} {activeCard.name} •{' '}
                    {language === 'en' ? activeBackdropTheme.elementLabelEn : activeBackdropTheme.elementLabelVi}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => {
                  triggerMediumHaptic();
                  onProceedToContext();
                }}
                activeOpacity={0.85}
                style={styles.continueWrapper}
              >
                <LinearGradient
                  colors={colors.gradientButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.continueBtn}
                >
                  <Text style={styles.continueText}>{t('continueContextBtn')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.revealActionsWrap}>
              <Text
                style={[
                  styles.promptText,
                  {
                    color: colors.textPrimary,
                    textShadowColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.85)',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 4,
                  },
                ]}
              >
                {t('revealPrompt')}
              </Text>
              <TouchableOpacity
                onPress={onRevealAll}
                activeOpacity={0.85}
                style={styles.continueWrapper}
              >
                <LinearGradient
                  colors={['#d97706', '#9333ea']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.continueBtn}
                >
                  <Sparkles size={16} color="#ffffff" />
                  <Text style={styles.continueText}>{t('revealAllBtn')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )
        ) : (
          <Text style={[styles.promptText, { color: colors.textSecondary }]}>{t('spreadPrompt')}</Text>
        )}
      </View>

      {/* Vòm Cầu Vũ Trụ 3D Tràn Viền (ẩn khi đã chọn đủ 3 lá để tập trung chạm mở từng lá) */}
      {!isComplete && (
        <View style={styles.domeViewport}>
        {/* Nền tinh vân tràn viền */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(10, 10, 15, 0)', 'rgba(67, 20, 118, 0.28)', 'rgba(10, 10, 15, 0.95)']
              : ['rgba(248, 246, 240, 0)', 'rgba(126, 34, 206, 0.08)', 'rgba(248, 246, 240, 0.9)']
          }
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Hạt sao lấp lánh */}
        <Animated.View style={[StyleSheet.absoluteFill, starsAnimatedStyle]} pointerEvents="none">
          {COSMIC_STARS.map((st, idx) => (
            <View
              key={idx}
              style={[
                styles.starDot,
                {
                  top: st.top,
                  left: st.left,
                  width: st.size,
                  height: st.size,
                  borderRadius: st.size / 2,
                  backgroundColor: isDark ? st.color : 'rgba(126, 34, 206, 0.4)',
                },
              ]}
            />
          ))}
        </Animated.View>

        {/* Vùng tương tác xoay 360° */}
        <GestureDetector gesture={panGesture}>
          <View style={styles.domeCenterStage}>
            {deck.slice(0, CARD_RING_META.length).map((_, idx) => {
              const meta = CARD_RING_META[idx];
              return (
                <SphereCardItem
                  key={idx}
                  index={idx}
                  tierPhiDeg={meta.tierPhiDeg}
                  baseThetaDeg={meta.baseThetaDeg}
                  rotY={rotY}
                  rotX={rotX}
                  isSelected={selectedIndices.includes(idx)}
                  isDragging={isDragging}
                  onSelect={handleCardPress}
                  accentGold={colors.accentGold}
                />
              );
            })}
          </View>
        </GestureDetector>
      </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  shuffleOuterPad: {
    paddingHorizontal: 16,
  },
  shuffleContainer: {
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 48,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  shuffleDeckStage: {
    width: 180,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  shufflePile: {
    position: 'absolute',
    width: 82,
    height: 132,
  },
  shuffleTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  shuffleSubtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
  spreadRoot: {
    flex: 1,
    width: '100%',
  },
  topSectionPad: {
    paddingHorizontal: 16,
    gap: 10,
    zIndex: 20,
  },
  topSectionExpanded: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 24,
  },
  slotsPanel: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  slotsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '800',
  },
  reshuffleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    minHeight: 36,
    borderRadius: 10,
    borderWidth: 1,
  },
  reshuffleText: {
    fontSize: 11,
    fontWeight: '700',
  },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  slotItem: {
    flex: 1,
    alignItems: 'center',
    minWidth: 44,
  },
  slotCardBox: {
    width: '100%',
    maxWidth: 108,
    aspectRatio: 7 / 12,
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 5,
  },
  cardFlipFace: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backfaceVisibility: 'hidden',
  },
  tapRevealOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 8,
    paddingHorizontal: 4,
    backgroundColor: 'rgba(10, 6, 20, 0.28)',
  },
  tapRevealPill: {
    backgroundColor: 'rgba(251, 191, 36, 0.94)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tapRevealText: {
    color: '#1a0d2e',
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  revealActionsWrap: {
    gap: 10,
    marginTop: 4,
  },
  auraBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  auraBannerText: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
  },
  slotCardImg: {
    width: '100%',
    height: '100%',
  },
  removeBadge: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotLabel: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  slotCardName: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
    textAlign: 'center',
  },
  promptText: {
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 6,
  },
  continueWrapper: {
    marginTop: 2,
  },
  continueBtn: {
    minHeight: 46,
    borderRadius: 14,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  domeViewport: {
    flex: 1,
    minHeight: 330,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    marginTop: 2,
  },
  starDot: {
    position: 'absolute',
  },
  domeCenterStage: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sphereCardWrapper: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: CARD_W,
    height: CARD_H,
    marginLeft: -CARD_W / 2,
    marginTop: -CARD_H / 2,
  },
  sphereCardPressable: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  drawnGhostCard: {
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  burstRing: {
    position: 'absolute',
    left: (CARD_W - 64) / 2,
    top: (CARD_H - 64) / 2,
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
  },
  slotGlowOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 10,
    borderWidth: 2.5,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
  },
});
