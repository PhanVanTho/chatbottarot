import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Coins,
  FileText,
  Globe,
  Info,
  LogOut,
  Moon,
  Save,
  Server,
  Shield,
  Sun,
} from 'lucide-react-native';
import { CosmicHeader } from '../components/CosmicHeader';
import { AmbientCardBackdrop } from '../components/AmbientCardBackdrop';
import { PolicyModal } from '../components/policy/PolicyModal';
import { API_ROOT } from '../config/env';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { TABLET_CONTENT_MAX_WIDTH, useSerifFontStyle } from '../theme/colors';
import { ApiError, mobileApi } from '../services/api';
import { PolicySlug, TokenHistoryItem } from '../types';
import { triggerErrorHaptic, triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../utils/haptics';
import { normalizeVietnameseNFC } from '../utils/i18n';

export const ProfileScreen: React.FC = () => {
  const { user, signOut, refreshUser } = useAuth();
  const { colors, isDark, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const serifStyle = useSerifFontStyle();

  const [fullName, setFullName] = useState(user?.full_name || user?.username || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [history, setHistory] = useState<TokenHistoryItem[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [policyVisible, setPolicyVisible] = useState(false);
  const [policySlug, setPolicySlug] = useState<PolicySlug>('terms');

  const loadProfileData = useCallback(async () => {
    try {
      await refreshUser();
      const res = await mobileApi.getTokenHistory();
      setHistory(res.history || []);
    } catch {
      // Silent fail on optional history refresh
    }
  }, [refreshUser]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  useEffect(() => {
    setFullName(user?.full_name || user?.username || '');
  }, [user?.full_name, user?.username]);

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadProfileData();
    setIsRefreshing(false);
  };

  const handleSaveProfile = async () => {
    setStatusMessage(null);
    if (newPassword.trim() && newPassword.trim().length < 6) {
      triggerErrorHaptic();
      setStatusMessage({ type: 'error', text: t('errPasswordLength') });
      return;
    }

    setIsSaving(true);
    triggerMediumHaptic();

    try {
      await mobileApi.updateProfile({
        full_name: fullName.trim() || undefined,
        current_password: currentPassword || undefined,
        new_password: newPassword.trim() || undefined,
      });
      await refreshUser();
      setCurrentPassword('');
      setNewPassword('');
      triggerSuccessHaptic();
      setStatusMessage({ type: 'success', text: t('profileUpdated') });
    } catch (err: any) {
      triggerErrorHaptic();
      const msg = err instanceof ApiError ? err.detail : t('errNetwork');
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    triggerMediumHaptic();
    Alert.alert(t('logoutConfirmTitle'), t('logoutConfirmDesc'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('logoutAction'),
        style: 'destructive',
        onPress: async () => {
          await signOut();
          triggerSuccessHaptic();
        },
      },
    ]);
  };

  const displayName = normalizeVietnameseNFC(user?.full_name || user?.username || 'Seeker');

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <AmbientCardBackdrop />
      <CosmicHeader title={t('profileTitle')} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor={colors.accentGold}
            />
          }
        >
          {/* User Hero Card */}
          <LinearGradient colors={colors.gradientHero} style={[styles.heroCard, { borderColor: colors.borderAccent }]}>
            <View style={styles.avatarRow}>
              {user?.picture_url ? (
                <Image source={{ uri: user.picture_url }} style={[styles.avatarImg, { borderColor: colors.accentGold }]} />
              ) : (
                <View style={[styles.avatarFallback, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.accentGold }]}>
                  <Text style={[styles.avatarInitial, { color: colors.accentGold }]}>
                    {displayName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={styles.userInfo}>
                <Text style={[styles.userName, serifStyle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {displayName}
                </Text>
                <Text style={[styles.userMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                  @{user?.username} • {user?.email}
                </Text>
                {user?.is_admin && (
                  <View style={[styles.adminTag, { backgroundColor: colors.accentPurpleSoft }]}>
                    <Shield size={11} color={colors.accentPurple} />
                    <Text style={[styles.adminText, { color: colors.accentPurple }]}>ADMIN</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={[styles.balanceBar, { backgroundColor: colors.accentGoldSoft, borderColor: colors.borderAccent }]}>
              <View style={styles.balanceLeft}>
                <Coins size={20} color={colors.accentGold} />
                <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>{t('balanceLabel')}</Text>
              </View>
              <Text style={[styles.balanceValue, { color: colors.accentGold }]}>
                {(user?.token_balance ?? 0).toFixed(2)} {t('tokens')}
              </Text>
            </View>
          </LinearGradient>

          {/* Theme & Language Preferences */}
          <View style={[styles.sectionCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
            <Text style={[styles.sectionTitle, serifStyle, { color: colors.textPrimary }]}>{t('preferencesTitle')}</Text>

            <Text style={[styles.subLabel, { color: colors.textMuted }]}>{t('themeLabel')}</Text>
            <View style={styles.optionRow}>
              <TouchableOpacity
                onPress={() => {
                  triggerLightHaptic();
                  setTheme('dark');
                }}
                style={[
                  styles.choiceBtn,
                  {
                    backgroundColor: isDark ? colors.accentPurpleSoft : colors.bgInput,
                    borderColor: isDark ? colors.accentPurple : colors.borderSubtle,
                  },
                ]}
              >
                <Moon size={16} color={isDark ? colors.accentPurple : colors.textMuted} />
                <Text style={[styles.choiceText, { color: colors.textPrimary }]}>{t('themeDark')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  triggerLightHaptic();
                  setTheme('light');
                }}
                style={[
                  styles.choiceBtn,
                  {
                    backgroundColor: !isDark ? colors.accentGoldSoft : colors.bgInput,
                    borderColor: !isDark ? colors.accentGold : colors.borderSubtle,
                  },
                ]}
              >
                <Sun size={16} color={!isDark ? colors.accentGold : colors.textMuted} />
                <Text style={[styles.choiceText, { color: colors.textPrimary }]}>{t('themeLight')}</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.subLabel, { color: colors.textMuted, marginTop: 14 }]}>{t('languageLabel')}</Text>
            <View style={styles.optionRow}>
              <TouchableOpacity
                onPress={() => {
                  triggerLightHaptic();
                  setLanguage('vi');
                }}
                style={[
                  styles.choiceBtn,
                  {
                    backgroundColor: language === 'vi' ? colors.accentPurpleSoft : colors.bgInput,
                    borderColor: language === 'vi' ? colors.accentPurple : colors.borderSubtle,
                  },
                ]}
              >
                <Globe size={16} color={language === 'vi' ? colors.accentPurple : colors.textMuted} />
                <Text style={[styles.choiceText, { color: colors.textPrimary }]}>Tiếng Việt</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  triggerLightHaptic();
                  setLanguage('en');
                }}
                style={[
                  styles.choiceBtn,
                  {
                    backgroundColor: language === 'en' ? colors.accentPurpleSoft : colors.bgInput,
                    borderColor: language === 'en' ? colors.accentPurple : colors.borderSubtle,
                  },
                ]}
              >
                <Globe size={16} color={language === 'en' ? colors.accentPurple : colors.textMuted} />
                <Text style={[styles.choiceText, { color: colors.textPrimary }]}>English</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Edit Profile Form */}
          <View style={[styles.sectionCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
            <Text style={[styles.sectionTitle, serifStyle, { color: colors.textPrimary }]}>{t('editProfileTitle')}</Text>

            {statusMessage && (
              <View
                style={[
                  styles.statusBox,
                  {
                    backgroundColor: statusMessage.type === 'success' ? colors.successSoft : colors.dangerSoft,
                    borderColor: statusMessage.type === 'success' ? colors.success : colors.danger,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: statusMessage.type === 'success' ? colors.success : colors.danger },
                  ]}
                >
                  {statusMessage.text}
                </Text>
              </View>
            )}

            <Text style={[styles.subLabel, { color: colors.textMuted }]}>{t('fullNameLabel')}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle, color: colors.textPrimary }]}
              value={fullName}
              onChangeText={setFullName}
              placeholder={t('fullNameLabel')}
              placeholderTextColor={colors.textMuted}
            />

            {user?.has_password !== false && (
              <>
                <Text style={[styles.subLabel, { color: colors.textMuted, marginTop: 10 }]}>
                  {t('currentPasswordLabel')}
                </Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle, color: colors.textPrimary }]}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry
                  placeholder="••••••••"
                  placeholderTextColor={colors.textMuted}
                />
              </>
            )}

            <Text style={[styles.subLabel, { color: colors.textMuted, marginTop: 10 }]}>{t('newPasswordLabel')}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle, color: colors.textPrimary }]}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor={colors.textMuted}
            />

            <TouchableOpacity
              onPress={handleSaveProfile}
              disabled={isSaving}
              activeOpacity={0.85}
              style={[styles.saveBtn, { backgroundColor: colors.accentPurple }]}
            >
              {isSaving ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <Save size={16} color="#ffffff" />
                  <Text style={styles.saveBtnText}>{t('saveProfileBtn')}</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Token Transactions */}
          <View style={[styles.sectionCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
            <Text style={[styles.sectionTitle, serifStyle, { color: colors.textPrimary }]}>{t('tokenHistoryTitle')}</Text>
            {history.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>{t('noTokenHistory')}</Text>
            ) : (
              history.slice(0, 6).map((tx, idx) => {
                const isIn = tx.type === 'in';
                return (
                  <View
                    key={`${tx.id || idx}`}
                    style={[styles.txRow, { borderBottomColor: colors.borderSubtle }]}
                  >
                    <View
                      style={[
                        styles.txIcon,
                        { backgroundColor: isIn ? colors.successSoft : colors.dangerSoft },
                      ]}
                    >
                      {isIn ? (
                        <ArrowDownLeft size={15} color={colors.success} />
                      ) : (
                        <ArrowUpRight size={15} color={colors.danger} />
                      )}
                    </View>
                    <View style={styles.txBody}>
                      <Text style={[styles.txDesc, { color: colors.textPrimary }]} numberOfLines={2}>
                        {normalizeVietnameseNFC(tx.description)}
                      </Text>
                      <Text style={[styles.txDate, { color: colors.textMuted }]}>{tx.created_at}</Text>
                    </View>
                    <Text style={[styles.txAmount, { color: isIn ? colors.success : colors.danger }]}>
                      {isIn ? '+' : '-'}
                      {Number(tx.amount).toFixed(2)}
                    </Text>
                  </View>
                );
              })
            )}
          </View>

          {/* Legal & Policies */}
          <View style={[styles.sectionCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
            <Text style={[styles.sectionTitle, serifStyle, { color: colors.textPrimary }]}>{t('policiesSectionTitle')}</Text>
            {(
              [
                { slug: 'terms', label: t('policyTerms') },
                { slug: 'privacy', label: t('policyPrivacy') },
                { slug: 'disclaimer', label: t('policyDisclaimer') },
                { slug: 'payment-policy', label: t('policyPayment') },
              ] as const
            ).map((item, idx) => (
              <TouchableOpacity
                key={item.slug}
                onPress={() => {
                  triggerLightHaptic();
                  setPolicySlug(item.slug);
                  setPolicyVisible(true);
                }}
                activeOpacity={0.75}
                style={[
                  styles.policyRow,
                  idx < 3 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderSubtle },
                ]}
              >
                <View style={styles.policyRowLeft}>
                  <FileText size={16} color={colors.accentGold} />
                  <Text style={[styles.policyRowText, { color: colors.textPrimary }]}>{item.label}</Text>
                </View>
                <ChevronRight size={16} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Active Server Info & App Version */}
          <View style={[styles.sectionCard, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
            <Text style={[styles.sectionTitle, serifStyle, { color: colors.textPrimary }]}>{t('serverConnectionTitle')}</Text>
            <View style={styles.serverRow}>
              <Server size={15} color={colors.accentGold} />
              <Text style={[styles.serverUrl, { color: colors.textSecondary }]} numberOfLines={1}>
                {API_ROOT}
              </Text>
            </View>
            <View style={[styles.serverRow, { marginTop: 8 }]}>
              <Info size={15} color={colors.textMuted} />
              <Text style={[styles.serverUrl, { color: colors.textMuted }]}>
                {language === 'en' ? 'App Version' : 'Phiên bản ứng dụng'}: v{Constants.expoConfig?.version ?? '1.0.0'}
              </Text>
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.8}
            style={[styles.logoutBtn, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}
          >
            <LogOut size={18} color={colors.danger} />
            <Text style={[styles.logoutText, { color: colors.danger }]}>{t('logoutBtn')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <PolicyModal
        visible={policyVisible}
        initialSlug={policySlug}
        onClose={() => setPolicyVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  heroCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    gap: 16,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarImg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
  },
  avatarFallback: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 24,
    fontWeight: '700',
  },
  userInfo: { flex: 1, gap: 3 },
  userName: { fontSize: 19 },
  userMeta: { fontSize: 13 },
  adminTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 2,
  },
  adminText: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  balanceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  balanceLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  balanceLabel: { fontSize: 13, fontWeight: '600' },
  balanceValue: { fontSize: 16, fontWeight: '800' },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  choiceBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
  },
  choiceText: {
    fontSize: 13,
    fontWeight: '700',
  },
  statusBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  saveBtn: {
    marginTop: 14,
    minHeight: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  txIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txBody: { flex: 1 },
  txDesc: { fontSize: 13, fontWeight: '600' },
  txDate: { fontSize: 11, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: '800' },
  serverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  serverUrl: {
    flex: 1,
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  logoutBtn: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
  policyRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  policyRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  policyRowText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

