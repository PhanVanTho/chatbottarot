import React, { useState, useEffect } from 'react';
import { User, View } from '../types';
import { api } from '../api';
import toast from 'react-hot-toast';
import { useLanguage } from '../contexts/LanguageContext';
import { ShieldCheck, History, Trash2, X } from 'lucide-react';

import ProfileInfoCard from './profile/ProfileInfoCard';
import ProfileHistoryTable from './profile/ProfileHistoryTable';
import TransactionDetailModal from './profile/TransactionDetailModal';

interface ProfileViewProps {
  user: User;
  onUpdateUser?: (user: User) => void;
  onOpenPolicy?: (slug: string) => void;
  onNavigateView?: (view: View) => void;
  onNavigateContact?: () => void;
}

type ProfileModalMode = 'editName' | 'setPassword' | 'changePassword' | null;

const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUpdateUser,
  onOpenPolicy,
  onNavigateView,
  onNavigateContact,
}) => {
  const { t, language } = useLanguage();
  const isEn = language === 'en';
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<any | null>(null);

  // Unified inline modal state replacing SweetAlert promptInput
  const [modalMode, setModalMode] = useState<ProfileModalMode>(null);
  const [fullNameInput, setFullNameInput] = useState(user.full_name || '');
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchHistory = async () => {
    try {
      const data = await api.getTokenHistory();
      setHistory(data.history || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const openModal = (mode: ProfileModalMode) => {
    setFullNameInput(user.full_name || '');
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
    setModalMode(mode);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalMode) return;

    if (modalMode === 'editName') {
      const trimmed = fullNameInput.trim();
      if (!trimmed) {
        toast.error(isEn ? 'Please enter your display name.' : 'Vui lòng nhập họ tên hiển thị.');
        return;
      }
      setIsSubmitting(true);
      try {
        await api.userProfileUpdate({ full_name: trimmed });
        toast.success(isEn ? 'Profile updated successfully.' : 'Hồ sơ đã được cập nhật.');
        onUpdateUser?.({ ...user, full_name: trimmed });
        setModalMode(null);
      } catch (err: any) {
        toast.error(err.message || (isEn ? 'Update failed' : 'Không thể cập nhật hồ sơ'));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (newPasswordInput.length < 6) {
      toast.error(isEn ? 'New password must be at least 6 characters.' : 'Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }

    if (modalMode === 'setPassword') {
      if (newPasswordInput !== confirmPasswordInput) {
        toast.error(isEn ? 'Confirmation password does not match.' : 'Mật khẩu xác nhận không khớp.');
        return;
      }
      setIsSubmitting(true);
      try {
        await api.userProfileUpdate({ new_password: newPasswordInput });
        toast.success(
          isEn
            ? 'Password created! You can now sign in with Email + Password as well as Google.'
            : 'Thiết lập mật khẩu thành công! Bạn có thể đăng nhập bằng Google hoặc Email + Mật khẩu.'
        );
        onUpdateUser?.({ ...user, has_password: true, auth_provider: 'password' });
        setModalMode(null);
      } catch (err: any) {
        toast.error(err.message || (isEn ? 'Failed to set password' : 'Lỗi thiết lập mật khẩu'));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (modalMode === 'changePassword') {
      if (!currentPasswordInput) {
        toast.error(isEn ? 'Please enter your current password.' : 'Vui lòng nhập mật khẩu hiện tại.');
        return;
      }
      setIsSubmitting(true);
      try {
        await api.userProfileUpdate({
          current_password: currentPasswordInput,
          new_password: newPasswordInput,
        });
        toast.success(isEn ? 'Password updated successfully.' : 'Mật khẩu đã được thay đổi thành công.');
        setModalMode(null);
      } catch (err: any) {
        toast.error(err.message || (isEn ? 'Failed to change password' : 'Lỗi đổi mật khẩu'));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-6xl mx-auto w-full overflow-y-auto overflow-x-hidden pb-24 md:pb-10 text-[#1e1435] dark:text-[#f2ede4]">
      <header className="mb-6 md:mb-8 pb-4 border-b border-[#e2d6bc] dark:border-white/10 space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4]">
          {t('profile.title')}
        </h2>
        <p className="text-xs sm:text-sm text-[#5e5374] dark:text-[#b4adc2]">
          {t('profile.subtitle')}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7 items-start">
        <div className="md:col-span-1 space-y-6">
          <ProfileInfoCard
            user={user}
            onUpdateFullName={() => openModal('editName')}
            onChangePassword={() =>
              openModal(user.has_password === false ? 'setPassword' : 'changePassword')
            }
            onSetPassword={() => openModal('setPassword')}
          />

          {/* GDPR Privacy & Personal Data Rights Card */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-[#d4af5a]/20 shadow-sm space-y-4">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-[#1e1435] dark:text-[#f2ede4]">
                  {t('profile.gdpr_title')}
                </h3>
                <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] leading-relaxed mt-1">
                  {t('profile.gdpr_desc')}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {onOpenPolicy && (
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-[#f8f6f0] dark:bg-white/[0.03] hover:border-[#b45309] dark:hover:border-[#d4af5a] text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a] shrink-0" />
                  <span>{t('profile.gdpr_privacy_btn')}</span>
                </button>
              )}

              {onNavigateView && (
                <button
                  type="button"
                  onClick={() => onNavigateView('history')}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-[#f8f6f0] dark:bg-white/[0.03] hover:border-[#b45309] dark:hover:border-[#d4af5a] text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <History className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a] shrink-0" />
                  <span>{t('profile.gdpr_history_btn')}</span>
                </button>
              )}

              {onNavigateContact && (
                <button
                  type="button"
                  onClick={onNavigateContact}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-500/[0.06] hover:bg-rose-500/15 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>{t('profile.gdpr_delete_btn')}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="md:col-span-2 min-w-0">
          <ProfileHistoryTable
            history={history}
            isLoading={isLoading}
            onViewTx={setSelectedTx}
          />
        </div>
      </div>

      {selectedTx && (
        <TransactionDetailModal
          tx={selectedTx}
          onClose={() => setSelectedTx(null)}
        />
      )}

      {/* Dual-Theme Account Action Modal (Replaces SweetAlert promptInput) */}
      {modalMode && (
        <div className="fixed inset-0 bg-[#1e1435]/60 dark:bg-black/75 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-[#fbf9f4] dark:bg-[#0e0c18] border border-[#e2d6bc] dark:border-[#d4af5a]/30 text-[#1e1435] dark:text-[#f2ede4] rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setModalMode(null)}
              aria-label={t('profile.close')}
              className="min-w-[44px] min-h-[44px] absolute top-4 right-4 rounded-xl text-[#5e5374] dark:text-[#b4adc2] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4] mb-5 pr-10">
              {modalMode === 'editName'
                ? t('profile.edit_name_title')
                : modalMode === 'setPassword'
                ? t('profile.set_password')
                : t('profile.change_password')}
            </h3>

            <form onSubmit={handleModalSubmit} className="space-y-4">
              {modalMode === 'editName' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2] mb-2">
                    {t('profile.edit_name_label')}
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={fullNameInput}
                    onChange={(e) => setFullNameInput(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-[#f8f6f0] dark:bg-black/40 border border-[#e2d6bc] dark:border-white/15 px-4 py-2.5 text-sm text-[#1e1435] dark:text-[#f2ede4] focus:outline-none focus:border-[#b45309] dark:focus:border-[#d4af5a]"
                  />
                </div>
              )}

              {modalMode === 'changePassword' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2] mb-2">
                    {t('profile.current_password_label')}
                  </label>
                  <input
                    type="password"
                    autoFocus
                    value={currentPasswordInput}
                    onChange={(e) => setCurrentPasswordInput(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-[#f8f6f0] dark:bg-black/40 border border-[#e2d6bc] dark:border-white/15 px-4 py-2.5 text-sm text-[#1e1435] dark:text-[#f2ede4] focus:outline-none focus:border-[#b45309] dark:focus:border-[#d4af5a]"
                  />
                </div>
              )}

              {(modalMode === 'setPassword' || modalMode === 'changePassword') && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2] mb-2">
                    {t('profile.new_password_label')}
                  </label>
                  <input
                    type="password"
                    autoFocus={modalMode === 'setPassword'}
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-[#f8f6f0] dark:bg-black/40 border border-[#e2d6bc] dark:border-white/15 px-4 py-2.5 text-sm text-[#1e1435] dark:text-[#f2ede4] focus:outline-none focus:border-[#b45309] dark:focus:border-[#d4af5a]"
                  />
                </div>
              )}

              {modalMode === 'setPassword' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2] mb-2">
                    {t('profile.confirm_password_label')}
                  </label>
                  <input
                    type="password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-[#f8f6f0] dark:bg-black/40 border border-[#e2d6bc] dark:border-white/15 px-4 py-2.5 text-sm text-[#1e1435] dark:text-[#f2ede4] focus:outline-none focus:border-[#b45309] dark:focus:border-[#d4af5a]"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 text-xs sm:text-sm font-semibold text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] cursor-pointer"
                >
                  {t('profile.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 font-bold text-xs sm:text-sm transition-opacity cursor-pointer disabled:opacity-50"
                >
                  {t('profile.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileView;
