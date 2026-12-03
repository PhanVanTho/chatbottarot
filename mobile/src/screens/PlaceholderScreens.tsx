import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { History, Sparkles, Sun, Zap } from 'lucide-react-native';
import { CosmicHeader } from '../components/CosmicHeader';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { TranslationKey } from '../utils/i18n';

interface PhasePlaceholderProps {
  icon: React.ReactNode;
  phaseLabel: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  headerKey: TranslationKey;
}

const PhasePlaceholderBase: React.FC<PhasePlaceholderProps> = ({
  icon,
  phaseLabel,
  titleKey,
  descKey,
  headerKey,
}) => {
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <CosmicHeader title={t(headerKey)} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={colors.gradientHero} style={[styles.card, { borderColor: colors.borderSubtle }]}>
          <View style={[styles.iconWrap, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.borderAccent }]}>
            {icon}
          </View>

          <View style={[styles.badge, { backgroundColor: colors.accentGoldSoft, borderColor: colors.borderAccent }]}>
            <Text style={[styles.badgeText, { color: colors.accentGold }]}>
              {phaseLabel} • {t('phaseBadge')}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>{t(titleKey)}</Text>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{t(descKey)}</Text>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
};

export const ReadingPlaceholderScreen: React.FC = () => {
  const { colors } = useTheme();
  return (
    <PhasePlaceholderBase
      icon={<Sparkles size={34} color={colors.accentGold} />}
      phaseLabel="PHASE 2"
      headerKey="tabReading"
      titleKey="readingTitle"
      descKey="readingDesc"
    />
  );
};

export const DailyOraclePlaceholderScreen: React.FC = () => {
  const { colors } = useTheme();
  return (
    <PhasePlaceholderBase
      icon={<Sun size={34} color={colors.accentGold} />}
      phaseLabel="PHASE 3"
      headerKey="tabDaily"
      titleKey="dailyTitle"
      descKey="dailyDesc"
    />
  );
};

export const HistoryPlaceholderScreen: React.FC = () => {
  const { colors } = useTheme();
  return (
    <PhasePlaceholderBase
      icon={<History size={34} color={colors.accentPurple} />}
      phaseLabel="PHASE 3"
      headerKey="tabHistory"
      titleKey="historyTitle"
      descKey="historyDesc"
    />
  );
};

export const PaymentPlaceholderScreen: React.FC = () => {
  const { colors } = useTheme();
  return (
    <PhasePlaceholderBase
      icon={<Zap size={34} color={colors.accentGold} />}
      phaseLabel="PHASE 4"
      headerKey="tabPayment"
      titleKey="paymentTitle"
      descKey="paymentDesc"
    />
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
  },
  iconWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  badge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
  desc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 320,
  },
});

