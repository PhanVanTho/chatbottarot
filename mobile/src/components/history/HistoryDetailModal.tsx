import React, { useMemo } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { Calendar, MessageCircleQuestion, X } from 'lucide-react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { HistoryReadingSession, RootTabParamList, TarotCardData } from '../../types';
import { triggerLightHaptic } from '../../utils/haptics';
import { normalizeVietnameseNFC } from '../../utils/i18n';
import { matchCardFromDeck } from '../../utils/tarotParser';
import { DestinyShowcase } from '../reading/DestinyShowcase';

interface HistoryDetailModalProps {
  visible: boolean;
  session: HistoryReadingSession | null;
  deck: TarotCardData[];
  onClose: () => void;
}

const formatDisplayDate = (isoOrSql?: string): string => {
  if (!isoOrSql) return '';
  const parsed = new Date(isoOrSql.includes('T') ? isoOrSql : isoOrSql.replace(' ', 'T') + 'Z');
  if (Number.isNaN(parsed.getTime())) return isoOrSql;
  return parsed.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const HistoryDetailModal: React.FC<HistoryDetailModalProps> = ({
  visible,
  session,
  deck,
  onClose,
}) => {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const { user, updateTokenBalance } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();

  const selectedCards: TarotCardData[] = useMemo(() => {
    if (!session?.cards || session.cards.length === 0) return [];
    return session.cards.map((name) => {
      const found = matchCardFromDeck(name, deck);
      return found || { name: normalizeVietnameseNFC(name), img: '' };
    });
  }, [deck, session]);

  if (!session) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top', 'bottom']}>
        {/* Top Modal Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: colors.bgSecondary, borderBottomColor: colors.borderSubtle },
          ]}
        >
          <View style={styles.headerTextWrap}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {t('historyDetailTitle')}
            </Text>
            <View style={styles.metaRow}>
              <Calendar size={12} color={colors.accentGold} />
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                {formatDisplayDate(session.created_at)}
              </Text>
              <View style={[styles.domainChip, { backgroundColor: colors.accentPurpleSoft }]}>
                <Text style={[styles.domainChipText, { color: colors.accentPurple }]}>
                  {normalizeVietnameseNFC(session.field)}
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => {
              triggerLightHaptic();
              onClose();
            }}
            style={[styles.closeBtn, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}
            accessibilityLabel="Close"
          >
            <X size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Tóm tắt câu hỏi bối cảnh */}
          <View style={[styles.questionCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
            <View style={styles.questionHead}>
              <MessageCircleQuestion size={15} color={colors.accentGold} />
              <Text style={[styles.questionLabel, { color: colors.accentGold }]}>
                {session.isFollowup ? t('historyFollowupBadge') : t('questionLabel')}
              </Text>
            </View>
            <Text style={[styles.questionBody, { color: colors.textPrimary }]}>
              {normalizeVietnameseNFC(session.context)}
            </Text>
          </View>

          {/* Tái sử dụng DestinyShowcase đầy đủ 3 lá, 5s Takeaway, 4 Nguyên tố & Story 9:16 */}
          <DestinyShowcase
            rawAnswer={session.answer}
            deck={deck}
            selectedCards={selectedCards}
            field={session.field}
            question={session.context}
            tokensCharged={session.tokens_charged ?? 0}
            userTokenBalance={user?.token_balance ?? 0}
            onBalanceUpdated={updateTokenBalance}
            onNewReading={() => {
              onClose();
              navigation.navigate('Reading');
            }}
          />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerTextWrap: {
    flex: 1,
    gap: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  domainChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  domainChipText: {
    fontSize: 10,
    fontWeight: '800',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  questionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  questionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  questionLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  questionBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
  },
});

