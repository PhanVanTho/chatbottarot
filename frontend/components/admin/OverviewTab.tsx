import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { 
  TrendingUp, Users, DollarSign, Sparkles, Key, 
  Activity, RefreshCcw, ArrowUpRight, BarChart3, 
  PieChart, ShieldCheck, Zap, Heart, Briefcase, 
  GraduationCap, Brain, ShieldAlert, CheckCircle2
} from 'lucide-react';

interface DashboardStats {
  metrics: {
    all_time_revenue: number;
    today_revenue: number;
    all_time_readings: number;
    today_readings: number;
    all_time_users: number;
    today_users: number;
    byok_readings: number;
    system_readings: number;
    byok_rate_pct: number;
  };
  trend_7d: Array<{ date: string; revenue: number; readings: number }>;
  category_distribution: Array<{ name: string; count: number }>;
}

interface OverviewTabProps {
  onNavigateTab?: (tab: string) => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ onNavigateTab }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.adminGetDashboardStats();
      setStats(res);
    } catch (err: any) {
      toast.error(err.message || 'Không thể tải dữ liệu Dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    'Tình cảm': <Heart className="w-4 h-4 text-rose-400" />,
    'Sự nghiệp': <Briefcase className="w-4 h-4 text-amber-400" />,
    'Tài chính': <DollarSign className="w-4 h-4 text-emerald-400" />,
    'Học tập': <GraduationCap className="w-4 h-4 text-sky-400" />,
    'Tâm lý': <Brain className="w-4 h-4 text-purple-400" />,
  };

  const categoryColors: Record<string, string> = {
    'Tình cảm': 'from-rose-500/80 to-pink-600/80',
    'Sự nghiệp': 'from-amber-500/80 to-orange-600/80',
    'Tài chính': 'from-emerald-500/80 to-teal-600/80',
    'Học tập': 'from-sky-500/80 to-blue-600/80',
    'Tâm lý': 'from-purple-500/80 to-indigo-600/80',
  };

  const totalCategoryCount = stats?.category_distribution.reduce((acc, curr) => acc + curr.count, 0) || 1;
  const maxTrendReadings = Math.max(...(stats?.trend_7d.map(t => t.readings) || [1]), 1);

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-purple-950/40 via-stone-900/60 to-purple-900/20 border border-purple-800/30 rounded-2xl p-6 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs uppercase font-bold tracking-widest text-purple-300">Operational Mission Control</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-wide flex items-center gap-2">
            Trung Tâm Điều Hành Tarot Talk
          </h1>
          <p className="text-xs text-stone-400 mt-1">
            Giám sát thời gian thực các chỉ số tài chính SePay, pool AI Key Gemini 2.5, và lưu lượng trải bài Tarot.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchStats}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/50 text-xs font-semibold text-purple-200 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <RefreshCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Làm mới dữ liệu
          </button>
          {onNavigateTab && (
            <button
              onClick={() => onNavigateTab('aikeys')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-xs font-bold text-white shadow-lg shadow-purple-900/40 transition-all hover:scale-105 active:scale-95"
            >
              <Key className="w-3.5 h-3.5" />
              Quản lý AI Keys
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Doanh thu SePay */}
        <div className="bg-stone-900/70 border border-purple-900/40 hover:border-emerald-500/40 rounded-2xl p-5 backdrop-blur-md transition-all group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-stone-400">Doanh thu SePay</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-950/60 border border-emerald-700/40 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {loading ? '---' : formatVND(stats?.metrics.all_time_revenue || 0)}
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-800/60 text-xs">
            <span className="text-stone-400">24 giờ qua:</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1">
              +{formatVND(stats?.metrics.today_revenue || 0)}
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Lượt trải bài Tarot */}
        <div className="bg-stone-900/70 border border-purple-900/40 hover:border-purple-500/40 rounded-2xl p-5 backdrop-blur-md transition-all group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-stone-400">Lượt trải bài Tarot</span>
            <div className="w-9 h-9 rounded-xl bg-purple-950/60 border border-purple-700/40 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {loading ? '---' : (stats?.metrics.all_time_readings || 0).toLocaleString()} <span className="text-xs font-normal text-stone-400">lượt</span>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-800/60 text-xs">
            <span className="text-stone-400">24 giờ qua:</span>
            <span className="font-bold text-purple-300 flex items-center gap-1">
              +{stats?.metrics.today_readings || 0} lượt
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Người dùng đăng ký */}
        <div className="bg-stone-900/70 border border-purple-900/40 hover:border-sky-500/40 rounded-2xl p-5 backdrop-blur-md transition-all group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-stone-400">Tổng người dùng</span>
            <div className="w-9 h-9 rounded-xl bg-sky-950/60 border border-sky-700/40 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {loading ? '---' : (stats?.metrics.all_time_users || 0).toLocaleString()} <span className="text-xs font-normal text-stone-400">users</span>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-800/60 text-xs">
            <span className="text-stone-400">24 giờ qua:</span>
            <span className="font-bold text-sky-400 flex items-center gap-1">
              +{stats?.metrics.today_users || 0} mới
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Tỷ lệ BYOK vs Token */}
        <div className="bg-stone-900/70 border border-purple-900/40 hover:border-pink-500/40 rounded-2xl p-5 backdrop-blur-md transition-all group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-stone-400">Tỷ lệ BYOK (Key riêng)</span>
            <div className="w-9 h-9 rounded-xl bg-pink-950/60 border border-pink-700/40 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
              <Key className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-2">
            {loading ? '---' : `${stats?.metrics.byok_rate_pct || 0}%`}
            <span className="text-xs font-normal text-stone-400">
              ({stats?.metrics.byok_readings || 0} / {stats?.metrics.all_time_readings || 0})
            </span>
          </div>
          {/* Progress bar */}
          <div className="mt-3">
            <div className="w-full bg-stone-800/80 rounded-full h-2 overflow-hidden flex">
              <div 
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-full transition-all duration-500" 
                style={{ width: `${stats?.metrics.byok_rate_pct || 0}%` }}
                title={`BYOK: ${stats?.metrics.byok_readings} lượt`}
              />
              <div 
                className="bg-purple-800/60 h-full transition-all duration-500" 
                style={{ width: `${100 - (stats?.metrics.byok_rate_pct || 0)}%` }}
                title={`Token hệ thống: ${stats?.metrics.system_readings} lượt`}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-stone-400 mt-1.5">
              <span className="text-pink-300 font-semibold">BYOK: {stats?.metrics.byok_readings || 0}</span>
              <span className="text-purple-300 font-semibold">Token: {stats?.metrics.system_readings || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts & Distribution Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biểu đồ xu hướng 7 ngày (2 Cột rộng) */}
        <div className="lg:col-span-2 bg-stone-900/60 border border-purple-900/30 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Xu hướng trải bài & doanh thu 7 ngày qua
              </h3>
            </div>
            <span className="text-xs text-stone-400">Đơn vị: Lượt chat / VNĐ</span>
          </div>

          {loading ? (
            <div className="h-48 flex items-center justify-center text-xs text-stone-500">Đang tải dữ liệu biểu đồ...</div>
          ) : !stats?.trend_7d || stats.trend_7d.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-stone-500">Chưa có dữ liệu 7 ngày qua</div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-7 gap-2 items-end h-44 pt-6 pb-2 border-b border-stone-800">
                {stats.trend_7d.map((day, idx) => {
                  const heightPct = Math.max(12, Math.round((day.readings / maxTrendReadings) * 100));
                  const shortDate = day.date.slice(5); // MM-DD
                  return (
                    <div key={idx} className="flex flex-col items-center h-full justify-end group">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-stone-950 text-white border border-purple-800/60 rounded px-1.5 py-0.5 mb-1 whitespace-nowrap shadow-lg">
                        {day.readings} lượt ({formatVND(day.revenue)})
                      </div>
                      <div className="w-full max-w-[36px] bg-stone-800/50 rounded-t-lg relative flex items-end overflow-hidden h-full">
                        <div 
                          className="w-full bg-gradient-to-t from-purple-700 via-pink-600 to-purple-400 rounded-t-lg transition-all duration-500 group-hover:brightness-125"
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-stone-400 mt-2">{shortDate}</span>
                    </div>
                  );
                })}
              </div>

              {/* Legend & Summary */}
              <div className="flex items-center justify-between text-xs text-stone-400 pt-1">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-purple-500 inline-block"></span>
                    <span>Lượt trải bài Tarot</span>
                  </div>
                </div>
                <span className="text-stone-300 font-semibold">
                  Tổng 7 ngày: {stats.trend_7d.reduce((a, b) => a + b.readings, 0)} lượt | {formatVND(stats.trend_7d.reduce((a, b) => a + b.revenue, 0))}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Phân bố 5 lĩnh vực được hỏi nhiều nhất */}
        <div className="bg-stone-900/60 border border-purple-900/30 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4 text-pink-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Phân bố 5 lĩnh vực Tarot
                </h3>
              </div>
              <span className="text-xs text-stone-400">Top câu hỏi</span>
            </div>

            <div className="space-y-4">
              {stats?.category_distribution.map((cat, idx) => {
                const pct = Math.round((cat.count / totalCategoryCount) * 100);
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        {categoryIcons[cat.name] || <Sparkles className="w-4 h-4 text-purple-400" />}
                        <span className="font-semibold text-stone-200">{cat.name}</span>
                      </div>
                      <span className="text-stone-400 font-mono">
                        {cat.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-stone-800/80 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${categoryColors[cat.name] || 'from-purple-500 to-pink-500'} transition-all duration-500`}
                        style={{ width: `${Math.max(5, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-stone-800/80 text-[11px] text-stone-400 flex items-center justify-between">
            <span>Dữ liệu phân tích từ nhật ký `chat_logs`</span>
            <span className="text-purple-300 font-semibold">{totalCategoryCount} phiên ghi nhận</span>
          </div>
        </div>
      </div>

      {/* Quick Mission Control Navigation Shortcuts */}
      {onNavigateTab && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div 
            onClick={() => onNavigateTab('aikeys')}
            className="cursor-pointer bg-gradient-to-br from-purple-950/40 to-stone-900/60 border border-purple-800/30 hover:border-purple-600/60 rounded-2xl p-4 transition-all hover:scale-[1.02] flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-900/40 border border-purple-700/50 flex items-center justify-center text-purple-300 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-purple-200">Hồ chứa AI Keys (Fernet AES-256)</h4>
              <p className="text-xs text-stone-400 mt-0.5">Mã hóa key, ping test kết nối và kiểm soát Sliding Window &lt; 10 RPM.</p>
            </div>
          </div>

          <div 
            onClick={() => onNavigateTab('payments')}
            className="cursor-pointer bg-gradient-to-br from-purple-950/40 to-stone-900/60 border border-purple-800/30 hover:border-emerald-600/60 rounded-2xl p-4 transition-all hover:scale-[1.02] flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-950/40 border border-emerald-700/50 flex items-center justify-center text-emerald-300 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-emerald-200">Duyệt Nạp Bù SePay 1-Chạm</h4>
              <p className="text-xs text-stone-400 mt-0.5">Xử lý khiếu nại chuyển khoản lỗi, cộng token an toàn có Idempotency.</p>
            </div>
          </div>

          <div 
            onClick={() => onNavigateTab('settings')}
            className="cursor-pointer bg-gradient-to-br from-purple-950/40 to-stone-900/60 border border-purple-800/30 hover:border-pink-600/60 rounded-2xl p-4 transition-all hover:scale-[1.02] flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-xl bg-pink-950/40 border border-pink-700/50 flex items-center justify-center text-pink-300 group-hover:bg-pink-600 group-hover:text-white transition-colors">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-pink-200">Cấu hình Đăng Ký & Bảo Trì</h4>
              <p className="text-xs text-stone-400 mt-0.5">Tùy biến token tặng khi đăng ký mới và thông báo bảo trì toàn trang.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewTab;
