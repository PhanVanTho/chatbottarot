import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Droplets, Flame, Mountain, Sparkles, Wind } from 'lucide-react-native';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';

interface ElementalBalanceChartProps {
  cards: string[];
}

const getElementForCard = (cardName: string): 'fire' | 'water' | 'air' | 'earth' => {
  const lower = cardName.toLowerCase();

  if (lower.includes('wand') || lower.includes('gậy')) return 'fire';
  if (lower.includes('cup') || lower.includes('ly') || lower.includes('cốc')) return 'water';
  if (lower.includes('sword') || lower.includes('kiếm')) return 'air';
  if (lower.includes('pentacle') || lower.includes('tiền') || lower.includes('xu')) return 'earth';

  if (/emperor|strength|temperance|sun|tower|chariot/i.test(lower)) return 'fire';
  if (/priestess|death|moon|hanged|judgement/i.test(lower)) return 'water';
  if (/magician|fool|lovers|justice|star|wheel/i.test(lower)) return 'air';
  if (/empress|hierophant|hermit|devil|world/i.test(lower)) return 'earth';

  const charCode = lower.charCodeAt(0) + lower.charCodeAt(Math.max(0, lower.length - 1));
  const elements: Array<'fire' | 'water' | 'air' | 'earth'> = ['fire', 'water', 'air', 'earth'];
  return elements[charCode % 4];
};

export const ElementalBalanceChart: React.FC<ElementalBalanceChartProps> = ({ cards }) => {
  const { colors } = useTheme();
  const { language, t } = useLanguage();
  const isEn = language === 'en';

  if (!cards || cards.length === 0) return null;

  const counts = { fire: 0, water: 0, air: 0, earth: 0 };
  cards.forEach((c) => {
    counts[getElementForCard(c)] += 1;
  });

  const total = cards.length;
  const rows = [
    {
      key: 'fire',
      label: t('elementFire'),
      percent: Math.round((counts.fire / total) * 100),
      color: '#fb7185',
      gradient: ['#f59e0b', '#ef4444'] as const,
      icon: <Flame size={15} color="#fb7185" />,
    },
    {
      key: 'water',
      label: t('elementWater'),
      percent: Math.round((counts.water / total) * 100),
      color: '#22d3ee',
      gradient: ['#2dd4bf', '#0284c7'] as const,
      icon: <Droplets size={15} color="#22d3ee" />,
    },
    {
      key: 'air',
      label: t('elementAir'),
      percent: Math.round((counts.air / total) * 100),
      color: '#818cf8',
      gradient: ['#38bdf8', '#8b5cf6'] as const,
      icon: <Wind size={15} color="#818cf8" />,
    },
    {
      key: 'earth',
      label: t('elementEarth'),
      percent: Math.round((counts.earth / total) * 100),
      color: '#34d399',
      gradient: ['#84cc16', '#059669'] as const,
      icon: <Mountain size={15} color="#34d399" />,
    },
  ];

  const dominant = rows.reduce((best, item) => (item.percent > best.percent ? item : best), rows[0]);

  const getInsight = () => {
    if (dominant.key === 'fire') {
      return isEn
        ? 'Dynamic Fire dominance signals bold action and transformation—channel passion mindfully.'
        : 'Nguyên tố Lửa chiếm ưu thế phản ánh giai đoạn bứt phá mạnh mẽ. Hãy hành động quyết đoán nhưng giữ tâm điềm tĩnh.';
    }
    if (dominant.key === 'water') {
      return isEn
        ? 'Deep Water dominance invites you to trust intuitive wisdom and emotional truth.'
        : 'Nguyên tố Nước ngự trị khuyên bạn lắng nghe trực giác sâu sắc và dung dưỡng cảm xúc chân thật.';
    }
    if (dominant.key === 'air') {
      return isEn
        ? 'Sharp Air dominance highlights mental clarity, truth, and thoughtful strategy.'
        : 'Nguyên tố Khí chiếm lĩnh soi sáng tâm trí bằng sự minh triết, tư duy rõ ràng và giao tiếp thẳng thắn.';
    }
    return isEn
      ? 'Grounded Earth dominance favors patience, discipline, and tangible stability.'
      : 'Nguyên tố Đất vững chãi nhấn mạnh tính kỷ luật, sự kiên nhẫn và nền móng tài chính ổn định.';
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
      <View style={[styles.headerRow, { borderBottomColor: colors.borderSubtle }]}>
        <View style={styles.titleRow}>
          <Sparkles size={16} color={colors.accentGold} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('elementalTitle')}</Text>
        </View>
        <Text style={[styles.countBadge, { color: colors.accentGold, backgroundColor: colors.accentGoldSoft }]}>
          {cards.length} {isEn ? 'Cards' : 'Lá'}
        </Text>
      </View>

      <View style={styles.barsWrap}>
        {rows.map((el) => (
          <View key={el.key} style={styles.rowItem}>
            <View style={styles.labelLine}>
              <View style={styles.iconLabel}>
                {el.icon}
                <Text style={[styles.elName, { color: colors.textPrimary }]}>{el.label}</Text>
              </View>
              <Text style={[styles.elPercent, { color: el.color }]}>{el.percent}%</Text>
            </View>
            <View style={[styles.track, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
              {el.percent > 0 && (
                <LinearGradient
                  colors={el.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.fill, { width: `${el.percent}%` }]}
                />
              )}
            </View>
          </View>
        ))}
      </View>

      <Text style={[styles.insight, { color: colors.textSecondary, backgroundColor: colors.bgInput }]}>
        {getInsight()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  countBadge: {
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  barsWrap: {
    gap: 12,
  },
  rowItem: {
    gap: 5,
  },
  labelLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  elName: {
    fontSize: 13,
    fontWeight: '700',
  },
  elPercent: {
    fontSize: 12,
    fontWeight: '800',
  },
  track: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  insight: {
    fontSize: 12,
    lineHeight: 18,
    padding: 10,
    borderRadius: 12,
  },
});

