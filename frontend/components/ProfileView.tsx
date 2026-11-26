import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../api';
import toast from 'react-hot-toast';
import { promptInput } from '../utils/swal';

interface ProfileViewProps {
  user: User;
  onUpdateUser?: (user: User) => void;
}

import ProfileInfoCard from './profile/ProfileInfoCard';
import ProfileHistoryTable from './profile/ProfileHistoryTable';
import TransactionDetailModal from './profile/TransactionDetailModal';

interface ProfileViewProps {
  user: User;
  onUpdateUser?: (user: User) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateUser }) => {
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<any | null>(null);

  const fetchHistory = async () => {
    try {
      const data = await api.getTokenHistory();
      setHistory(data.history);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleUpdateFullName = async () => {
    const newName = await promptInput('Cập nhật Họ tên', 'Nhập họ tên mới của bạn:', user.full_name || '');
    if (newName) {
      try {
        await api.userProfileUpdate({ full_name: newName });
        toast.success('Hồ sơ đã được cập nhật.');
        if (onUpdateUser) {
           const updatedUser = { ...user, full_name: newName };
           onUpdateUser(updatedUser);
        }
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const handleSetPassword = async () => {
    const newPassword = await promptInput(
      'Thiết Lập Mật Khẩu',
      'Nhập mật khẩu mới cho tài khoản (tối thiểu 6 ký tự):',
      '',
      'password'
    );
    if (!newPassword) return;

    if (newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    const confirmPassword = await promptInput(
      'Xác Nhận Mật Khẩu',
      'Nhập lại mật khẩu mới để xác nhận:',
      '',
      'password'
    );
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp. Vui lòng thử lại!');
      return;
    }

    try {
      await api.userProfileUpdate({ new_password: newPassword });
      toast.success('Thiết lập mật khẩu thành công! Bạn có thể đăng nhập bằng Google hoặc Email + Mật khẩu này.');
      if (onUpdateUser) {
        onUpdateUser({ ...user, has_password: true, auth_provider: 'password' });
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi thiết lập mật khẩu');
    }
  };

  const handleChangePassword = async () => {
    // Nếu user chưa có mật khẩu (tài khoản Google), chuyển sang flow Thiết lập mật khẩu
    if (user.has_password === false) {
      return handleSetPassword();
    }

    const currentPassword = await promptInput('Đổi Mật Khẩu', 'Nhập mật khẩu hiện tại của bạn:', '', 'password');
    if (!currentPassword) return;

    const newPassword = await promptInput('Đổi Mật Khẩu', 'Nhập mật khẩu mới (tối thiểu 6 ký tự):', '', 'password');
    if (!newPassword) return;

    if (newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    try {
      await api.userProfileUpdate({ current_password: currentPassword, new_password: newPassword });
      toast.success('Mật khẩu đã được thay đổi thành công.');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-[100%] mx-auto w-full overflow-y-auto pb-24 md:pb-8">
      <h2 className="text-2xl md:text-3xl font-black mb-6 md:mb-8 text-white border-b border-white/5 pb-4 uppercase tracking-tighter italic">Linh Hồn Thức Tỉnh</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        <div className="md:col-span-1 space-y-6">
          <ProfileInfoCard 
            user={user} 
            onUpdateFullName={handleUpdateFullName}
            onChangePassword={handleChangePassword}
            onSetPassword={handleSetPassword}
          />
        </div>

        <div className="md:col-span-2">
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
    </div>
  );
};

export default ProfileView;
