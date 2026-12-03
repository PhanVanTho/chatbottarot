import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FileText, ShieldCheck, Scale, Zap, Save, RotateCcw,
  Eye, Edit3, CheckCircle, Clock, ExternalLink, Globe
} from 'lucide-react';
import Swal from 'sweetalert2';
import { api } from '../../api';
import { Policy } from '../../types';

const POLICY_TABS = [
  { slug: 'terms', label: 'Điều Khoản Dịch Vụ', icon: <FileText className="w-4 h-4" /> },
  { slug: 'privacy', label: 'Chính Sách Bảo Mật', icon: <ShieldCheck className="w-4 h-4" /> },
  { slug: 'disclaimer', label: 'Miễn Trừ Trách Nhiệm', icon: <Scale className="w-4 h-4" /> },
  { slug: 'payment-policy', label: 'Nạp & Hoàn Năng Lượng', icon: <Zap className="w-4 h-4" /> },
];

export const PoliciesTab: React.FC = () => {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('terms');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Form states for currently selected policy
  const [titleVi, setTitleVi] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [contentVi, setContentVi] = useState('');
  const [contentEn, setContentEn] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [updatedAt, setUpdatedAt] = useState('');

  // Active language editor tab: 'vi' | 'en'
  const [editorLang, setEditorLang] = useState<'vi' | 'en'>('vi');
  // Preview mode: 'edit' | 'preview'
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

  const fetchPolicies = async () => {
    setIsLoading(true);
    try {
      const data = await api.adminGetPolicies();
      setPolicies(data);
      const current = data.find((p) => p.slug === selectedSlug) || data[0];
      if (current) {
        setSelectedSlug(current.slug);
        loadPolicyIntoForm(current);
      }
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Lỗi tải danh sách chính sách',
        text: err?.message || 'Không thể kết nối đến máy chủ',
        background: '#0d0d16',
        color: '#ffffff',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadPolicyIntoForm = (policy: Policy) => {
    setTitleVi(policy.title_vi || '');
    setTitleEn(policy.title_en || '');
    setContentVi(policy.content_vi || '');
    setContentEn(policy.content_en || '');
    setIsPublished(Boolean(policy.is_published));
    setUpdatedAt(policy.updated_at || '');
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const handleSelectTab = (slug: string) => {
    setSelectedSlug(slug);
    const target = policies.find((p) => p.slug === slug);
    if (target) {
      loadPolicyIntoForm(target);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.adminUpdatePolicy(selectedSlug, {
        title_vi: titleVi,
        title_en: titleEn,
        content_vi: contentVi,
        content_en: contentEn,
        is_published: isPublished,
      });

      Swal.fire({
        icon: 'success',
        title: 'Lưu chính sách thành công!',
        text: `Nội dung chính sách '${selectedSlug}' đã được cập nhật trực tiếp lên hệ thống.`,
        background: '#0d0d16',
        color: '#ffffff',
        confirmButtonColor: '#9333ea',
        timer: 2500,
      });

      // Refresh list
      const updatedList = policies.map((p) =>
        p.slug === selectedSlug
          ? {
              ...p,
              title_vi: titleVi,
              title_en: titleEn,
              content_vi: contentVi,
              content_en: contentEn,
              is_published: isPublished,
              updated_at: new Date().toISOString(),
            }
          : p
      );
      setPolicies(updatedList);
      setUpdatedAt(new Date().toISOString());
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Lưu chính sách thất bại',
        text: err?.message || 'Có lỗi xảy ra',
        background: '#0d0d16',
        color: '#ffffff',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefault = async () => {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Khôi phục về bản chuẩn?',
      text: `Toàn bộ nội dung hiện tại của '${selectedSlug}' sẽ được đặt lại theo văn bản mẫu ban đầu.`,
      showCancelButton: true,
      confirmButtonText: 'Đồng ý khôi phục',
      cancelButtonText: 'Hủy bỏ',
      confirmButtonColor: '#d97706',
      cancelButtonColor: '#374151',
      background: '#0d0d16',
      color: '#ffffff',
    });

    if (result.isConfirmed) {
      try {
        await api.adminResetPolicy(selectedSlug);
        Swal.fire({
          icon: 'success',
          title: 'Đã khôi phục mặc định!',
          text: `Chính sách '${selectedSlug}' đã được đặt lại thành công.`,
          background: '#0d0d16',
          color: '#ffffff',
          timer: 2000,
        });
        fetchPolicies();
      } catch (err: any) {
        Swal.fire({
          icon: 'error',
          title: 'Khôi phục thất bại',
          text: err?.message || 'Có lỗi xảy ra',
          background: '#0d0d16',
          color: '#ffffff',
        });
      }
    }
  };

  const activeContent = editorLang === 'vi' ? contentVi : contentEn;
  const setActiveContent = editorLang === 'vi' ? setContentVi : setContentEn;

  return (
    <div className="space-y-6">
      {/* ── Header Title & Description ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md">
        <div>
          <h2 className="text-xl md:text-2xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 bg-clip-text text-transparent font-title">
            Quản Trị Trang Chính Sách Pháp Lý (CMS Policies)
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Soạn thảo và xuất bản nội dung Markdown song ngữ (VI / EN) cho 4 trang chính sách công khai.
          </p>
        </div>

        {/* Global Save Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleResetToDefault}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi Phục Mặc Định</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
          </button>
        </div>
      </div>

      {/* ── Policy Selector Tabs ── */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {POLICY_TABS.map((tab) => {
          const isActive = selectedSlug === tab.slug;
          return (
            <button
              key={tab.slug}
              onClick={() => handleSelectTab(tab.slug)}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Policy Edit Form ── */}
      <div className="p-6 md:p-8 rounded-3xl bg-[#0c0919] border border-white/10 space-y-6">
        
        {/* Row 1: Titles & Publish Toggle */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 space-y-1.5">
            <label className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
              <span>🇻🇳 Tiêu Đề Tiếng Việt</span>
            </label>
            <input
              type="text"
              value={titleVi}
              onChange={(e) => setTitleVi(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-purple-500"
              placeholder="Nhập tiêu đề tiếng Việt..."
            />
          </div>

          <div className="lg:col-span-5 space-y-1.5">
            <label className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
              <span>🇬🇧 Tiêu Đề Tiếng Anh (English Title)</span>
            </label>
            <input
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-purple-500"
              placeholder="Enter English title..."
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5 flex flex-col justify-end">
            <label className="text-xs font-bold text-gray-300">Trạng Thái Hiển Thị</label>
            <label className="flex items-center gap-2 cursor-pointer h-10 px-3 rounded-xl bg-white/5 border border-white/10">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
              />
              <span className={`text-xs font-bold ${isPublished ? 'text-emerald-400' : 'text-gray-400'}`}>
                {isPublished ? 'Đã Xuất Bản' : 'Bản Nháp'}
              </span>
            </label>
          </div>
        </div>

        {/* Row 2: Editor Language Tabs & Preview Toggle Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          {/* Language Switch */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => setEditorLang('vi')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                editorLang === 'vi'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>🇻🇳 Tiếng Việt (Markdown)</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorLang('en')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                editorLang === 'en'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>🇬🇧 English (Markdown)</span>
            </button>
          </div>

          {/* Mode Switch: Edit vs Live Preview */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => setViewMode('edit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'edit'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Soạn Thảo (Editor)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'preview'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Xem Trước (Live Preview)</span>
            </button>
          </div>
        </div>

        {/* Row 3: Editor or Live Preview Box */}
        <div className="relative">
          {viewMode === 'edit' ? (
            <textarea
              value={activeContent}
              onChange={(e) => setActiveContent(e.target.value)}
              rows={20}
              className="w-full p-4 rounded-2xl bg-black/60 border border-white/10 text-gray-200 font-mono text-xs md:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-y"
              placeholder={`Nhập nội dung Markdown cho chính sách (${editorLang === 'vi' ? 'Tiếng Việt' : 'English'})...`}
            />
          ) : (
            <div className="w-full min-h-[480px] max-h-[600px] overflow-y-auto p-6 md:p-8 rounded-2xl bg-black/60 border border-white/10 prose prose-invert prose-purple max-w-none text-xs md:text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {activeContent || '*(Chưa có nội dung Markdown)*'}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Row 4: Last updated footer info */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>
              Cập nhật lần cuối: {updatedAt ? new Date(updatedAt).toLocaleString('vi-VN') : 'Mặc định'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-400">
              Định dạng: GitHub Flavored Markdown (GFM)
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PoliciesTab;

