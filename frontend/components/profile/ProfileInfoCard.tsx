import React from 'react';
import { User } from '../../types';
import { Key, Edit3, Shield } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface ProfileInfoCardProps {
  user: User;
  onUpdateFullName: () => void;
  onChangePassword: () => void;
  onSetPassword?: () => void;
}

const ProfileInfoCard: React.FC<ProfileInfoCardProps> = ({
  user,
  onUpdateFullName,
  onChangePassword,
  onSetPassword,
}) => {
  const { t, language } = useLanguage();
  const [imgError, setImgError] = React.useState(false);
  const isGoogleNoPassword =
    user.has_password === false ||
    (!user.has_password && user.picture_url?.includes('googleusercontent.com'));

  return (
    <div className="bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 rounded-3xl shadow-sm border border-[#e2d6bc] dark:border-[#d4af5a]/20 p-6 text-[#1e1435] dark:text-[#f2ede4]">
      <div className="text-center mb-6">
        <div className="relative inline-block">
          {user.picture_url && !imgError ? (
            <img
              src={user.picture_url}
              alt={user.username}
              className="w-20 h-20 rounded-full border-4 border-[#fbf9f4] dark:border-[#1c1730] shadow-sm object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-20 h-20 bg-[#b45309]/10 dark:bg-[#d4af5a]/15 rounded-full flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] text-3xl font-serif font-bold mx-auto border-4 border-[#fbf9f4] dark:border-[#1c1730] shadow-sm">
              {(user?.username || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          {user.is_admin && (
            <div className="absolute -bottom-1 -right-1 bg-[#1e1435] dark:bg-[#d4af5a] text-[#fbf9f4] dark:text-[#07060d] text-[9px] font-bold uppercase px-2 py-0.5 rounded-md border-2 border-[#fbf9f4] dark:border-[#0e0c18]">
              ADMIN
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 mt-4">
          <h3 className="text-xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4] truncate text-left">
            {user.full_name || user.username}
          </h3>
          <button
            type="button"
            onClick={onUpdateFullName}
            className="min-h-[40px] min-w-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#b45309] dark:text-[#d4af5a] hover:bg-[#b45309]/10 dark:hover:bg-[#d4af5a]/10 px-3 py-1.5 rounded-xl border border-[#b45309]/25 dark:border-[#d4af5a]/30 transition-colors cursor-pointer shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t('profile.edit_btn')}</span>
          </button>
        </div>
        <p className="text-[#5e5374] dark:text-[#b4adc2] text-xs sm:text-sm text-left truncate mt-0.5">
          {user.email}
        </p>
      </div>

      <div className="space-y-4 pt-5 border-t border-[#e2d6bc]/80 dark:border-white/10">
        <div>
          <span className="text-[#5e5374] dark:text-[#b4adc2] text-[11px] block mb-0.5 uppercase tracking-wider font-bold">
            {t('profile.joined_at')}
          </span>
          <p className="text-[#1e1435] dark:text-[#f2ede4] text-sm font-medium">
            {user.created_at
              ? new Date(user.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'vi-VN')
              : t('profile.early_member')}
          </p>
        </div>

        <div>
          <span className="text-[#5e5374] dark:text-[#b4adc2] text-[11px] block mb-0.5 uppercase tracking-wider font-bold">
            {t('profile.username')}
          </span>
          <p className="text-[#1e1435] dark:text-[#f2ede4] text-sm font-medium break-all">
            {user.username}
          </p>
        </div>

        <div>
          <span className="text-[#5e5374] dark:text-[#b4adc2] text-[11px] block mb-0.5 uppercase tracking-wider font-bold">
            {t('profile.email')}
          </span>
          <p className="text-[#1e1435] dark:text-[#f2ede4] text-sm font-medium break-all">
            {user.email}
          </p>
        </div>

        <div>
          <span className="text-[#5e5374] dark:text-[#b4adc2] text-[11px] block mb-1 uppercase tracking-wider font-bold">
            {t('profile.role')}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase ${
              user.is_admin
                ? 'bg-[#b45309] text-white dark:bg-[#d4af5a] dark:text-[#07060d]'
                : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#5e5374] dark:text-[#b4adc2]'
            }`}
          >
            <Shield className="w-3 h-3" />
            {user.is_admin ? t('profile.role_admin') : t('profile.role_user')}
          </span>
        </div>

        <div>
          <span className="text-[#5e5374] dark:text-[#b4adc2] text-[11px] block mb-1.5 uppercase tracking-wider font-bold">
            {t('profile.account_type')}
          </span>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {isGoogleNoPassword ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                {t('profile.google_no_pass')}
              </span>
            ) : (
              <span className="text-sm font-medium text-[#1e1435] dark:text-[#f2ede4]">
                {user.picture_url?.includes('googleusercontent.com')
                  ? t('profile.google_with_pass')
                  : t('profile.system_account')}
              </span>
            )}

            {isGoogleNoPassword ? (
              <button
                type="button"
                onClick={onSetPassword || onChangePassword}
                className="min-h-[40px] text-xs font-bold bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 px-3.5 py-1.5 rounded-xl transition-opacity cursor-pointer flex items-center gap-1.5"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{t('profile.set_password')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onChangePassword}
                className="min-h-[40px] text-xs font-semibold text-[#b45309] dark:text-[#d4af5a] hover:bg-[#b45309]/10 dark:hover:bg-[#d4af5a]/10 border border-[#b45309]/25 dark:border-[#d4af5a]/30 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                {t('profile.change_password')}
              </button>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[#e2d6bc]/80 dark:border-white/10">
          <span className="text-[#5e5374] dark:text-[#b4adc2] text-[11px] block mb-1 uppercase tracking-wider font-bold">
            {t('profile.token_balance')}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#b45309] dark:text-[#d4af5a] tabular-nums">
              {(user.token_balance ?? 0).toFixed(2)}
            </span>
            <span className="text-[#5e5374] dark:text-[#b4adc2] text-xs font-bold uppercase tracking-wider">
              Tokens
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileInfoCard;
