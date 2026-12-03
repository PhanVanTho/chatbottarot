import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';
import { TarotCardData } from '../types';
import {
  DEFAULT_AMBIENT_COLORS_DARK,
  DEFAULT_AMBIENT_COLORS_LIGHT,
  getMobileCardBackdropTheme,
} from '../utils/tarotBackdrop';

interface AmbientCardBackdropProps {
  activeCard?: TarotCardData | null;
  isRevealed?: boolean;
}

/**
 * AmbientCardBackdrop renders a 2-layer fixed background across mobile screens:
 * Layer 1: Default Ambient Mesh gradient (Mystic Dark / Celestial Ivory)
 * Layer 2: Crossfading (650ms Reanimated) revealed card artwork + elemental gradient + WCAG scrim
 */
export const AmbientCardBackdrop: React.FC<AmbientCardBackdropProps> = ({
  activeCard = null,
  isRevealed = false,
}) => {
  const { isDark } = useTheme();
  const showActive = Boolean(isRevealed && activeCard);
  const backdrop = getMobileCardBackdropTheme(activeCard);

  const [imgFailed, setImgFailed] = useState(false);
  const [useFallbackImg, setUseFallbackImg] = useState(false);
  const fadeProgress = useSharedValue(showActive ? 1 : 0);

  useEffect(() => {
    setImgFailed(false);
    setUseFallbackImg(false);
    fadeProgress.value = withTiming(showActive ? 1 : 0, {
      duration: 650,
      easing: Easing.out(Easing.cubic),
    });
  }, [showActive, backdrop.imageUrl, activeCard?.name, fadeProgress]);

  const activeLayerStyle = useAnimatedStyle(() => ({
    opacity: fadeProgress.value,
  }));

  const resolvedImgUri =
    useFallbackImg && backdrop.fallbackImageUrl && backdrop.fallbackImageUrl !== backdrop.imageUrl
      ? backdrop.fallbackImageUrl
      : backdrop.imageUrl;

  const isCustomActive = backdrop.hasCustomBackdrop && !useFallbackImg;
  const imageOpacity = isCustomActive ? 0.62 : isDark ? 0.48 : 0.36;

  return (
    <View style={styles.root} pointerEvents="none">
      {/* Layer 1: Default Ambient Mesh Gradient */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: isDark ? '#07060d' : '#f8f6f0' },
        ]}
      />
      <LinearGradient
        colors={isDark ? DEFAULT_AMBIENT_COLORS_DARK : DEFAULT_AMBIENT_COLORS_LIGHT}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Layer 2: Revealed Card Backdrop + Elemental Color Wash + WCAG Scrim */}
      {showActive && (
        <Animated.View style={[StyleSheet.absoluteFill, activeLayerStyle]}>
          {resolvedImgUri && !imgFailed && (
            <Animated.Image
              source={{ uri: resolvedImgUri }}
              resizeMode="cover"
              onError={() => {
                if (!useFallbackImg && backdrop.fallbackImageUrl && backdrop.fallbackImageUrl !== backdrop.imageUrl) {
                  setUseFallbackImg(true);
                } else {
                  setImgFailed(true);
                }
              }}
              style={[StyleSheet.absoluteFill, { opacity: imageOpacity }]}
            />
          )}

          <LinearGradient
            colors={isDark ? backdrop.colorsDark : backdrop.colorsLight}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Vignette Scrim: clearer center behind 3 slots, darker edges/bottom for WCAG text */}
          <LinearGradient
            colors={
              isDark
                ? ['rgba(7, 6, 13, 0.58)', 'rgba(7, 6, 13, 0.18)', 'rgba(7, 6, 13, 0.86)']
                : ['rgba(248, 246, 240, 0.72)', 'rgba(248, 246, 240, 0.40)', 'rgba(248, 246, 240, 0.88)']
            }
            locations={[0, 0.38, 1]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 0,
  },
});

