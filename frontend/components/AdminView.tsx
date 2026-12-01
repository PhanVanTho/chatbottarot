import React, { useState, useEffect, useMemo } from 'react';
import { api, API_ROOT } from '../api';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { confirmDestructive, promptInput, confirmAction, promptTokenAdjustment } from '../utils/swal';
import { useLanguage } from '../contexts/LanguageContext';
import {
  BarChart3,
  Key,
  CreditCard,
  ShieldAlert,
  Layers,
  Coins,
  Users,
  Inbox,
  MessageSquareText,
  LogIn,
  Settings,
  Scale,
  RefreshCcw,
  Sparkles,
} from 'lucide-react';

import OverviewTab from './admin/OverviewTab';
import AiKeysTab from './admin/AiKeysTab';
import UsersTab from './admin/UsersTab';
import PackagesTab from './admin/PackagesTab';
import HistoryTab from './admin/HistoryTab';
import PaymentsTab from './admin/PaymentsTab';
import ChatLogsTab from './admin/ChatLogsTab';
import SettingsTab from './admin/SettingsTab';
import LoginsTab from './admin/LoginsTab';
import ReportsTab from './admin/ReportsTab';
import PoliciesTab from './admin/PoliciesTab';
import ContactSupportTab from './admin/ContactSupportTab';
import ChatLogDetailModal from './admin/ChatLogDetailModal';
import UserDetailModal from './admin/UserDetailModal';

type AdminTab = 'overview' | 'aikeys' | 'settings' | 'contact' | 'policies' | 'users' | 'packages' | 'history' | 'payments' | 'chatlogs' | 'logins' | 'reports';

const AdminView: React.FC = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [activeTab, setActiveTab] = useState<AdminTab>(
    (localStorage.getItem('adminActiveTab') as AdminTab) || 'overview'
  );
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'completed' | 'pending' | 'failed'>('all');
  const [data, setData] = useState<any>({ 
    users: [], packages: [], history: [], payments: [], chatlogs: [], 
    rate: 1.0, logins: [], reports: [],
    signup_bonus_tokens: 10.0,
    package_selector_hidden_by_default: true,
    site_title: '', seo_description: '', seo_keywords: '', seo_author: '', favicon_url: '',
    no_answer_fallback: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [selectedUserDetail, setSelectedUserDetail] = useState<any | null>(null);

  useEffect(() => {
    fetchData();
    localStorage.setItem('adminActiveTab', activeTab);
  }, [activeTab]);

  const handleViewUserDetail = async (userId: number) => {
    try {
      const res = await api.adminGetUserDetail(userId);
      setSelectedUserDetail(res);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleEditUser = async (userId: number, field: 'full_name' | 'password', currentVal?: string) => {
    const title = field === 'full_name' ? 'Sửa Họ tên' : 'Đổi Mật khẩu';
    const label = field === 'full_name' ? 'Nhập họ tên mới:' : 'Nhập mật khẩu mới (tối thiểu 6 ký tự):';
    
    const newVal = await promptInput(title, label, currentVal || '');
    if (newVal) {
        try {
            await api.adminUpdateUser(userId, { [field]: newVal });
            toast.success('Cập nhật người dùng thành công.');
            if (activeTab === 'users') fetchData();
            if (selectedUserDetail) handleViewUserDetail(userId);
        } catch (err: any) {
            toast.error(err.message);
        }
    }
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'users') {
        const res = await api.adminGetUsers();
        setData((prev: any) => ({ ...prev, users: res?.users || [] }));
      } else if (activeTab === 'packages') {
        const res = await api.adminGetPackages();
        setData((prev: any) => ({ ...prev, packages: res?.packages || [] }));
      } else if (activeTab === 'history') {
        const res = await api.adminGetTokenHistory();
        setData((prev: any) => ({ ...prev, history: res?.history || [] }));
      } else if (activeTab === 'payments') {
        const res = await api.adminGetPayments();
        setData((prev: any) => ({ ...prev, payments: res?.payments || [] }));
      } else if (activeTab === 'chatlogs') {
        const res = await api.adminGetChatLogs();
        setData((prev: any) => ({ ...prev, chatlogs: res?.logs || [] }));
      } else if (activeTab === 'settings') {
        const res = await api.adminGetSettings();
        setData((prev: any) => ({ 
          ...prev, 
          rate: res.rate_per_1000,
          logo_url: res.logo_url,
          site_title: res.site_title,
          seo_description: res.seo_description,
          seo_keywords: res.seo_keywords,
          seo_author: res.seo_author,
          favicon_url: res.favicon_url,
          no_answer_fallback: res.no_answer_fallback,
          signup_bonus_tokens: res.signup_bonus_tokens ?? 10.0,
          package_selector_hidden_by_default: res.package_selector_hidden_by_default ?? true,
          maintenance_banner_enabled: res.maintenance_banner_enabled ?? false,
          maintenance_banner_text: res.maintenance_banner_text ?? '',
          google_auth_enabled: res.google_auth_enabled ?? true,
          google_client_id: res.google_client_id ?? '',
          google_client_secret: '',
          google_client_secret_masked: res.google_client_secret_masked ?? '',
          google_redirect_uri: res.google_redirect_uri ?? '',
          sepay_enabled: res.sepay_enabled !== undefined ? Boolean(res.sepay_enabled) : true,
          sepay_bank_brand: res.sepay_bank_brand || 'MBBank',
          sepay_account_number: res.sepay_account_number || '',
          sepay_account_holder: res.sepay_account_holder || '',
          sepay_api_key_masked: res.sepay_api_key_masked || '',
          email_otp_enabled: res.email_otp_enabled ?? false,
          email_provider: res.email_provider || 'smtp',
          smtp_host: res.smtp_host || 'smtp.gmail.com',
          smtp_port: res.smtp_port ?? 587,
          smtp_user: res.smtp_user || '',
          smtp_password: '',
          smtp_password_masked: res.smtp_password_masked || '',
          has_smtp_password: res.has_smtp_password ?? false,
          smtp_from_name: res.smtp_from_name || 'Tarot Talk AI',
          email_api_key: '',
          email_api_key_masked: res.email_api_key_masked || '',
          has_email_api_key: res.has_email_api_key ?? false,
        }));
      } else if (activeTab === 'logins') {
        const res = await api.adminGetActiveUsers();
        setData((prev: any) => ({ ...prev, logins: res?.logins || [] }));
      } else if (activeTab === 'reports') {
        const res = await api.adminGetPaymentReports();
        setData((prev: any) => ({ ...prev, reports: res?.reports || [] }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateBalance = async (userId: number, currentBalance: number) => {
    const user = data.users.find((u: any) => u.id === userId);
    const adjustment = await promptTokenAdjustment('Điều chỉnh số dư', user?.username || 'N/A');
    
    if (adjustment) {
      try {
        await api.adminUpdateUserBalance(userId, adjustment);
        toast.success('Đã điều chỉnh số dư thành công.');
        fetchData();
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const handleDeleteUser = async (userId: number) => {
    // Basic frontend check, backend also enforces this
    const user = data.users.find((u: any) => u.id === userId);
    if (user?.is_admin) {
        toast.error('Không thể xóa tài khoản Admin.');
        return;
    }

    const confirmed = await confirmDestructive('Xóa người dùng', 'Bạn có chắc muốn xóa người dùng này khỏi hệ thống?');
    if (confirmed) {
      try {
        await api.adminDeleteUser(userId);
        toast.success('Đã xóa người dùng khỏi hệ thống.');
        fetchData();
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const handleToggleAdmin = async (userId: number, currentStatus: boolean) => {
    // Prevent self-demotion
    try {
        const currentUserStr = localStorage.getItem('user');
        if (currentUserStr) {
            const currentUser = JSON.parse(currentUserStr);
            if (currentUser.id === userId && currentStatus) {
                toast.error('Bạn không thể tự hạ cấp quyền Admin của chính mình.');
                return;
            }
        }
    } catch (e) {
        console.error("Error checking current user", e);
    }

    const action = currentStatus ? 'hạ cấp' : 'thăng cấp';
    const confirmed = await confirmAction(
        `${currentStatus ? 'Hạ cấp' : 'Thăng cấp'} Admin`, 
        `Bạn có chắc muốn ${action} người dùng này?`
    );
    
    if (confirmed) {
        try {
            await api.adminUpdateUser(userId, { is_admin: currentStatus ? 0 : 1 });
            toast.success(`Đã ${action} thành công.`);
            fetchData();
        } catch (err: any) {
            toast.error(err.message);
        }
    }
  };

  const handleCreatePackage = async () => {
    const name = await promptInput('Tạo gói nạp', 'Tên gói:');
    if (!name) return;
    const tokens = await promptInput('Tạo gói nạp', 'Số lượng tokens:');
    if (!tokens) return;
    const amount = await promptInput('Tạo gói nạp', 'Số tiền (VNĐ):');
    
    if (name && tokens && amount) {
      try {
        await api.adminCreatePackage({ name, tokens: parseInt(tokens), amount_vnd: parseInt(amount) });
        toast.success('Gói nạp mới đã được tạo.');
        fetchData();
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const handleDeletePackage = async (id: number) => {
    const confirmed = await confirmDestructive('Xóa gói nạp', 'Bạn có chắc muốn xóa gói nạp này?');
    if (confirmed) {
      try {
        await api.adminDeletePackage(id);
        toast.success('Đã xóa gói nạp.');
        fetchData();
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const handleUpdatePackage = async (pkg: any) => {
    const name = await promptInput('Sửa gói nạp', 'Tên gói:', pkg.name);
    if (!name) return;
    const tokens = await promptInput('Sửa gói nạp', 'Số lượng tokens:', pkg.tokens.toString());
    if (!tokens) return;
    const amount = await promptInput('Sửa gói nạp', 'Số tiền (VNĐ):', pkg.amount_vnd.toString());
    
    if (name && tokens && amount) {
      try {
        await api.adminUpdatePackage(pkg.id, { 
          name, 
          tokens: parseInt(tokens), 
          amount_vnd: parseInt(amount) 
        });
        toast.success('Gói nạp đã được cập nhật.');
        fetchData();
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const settings = {
        rate_per_1000: parseFloat(formData.get('rate') as string),
        logo_url: formData.get('logo_url') as string,
        favicon_url: formData.get('favicon_url') as string,
        site_title: formData.get('site_title') as string,
        seo_description: formData.get('seo_description') as string,
        seo_keywords: formData.get('seo_keywords') as string,
        seo_author: formData.get('seo_author') as string,
        no_answer_fallback: formData.get('no_answer_fallback') as string,
        signup_bonus_tokens: parseFloat(formData.get('signup_bonus_tokens') as string) || 10.0,
        package_selector_hidden_by_default: formData.get('package_selector_hidden_by_default') === 'on' || formData.get('package_selector_hidden_by_default') === 'true',
        maintenance_banner_enabled: formData.get('maintenance_banner_enabled') === 'on' || formData.get('maintenance_banner_enabled') === 'true',
        maintenance_banner_text: formData.get('maintenance_banner_text') as string,
        google_auth_enabled: formData.get('google_auth_enabled') === 'on' || formData.get('google_auth_enabled') === 'true',
        google_client_id: (formData.get('google_client_id') as string) || undefined,
        google_client_secret: (formData.get('google_client_secret') as string) || undefined,
        google_redirect_uri: (formData.get('google_redirect_uri') as string) || undefined,
        sepay_enabled: formData.get('sepay_enabled') === 'on' || formData.get('sepay_enabled') === 'true',
        sepay_bank_brand: (formData.get('sepay_bank_brand') as string) || undefined,
        sepay_account_number: (formData.get('sepay_account_number') as string) || undefined,
        sepay_account_holder: (formData.get('sepay_account_holder') as string) || undefined,
        sepay_api_key: (formData.get('sepay_api_key') as string) || undefined,
        email_otp_enabled: formData.get('email_otp_enabled') === 'on' || formData.get('email_otp_enabled') === 'true' || Boolean(data.email_otp_enabled),
        email_provider: (formData.get('email_provider') as string) || data.email_provider || undefined,
        smtp_host: (formData.get('smtp_host') as string) || data.smtp_host || undefined,
        smtp_port: (formData.get('smtp_port') as string) || data.smtp_port || undefined,
        smtp_user: (formData.get('smtp_user') as string) ?? data.smtp_user ?? undefined,
        smtp_password: ((formData.get('smtp_password') as string) || data.smtp_password || '').trim() || undefined,
        smtp_from_name: (formData.get('smtp_from_name') as string) || data.smtp_from_name || undefined,
        email_api_key: ((formData.get('email_api_key') as string) || data.email_api_key || '').trim() || undefined,
    };

    try {
        await api.adminUpdateSettings(settings);
        window.dispatchEvent(
          new CustomEvent('tarot:site-config-updated', {
            detail: {
              package_selector_hidden_by_default: settings.package_selector_hidden_by_default,
            },
          })
        );
        toast.success('Cấu hình hệ thống đã được cập nhật thành công.');
        fetchData();
    } catch (err: any) {
        toast.error(err.message);
    }
  };

  const [isTestingSepay, setIsTestingSepay] = useState(false);
  const [isTestingEmail, setIsTestingEmail] = useState(false);

  const handleSaveEmailSettings = async (emailData: {
    email_otp_enabled: boolean;
    email_provider: string;
    smtp_host: string;
    smtp_port: number;
    smtp_user: string;
    smtp_password?: string;
    smtp_from_name: string;
    email_api_key?: string;
  }) => {
    try {
      await api.adminUpdateSettings(emailData);
      toast.success('Đã lưu cấu hình Email & Xác thực OTP.');
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi lưu cấu hình Email');
    }
  };

  const handleTogglePackageSelector = async (nextHidden: boolean) => {
    const prevVal = data.package_selector_hidden_by_default;
    setData((prev: any) => ({ ...prev, package_selector_hidden_by_default: nextHidden }));
    try {
      await api.adminUpdateSettings({ package_selector_hidden_by_default: nextHidden });
      window.dispatchEvent(
        new CustomEvent('tarot:site-config-updated', {
          detail: { package_selector_hidden_by_default: nextHidden },
        })
      );
      toast.success(
        nextHidden
          ? 'Đã ẩn giao diện các gói mặc định (dùng thử 3 lần).'
          : 'Đã mở lại hiển thị giao diện các gói cho người dùng.'
      );
    } catch (err: any) {
      setData((prev: any) => ({ ...prev, package_selector_hidden_by_default: prevVal }));
      toast.error(err?.message || 'Không thể cập nhật trạng thái hiển thị gói.');
    }
  };

  const handleTestEmail = async (toEmail: string) => {
    setIsTestingEmail(true);
    try {
      const res = await api.adminSendTestEmail(toEmail);
      toast.success(res.message || 'Gửi mail kiểm tra thành công!');
    } catch (err: any) {
      toast.error(err.message || 'Gửi mail kiểm tra thất bại.');
    } finally {
      setIsTestingEmail(false);
    }
  };

  const handleSaveSepay = async (sepayData: {
    enabled: boolean;
    bank_brand: string;
    account_number: string;
    account_holder: string;
    api_key: string;
  }) => {
    try {
      const res = await api.adminSaveSepaySettings(sepayData);
      toast.success(res.message || 'Cấu hình cổng thanh toán SePay đã lưu thành công.');
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi lưu cấu hình SePay');
    }
  };

  const handleTestSepay = async () => {
    setIsTestingSepay(true);
    try {
      const res = await api.adminTestSepayConnection({
        bank_brand: data.sepay_bank_brand,
        account_number: data.sepay_account_number,
        api_key: data.sepay_api_key
      });
      if (res.status === 'success') {
        Swal.fire({
          icon: 'success',
          title: 'Kết Nối SePay Thành Công!',
          html: `<p class="text-sm text-stone-300 mb-2">${res.message}</p>
                 <div class="bg-black/40 p-3 rounded-xl text-xs font-mono text-emerald-400 text-left space-y-1">
                   <p>• Ngân hàng: <b>${res.bank_brand || 'MBBank'}</b></p>
                   <p>• Số tài khoản: <b>${res.account_number || ''}</b></p>
                   <p>• Độ trễ: <b>${res.latency_ms}ms</b></p>
                   <p>• Giao dịch tìm thấy: <b>${res.transactions_found ?? 0}</b></p>
                 </div>`,
          background: '#0d0d16',
          color: '#ffffff',
          confirmButtonColor: '#10b981',
          customClass: { popup: 'rounded-3xl border border-emerald-900/40 backdrop-blur-xl' }
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Kết Nối Thất Bại',
          text: res.message,
          background: '#0d0d16',
          color: '#ffffff',
          confirmButtonColor: '#ef4444',
          customClass: { popup: 'rounded-3xl border border-red-900/40 backdrop-blur-xl' }
        });
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi kiểm tra kết nối SePay');
    } finally {
      setIsTestingSepay(false);
    }
  };

  const handleSaveGoogleAuth = async (googleData: {
    enabled: boolean;
    client_id: string;
    client_secret: string;
    redirect_uri: string;
  }) => {
    try {
      const res = await api.adminSaveGoogleSettings(googleData);
      toast.success(res.message || 'Cấu hình Google OAuth 2.0 đã lưu thành công.');
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi lưu cấu hình Google OAuth');
    }
  };

  const handleSyncFromFile = async () => {
    try {
        const loadingToast = toast.loading('Đang lấy dữ liệu từ file HTML...');
        const res = await api.adminSyncFromHtml();
        setData((prev: any) => ({ ...prev, ...res }));
        toast.dismiss(loadingToast);
        toast.success('Đã tải SEO từ file HTML vào giao diện.');
    } catch (err: any) {
        toast.error(err.message);
    }
  };

  const handleSettingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setData((prev: any) => ({ ...prev, [name]: value }));
  };

  const navGroups: Array<{
    groupId: string;
    groupLabel: string;
    items: Array<{
      id: AdminTab;
      label: string;
      desc: string;
      icon: React.ReactNode;
    }>;
  }> = useMemo(
    () => [
      {
        groupId: 'ops',
        groupLabel: isEn ? 'Operations' : 'Vận Hành',
        items: [
          {
            id: 'overview',
            label: isEn ? 'Dashboard KPI' : 'Tổng Quan KPI',
            desc: isEn ? 'Revenue, spreads & BYOK telemetry' : 'Doanh thu, lượt trải bài & BYOK',
            icon: <BarChart3 className="w-4 h-4 shrink-0" />,
          },
          {
            id: 'aikeys',
            label: isEn ? 'AI Keys & Model' : 'AI Keys & Model',
            desc: isEn ? 'Gemini / OpenAI rotation & presets' : 'Quản lý pool key & model AI',
            icon: <Key className="w-4 h-4 shrink-0" />,
          },
        ],
      },
      {
        groupId: 'finance',
        groupLabel: isEn ? 'Finance & Transfers' : 'Tài Chính',
        items: [
          {
            id: 'payments',
            label: isEn ? 'SePay Invoices' : 'Hóa Đơn SePay',
            desc: isEn ? 'Orders & 1-click manual credit' : 'Tra soát đơn & duyệt nạp bù',
            icon: <CreditCard className="w-4 h-4 shrink-0" />,
          },
          {
            id: 'reports',
            label: isEn ? 'Payment Disputes' : 'Khiếu Nại TT',
            desc: isEn ? 'User missing-credit reports' : 'Báo cáo giao dịch từ người dùng',
            icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
          },
          {
            id: 'packages',
            label: isEn ? 'Pricing Tiers' : 'Các Mức Giá / Gói',
            desc: isEn ? 'Configure transfer token tiers' : 'Quản lý các mức nạp chuyển khoản',
            icon: <Layers className="w-4 h-4 shrink-0" />,
          },
          {
            id: 'history',
            label: isEn ? 'Credit Ledger' : 'Lịch Sử Điểm',
            desc: isEn ? 'Token inflow and spend audit' : 'Nhật ký cộng & trừ Token',
            icon: <Coins className="w-4 h-4 shrink-0" />,
          },
        ],
      },
      {
        groupId: 'community',
        groupLabel: isEn ? 'Users & Logs' : 'Khách Hàng',
        items: [
          {
            id: 'users',
            label: isEn ? 'Accounts' : 'Người Dùng',
            desc: isEn ? 'Balances, roles & auth method' : 'Số dư, vai trò & phương thức ĐN',
            icon: <Users className="w-4 h-4 shrink-0" />,
          },
          {
            id: 'contact',
            label: isEn ? 'Contact & Support' : 'Liên Hệ & Hỗ Trợ',
            desc: isEn ? 'Inbound tickets & support AI' : 'Hộp thư khiếu nại & chatbot hỗ trợ',
            icon: <Inbox className="w-4 h-4 shrink-0" />,
          },
          {
            id: 'chatlogs',
            label: isEn ? 'Reading Logs' : 'Nhật Ký Luận Giải',
            desc: isEn ? 'Audit questions & responses' : 'Xem lại nội dung các phiên AI',
            icon: <MessageSquareText className="w-4 h-4 shrink-0" />,
          },
          {
            id: 'logins',
            label: isEn ? 'Login Security' : 'Nhật Ký Đăng Nhập',
            desc: isEn ? 'IP, user agent & provider log' : 'Lịch sử truy cập tài khoản',
            icon: <LogIn className="w-4 h-4 shrink-0" />,
          },
        ],
      },
      {
        groupId: 'system',
        groupLabel: isEn ? 'System & CMS' : 'Hệ Thống',
        items: [
          {
            id: 'settings',
            label: isEn ? 'System Settings' : 'Cấu Hình Hệ Thống',
            desc: isEn ? 'Package toggle, SePay, OAuth, SEO' : 'Ẩn/hiện gói, bonus, SePay, OAuth, SMTP',
            icon: <Settings className="w-4 h-4 shrink-0" />,
          },
          {
            id: 'policies',
            label: isEn ? 'Policies CMS' : 'Chính Sách Pháp Lý',
            desc: isEn ? 'Bilingual Terms, Privacy & Refund' : 'Soạn thảo song ngữ các văn bản',
            icon: <Scale className="w-4 h-4 shrink-0" />,
          },
        ],
      },
    ],
    [isEn]
  );

  const activeGroup = useMemo(
    () => navGroups.find((g) => g.items.some((it) => it.id === activeTab)) || navGroups[0],
    [navGroups, activeTab]
  );
  const activeNavItem = useMemo(
    () => activeGroup.items.find((it) => it.id === activeTab) || activeGroup.items[0],
    [activeGroup, activeTab]
  );

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full bg-[#f8f6f0] dark:bg-[#07060d] text-[#1e1435] dark:text-[#f2ede4] overflow-hidden relative transition-colors duration-300">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 flex-col border-r border-[#e2d6bc] dark:border-[#d4af5a]/20 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 backdrop-blur-xl overflow-y-auto">
        <div className="p-5 border-b border-[#e2d6bc]/80 dark:border-white/10">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 text-[#b45309] dark:text-[#d4af5a] text-[10px] font-bold uppercase tracking-widest mb-2">
            <Sparkles className="w-3 h-3" />
            <span>Tarot Talk CMS</span>
          </div>
          <h2 className="font-serif text-xl font-bold text-[#1e1435] dark:text-[#f2ede4]">
            {isEn ? 'Admin Studio' : 'Quản Trị Hệ Thống'}
          </h2>
          <p className="text-[11px] text-[#5e5374] dark:text-[#b4adc2] mt-0.5">
            {isEn ? 'Control center & live config' : 'Điều phối vận hành & cấu hình'}
          </p>
        </div>

        <nav className="p-3.5 space-y-5 flex-1">
          {navGroups.map((group) => (
            <div key={group.groupId} className="space-y-1.5">
              <div className="px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5e5374] dark:text-[#b4adc2]/80">
                {group.groupLabel}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] shadow-md'
                          : 'text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        {/* Contextual Header + Mobile/Tablet Group Navigation */}
        <header className="shrink-0 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border-b border-[#e2d6bc] dark:border-white/10 px-4 sm:px-6 lg:px-8 py-3.5 backdrop-blur-md z-10 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#b45309] dark:text-[#d4af5a]">
                <span>{activeGroup.groupLabel}</span>
                <span className="opacity-45">/</span>
                <span className="truncate">{activeNavItem.label}</span>
              </div>
              <h2 className="font-serif text-lg sm:text-2xl font-bold text-[#1e1435] dark:text-[#f2ede4] truncate mt-0.5">
                {activeNavItem.label}
              </h2>
              <p className="hidden sm:block text-xs text-[#5e5374] dark:text-[#b4adc2] truncate">
                {activeNavItem.desc}
              </p>
            </div>

            {activeTab !== 'aikeys' && activeTab !== 'contact' && activeTab !== 'policies' && (
              <button
                type="button"
                onClick={fetchData}
                disabled={isLoading}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#e2d6bc] dark:border-[#d4af5a]/30 bg-white/80 dark:bg-white/[0.05] hover:border-[#b45309] dark:hover:border-[#d4af5a] text-xs font-bold text-[#1e1435] dark:text-[#f2ede4] flex items-center gap-2 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                <RefreshCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{isEn ? 'Refresh' : 'Làm mới'}</span>
              </button>
            )}
          </div>

          {/* Mobile / Tablet 2-Tier Grouped Navigation */}
          <div className="lg:hidden space-y-2">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
              {navGroups.map((group) => {
                const isCurrentGroup = group.groupId === activeGroup.groupId;
                return (
                  <button
                    key={group.groupId}
                    type="button"
                    onClick={() => setActiveTab(group.items[0].id)}
                    className={`min-h-[36px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                      isCurrentGroup
                        ? 'bg-[#b45309]/15 dark:bg-[#d4af5a]/20 text-[#b45309] dark:text-[#d4af5a] border border-[#b45309]/35 dark:border-[#d4af5a]/40'
                        : 'text-[#5e5374] dark:text-[#b4adc2] bg-black/[0.03] dark:bg-white/[0.04]'
                    }`}
                  >
                    {group.groupLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {activeGroup.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] shadow-sm'
                        : 'border border-[#e2d6bc] dark:border-white/10 bg-white/70 dark:bg-white/[0.04] text-[#5e5374] dark:text-[#b4adc2]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto overscroll-y-contain p-4 sm:p-6 lg:p-8 pb-24 md:pb-12">
          <div className="max-w-7xl mx-auto w-full">
        {activeTab === 'overview' && (
          <OverviewTab onNavigateTab={(tab) => setActiveTab(tab as AdminTab)} />
        )}

        {activeTab === 'aikeys' && (
          <AiKeysTab />
        )}

        {activeTab === 'settings' && (
          <SettingsTab 
            data={data}
            onSave={handleSaveSettings}
            onSaveGoogleAuth={handleSaveGoogleAuth}
            onSaveSepay={handleSaveSepay}
            onTestSepay={handleTestSepay}
            isTestingSepay={isTestingSepay}
            onSaveEmail={handleSaveEmailSettings}
            onTestEmail={handleTestEmail}
            isTestingEmail={isTestingEmail}
            onSync={handleSyncFromFile}
            onChange={handleSettingChange}
            onTogglePackageSelector={handleTogglePackageSelector}
            onUploadLogo={async (file) => {
                try {
                    const loadingToast = toast.loading('Đang tải lên logo...');
                    const res = await api.adminUploadLogo(file);
                    toast.dismiss(loadingToast);
                    toast.success('Đã tải hình ảnh lên thành công.');
                    setData((prev: any) => ({ ...prev, logo_url: res.logo_url }));
                } catch (err: any) {
                    toast.error(err.message);
                }
            }}
            onUploadFavicon={async (file) => {
                try {
                    const loadingToast = toast.loading('Đang tải lên favicon...');
                    const res = await api.adminUploadLogo(file);
                    toast.dismiss(loadingToast);
                    toast.success('Đã tải favicon lên thành công.');
                    setData((prev: any) => ({ ...prev, favicon_url: res.logo_url }));
                } catch (err: any) {
                    toast.error(err.message);
                }
            }}
          />
        )}

        {activeTab === 'contact' && (
          <ContactSupportTab />
        )}

        {activeTab === 'policies' && (
          <PoliciesTab />
        )}

        {activeTab === 'users' && (
          <UsersTab 
            users={data.users}
            isLoading={isLoading}
            onViewDetail={handleViewUserDetail}
            onUpdateBalance={handleUpdateBalance}
            onToggleAdmin={handleToggleAdmin}
            onDeleteUser={handleDeleteUser}
          />
        )}

        {activeTab === 'packages' && (
          <PackagesTab 
            packages={data.packages}
            onCreatePackage={handleCreatePackage}
            onUpdatePackage={handleUpdatePackage}
            onDeletePackage={handleDeletePackage}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTab history={data.history} />
        )}

        {activeTab === 'payments' && (
          <PaymentsTab 
            payments={data.payments}
            paymentFilter={paymentFilter}
            setPaymentFilter={setPaymentFilter}
            onRefresh={fetchData}
          />
        )}

        {activeTab === 'chatlogs' && (
          <ChatLogsTab 
            chatlogs={data.chatlogs}
            onSelectChat={setSelectedChat}
          />
        )}

        {activeTab === 'logins' && (
          <LoginsTab logins={data.logins} />
        )}

        {activeTab === 'reports' && (
          <ReportsTab reports={data.reports} onRefresh={fetchData} />
        )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedChat && (
        <ChatLogDetailModal 
          chat={selectedChat}
          onClose={() => setSelectedChat(null)}
        />
      )}

      {selectedUserDetail && (
        <UserDetailModal 
          userDetail={selectedUserDetail}
          onClose={() => setSelectedUserDetail(null)}
          onEditUser={handleEditUser}
          onViewChatDetail={setSelectedChat}
        />
      )}
    </div>
  );
};

export default AdminView;
