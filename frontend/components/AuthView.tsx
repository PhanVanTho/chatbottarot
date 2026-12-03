import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { api } from '../api';
import { User } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

interface AuthViewProps {
  onSuccess: (user: User, token: string) => void;
  initialIsLogin?: boolean;
  onOpenPolicy?: (slug?: any) => void;
}

type AuthMode =
  | 'login'
  | 'register'
  | 'verify_register_otp'
  | 'forgot_email'
  | 'forgot_otp'
  | 'forgot_new_pw';

const AuthView: React.FC<AuthViewProps> = ({ onSuccess, initialIsLogin = true, onOpenPolicy }) => {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [mode, setMode] = useState<AuthMode>(initialIsLogin ? 'login' : 'register');
  const [formData, setFormData] = useState({ username: '', password: '', email: '' });
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const isLogin = mode === 'login';
  const isRegister = mode === 'register';

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const showSwalAlert = (icon: 'success' | 'error' | 'info', title: string, text: string, timerMs?: number) => {
    Swal.fire({
      icon,
      title,
      text,
      background: isDark ? '#0d0d16' : '#ffffff',
      color: isDark ? '#ffffff' : '#1e1435',
      confirmButtonColor: '#9333ea',
      ...(timerMs ? { timer: timerMs, timerProgressBar: true } : {}),
      customClass: {
        popup: 'rounded-3xl border border-stone-200 dark:border-white/10 shadow-2xl backdrop-blur-xl',
        confirmButton: 'rounded-xl font-bold px-6 py-3 cursor-pointer',
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setIsLoading(true);

    const data = new FormData();
    data.append('username', formData.username);
    data.append('password', formData.password);
    if (isRegister) {
      data.append('email', formData.email);
      data.append('language', language);
    }

    try {
      if (isLogin) {
        const res = await api.login(data);
        onSuccess(res.user, res.access_token);
      } else {
        const regRes = await api.register(data);
        if (regRes.requires_verification) {
          const targetEmail = (regRes.email || formData.email).trim().toLowerCase();
          setPendingEmail(targetEmail);
          setOtpCode('');
          setResendCooldown(regRes.cooldown_seconds || 60);
          setMode('verify_register_otp');
          setInfoMsg(regRes.message || t('auth.otp_desc'));
          return;
        }
        const loginRes = await api.login(data);
        onSuccess(loginRes.user, loginRes.access_token);
      }
    } catch (err: any) {
      const errorMsg = err?.response?.data?.detail || err?.detail || err?.message || '';

      if (isLogin && (err?.status === 403 || errorMsg.includes('EMAIL_NOT_VERIFIED'))) {
        const guessedEmail = formData.username.includes('@')
          ? formData.username.trim().toLowerCase()
          : formData.email.trim().toLowerCase();
        setPendingEmail(guessedEmail);
        setOtpCode('');
        setMode('verify_register_otp');
        setError(
          language === 'en'
            ? 'Your email is not verified yet. Enter your OTP or request a new code below.'
            : 'Email chưa được xác thực OTP. Vui lòng nhập mã OTP hoặc bấm Gửi lại mã.'
        );
        return;
      }

      if (isLogin && (err?.response?.status === 404 || err?.status === 404 || errorMsg.includes('USER_NOT_FOUND'))) {
        const entered = formData.username.trim();
        setMode('register');
        setError('');
        if (entered.includes('@')) {
          setFormData((prev) => ({
            ...prev,
            email: entered,
            username: prev.username.includes('@') ? (entered.split('@')[0] || prev.username) : prev.username,
          }));
        } else {
          setFormData((prev) => ({ ...prev, username: entered }));
        }
        showSwalAlert(
          'info',
          t('auth.not_registered_title') || 'Chưa Có Tài Khoản',
          t('auth.not_registered_desc') || 'Email này chưa từng đăng ký. Tarot Talk đã chuyển bạn sang màn hình Đăng Ký để tạo tài khoản mới!',
          3500
        );
        return;
      }

      const isWrongPass = errorMsg.includes('INCORRECT_PASSWORD');
      const displayMsg = isWrongPass
        ? (t('auth.wrong_password') || 'Mật khẩu không chính xác. Vui lòng kiểm tra lại!')
        : (errorMsg || t('auth.login_failed') || 'Thao tác thất bại');

      setError(displayMsg);
      showSwalAlert('error', isLogin ? (t('auth.login_failed') || 'Đăng nhập thất bại') : 'Đăng ký thất bại', displayMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyRegisterOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    if (!pendingEmail.trim() || otpCode.trim().length !== 6) {
      setError(language === 'en' ? 'Please enter your email and 6-digit OTP code.' : 'Vui lòng nhập đầy đủ email và mã OTP 6 chữ số.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.verifyEmailOtp(pendingEmail.trim(), otpCode.trim());
      onSuccess(res.user, res.access_token);
    } catch (err: any) {
      setError(err?.detail || err?.message || 'Xác thực OTP thất bại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async (purpose: 'register' | 'reset_password') => {
    if (resendCooldown > 0 || !pendingEmail.trim()) return;
    setError('');
    setInfoMsg('');
    setIsLoading(true);
    try {
      const res = await api.resendOtp(pendingEmail.trim(), purpose, language);
      setResendCooldown(res.cooldown_seconds || 60);
      setInfoMsg(res.message);
    } catch (err: any) {
      setError(err?.detail || err?.message || 'Không thể gửi lại mã OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    const target = pendingEmail.trim().toLowerCase();
    if (!target || !target.includes('@')) {
      setError(language === 'en' ? 'Please enter a valid email address.' : 'Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.forgotPassword(target, language);
      setPendingEmail(target);
      setOtpCode('');
      setResendCooldown(res.cooldown_seconds || 60);
      setMode('forgot_otp');
      setInfoMsg(res.message);
    } catch (err: any) {
      setError(err?.detail || err?.message || 'Không thể gửi mã OTP khôi phục.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyResetOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    if (otpCode.trim().length !== 6) {
      setError(language === 'en' ? 'Please enter the 6-digit OTP code.' : 'Vui lòng nhập đúng mã OTP 6 chữ số.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.verifyResetOtp(pendingEmail.trim(), otpCode.trim());
      setResetToken(res.reset_token);
      setNewPassword('');
      setConfirmNewPassword('');
      setMode('forgot_new_pw');
      setInfoMsg(res.message);
    } catch (err: any) {
      setError(err?.detail || err?.message || 'Mã OTP không chính xác.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    if (newPassword.trim().length < 6) {
      setError(language === 'en' ? 'Password must be at least 6 characters.' : 'Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError(language === 'en' ? 'Passwords do not match.' : 'Mật khẩu xác nhận không khớp.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.resetPassword({
        email: pendingEmail.trim(),
        new_password: newPassword.trim(),
        reset_token: resetToken || undefined,
        otp: resetToken ? undefined : otpCode.trim(),
      });
      showSwalAlert(
        'success',
        language === 'en' ? 'Password Updated' : 'Đặt Lại Mật Khẩu Thành Công',
        res.message
      );
      setFormData((prev) => ({ ...prev, username: pendingEmail.trim(), password: '' }));
      setResetToken('');
      setOtpCode('');
      setMode('login');
    } catch (err: any) {
      setError(err?.detail || err?.message || 'Đặt lại mật khẩu thất bại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleLoading(true);
    try {
      const url = await api.getGoogleLoginUrl();
      window.location.href = url;
    } catch (err: any) {
      setIsGoogleLoading(false);
      setError(err.message || t('auth.google_disabled') || 'Đăng nhập Google hiện đang bảo trì.');
    }
  };

  const switchToMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setInfoMsg('');
  };

  const inputClass =
    'w-full bg-stone-50 dark:bg-black/40 border border-stone-200 dark:border-white/5 rounded-2xl px-5 py-3.5 text-stone-900 dark:text-white focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500/40 outline-none transition-all placeholder-stone-400 dark:placeholder-gray-700 text-sm';

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <div className="max-w-md w-full max-h-[90dvh] overflow-y-auto bg-[#151520]/90 dark:bg-[#151520]/90 bg-white/95 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-stone-200 dark:border-white/10 p-7 sm:p-9 transition-all duration-300">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-purple-500 via-pink-500 to-amber-500 bg-clip-text text-transparent mb-2 tracking-tight">
            {mode === 'login' && (t('auth.login_title') || 'Chào mừng trở lại')}
            {mode === 'register' && (t('auth.register_title') || 'Gia nhập Tarot Talk')}
            {(mode === 'verify_register_otp' || mode === 'forgot_otp') && (t('auth.otp_title') || 'Xác Thực Mã OTP')}
            {(mode === 'forgot_email' || mode === 'forgot_new_pw') && (t('auth.forgot_title') || 'Khôi Phục Mật Khẩu')}
          </h2>
          <p className="text-stone-500 dark:text-purple-200/60 font-medium text-xs sm:text-sm">
            {mode === 'login' && 'Hãy đăng nhập để bước tiếp trên hành trình vận mệnh.'}
            {mode === 'register' && 'Tạo tài khoản để bắt đầu khám phá những chỉ dẫn từ vũ trụ.'}
            {(mode === 'verify_register_otp' || mode === 'forgot_otp') && (t('auth.otp_desc') || 'Nhập mã 6 chữ số đã được gửi tới email của bạn.')}
            {mode === 'forgot_email' && (t('auth.forgot_desc') || 'Nhập email tài khoản để nhận mã OTP 6 chữ số đặt lại mật khẩu.')}
            {mode === 'forgot_new_pw' && (language === 'en' ? 'Set a new secure password for your account.' : 'Thiết lập mật khẩu mới cho tài khoản của bạn.')}
          </p>
        </div>

        {infoMsg && (
          <div className="mb-5 p-3.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm rounded-2xl border border-emerald-500/25">
            {infoMsg}
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 bg-red-500/10 text-red-500 dark:text-red-400 text-xs sm:text-sm rounded-2xl border border-red-500/20">
            {error}
          </div>
        )}

        {(isLogin || isRegister) && (
          <>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
              className="w-full relative group overflow-hidden bg-white hover:bg-stone-50 dark:bg-stone-800/80 dark:hover:bg-stone-800 text-stone-800 dark:text-white font-bold py-3.5 px-6 rounded-2xl border border-stone-200 dark:border-white/10 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3.5 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {isGoogleLoading ? (
                <div className="w-5 h-5 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.4 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.16 0 9.97 0 12c0 2.03.45 3.84 1.24 5.42l4.04-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.6 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
              )}
              <span className="text-sm font-bold tracking-wide">
                {t('auth.google_continue') || 'Tiếp tục với Google'}
              </span>
            </button>

            <div className="my-6 flex items-center gap-4 text-stone-400 dark:text-white/20 uppercase font-black text-[10px] tracking-[0.3em]">
              <div className="h-px bg-stone-200 dark:bg-white/10 flex-1"></div>
              <span>{t('auth.or') || 'Hoặc'}</span>
              <div className="h-px bg-stone-200 dark:bg-white/10 flex-1"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1.5 px-1">
                    {t('auth.email') || 'Địa chỉ Email'}
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={inputClass}
                    placeholder="oracle@example.com"
                  />
                </div>
              )}
              <div>
                <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1.5 px-1">
                  {isLogin ? (t('auth.username_or_email') || 'Tên đăng nhập hoặc Email') : (t('auth.username') || 'Tên đăng nhập')}
                </label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className={inputClass}
                  placeholder={isLogin ? (t('auth.username_or_email_placeholder') || 'Username hoặc email...') : 'Username'}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5 px-1">
                  <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                    {t('auth.password') || 'Mật khẩu'}
                  </label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => {
                        setPendingEmail(formData.username.includes('@') ? formData.username.trim() : '');
                        switchToMode('forgot_email');
                      }}
                      className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:text-purple-500 cursor-pointer"
                    >
                      {t('auth.forgot_password') || 'Quên mật khẩu?'}
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full min-h-[44px] bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black py-3.5 rounded-2xl shadow-xl shadow-purple-600/25 active:scale-[0.98] transition-all disabled:opacity-50 uppercase tracking-wider text-sm cursor-pointer"
              >
                {isLoading ? 'Đang xử lý...' : isLogin ? 'Đăng Nhập' : 'Đăng Ký'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs sm:text-sm text-stone-500 dark:text-purple-200/50 font-medium">
              {isLogin ? 'Chưa có tài khoản linh hồn?' : 'Đã có tài khoản?'}
              <button
                type="button"
                onClick={() => switchToMode(isLogin ? 'register' : 'login')}
                className="ml-2 text-purple-600 dark:text-purple-400 font-black hover:text-purple-500 dark:hover:text-purple-300 transition-colors uppercase text-xs tracking-wider cursor-pointer"
              >
                {isLogin ? 'Đăng ký ngay' : 'Đăng nhập ngay'}
              </button>
            </p>
          </>
        )}

        {mode === 'verify_register_otp' && (
          <form onSubmit={handleVerifyRegisterOtp} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1.5 px-1">
                {t('auth.email') || 'Địa chỉ Email'}
              </label>
              <input
                type="email"
                required
                value={pendingEmail}
                onChange={(e) => setPendingEmail(e.target.value)}
                className={inputClass}
                placeholder="oracle@example.com"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1.5 px-1">
                {t('auth.otp_code') || 'Mã OTP (6 số)'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`${inputClass} text-center text-xl font-black tracking-[0.45em] font-mono`}
                placeholder="000000"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black py-3.5 rounded-2xl shadow-xl shadow-purple-600/25 active:scale-[0.98] transition-all disabled:opacity-50 uppercase tracking-wider text-sm cursor-pointer"
            >
              {isLoading ? 'Đang xác thực...' : (t('auth.otp_verify_btn') || 'Xác Nhận OTP')}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => handleResendOtp('register')}
                disabled={resendCooldown > 0 || isLoading}
                className="min-h-[44px] px-2 font-bold text-amber-500 hover:text-amber-400 disabled:text-stone-400 cursor-pointer"
              >
                {resendCooldown > 0
                  ? `${t('auth.otp_resend_wait') || 'Gửi lại sau'} ${resendCooldown}s`
                  : (t('auth.otp_resend') || 'Gửi lại mã OTP')}
              </button>
              <button
                type="button"
                onClick={() => switchToMode('login')}
                className="min-h-[44px] px-2 font-bold text-stone-500 dark:text-purple-300/70 hover:text-purple-500 cursor-pointer"
              >
                {t('auth.back_to_login') || 'Quay lại đăng nhập'}
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot_email' && (
          <form onSubmit={handleForgotEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1.5 px-1">
                {t('auth.email') || 'Địa chỉ Email'}
              </label>
              <input
                type="email"
                required
                value={pendingEmail}
                onChange={(e) => setPendingEmail(e.target.value)}
                className={inputClass}
                placeholder="oracle@example.com"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black py-3.5 rounded-2xl shadow-xl transition-all disabled:opacity-50 uppercase tracking-wider text-sm cursor-pointer"
            >
              {isLoading ? 'Đang gửi...' : (t('auth.send_otp_btn') || 'Gửi Mã OTP')}
            </button>
            <button
              type="button"
              onClick={() => switchToMode('login')}
              className="w-full min-h-[44px] text-xs font-bold text-stone-500 dark:text-purple-300/70 hover:text-purple-500 cursor-pointer"
            >
              {t('auth.back_to_login') || 'Quay lại đăng nhập'}
            </button>
          </form>
        )}

        {mode === 'forgot_otp' && (
          <form onSubmit={handleVerifyResetOtpSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1.5 px-1">
                {t('auth.otp_code') || 'Mã OTP (6 số)'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`${inputClass} text-center text-xl font-black tracking-[0.45em] font-mono`}
                placeholder="000000"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black py-3.5 rounded-2xl shadow-xl transition-all disabled:opacity-50 uppercase tracking-wider text-sm cursor-pointer"
            >
              {isLoading ? 'Đang kiểm tra...' : (t('auth.otp_verify_btn') || 'Xác Nhận OTP')}
            </button>
            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => handleResendOtp('reset_password')}
                disabled={resendCooldown > 0 || isLoading}
                className="min-h-[44px] px-2 font-bold text-amber-500 hover:text-amber-400 disabled:text-stone-400 cursor-pointer"
              >
                {resendCooldown > 0
                  ? `${t('auth.otp_resend_wait') || 'Gửi lại sau'} ${resendCooldown}s`
                  : (t('auth.otp_resend') || 'Gửi lại mã OTP')}
              </button>
              <button
                type="button"
                onClick={() => switchToMode('login')}
                className="min-h-[44px] px-2 font-bold text-stone-500 dark:text-purple-300/70 hover:text-purple-500 cursor-pointer"
              >
                {t('auth.back_to_login') || 'Quay lại đăng nhập'}
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot_new_pw' && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1.5 px-1">
                {t('auth.new_password') || 'Mật khẩu mới'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1.5 px-1">
                {t('auth.confirm_new_password') || 'Xác nhận mật khẩu mới'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black py-3.5 rounded-2xl shadow-xl transition-all disabled:opacity-50 uppercase tracking-wider text-sm cursor-pointer"
            >
              {isLoading ? 'Đang cập nhật...' : (t('auth.reset_password_btn') || 'Đặt Lại Mật Khẩu')}
            </button>
            <button
              type="button"
              onClick={() => switchToMode('login')}
              className="w-full min-h-[44px] text-xs font-bold text-stone-500 dark:text-purple-300/70 hover:text-purple-500 cursor-pointer"
            >
              {t('auth.back_to_login') || 'Quay lại đăng nhập'}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-[11px] text-stone-500 dark:text-purple-300/50 leading-relaxed px-4">
          {language === 'en' ? 'By continuing, you agree to our ' : 'Bằng cách tiếp tục, bạn đồng ý với '}
          <button
            type="button"
            onClick={() => onOpenPolicy?.('terms')}
            className="underline text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300 font-semibold cursor-pointer"
          >
            {language === 'en' ? 'Terms of Service' : 'Điều Khoản Dịch Vụ'}
          </button>
          {language === 'en' ? ' & ' : ' & '}
          <button
            type="button"
            onClick={() => onOpenPolicy?.('privacy')}
            className="underline text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300 font-semibold cursor-pointer"
          >
            {language === 'en' ? 'Privacy Policy' : 'Chính Sách Bảo Mật'}
          </button>
          .
        </p>
      </div>
    </div>
  );
};

export default AuthView;
