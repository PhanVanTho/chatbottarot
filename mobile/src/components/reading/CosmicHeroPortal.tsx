import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles } from 'lucide-react-native';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { triggerMediumHaptic } from '../../utils/haptics';
import { CardBackGraphic } from './CardBackGraphic';

const ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

interface CosmicHeroPortalProps {
  onStart: () => void;
}

export const CosmicHeroPortal: React.FC<CosmicHeroPortalProps> = ({ onStart }) => {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const outerRotation = useSharedValue(0);
  const innerRotation = useSharedValue(360);
  const floatCenter = useSharedValue(0);
  const floatSide = useSharedValue(0);

  useEffect(() => {
    outerRotation.value = withRepeat(
      withTiming(360, { duration: 45000, easing: Easing.linear }),
      -1,
      false
    );
    innerRotation.value = withRepeat(
      withTiming(0, { duration: 32000, easing: Easing.linear }),
      -1,
      false
    );
    floatCenter.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    floatSide.value = withRepeat(
      withSequence(
        withTiming(-7, { duration: 2300, easing: Easing.inOut(Easing.ease) }),
        withTiming(2, { duration: 2300, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [outerRotation, innerRotation, floatCenter, floatSide]);

  const outerRingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${outerRotation.value}deg` }],
  }));

  const innerRingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${innerRotation.value}deg` }],
  }));

  const centerCardStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { translateY: floatCenter.value }, { scale: 1.05 }],
  }));

  const leftCardStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { translateX: -40 },
      { translateY: floatSide.value },
      { rotateY: '-16deg' },
      { rotateZ: '-12deg' },
    ],
  }));

  const rightCardStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { translateX: 40 },
      { translateY: floatSide.value },
      { rotateY: '16deg' },
      { rotateZ: '12deg' },
    ],
  }));

  const handleStart = () => {
    triggerMediumHaptic();
    onStart();
  };

  return (
    <LinearGradient colors={colors.gradientHero} style={[styles.container, { borderColor: colors.borderSubtle }]}>
      {/* Zodiac Astral Ring + 3 Levitating Cards */}
      <TouchableOpacity activeOpacity={0.9} onPress={handleStart} style={styles.portalBox}>
        <Animated.View style={[styles.outerRing, { borderColor: colors.borderSubtle }, outerRingStyle]}>
          {ZODIAC_GLYPHS.map((glyph, idx) => {
            const rad = ((idx * 30 - 90) * Math.PI) / 180;
            const r = 112;
            const x = Math.cos(rad) * r;
            const y = Math.sin(rad) * r;
            return (
              <View
                key={idx}
                style={[
                  styles.glyphHolder,
                  { transform: [{ translateX: x }, { translateY: y }] },
                ]}
              >
                <Text style={[styles.glyphText, { color: colors.accentPurple }]}>{glyph}</Text>
              </View>
            );
          })}
        </Animated.View>

        <Animated.View style={[styles.innerRing, { borderColor: colors.borderAccent }, innerRingStyle]} />

        {/* 3 Levitating 3D Cards */}
        <View style={styles.cardsStage}>
          <Animated.View style={[styles.sideCard, leftCardStyle]}>
            <CardBackGraphic borderColor="rgba(168, 85, 247, 0.6)" accentColor={colors.accentPurple} iconSize={16} />
          </Animated.View>

          <Animated.View style={[styles.sideCard, rightCardStyle]}>
            <CardBackGraphic borderColor="rgba(245, 158, 11, 0.55)" accentColor={colors.accentGold} iconSize={16} />
          </Animated.View>

          <Animated.View style={[styles.centerCard, centerCardStyle]}>
            <CardBackGraphic borderColor={colors.accentGold} accentColor={colors.accentGold} iconSize={22} />
          </Animated.View>
        </View>
      </TouchableOpacity>

      {/* Hero Typography */}
      <View style={[styles.badge, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.borderAccent }]}>
        <Sparkles size={13} color={colors.accentGold} />
        <Text style={[styles.badgeText, { color: colors.accentGold }]}>{t('heroBadge')}</Text>
      </View>

      <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>{t('heroTitle')}</Text>
      <Text style={[styles.heroDesc, { color: colors.textSecondary }]}>{t('heroDesc')}</Text>

      {/* Primary CTA */}
      <TouchableOpacity onPress={handleStart} activeOpacity={0.85} style={styles.ctaWrapper}>
        <LinearGradient
          colors={colors.gradientButton}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.ctaBtn}
        >
          <Text style={styles.ctaText}>{t('startReadingBtn')}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 24,
    alignItems: 'center',
  },
  portalBox: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  outerRing: {
    position: 'absolute',
    width: 248,
    height: 248,
    borderRadius: 124,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyphHolder: {
    position: 'absolute',
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyphText: {
    fontSize: 13,
    opacity: 0.78,
  },
  innerRing: {
    position: 'absolute',
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  cardsStage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  sideCard: {
    position: 'absolute',
    width: 68,
    height: 112,
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  centerCard: {
    position: 'absolute',
    width: 78,
    height: 126,
    zIndex: 30,
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 14,
    elevation: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 8,
  },
  heroDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 22,
    maxWidth: 320,
  },
  ctaWrapper: {
    width: '100%',
  },
  ctaBtn: {
    minHeight: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  ctaText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
  },
});

