import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react-native';
import { CosmicHeader } from '../components/CosmicHeader';
import { AmbientCardBackdrop } from '../components/AmbientCardBackdrop';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { TABLET_CONTENT_MAX_WIDTH, useSerifFontStyle } from '../theme/colors';
import { ApiError, mobileApi } from '../services/api';
import { PaymentCreateResponse, PaymentPackage } from '../types';
import {
  triggerErrorHaptic,
  triggerLightHaptic,
  triggerMediumHaptic,
  triggerSuccessHaptic,
} from '../utils/haptics';
import { normalizeVietnameseNFC } from '../utils/i18n';

const formatVnd = (amount: number): string => {
  return `${Number(amount || 0).toLocaleString('vi-VN')} đ`;
};

export const PaymentScreen: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const serifStyle = useSerifFontStyle();

  const [packages, setPackages] = useState<PaymentPackage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [creatingPkgId, setCreatingPkgId] = useState<number | null>(null);

  // Invoice Modal State
  const [invoice, setInvoice] = useState<PaymentCreateResponse | null>(null);
  const [invoiceStatus, setInvoiceStatus] = useState<string>('pending');
  const [isCheckingStatus, setIsCheckingStatus] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<'account' | 'note' | null>(null);

  // Report Issue State
  const [showReportForm, setShowReportForm] = useState<boolean>(false);
  const [reportText, setReportText] = useState<string>('');
  const [isReporting, setIsReporting] = useState<boolean>(false);

  const loadPackages = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await mobileApi.getPackages();
      setPackages(res.packages || []);
    } catch {
      // Silent retry on pull
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  const handlePaymentCompleted = useCallback(async () => {
    setInvoiceStatus('completed');
    triggerSuccessHaptic();
    await refreshUser();
    setInvoice(null);
    setShowReportForm(false);
    setReportText('');
    Alert.alert(t('paymentSuccessTitle'), t('paymentSuccessDesc'));
  }, [refreshUser, t]);

  const checkStatusOnce = useCallback(
    async (paymentId: number, manualTrigger = false) => {
      if (manualTrigger) setIsCheckingStatus(true);
      try {
        const res = await mobileApi.checkPaymentStatus(paymentId);
        const normalized = (res.status || '').toLowerCase();
        setInvoiceStatus(normalized);

        if (normalized === 'completed' || normalized === 'paid') {
          await handlePaymentCompleted();
        } else if (manualTrigger && normalized === 'pending') {
          Alert.alert(t('paymentInvoiceTitle'), t('paymentPendingNotice'));
        }
      } catch (err: any) {
        if (manualTrigger) {
          Alert.alert('SePay', err?.message || t('errNetwork'));
        }
      } finally {
        if (manualTrigger) setIsCheckingStatus(false);
      }
    },
    [handlePaymentCompleted, t]
  );

  // Auto-polling mỗi 3 giây khi đang mở Hóa đơn VietQR
  useEffect(() => {
    if (!invoice || invoiceStatus === 'completed' || invoiceStatus === 'paid' || invoiceStatus === 'failed') {
      return;
    }

    const timer = setInterval(() => {
      checkStatusOnce(invoice.payment_id, false);
    }, 3000);

    return () => clearInterval(timer);
  }, [checkStatusOnce, invoice, invoiceStatus]);

  const handleSelectPackage = async (pkg: PaymentPackage) => {
    if (creatingPkgId !== null) return;
    triggerMediumHaptic();
    setCreatingPkgId(pkg.id);

    try {
      const res = await mobileApi.createPayment(pkg.id);
      setInvoice(res);
      setInvoiceStatus('pending');
      setShowReportForm(false);
      setReportText('');
      setCopiedField(null);
    } catch (err: any) {
      triggerErrorHaptic();
      const msg = err instanceof ApiError ? err.detail : t('errNetwork');
      Alert.alert(t('paymentHeaderTitle'), msg);
    } finally {
      setCreatingPkgId(null);
    }
  };

  const handleCopy = async (value: string, field: 'account' | 'note') => {
    await Clipboard.setStringAsync(value);
    triggerLightHaptic();
    setCopiedField(field);
    setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 2000);
  };

  const handleSubmitReport = async () => {
    if (!invoice || isReporting) return;
    triggerMediumHaptic();
    setIsReporting(true);

    try {
      const res = await mobileApi.reportPayment(invoice.payment_id, reportText);
      triggerSuccessHaptic();
      setShowReportForm(false);
      setReportText('');
      Alert.alert(t('paymentReportSuccessTitle'), normalizeVietnameseNFC(res.message));
    } catch (err: any) {
      triggerErrorHaptic();
      Alert.alert('Tarot Talk', err?.message || t('errNetwork'));
    } finally {
      setIsReporting(false);
    }
  };

  const popularIdx = packages.length >= 3 ? 1 : 0;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <AmbientCardBackdrop />
      <CosmicHeader title={t('paymentHeaderTitle')} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              setIsRefreshing(true);
              loadPackages(true);
              refreshUser();
            }}
            tintColor={colors.accentGold}
          />
        }
      >
        {/* Hero Balance & SePay Summary */}
        <LinearGradient colors={colors.gradientHero} style={[styles.heroCard, { borderColor: colors.borderAccent }]}>
          <View style={[styles.heroBadge, { backgroundColor: colors.accentGoldSoft, borderColor: colors.borderAccent }]}>
            <QrCode size={13} color={colors.accentGold} />
            <Text style={[styles.heroBadgeText, { color: colors.accentGold }]}>{t('paymentHeroBadge')}</Text>
          </View>

          <Text style={[styles.heroTitle, serifStyle, { color: colors.textPrimary }]}>{t('paymentHeroTitle')}</Text>
          <Text style={[styles.heroDesc, { color: colors.textSecondary }]}>{t('paymentHeroDesc')}</Text>

          <View style={[styles.balanceStrip, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
            <View style={styles.balanceLeft}>
              <Coins size={18} color={colors.accentGold} />
              <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>{t('balanceLabel')}</Text>
            </View>
            <Text style={[styles.balanceVal, { color: colors.accentGold }]}>
              {(user?.token_balance ?? 0).toFixed(2)} {t('tokens')}
            </Text>
          </View>
        </LinearGradient>

        {/* Packages List */}
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.accentGold} />
          </View>
        ) : (
          <View style={styles.pkgList}>
            {packages.map((pkg, idx) => {
              const isPopular = idx === popularIdx;
              const isCreatingThis = creatingPkgId === pkg.id;

              return (
                <View
                  key={pkg.id}
                  style={[
                    styles.pkgCard,
                    {
                      backgroundColor: colors.bgCard,
                      borderColor: isPopular ? colors.accentGold : colors.borderSubtle,
                      borderWidth: isPopular ? 1.8 : 1,
                    },
                  ]}
                >
                  {isPopular && (
                    <View style={[styles.popularPill, { backgroundColor: colors.accentGold }]}>
                      <Sparkles size={11} color="#111827" />
                      <Text style={styles.popularText}>{t('paymentPopularTag')}</Text>
                    </View>
                  )}

                  <View style={styles.pkgTopRow}>
                    <View style={styles.pkgLeft}>
                      <Text style={[styles.pkgName, serifStyle, { color: colors.textPrimary }]}>
                        {normalizeVietnameseNFC(pkg.name)}
                      </Text>
                      <View style={styles.pkgTokensRow}>
                        <Zap size={16} color={colors.accentGold} />
                        <Text style={[styles.pkgTokens, { color: colors.accentGold }]}>
                          +{pkg.tokens} {t('tokens')}
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.pkgPrice, { color: colors.textPrimary }]}>
                      {formatVnd(pkg.amount_vnd)}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleSelectPackage(pkg)}
                    disabled={creatingPkgId !== null}
                    activeOpacity={0.85}
                    style={styles.selectBtnWrap}
                  >
                    <LinearGradient
                      colors={isPopular ? ['#f59e0b', '#d97706'] : colors.gradientButton}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[styles.selectBtn, creatingPkgId !== null && !isCreatingThis && styles.disabledBtn]}
                    >
                      {isCreatingThis ? (
                        <>
                          <ActivityIndicator size="small" color={isPopular ? '#111827' : '#ffffff'} />
                          <Text style={[styles.selectBtnText, { color: isPopular ? '#111827' : '#ffffff' }]}>
                            {t('paymentCreatingInvoice')}
                          </Text>
                        </>
                      ) : (
                        <Text style={[styles.selectBtnText, { color: isPopular ? '#111827' : '#ffffff' }]}>
                          {t('paymentSelectPkgBtn')}
                        </Text>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.securityNoteRow}>
          <ShieldCheck size={15} color={colors.success} />
          <Text style={[styles.securityNoteText, { color: colors.textMuted }]}>
            SePay VietQR Automated Verification • 256-bit TLS
          </Text>
        </View>
      </ScrollView>

      {/* Modal Thanh Toán VietQR SePay */}
      <Modal
        visible={Boolean(invoice)}
        animationType="slide"
        transparent
        statusBarTranslucent
        onRequestClose={() => setInvoice(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false}>
            {invoice && (
              <View style={[styles.invoiceSheet, { backgroundColor: colors.bgSecondary, borderColor: colors.borderAccent }]}>
                <TouchableOpacity
                  onPress={() => {
                    triggerLightHaptic();
                    setInvoice(null);
                  }}
                  style={[styles.modalCloseBtn, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}
                  accessibilityLabel="Close"
                >
                  <X size={18} color={colors.textPrimary} />
                </TouchableOpacity>

                <View style={styles.invoiceHeader}>
                  <Text style={[styles.invoiceTitle, serifStyle, { color: colors.accentGold }]}>
                    {t('paymentInvoiceTitle')}
                  </Text>
                  <Text style={[styles.invoiceSub, { color: colors.textSecondary }]}>
                    {t('paymentOrderLabel')} #{invoice.payment_id} • +{invoice.tokens} {t('tokens')}
                  </Text>
                </View>

                {/* Ảnh mã VietQR */}
                <View style={styles.qrFrame}>
                  <Image
                    source={{ uri: invoice.qr_url }}
                    style={styles.qrImg}
                    resizeMode="contain"
                  />
                </View>

                {invoiceStatus === 'failed' ? (
                  <View style={[styles.expiredBox, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}>
                    <Text style={[styles.expiredText, { color: colors.danger }]}>
                      {t('paymentExpiredText')}
                    </Text>
                  </View>
                ) : (
                  <View style={[styles.pollingBanner, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.borderAccent }]}>
                    <ActivityIndicator size="small" color={colors.accentGold} />
                    <Text style={[styles.pollingText, { color: colors.textPrimary }]}>
                      {t('paymentPollingHint')}
                    </Text>
                  </View>
                )}

                {/* Thông tin chuyển khoản + Nút Sao Chép 1 chạm */}
                <View style={[styles.detailsBox, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{t('paymentAmountLabel')}</Text>
                    <Text style={[styles.detailValHighlight, { color: colors.accentGold }]}>
                      {formatVnd(invoice.amount_vnd)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{t('paymentBankLabel')}</Text>
                    <Text style={[styles.detailVal, { color: colors.textPrimary }]}>
                      {invoice.bank_brand} • {invoice.account_holder}
                    </Text>
                  </View>

                  {/* Số tài khoản + Copy */}
                  <View style={[styles.copyRow, { borderTopColor: colors.borderSubtle }]}>
                    <View style={styles.copyInfo}>
                      <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{t('paymentAccountLabel')}</Text>
                      <Text style={[styles.copyValue, { color: colors.textPrimary }]}>{invoice.bank_account}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleCopy(invoice.bank_account, 'account')}
                      style={[styles.copyBtn, { backgroundColor: colors.accentPurpleSoft, borderColor: colors.borderAccent }]}
                    >
                      {copiedField === 'account' ? (
                        <Check size={14} color={colors.success} />
                      ) : (
                        <Copy size={14} color={colors.accentPurple} />
                      )}
                      <Text
                        style={[
                          styles.copyBtnText,
                          { color: copiedField === 'account' ? colors.success : colors.accentPurple },
                        ]}
                      >
                        {copiedField === 'account' ? t('paymentCopiedBtn') : t('paymentCopyBtn')}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Nội dung chuyển khoản + Copy */}
                  <View style={[styles.copyRow, { borderTopColor: colors.borderSubtle }]}>
                    <View style={styles.copyInfo}>
                      <Text style={[styles.detailLabel, { color: colors.accentGold }]}>{t('paymentNoteLabel')}</Text>
                      <Text style={[styles.noteCode, { color: colors.accentGold }]} selectable>
                        {invoice.note}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleCopy(invoice.note, 'note')}
                      style={[styles.copyBtn, { backgroundColor: colors.accentGoldSoft, borderColor: colors.accentGold }]}
                    >
                      {copiedField === 'note' ? (
                        <Check size={14} color={colors.success} />
                      ) : (
                        <Copy size={14} color={colors.accentGold} />
                      )}
                      <Text
                        style={[
                          styles.copyBtnText,
                          { color: copiedField === 'note' ? colors.success : colors.accentGold },
                        ]}
                      >
                        {copiedField === 'note' ? t('paymentCopiedBtn') : t('paymentCopyBtn')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Nút Kiểm Tra Thanh Toán Ngay */}
                <TouchableOpacity
                  onPress={() => checkStatusOnce(invoice.payment_id, true)}
                  disabled={isCheckingStatus}
                  activeOpacity={0.85}
                  style={styles.checkBtnWrap}
                >
                  <LinearGradient
                    colors={colors.gradientButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.checkBtn}
                  >
                    {isCheckingStatus ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <RefreshCw size={16} color="#ffffff" />
                    )}
                    <Text style={styles.checkBtnText}>
                      {isCheckingStatus ? t('paymentCheckingNow') : t('paymentCheckNowBtn')}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Báo cáo sự cố */}
                <TouchableOpacity
                  onPress={() => {
                    triggerLightHaptic();
                    setShowReportForm((prev) => !prev);
                  }}
                  style={styles.reportToggle}
                >
                  <AlertTriangle size={14} color={colors.textMuted} />
                  <Text style={[styles.reportToggleText, { color: colors.textMuted }]}>
                    {t('paymentReportToggleBtn')}
                  </Text>
                </TouchableOpacity>

                {showReportForm && (
                  <View style={[styles.reportBox, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
                    <TextInput
                      style={[
                        styles.reportInput,
                        { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle, color: colors.textPrimary },
                      ]}
                      placeholder={t('paymentReportPlaceholder')}
                      placeholderTextColor={colors.textMuted}
                      multiline
                      value={reportText}
                      onChangeText={setReportText}
                    />
                    <TouchableOpacity
                      onPress={handleSubmitReport}
                      disabled={isReporting}
                      style={[styles.reportSubmitBtn, { backgroundColor: colors.danger }]}
                    >
                      {isReporting ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                      ) : (
                        <CheckCircle2 size={15} color="#ffffff" />
                      )}
                      <Text style={styles.reportSubmitText}>{t('paymentReportSubmitBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 36,
    gap: 16,
  },
  heroCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  heroBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroTitle: {
    fontSize: 20,
  },
  heroDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  balanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  balanceVal: {
    fontSize: 16,
    fontWeight: '800',
  },
  loadingWrap: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  pkgList: {
    gap: 14,
  },
  pkgCard: {
    borderRadius: 20,
    padding: 16,
    gap: 14,
  },
  popularPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    color: '#111827',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  pkgTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pkgLeft: {
    flex: 1,
    gap: 4,
  },
  pkgName: {
    fontSize: 16,
  },
  pkgTokensRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pkgTokens: {
    fontSize: 14,
    fontWeight: '800',
  },
  pkgPrice: {
    fontSize: 19,
    fontWeight: '900',
  },
  selectBtnWrap: {
    width: '100%',
  },
  selectBtn: {
    minHeight: 46,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledBtn: {
    opacity: 0.55,
  },
  selectBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
  securityNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  securityNoteText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 3, 10, 0.85)',
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
    paddingVertical: 32,
  },
  invoiceSheet: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  invoiceHeader: {
    alignItems: 'center',
    paddingHorizontal: 36,
    gap: 4,
  },
  invoiceTitle: {
    fontSize: 17,
    textAlign: 'center',
  },
  invoiceSub: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  qrFrame: {
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 18,
    width: 210,
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrImg: {
    width: '100%',
    height: '100%',
  },
  pollingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  pollingText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  expiredBox: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  expiredText: {
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  detailsBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  detailLabel: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  detailVal: {
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
  detailValHighlight: {
    fontSize: 16,
    fontWeight: '900',
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  copyInfo: {
    flex: 1,
    gap: 2,
  },
  copyValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  noteCode: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  copyBtn: {
    minHeight: 38,
    paddingHorizontal: 11,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  copyBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  checkBtnWrap: {
    width: '100%',
  },
  checkBtn: {
    minHeight: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  reportToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  reportToggleText: {
    fontSize: 12,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  reportBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  reportInput: {
    minHeight: 72,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  reportSubmitBtn: {
    minHeight: 44,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reportSubmitText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
});

