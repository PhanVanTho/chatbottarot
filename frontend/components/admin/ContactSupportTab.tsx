import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import toast from 'react-hot-toast';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Bot,
  KeyRound,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Inbox,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

export const ContactSupportTab: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const [form, setForm] = useState({
    contact_admin_email: '',
    contact_support_email: 'support@tarottalk.vn',
    contact_phone: '1900 6868',
    contact_address: 'TP. Hồ Chí Minh, Việt Nam',
    contact_hours: '08:30 - 22:00 (T2 - CN)',
    contact_facebook: '',
    support_openai_key: '',
    support_openai_key_masked: '',
    has_support_openai_key: false,
    support_openai_model: 'gpt-4.1-nano',
  });

  const [messages, setMessages] = useState<any[]>([]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cfg, inbox] = await Promise.all([
        api.adminGetContactSupportSettings(),
        api.adminGetContactMessages(),
      ]);
      setForm((prev) => ({
        ...prev,
        contact_admin_email: cfg.contact_admin_email || '',
        contact_support_email: cfg.contact_support_email || 'support@tarottalk.vn',
        contact_phone: cfg.contact_phone || '1900 6868',
        contact_address: cfg.contact_address || 'TP. Hồ Chí Minh, Việt Nam',
        contact_hours: cfg.contact_hours || '08:30 - 22:00 (T2 - CN)',
        contact_facebook: cfg.contact_facebook || '',
        support_openai_key: '',
        support_openai_key_masked: cfg.support_openai_key_masked || '',
        has_support_openai_key: Boolean(cfg.has_support_openai_key),
        support_openai_model: cfg.support_openai_model || 'gpt-4.1-nano',
      }));
      setMessages(inbox.messages || []);
    } catch (err: any) {
      toast.error(err?.message || 'Không thể tải cấu hình Liên Hệ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: any = {
        contact_admin_email: form.contact_admin_email,
        contact_support_email: form.contact_support_email,
        contact_phone: form.contact_phone,
        contact_address: form.contact_address,
        contact_hours: form.contact_hours,
        contact_facebook: form.contact_facebook,
        support_openai_model: form.support_openai_model,
      };
      if (form.support_openai_key.trim()) {
        payload.support_openai_key = form.support_openai_key.trim();
      }
      const res = await api.adminSaveContactSupportSettings(payload);
      toast.success(res.message || 'Đã lưu cấu hình.');
      await loadAll();
    } catch (err: any) {
      toast.error(err?.message || 'Lưu thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: number, status: 'new' | 'in_progress' | 'resolved') => {
    try {
      await api.adminUpdateContactMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      toast.success(`Đã cập nhật phiếu #${id}.`);
    } catch (err: any) {
      toast.error(err?.message || 'Cập nhật thất bại.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
        <span className="text-sm font-medium">Đang tải cấu hình Liên Hệ & Khiếu Nại...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Form Config */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-stone-200 p-6 md:p-8 shadow-sm space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
          <div>
            <h3 className="text-lg font-black text-slate-900">
              Cấu Hình Liên Hệ, Email Nhận Khiếu Nại & Trợ Lý OpenAI
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Mọi khiếu nại và câu hỏi từ trang Landing Page sẽ tự động gửi tới Email nhận khiếu nại bên dưới.
            </p>
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="min-h-[40px] self-start px-3.5 rounded-xl border border-stone-200 text-xs font-bold text-slate-700 hover:bg-stone-100 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Tải lại</span>
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-purple-600" />
              <span>Email Admin Nhận Khiếu Nại (Gửi Thông Báo Tự Động)</span>
            </label>
            <input
              type="email"
              value={form.contact_admin_email}
              onChange={(e) => setForm({ ...form, contact_admin_email: e.target.value })}
              placeholder="admin@tarottalk.vn"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-slate-900 outline-none focus:border-purple-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-600" />
              <span>Email Hỗ Trợ Công Khai (Hiển Thị Trang Liên Hệ)</span>
            </label>
            <input
              type="email"
              value={form.contact_support_email}
              onChange={(e) => setForm({ ...form, contact_support_email: e.target.value })}
              placeholder="support@tarottalk.vn"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-slate-900 outline-none focus:border-purple-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span>Hotline / Zalo</span>
            </label>
            <input
              type="text"
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-slate-900 outline-none focus:border-purple-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>Giờ Làm Việc</span>
            </label>
            <input
              type="text"
              value={form.contact_hours}
              onChange={(e) => setForm({ ...form, contact_hours: e.target.value })}
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-slate-900 outline-none focus:border-purple-600"
            />
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-600" />
              <span>Địa Chỉ Hiển Thị</span>
            </label>
            <input
              type="text"
              value={form.contact_address}
              onChange={(e) => setForm({ ...form, contact_address: e.target.value })}
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-slate-900 outline-none focus:border-purple-600"
            />
          </div>
        </div>

        {/* Support Chatbot OpenAI Config */}
        <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-purple-700" />
              <h4 className="text-sm font-black text-slate-900">
                Chatbot Hỗ Trợ Landing Page (OpenAI Mã Hóa AES-256)
              </h4>
            </div>
            {form.has_support_openai_key && (
              <span className="text-xs font-mono text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                Đã cấu hình: {form.support_openai_key_masked || '******'}
              </span>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-purple-600" />
                <span>OpenAI API Key Mới (Để trống nếu giữ nguyên key cũ)</span>
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.support_openai_key}
                  onChange={(e) => setForm({ ...form, support_openai_key: e.target.value })}
                  placeholder="sk-proj-..."
                  className="w-full min-h-[42px] pl-3.5 pr-11 rounded-xl border border-purple-200 bg-white text-xs font-mono text-slate-900 outline-none focus:border-purple-600"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label="Hiện hoặc ẩn key"
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700 block">
                Model OpenAI Trợ Lý (Ưu Tiên Tiết Kiệm Nhất)
              </span>
              <div className="flex flex-wrap gap-2">
                {['gpt-4.1-nano', 'gpt-4o-mini'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setForm({ ...form, support_openai_model: m })}
                    className={`min-h-[42px] px-4 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      form.support_openai_model === m
                        ? 'bg-purple-700 border-purple-700 text-white'
                        : 'bg-white border-stone-300 text-slate-700 hover:border-purple-400'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] px-6 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Đang lưu...' : 'Lưu Cấu Hình Liên Hệ & Trợ Lý'}</span>
        </button>
      </form>

      {/* Contact / Complaint Messages Table */}
      <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Inbox className="w-5 h-5 text-purple-700" />
            <h3 className="text-base font-black text-slate-900">
              Hộp Thư Khiếu Nại & Liên Hệ Từ Landing Page ({messages.length})
            </h3>
          </div>
        </div>

        <div className="w-full overflow-x-auto rounded-2xl border border-stone-200">
          <table className="w-full min-w-[720px] text-left border-collapse text-xs sm:text-sm">
            <thead className="bg-stone-50 text-slate-600 uppercase text-[11px] border-b border-stone-200">
              <tr>
                <th className="p-3.5">Mã</th>
                <th className="p-3.5">Người gửi</th>
                <th className="p-3.5">Loại & Tiêu đề</th>
                <th className="p-3.5">Email Admin</th>
                <th className="p-3.5">Trạng thái</th>
                <th className="p-3.5">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {messages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400">
                    Chưa có phiếu liên hệ hay khiếu nại nào.
                  </td>
                </tr>
              ) : (
                messages.map((item) => (
                  <tr key={item.id} className="hover:bg-stone-50/70 align-top">
                    <td className="p-3.5 font-mono font-bold text-slate-700">#{item.id}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{item.sender_name}</div>
                      <div className="text-xs text-slate-500">{item.sender_email}</div>
                    </td>
                    <td className="p-3.5 max-w-md">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-100 text-purple-700 mb-1">
                        {item.category}
                      </span>
                      <div className="font-bold text-slate-900">{item.subject}</div>
                      <p className="text-xs text-slate-600 mt-1 whitespace-pre-wrap">{item.message}</p>
                    </td>
                    <td className="p-3.5 text-xs">
                      {item.email_sent ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đã gửi mail
                        </span>
                      ) : (
                        <span className="text-amber-700" title={item.email_error || ''}>
                          Lưu DB (chưa gửi mail)
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                          item.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.status === 'in_progress'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex gap-1.5">
                        {item.status !== 'resolved' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.id, 'resolved')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                          >
                            Xong
                          </button>
                        )}
                        {item.status === 'new' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.id, 'in_progress')}
                            className="px-2.5 py-1 rounded-lg border border-stone-300 text-slate-700 hover:bg-stone-100 text-xs font-bold cursor-pointer"
                          >
                            Đang xử lý
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ContactSupportTab;

