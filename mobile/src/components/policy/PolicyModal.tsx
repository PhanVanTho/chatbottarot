import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Markdown from 'react-native-markdown-display';
import { FileText, RefreshCw, X } from 'lucide-react-native';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { mobileApi } from '../../services/api';
import { PolicyItem, PolicySlug } from '../../types';
import { triggerLightHaptic } from '../../utils/haptics';
import { normalizeVietnameseNFC } from '../../utils/i18n';
import { cleanAiResponse } from '../../utils/tarotParser';

interface PolicyModalProps {
  visible: boolean;
  initialSlug?: PolicySlug;
  onClose: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({
  visible,
  initialSlug = 'terms',
  onClose,
}) => {
  const { colors } = useTheme();
  const { language, t } = useLanguage();

  const [activeSlug, setActiveSlug] = useState<PolicySlug>(initialSlug);
  const [cache, setCache] = useState<Record<string, PolicyItem>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (visible) {
      setActiveSlug(initialSlug);
    }
  }, [initialSlug, visible]);

  const fetchPolicy = useCallback(
    async (slug: PolicySlug, force = false) => {
      if (!force && cache[slug]) {
        setErrorMsg('');
        return;
      }

      setIsLoading(true);
      setErrorMsg('');
      try {
        const detail = await mobileApi.getPolicyBySlug(slug);
        setCache((prev) => ({ ...prev, [slug]: detail }));
      } catch (err: any) {
        setErrorMsg(err?.message || t('errNetwork'));
      } finally {
        setIsLoading(false);
      }
    },
    [cache, t]
  );

  useEffect(() => {
    if (visible) {
      fetchPolicy(activeSlug);
    }
  }, [activeSlug, fetchPolicy, visible]);

  const policyTabs: Array<{ slug: PolicySlug; label: string }> = useMemo(
    () => [
      { slug: 'terms', label: t('policyTerms') },
      { slug: 'privacy', label: t('policyPrivacy') },
      { slug: 'disclaimer', label: t('policyDisclaimer') },
      { slug: 'payment-policy', label: t('policyPayment') },
    ],
    [t]
  );

  const mdStyles = useMemo(
    () => ({
      body: { color: colors.textPrimary, fontSize: 14.5, lineHeight: 22 },
      heading1: { color: colors.accentGold, fontSize: 20, fontWeight: '800' as const, marginVertical: 10 },
      heading2: { color: colors.accentGold, fontSize: 17, fontWeight: '800' as const, marginTop: 14, marginBottom: 6 },
      heading3: { color: colors.accentPurple, fontSize: 15, fontWeight: '700' as const, marginTop: 10, marginBottom: 4 },
      strong: { color: colors.accentGold, fontWeight: '700' as const },
      bullet_list: { marginVertical: 4 },
      ordered_list: { marginVertical: 4 },
    }),
    [colors]
  );

  const currentPolicy = cache[activeSlug];
  const rawTitle =
    language === 'en'
      ? currentPolicy?.title_en || currentPolicy?.title_vi
      : currentPolicy?.title_vi || currentPolicy?.title_en;
  const rawMarkdown =
    language === 'en'
      ? currentPolicy?.content_en || currentPolicy?.content_vi
      : currentPolicy?.content_vi || currentPolicy?.content_en;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top', 'bottom']}>
        <View style={[styles.header, { backgroundColor: colors.bgSecondary, borderBottomColor: colors.borderSubtle }]}>
          <View style={styles.titleRow}>
            <FileText size={18} color={colors.accentGold} />
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {t('policiesSectionTitle')}
            </Text>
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

        {/* 4 Tabs Chính Sách */}
        <View style={[styles.tabsWrap, { borderBottomColor: colors.borderSubtle }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            {policyTabs.map((tab) => {
              const active = activeSlug === tab.slug;
              return (
                <TouchableOpacity
                  key={tab.slug}
                  onPress={() => {
                    triggerLightHaptic();
                    setActiveSlug(tab.slug);
                  }}
                  style={[
                    styles.tabPill,
                    {
                      backgroundColor: active ? colors.accentPurple : colors.bgCard,
                      borderColor: active ? colors.accentPurple : colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[styles.tabText, { color: active ? '#ffffff' : colors.textSecondary }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {isLoading && !currentPolicy ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.accentGold} />
          </View>
        ) : errorMsg && !currentPolicy ? (
          <View style={styles.centerBox}>
            <Text style={[styles.errText, { color: colors.textSecondary }]}>{errorMsg}</Text>
            <TouchableOpacity
              onPress={() => fetchPolicy(activeSlug, true)}
              style={[styles.retryBtn, { backgroundColor: colors.accentPurple }]}
            >
              <RefreshCw size={15} color="#ffffff" />
              <Text style={styles.retryText}>{t('dailyRetryBtn')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.bodyScroll} showsVerticalScrollIndicator={false}>
            {Boolean(rawTitle) && (
              <Text style={[styles.docTitle, { color: colors.accentGold }]}>
                {normalizeVietnameseNFC(rawTitle)}
              </Text>
            )}
            <View style={[styles.docCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
              <Markdown style={mdStyles}>{cleanAiResponse(rawMarkdown || '')}</Markdown>
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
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
  tabsWrap: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabPill: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  errText: {
    fontSize: 13.5,
    textAlign: 'center',
  },
  retryBtn: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  retryText: {
    color: '#ffffff',
    fontSize: 13.5,
    fontWeight: '700',
  },
  bodyScroll: {
    padding: 16,
    paddingBottom: 36,
    gap: 12,
  },
  docTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  docCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
});

