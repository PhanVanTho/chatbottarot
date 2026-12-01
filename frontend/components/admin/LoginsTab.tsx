import React from 'react';

interface LoginsTabProps {
  logins: any[];
}

const LoginsTab: React.FC<LoginsTabProps> = ({ logins }) => {
  return (
    <div className="rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/25 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 shadow-sm overflow-hidden animate-in fade-in duration-300">
       <div className="overflow-x-auto">
         <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-black/[0.03] dark:bg-white/[0.04] text-[#5e5374] dark:text-[#b4adc2] text-[10px] font-bold uppercase tracking-widest border-b border-[#e2d6bc] dark:border-white/10">
              <tr>
                <th className="px-6 py-5 text-left">Thời Gian</th>
                <th className="px-6 py-5 text-left">Người Dùng</th>
                <th className="px-6 py-5 text-left">Email</th>
                <th className="px-6 py-5 text-center">Phương Thức</th>
                <th className="px-6 py-5 text-left">IP Address</th>
                <th className="px-6 py-5 text-left">User Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50 dark:divide-stone-800/60">
              {logins.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-20 italic text-stone-400">Chưa có lượt đăng nhập nào...</td></tr>
              ) : logins.map((log: any) => {
                const isGoogle = log.auth_provider === 'google';
                return (
                  <tr key={log.id} className="hover:bg-stone-50/50 dark:hover:bg-stone-800/40 transition-colors">
                    <td className="px-6 py-4 text-stone-400 text-xs whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-stone-800 dark:text-stone-200">{log.username}</span>
                    </td>
                    <td className="px-6 py-4 text-stone-500 dark:text-stone-400 text-xs">{log.email}</td>
                    
                    {/* AUTH PROVIDER BADGE */}
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      {isGoogle ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                          Google OAuth
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/25">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                          Mật Khẩu
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-stone-600 dark:text-stone-300 font-mono text-xs">{log.ip_address}</td>
                    <td className="px-6 py-4 text-stone-400 text-[10px] max-w-xs truncate" title={log.user_agent}>{log.user_agent}</td>
                  </tr>
                );
              })}
            </tbody>
         </table>
       </div>
    </div>
  );
};

export default LoginsTab;
