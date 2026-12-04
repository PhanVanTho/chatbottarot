import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Eye, EyeOff, KeyRound, Lock, Mail, Moon, Server, Sparkles, Sun, User as UserIcon } from 'lucide-react-native';
import { PolicyModal } from '../components/policy/PolicyModal';
import { API_ROOT } from '../config/env';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { ApiError, mobileApi } from '../services/api';
import { PolicySlug } from '../types';
import { triggerErrorHaptic, triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../utils/haptics';

type AuthMode =
  | 'login'
  | 'register'
  | 'verify_register_otp'
  | 'forgot_email'
  | 'forgot_otp'
  | 'forgot_new_pw';

export const AuthScreen: React.FC = () => {
  const { signIn, signUp, verifyEmailOtp } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();

  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [policyVisible, setPolicyVisible] = useState(false);
  const [policySlug, setPolicySlug] = useState<PolicySlug>('terms');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const switchMode = (nextMode: AuthMode) => {
    triggerLightHaptic();
    setMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLoginOrRegister = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const isReg = mode === 'register';

    if (!username.trim() || !password || (isReg && !email.trim())) {
      triggerErrorHaptic();
      setErrorMsg(t('errEmptyFields'));
      return;
    }

    if (isReg) {
      if (password.length < 6) {
        triggerErrorHaptic();
        setErrorMsg(t('errPasswordLength'));
        return;
      }
      if (password !== confirmPassword) {
        triggerErrorHaptic();
        setErrorMsg(t('errPasswordMatch'));
        return;
      }
    }

    setIsSubmitting(true);
    triggerMediumHaptic();

    try {
      if (!isReg) {
        await signIn(username.trim(), password);
        triggerSuccessHaptic();
      } else {
        const res = await signUp(username.trim(), email.trim(), password, language);
        triggerSuccessHaptic();
        if (res.requires_verification) {
          setPendingEmail((res.email || email).trim().toLowerCase());
          setOtpCode('');
          setResendCooldown(res.cooldown_seconds || 60);
          setMode('verify_register_otp');
          setSuccessMsg(res.message);
        } else {
          setSuccessMsg(t('registerSuccess'));
          setMode('login');
          setPassword('');
          setConfirmPassword('');
        }
      }
    } catch (err: any) {
      triggerErrorHaptic();
      if (err instanceof ApiError) {
        if (err.detail === 'EMAIL_NOT_VERIFIED' || err.status === 403) {
          const guessed = username.includes('@') ? username.trim().toLowerCase() : email.trim().toLowerCase();
          setPendingEmail(guessed);
          setOtpCode('');
          setMode('verify_register_otp');
          setErrorMsg(t('emailNotVerifiedErr'));
          return;
        }
        if (err.detail === 'USER_NOT_FOUND') {
          Alert.alert(t('errUserNotFoundTitle'), t('errUserNotFoundDesc'), [
            { text: t('cancel'), style: 'cancel' },
            {
              text: t('switchToRegister'),
              onPress: () => {
                setMode('register');
                if (username.includes('@') && !email) {
                  setEmail(username.trim());
                  setUsername(username.trim().split('@')[0]);
                }
              },
            },
          ]);
          return;
        }
        if (err.detail === 'INCORRECT_PASSWORD') {
          setErrorMsg(t('errIncorrectPassword'));
          return;
        }
        setErrorMsg(err.detail);
      } else {
        setErrorMsg(t('errNetwork'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyRegisterOtp = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!pendingEmail.trim() || otpCode.trim().length !== 6) {
      triggerErrorHaptic();
      setErrorMsg(t('errEmptyFields'));
      return;
    }
    setIsSubmitting(true);
    triggerMediumHaptic();
    try {
      await verifyEmailOtp(pendingEmail.trim(), otpCode.trim());
      triggerSuccessHaptic();
    } catch (err: any) {
      triggerErrorHaptic();
      setErrorMsg(err instanceof ApiError ? err.detail : t('errNetwork'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async (purpose: 'register' | 'reset_password') => {
    if (resendCooldown > 0 || !pendingEmail.trim()) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      const res = await mobileApi.resendOtp(pendingEmail.trim(), purpose, language);
      triggerSuccessHaptic();
      setResendCooldown(res.cooldown_seconds || 60);
      setSuccessMsg(res.message);
    } catch (err: any) {
      triggerErrorHaptic();
      setErrorMsg(err instanceof ApiError ? err.detail : t('errNetwork'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotEmail = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const target = pendingEmail.trim().toLowerCase();
    if (!target || !target.includes('@')) {
      triggerErrorHaptic();
      setErrorMsg(t('errEmptyFields'));
      return;
    }
    setIsSubmitting(true);
    triggerMediumHaptic();
    try {
      const res = await mobileApi.forgotPassword(target, language);
      triggerSuccessHaptic();
      setPendingEmail(target);
      setOtpCode('');
      setResendCooldown(res.cooldown_seconds || 60);
      setMode('forgot_otp');
      setSuccessMsg(res.message);
    } catch (err: any) {
      triggerErrorHaptic();
      setErrorMsg(err instanceof ApiError ? err.detail : t('errNetwork'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyResetOtp = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (otpCode.trim().length !== 6) {
      triggerErrorHaptic();
      setErrorMsg(t('errEmptyFields'));
      return;
    }
    setIsSubmitting(true);
    triggerMediumHaptic();
    try {
      const res = await mobileApi.verifyResetOtp(pendingEmail.trim(), otpCode.trim());
      triggerSuccessHaptic();
      setResetToken(res.reset_token);
      setNewPassword('');
      setConfirmNewPassword('');
      setMode('forgot_new_pw');
      setSuccessMsg(res.message);
    } catch (err: any) {
      triggerErrorHaptic();
      setErrorMsg(err instanceof ApiError ? err.detail : t('errNetwork'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (newPassword.trim().length < 6) {
      triggerErrorHaptic();
      setErrorMsg(t('errPasswordLength'));
      return;
    }
    if (newPassword !== confirmNewPassword) {
      triggerErrorHaptic();
      setErrorMsg(t('errPasswordMatch'));
      return;
    }
    setIsSubmitting(true);
    triggerMediumHaptic();
    try {
      await mobileApi.resetPassword({
        email: pendingEmail.trim(),
        new_password: newPassword.trim(),
        reset_token: resetToken || undefined,
        otp: resetToken ? undefined : otpCode.trim(),
      });
      triggerSuccessHaptic();
      setUsername(pendingEmail.trim());
      setPassword('');
      setResetToken('');
      setOtpCode('');
      setMode('login');
      setSuccessMsg(t('resetSuccessMsg'));
    } catch (err: any) {
      triggerErrorHaptic();
      setErrorMsg(err instanceof ApiError ? err.detail : t('errNetwork'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const isAuthTabMode = mode === 'login' || mode === 'register';

  const getHeaderTitle = () => {
    if (mode === 'login') return t('authWelcomeBack');
    if (mode === 'register') return t('authCreateTitle');
    if (mode === 'verify_register_otp' || mode === 'forgot_otp') return t('otpTitle');
    return t('forgotTitle');
  };

  const getHeaderSubtitle = () => {
    if (mode === 'login') return t('authSubtitleLogin');
    if (mode === 'register') return t('authSubtitleRegister');
    if (mode === 'verify_register_otp' || mode === 'forgot_otp') return t('otpDesc');
    return t('forgotDesc');
  };

  return (
    <LinearGradient colors={colors.gradientHero} style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 16 : 0}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Utility Controls */}
            <View style={styles.topControls}>
              <TouchableOpacity
                onPress={() => {
                  triggerLightHaptic();
                  toggleLanguage();
                }}
                style={[styles.utilBtn, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}
              >
                <Text style={[styles.utilText, { color: colors.textPrimary }]}>{language.toUpperCase()}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  triggerLightHaptic();
                  toggleTheme();
                }}
                style={[styles.utilBtn, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}
              >
                {isDark ? <Sun size={18} color={colors.accentGold} /> : <Moon size={18} color={colors.accentPurple} />}
              </TouchableOpacity>
            </View>

            {/* Hero Emblem */}
            <View style={styles.heroHeader}>
              <View
                style={[
                  styles.emblemCircle,
                  { backgroundColor: colors.accentPurpleSoft, borderColor: colors.borderAccent },
                ]}
              >
                <Sparkles size={32} color={colors.accentGold} />
              </View>
              <Text style={[styles.appTitle, { color: colors.accentGold }]}>TAROT TALK</Text>
              <Text style={[styles.heading, { color: colors.textPrimary }]}>{getHeaderTitle()}</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{getHeaderSubtitle()}</Text>
            </View>

            {/* Auth Card */}
            <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.borderSubtle }]}>
              {isAuthTabMode && (
                <View style={[styles.tabContainer, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                  <TouchableOpacity
                    onPress={() => switchMode('login')}
                    style={[
                      styles.tabButton,
                      mode === 'login' && { backgroundColor: colors.accentPurple },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        { color: mode === 'login' ? '#ffffff' : colors.textSecondary },
                      ]}
                    >
                      {t('loginTab')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => switchMode('register')}
                    style={[
                      styles.tabButton,
                      mode === 'register' && { backgroundColor: colors.accentPurple },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        { color: mode === 'register' ? '#ffffff' : colors.textSecondary },
                      ]}
                    >
                      {t('registerTab')}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Feedback Banners */}
              {errorMsg && (
                <View style={[styles.banner, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}>
                  <Text style={[styles.bannerText, { color: colors.danger }]}>{errorMsg}</Text>
                </View>
              )}
              {successMsg && (
                <View style={[styles.banner, { backgroundColor: colors.successSoft, borderColor: colors.success }]}>
                  <Text style={[styles.bannerText, { color: colors.success }]}>{successMsg}</Text>
                </View>
              )}

              {isAuthTabMode && (
                <>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    {mode === 'login' ? t('usernameLabel') : t('usernameOnlyLabel')}
                  </Text>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                    <UserIcon size={18} color={colors.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: colors.textPrimary }]}
                      placeholder={mode === 'login' ? 'username / email' : 'mystic_seeker'}
                      placeholderTextColor={colors.textMuted}
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={username}
                      onChangeText={setUsername}
                    />
                  </View>

                  {mode === 'register' && (
                    <>
                      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('emailLabel')}</Text>
                      <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                        <Mail size={18} color={colors.textMuted} style={styles.inputIcon} />
                        <TextInput
                          style={[styles.input, { color: colors.textPrimary }]}
                          placeholder="you@example.com"
                          placeholderTextColor={colors.textMuted}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                          value={email}
                          onChangeText={setEmail}
                        />
                      </View>
                    </>
                  )}

                  <View style={styles.passwordLabelRow}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>{t('passwordLabel')}</Text>
                    {mode === 'login' && (
                      <TouchableOpacity
                        onPress={() => {
                          setPendingEmail(username.includes('@') ? username.trim() : '');
                          switchMode('forgot_email');
                        }}
                        hitSlop={8}
                      >
                        <Text style={[styles.forgotLink, { color: colors.accentGold }]}>{t('forgotPasswordLink')}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                    <Lock size={18} color={colors.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: colors.textPrimary }]}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textMuted}
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword((prev) => !prev)}
                      style={styles.eyeBtn}
                      accessibilityLabel="Toggle Password Visibility"
                    >
                      {showPassword ? (
                        <EyeOff size={18} color={colors.textMuted} />
                      ) : (
                        <Eye size={18} color={colors.textMuted} />
                      )}
                    </TouchableOpacity>
                  </View>

                  {mode === 'register' && (
                    <>
                      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('confirmPasswordLabel')}</Text>
                      <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                        <Lock size={18} color={colors.textMuted} style={styles.inputIcon} />
                        <TextInput
                          style={[styles.input, { color: colors.textPrimary }]}
                          placeholder="••••••••"
                          placeholderTextColor={colors.textMuted}
                          secureTextEntry={!showPassword}
                          value={confirmPassword}
                          onChangeText={setConfirmPassword}
                        />
                      </View>
                    </>
                  )}

                  <TouchableOpacity
                    onPress={handleLoginOrRegister}
                    disabled={isSubmitting}
                    activeOpacity={0.85}
                    style={styles.submitWrapper}
                  >
                    <LinearGradient
                      colors={colors.gradientButton}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.submitBtn}
                    >
                      {isSubmitting ? (
                        <ActivityIndicator color="#ffffff" />
                      ) : (
                        <Text style={styles.submitText}>
                          {mode === 'login' ? t('loginBtn') : t('registerBtn')}
                        </Text>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </>
              )}

              {(mode === 'verify_register_otp' || mode === 'forgot_otp') && (
                <>
                  {mode === 'verify_register_otp' && (
                    <>
                      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('emailLabel')}</Text>
                      <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                        <Mail size={18} color={colors.textMuted} style={styles.inputIcon} />
                        <TextInput
                          style={[styles.input, { color: colors.textPrimary }]}
                          placeholder="you@example.com"
                          placeholderTextColor={colors.textMuted}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                          value={pendingEmail}
                          onChangeText={setPendingEmail}
                        />
                      </View>
                    </>
                  )}

                  <Text style={[styles.label, { color: colors.textSecondary }]}>{t('otpCodeLabel')}</Text>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                    <KeyRound size={18} color={colors.accentGold} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, styles.otpInput, { color: colors.textPrimary }]}
                      placeholder="000000"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      maxLength={6}
                      value={otpCode}
                      onChangeText={(val) => setOtpCode(val.replace(/\D/g, '').slice(0, 6))}
                    />
                  </View>

                  <TouchableOpacity
                    onPress={mode === 'verify_register_otp' ? handleVerifyRegisterOtp : handleVerifyResetOtp}
                    disabled={isSubmitting}
                    activeOpacity={0.85}
                    style={styles.submitWrapper}
                  >
                    <LinearGradient
                      colors={colors.gradientButton}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.submitBtn}
                    >
                      {isSubmitting ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.submitText}>{t('otpVerifyBtn')}</Text>}
                    </LinearGradient>
                  </TouchableOpacity>

                  <View style={styles.otpActionRow}>
                    <TouchableOpacity
                      disabled={resendCooldown > 0 || isSubmitting}
                      onPress={() => handleResendOtp(mode === 'verify_register_otp' ? 'register' : 'reset_password')}
                      style={styles.minTouchBtn}
                    >
                      <Text style={[styles.forgotLink, { color: resendCooldown > 0 ? colors.textMuted : colors.accentGold }]}>
                        {resendCooldown > 0 ? `${t('otpResendWait')} ${resendCooldown}s` : t('otpResendBtn')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => switchMode('login')} style={styles.minTouchBtn}>
                      <Text style={[styles.forgotLink, { color: colors.textSecondary }]}>{t('backToLoginBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}

              {mode === 'forgot_email' && (
                <>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>{t('emailLabel')}</Text>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                    <Mail size={18} color={colors.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: colors.textPrimary }]}
                      placeholder="you@example.com"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={pendingEmail}
                      onChangeText={setPendingEmail}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={handleForgotEmail}
                    disabled={isSubmitting}
                    activeOpacity={0.85}
                    style={styles.submitWrapper}
                  >
                    <LinearGradient
                      colors={colors.gradientButton}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.submitBtn}
                    >
                      {isSubmitting ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.submitText}>{t('sendOtpBtn')}</Text>}
                    </LinearGradient>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => switchMode('login')} style={[styles.minTouchBtn, styles.centerLink]}>
                    <Text style={[styles.forgotLink, { color: colors.textSecondary }]}>{t('backToLoginBtn')}</Text>
                  </TouchableOpacity>
                </>
              )}

              {mode === 'forgot_new_pw' && (
                <>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>{t('resetNewPasswordLabel')}</Text>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                    <Lock size={18} color={colors.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: colors.textPrimary }]}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textMuted}
                      secureTextEntry={!showPassword}
                      value={newPassword}
                      onChangeText={setNewPassword}
                    />
                  </View>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>{t('confirmNewPasswordLabel')}</Text>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.bgInput, borderColor: colors.borderSubtle }]}>
                    <Lock size={18} color={colors.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: colors.textPrimary }]}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textMuted}
                      secureTextEntry={!showPassword}
                      value={confirmNewPassword}
                      onChangeText={setConfirmNewPassword}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={handleResetPassword}
                    disabled={isSubmitting}
                    activeOpacity={0.85}
                    style={styles.submitWrapper}
                  >
                    <LinearGradient
                      colors={colors.gradientButton}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.submitBtn}
                    >
                      {isSubmitting ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.submitText}>{t('resetPasswordBtn')}</Text>}
                    </LinearGradient>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => switchMode('login')} style={[styles.minTouchBtn, styles.centerLink]}>
                    <Text style={[styles.forgotLink, { color: colors.textSecondary }]}>{t('backToLoginBtn')}</Text>
                  </TouchableOpacity>
                </>
              )}

              {/* Legal Policies Links */}
              <View style={styles.policyBox}>
                <Text style={[styles.policyPrefix, { color: colors.textMuted }]}>
                  {t('authPolicyPrefix')}
                </Text>
                <View style={styles.policyLinksRow}>
                  {(
                    [
                      { slug: 'terms', label: t('policyTerms') },
                      { slug: 'privacy', label: t('policyPrivacy') },
                      { slug: 'disclaimer', label: t('policyDisclaimer') },
                    ] as const
                  ).map((item, idx) => (
                    <React.Fragment key={item.slug}>
                      {idx > 0 && <Text style={[styles.policySep, { color: colors.textMuted }]}>•</Text>}
                      <TouchableOpacity
                        onPress={() => {
                          triggerLightHaptic();
                          setPolicySlug(item.slug);
                          setPolicyVisible(true);
                        }}
                        hitSlop={6}
                      >
                        <Text style={[styles.policyLink, { color: colors.accentGold }]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    </React.Fragment>
                  ))}
                </View>
              </View>
            </View>

            {/* Environment Info Footer */}
            <View style={styles.envFooter}>
              <Server size={13} color={colors.textMuted} />
              <Text style={[styles.envText, { color: colors.textMuted }]} numberOfLines={1}>
                API: {API_ROOT}
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <PolicyModal
          visible={policyVisible}
          initialSlug={policySlug}
          onClose={() => setPolicyVisible(false)}
        />
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    justifyContent: 'center',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 12,
  },
  utilBtn: {
    minWidth: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  utilText: {
    fontSize: 12,
    fontWeight: '800',
  },
  heroHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  emblemCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  appTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 6,
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 6,
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    marginBottom: 18,
  },
  tabButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  banner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  forgotLink: {
    fontSize: 12,
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    minHeight: 48,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
  otpInput: {
    letterSpacing: 6,
    fontSize: 18,
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  eyeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -8,
  },
  otpActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  minTouchBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  centerLink: {
    alignItems: 'center',
    marginTop: 6,
  },
  submitWrapper: {
    marginTop: 14,
  },
  submitBtn: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  envFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 20,
  },
  policyBox: {
    marginTop: 14,
    alignItems: 'center',
    gap: 4,
  },
  policyPrefix: {
    fontSize: 11.5,
  },
  policyLinksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  policyLink: {
    fontSize: 11.5,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  policySep: {
    fontSize: 11,
  },
  envText: {
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
