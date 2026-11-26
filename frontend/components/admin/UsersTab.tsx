import React, { useState } from 'react';

interface UsersTabProps {
  users: any[];
  isLoading: boolean;
  onViewDetail: (userId: number) => void;
  onUpdateBalance: (userId: number, currentBalance: number) => void;
  onToggleAdmin: (userId: number, currentStatus: boolean) => void;
  onDeleteUser: (userId: number) => void;
}

const AvatarImage: React.FC<{ src: string, alt: string }> = ({ src, alt }) => {
  const [error, setError] = React.useState(false);
  if (error) return <div className="w-8 h-8 bg-stone-100 dark:bg-stone-800 rounded-lg flex items-center justify-center text-stone-500 font-bold uppercase">{alt[0]}</div>;
  return <img src={src} alt={alt} className="w-8 h-8 rounded-lg object-cover shadow-sm" onError={() => setError(true)} />;
};

const UsersTab: React.FC<UsersTabProps> = ({ 
  users, 
  isLoading, 
  onViewDetail, 
  onUpdateBalance, 
  onToggleAdmin, 
  onDeleteUser 
}) => {
  const [filterProvider, setFilterProvider] = useState<'all' | 'google' | 'password'>('all');

  const googleCount = users.filter((u: any) => u.auth_provider === 'google' || !u.has_password).length;
  const passwordCount = users.filter((u: any) => u.auth_provider === 'password' || u.has_password).length;

  const filteredUsers = users.filter((u: any) => {
    const isGoogle = u.auth_provider === 'google' || !u.has_password;
    if (filterProvider === 'google') return isGoogle;
    if (filterProvider === 'password') return !isGoogle;
    return true;
  });

  return (
    <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl border border-stone-100 dark:border-stone-800 overflow-hidden animate-in fade-in duration-300">
      {/* FILTER HEADER PILLS */}
      <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3 bg-stone-50/50 dark:bg-stone-900/50">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
            Bộ Lọc Nguồn:
          </span>
          <div className="inline-flex rounded-xl bg-stone-200/60 dark:bg-stone-800 p-1 gap-1">
            <button
              type="button"
              onClick={() => setFilterProvider('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterProvider === 'all'
                  ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              Tất cả ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterProvider('google')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                filterProvider === 'google'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              Chỉ User Google ({googleCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterProvider('password')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                filterProvider === 'password'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-purple-600 dark:hover:text-purple-400'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-purple-400"></span>
              Chỉ User Mật Khẩu ({passwordCount})
            </button>
          </div>
        </div>

        <div className="text-xs text-stone-400 font-medium">
          Hiển thị: <strong className="text-stone-700 dark:text-stone-200">{filteredUsers.length}</strong> / {users.length} người dùng
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-stone-50 dark:bg-stone-900 text-stone-500 dark:text-stone-400 uppercase text-[10px] font-black tracking-widest border-b border-stone-100 dark:border-stone-800">
            <tr>
              <th className="px-6 py-5 text-left">Người Dùng</th>
              <th className="px-6 py-5 text-left">Email</th>
              <th className="px-6 py-5 text-center">Phương Thức</th>
              <th className="px-6 py-5 text-right">Tokens</th>
              <th className="px-6 py-5 text-center">Vai Trò</th>
              <th className="px-6 py-5 text-center">Hành Động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-50 dark:divide-stone-800/60">
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-20 italic text-stone-400">Đang tra cứu tàng kinh các...</td></tr>
            ) : filteredUsers.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-16 italic text-stone-400">Không tìm thấy người dùng phù hợp với bộ lọc...</td></tr>
            ) : filteredUsers.map((u: any) => {
              const isGoogle = u.auth_provider === 'google' || !u.has_password;
              return (
                <tr key={u.id} className="hover:bg-amber-50/30 dark:hover:bg-stone-800/40 transition-colors">
                  <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                          {u.picture_url ? (
                            <AvatarImage src={u.picture_url} alt={u.username} />
                          ) : (
                            <div className="w-8 h-8 bg-stone-100 dark:bg-stone-800 rounded-lg flex items-center justify-center text-stone-500 font-bold uppercase">{u.username[0]}</div>
                          )}
                          <div>
                            <span className="font-bold text-stone-800 dark:text-stone-200 block">{u.username}</span>
                            {u.full_name && u.full_name !== u.username && (
                              <span className="text-[11px] text-stone-400 block">{u.full_name}</span>
                            )}
                          </div>
                      </div>
                  </td>
                  <td className="px-6 py-4 text-stone-500 dark:text-stone-400 text-xs">{u.email}</td>
                  
                  {/* AUTH PROVIDER BADGE */}
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    {isGoogle ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25 shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        Google OAuth
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/25 shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                        Mật Khẩu
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4 text-right">
                      <span className={`font-black text-lg ${(u.token_balance ?? 0) < 5 ? 'text-red-500' : 'text-amber-600 dark:text-amber-400'}`}>
                          {(u.token_balance ?? 0).toFixed(2)}
                      </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${u.is_admin ? 'bg-amber-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400'}`}>
                          {u.is_admin ? 'Admin' : 'User'}
                      </span>
                  </td>
                  <td className="px-6 py-4 text-center space-x-2 whitespace-nowrap">
                     <button onClick={() => onViewDetail(u.id)} className="text-[10px] font-bold uppercase bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-3 py-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-700 transition-all cursor-pointer">Chi tiết</button>
                     <button onClick={() => onUpdateBalance(u.id, u.token_balance)} className="text-[10px] font-bold uppercase bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 px-3 py-1.5 rounded-lg hover:border-amber-400 transition-all cursor-pointer">Sửa dư</button>
                     
                     {/* Toggle Admin */}
                     <button 
                        onClick={() => onToggleAdmin(u.id, !!u.is_admin)} 
                        className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                            u.is_admin 
                            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' 
                            : 'bg-stone-900 text-white hover:bg-stone-800 dark:bg-stone-700 dark:hover:bg-stone-600'
                        }`}
                     >
                         {u.is_admin ? 'Hạ cấp' : 'Thăng admin'}
                     </button>
  
                     {/* Delete protection */}
                     {!u.is_admin && (
                        <button onClick={() => onDeleteUser(u.id)} className="text-[10px] font-bold uppercase bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-600 hover:text-white transition-all cursor-pointer">Xóa</button>
                     )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersTab;
