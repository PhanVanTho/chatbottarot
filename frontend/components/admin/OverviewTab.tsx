import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import toast from 'react-hot-toast';
import {
  Users,
  DollarSign,
  Sparkles,
  Key,
  RefreshCcw,
  ArrowUpRight,
  BarChart3,
  PieChart,
  Zap,
  Heart,
  Briefcase,
  GraduationCap,
  Brain,
  CheckCircle2,
  ShieldAlert,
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

const CARD_SURFACE =
  'bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-[#d4af5a]/25 rounded-2xl shadow-sm transition-colors';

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
    'Tình cảm': <Heart className="w-4 h-4 text-rose-500 dark:text-rose-400" />,
    'Sự nghiệp': <Briefcase className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
    'Tài chính': <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
    'Học tập': <GraduationCap className="w-4 h-4 text-sky-600 dark:text-sky-400" />,
    'Tâm lý': <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />,
  };

  const categoryColors: Record<string, string> = {
    'Tình cảm': 'from-rose-500 to-pink-500',
    'Sự nghiệp': 'from-amber-500 to-orange-500',
    'Tài chính': 'from-emerald-500 to-teal-500',
    'Học tập': 'from-sky-500 to-blue-500',
    'Tâm lý': 'from-purple-500 to-indigo-500',
  };

  const totalCategoryCount =
    stats?.category_distribution.reduce((acc, curr) => acc + curr.count, 0) || 1;
  const maxTrendReadings = Math.max(...(stats?.trend_7d.map((t) => t.readings) || [1]), 1);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-[#e2d6bc] dark:border-[#d4af5a]/30 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 p-5 sm:p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] uppercase font-bold tracking-widest text-[#b45309] dark:text-[#d4af5a]">
              Operational Mission Control
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#1e1435] dark:text-[#f2ede4]">
            Trung Tâm Điều Hành Tarot Talk
          </h1>
          <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] mt-1">
            Giám sát thời gian thực doanh thu SePay, lưu lượng trải bài 3 lá và trạng thái hệ thống AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchStats}
            disabled={loading}
            className="min-h-[42px] flex items-center gap-2 px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-[#d4af5a]/30 bg-white dark:bg-white/[0.05] hover:border-[#b45309] dark:hover:border-[#d4af5a] text-xs font-bold text-[#1e1435] dark:text-[#f2ede4] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="min-h-[42px] flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 text-xs font-bold shadow-sm transition-opacity cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Bật/Tắt Gói & Cấu Hình</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${CARD_SURFACE} p-5 hover:border-emerald-500/50`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#5e5374] dark:text-[#b4adc2]">
              Doanh thu SePay
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1e1435] dark:text-[#f2ede4] tabular-nums">
            {loading ? '---' : formatVND(stats?.metrics.all_time_revenue || 0)}
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#e2d6bc]/70 dark:border-white/10 text-xs">
            <span className="text-[#5e5374] dark:text-[#b4adc2]">24 giờ qua:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 tabular-nums">
              +{formatVND(stats?.metrics.today_revenue || 0)}
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        <div className={`${CARD_SURFACE} p-5 hover:border-[#b45309]/50 dark:hover:border-[#d4af5a]/50`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#5e5374] dark:text-[#b4adc2]">
              Lượt trải bài Tarot
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a]">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1e1435] dark:text-[#f2ede4] tabular-nums">
            {loading ? '---' : (stats?.metrics.all_time_readings || 0).toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#5e5374] dark:text-[#b4adc2]">lượt</span>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#e2d6bc]/70 dark:border-white/10 text-xs">
            <span className="text-[#5e5374] dark:text-[#b4adc2]">24 giờ qua:</span>
            <span className="font-bold text-[#b45309] dark:text-[#d4af5a] flex items-center gap-1 tabular-nums">
              +{stats?.metrics.today_readings || 0} lượt
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        <div className={`${CARD_SURFACE} p-5 hover:border-sky-500/50`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#5e5374] dark:text-[#b4adc2]">
              Tổng người dùng
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/25 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1e1435] dark:text-[#f2ede4] tabular-nums">
            {loading ? '---' : (stats?.metrics.all_time_users || 0).toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#5e5374] dark:text-[#b4adc2]">users</span>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#e2d6bc]/70 dark:border-white/10 text-xs">
            <span className="text-[#5e5374] dark:text-[#b4adc2]">24 giờ qua:</span>
            <span className="font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1 tabular-nums">
              +{stats?.metrics.today_users || 0} mới
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        <div className={`${CARD_SURFACE} p-5 hover:border-purple-500/50`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#5e5374] dark:text-[#b4adc2]">
              Tỷ lệ BYOK (Key riêng)
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Key className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1e1435] dark:text-[#f2ede4] flex items-baseline gap-2 tabular-nums">
            {loading ? '---' : `${stats?.metrics.byok_rate_pct || 0}%`}
            <span className="text-xs font-normal text-[#5e5374] dark:text-[#b4adc2]">
              ({stats?.metrics.byok_readings || 0} / {stats?.metrics.all_time_readings || 0})
            </span>
          </div>
          <div className="mt-3">
            <div className="w-full bg-black/[0.06] dark:bg-white/10 rounded-full h-2 overflow-hidden flex">
              <div
                className="bg-[#b45309] dark:bg-[#d4af5a] h-full transition-all duration-500"
                style={{ width: `${stats?.metrics.byok_rate_pct || 0}%` }}
                title={`BYOK: ${stats?.metrics.byok_readings} lượt`}
              />
              <div
                className="bg-purple-500/40 h-full transition-all duration-500"
                style={{ width: `${100 - (stats?.metrics.byok_rate_pct || 0)}%` }}
                title={`Token hệ thống: ${stats?.metrics.system_readings} lượt`}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-[#5e5374] dark:text-[#b4adc2] mt-1.5 font-semibold">
              <span>BYOK: {stats?.metrics.byok_readings || 0}</span>
              <span>Token: {stats?.metrics.system_readings || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts & Distribution Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 ${CARD_SURFACE} p-6`}>
          <div className="flex items-center justify-between mb-6 gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#1e1435] dark:text-[#f2ede4]">
                Xu hướng trải bài & doanh thu 7 ngày qua
              </h3>
            </div>
            <span className="text-xs text-[#5e5374] dark:text-[#b4adc2]">Lượt / VNĐ</span>
          </div>

          {loading ? (
            <div className="h-48 flex items-center justify-center text-xs text-[#5e5374] dark:text-[#b4adc2]">
              Đang tải dữ liệu biểu đồ...
            </div>
          ) : !stats?.trend_7d || stats.trend_7d.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-[#5e5374] dark:text-[#b4adc2]">
              Chưa có dữ liệu 7 ngày qua
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-7 gap-2 items-end h-44 pt-6 pb-2 border-b border-[#e2d6bc] dark:border-white/10">
                {stats.trend_7d.map((day, idx) => {
                  const heightPct = Math.max(12, Math.round((day.readings / maxTrendReadings) * 100));
                  const shortDate = day.date.slice(5);
                  return (
                    <div key={idx} className="flex flex-col items-center h-full justify-end group">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] font-semibold rounded px-1.5 py-0.5 mb-1 whitespace-nowrap shadow-md">
                        {day.readings} lượt ({formatVND(day.revenue)})
                      </div>
                      <div className="w-full max-w-[36px] bg-black/[0.05] dark:bg-white/[0.06] rounded-t-lg relative flex items-end overflow-hidden h-full">
                        <div
                          className="w-full bg-gradient-to-t from-[#b45309] to-amber-400 dark:from-[#b45309] dark:to-[#d4af5a] rounded-t-lg transition-all duration-500 group-hover:brightness-110"
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-[#5e5374] dark:text-[#b4adc2] mt-2">
                        {shortDate}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5e5374] dark:text-[#b4adc2] pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#b45309] dark:bg-[#d4af5a] inline-block"></span>
                  <span>Lượt trải bài Tarot</span>
                </div>
                <span className="font-semibold text-[#1e1435] dark:text-[#f2ede4]">
                  Tổng 7 ngày: {stats.trend_7d.reduce((a, b) => a + b.readings, 0)} lượt |{' '}
                  {formatVND(stats.trend_7d.reduce((a, b) => a + b.revenue, 0))}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className={`${CARD_SURFACE} p-6 flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1e1435] dark:text-[#f2ede4]">
                  Phân bố lĩnh vực
                </h3>
              </div>
              <span className="text-xs text-[#5e5374] dark:text-[#b4adc2]">Top câu hỏi</span>
            </div>

            <div className="space-y-4">
              {stats?.category_distribution.map((cat, idx) => {
                const pct = Math.round((cat.count / totalCategoryCount) * 100);
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        {categoryIcons[cat.name] || <Sparkles className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a]" />}
                        <span className="font-semibold text-[#1e1435] dark:text-[#f2ede4]">{cat.name}</span>
                      </div>
                      <span className="text-[#5e5374] dark:text-[#b4adc2] font-mono tabular-nums">
                        {cat.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-black/[0.06] dark:bg-white/10 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${categoryColors[cat.name] || 'from-amber-500 to-purple-500'} transition-all duration-500`}
                        style={{ width: `${Math.max(5, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#e2d6bc]/70 dark:border-white/10 text-[11px] text-[#5e5374] dark:text-[#b4adc2] flex items-center justify-between">
            <span>Nguồn: Nhật ký chat_logs</span>
            <span className="font-bold text-[#b45309] dark:text-[#d4af5a]">{totalCategoryCount} phiên</span>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      {onNavigateTab && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            className={`${CARD_SURFACE} p-4 text-left hover:border-[#b45309] dark:hover:border-[#d4af5a] flex items-center gap-3.5 cursor-pointer group`}
          >
            <div className="w-11 h-11 rounded-xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-[#1e1435] dark:text-[#f2ede4] truncate">
                Ẩn / Hiện Các Gói
              </h4>
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] line-clamp-2 mt-0.5">
                Bật tắt hiển thị gói & điểm dùng thử 3 lần.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('aikeys')}
            className={`${CARD_SURFACE} p-4 text-left hover:border-purple-500/60 flex items-center gap-3.5 cursor-pointer group`}
          >
            <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <Key className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-[#1e1435] dark:text-[#f2ede4] truncate">
                Quản Lý AI Keys
              </h4>
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] line-clamp-2 mt-0.5">
                Xoay vòng key Gemini / OpenAI & test kết nối.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('payments')}
            className={`${CARD_SURFACE} p-4 text-left hover:border-emerald-500/60 flex items-center gap-3.5 cursor-pointer group`}
          >
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-[#1e1435] dark:text-[#f2ede4] truncate">
                Hóa Đơn SePay QR
              </h4>
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] line-clamp-2 mt-0.5">
                Tra soát đơn & duyệt nạp bù 1-chạm an toàn.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('reports')}
            className={`${CARD_SURFACE} p-4 text-left hover:border-rose-500/60 flex items-center gap-3.5 cursor-pointer group`}
          >
            <div className="w-11 h-11 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-[#1e1435] dark:text-[#f2ede4] truncate">
                Khiếu Nại Nạp Tiền
              </h4>
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] line-clamp-2 mt-0.5">
                Xử lý báo cáo thiếu Token từ người dùng.
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

export default OverviewTab;
