import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Coins, Moon, Sparkles, Sun, Volume2, VolumeX } from 'lucide-react-native';
import { useAudio } from '../contexts/AudioContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { triggerLightHaptic } from '../utils/haptics';

interface CosmicHeaderProps {
  title?: string;
}

export const CosmicHeader: React.FC<CosmicHeaderProps> = ({ title }) => {
  const { user } = useAuth();
  const { isAudioEnabled, toggleAudio } = useAudio();
  const { colors, isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();

  const handleAudioToggle = () => {
    triggerLightHaptic();
    toggleAudio();
  };

  const handleThemeToggle = () => {
    triggerLightHaptic();
    toggleTheme();
  };

  const handleLangToggle = () => {
    triggerLightHaptic();
    toggleLanguage();
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bgSecondary,
          borderBottomColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.brandRow}>
        <View style={[styles.logoBadge, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.borderAccent }]}>
          <Sparkles size={18} color={colors.accentGold} />
        </View>
        <View style={styles.titleBlock}>
          <Text style={[styles.brandTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {title || t('siteTitle')}
          </Text>
          <Text style={[styles.brandSubtitle, { color: colors.textMuted }]} numberOfLines={1}>
            {t('siteSubtitle')}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        {user && (
          <View
            style={[
              styles.tokenBadge,
              { backgroundColor: colors.accentGoldSoft, borderColor: colors.borderAccent },
            ]}
          >
            <Coins size={13} color={colors.accentGold} />
            <Text style={[styles.tokenText, { color: colors.accentGold }]}>
              {(user.token_balance ?? 0).toFixed(2)}
            </Text>
          </View>
        )}

        <TouchableOpacity
          onPress={handleAudioToggle}
          activeOpacity={0.75}
          style={[
            styles.iconBtn,
            {
              backgroundColor: isAudioEnabled ? colors.accentGoldSoft : colors.bgCard,
              borderColor: isAudioEnabled ? colors.borderAccent : colors.borderSubtle,
            },
          ]}
          accessibilityLabel={isAudioEnabled ? t('audioOnLabel') : t('audioOffLabel')}
        >
          {isAudioEnabled ? (
            <Volume2 size={17} color={colors.accentGold} />
          ) : (
            <VolumeX size={17} color={colors.textMuted} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLangToggle}
          activeOpacity={0.75}
          style={[
            styles.pillBtn,
            { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle },
          ]}
          accessibilityLabel="Toggle Language"
        >
          <Text style={[styles.pillText, { color: colors.textPrimary }]}>
            {language.toUpperCase()}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleThemeToggle}
          activeOpacity={0.75}
          style={[
            styles.iconBtn,
            { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle },
          ]}
          accessibilityLabel="Toggle Theme"
        >
          {isDark ? (
            <Sun size={17} color={colors.accentGold} />
          ) : (
            <Moon size={17} color={colors.accentPurple} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 6,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  titleBlock: {
    flex: 1,
  },
  brandTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    fontSize: 10.5,
    marginTop: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tokenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
  },
  tokenText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  pillBtn: {
    minWidth: 38,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  pillText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

