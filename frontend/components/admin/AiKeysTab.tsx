import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { confirmDestructive } from '../../utils/swal';
import { 
  Key, Plus, ShieldCheck, Power, Trash2, 
  RefreshCcw, Activity, CheckCircle, AlertCircle, 
  Clock, Zap, Eye, EyeOff, Sparkles, Server, Cpu,
  Sliders, CheckCircle2, XCircle, Bot, Loader2
} from 'lucide-react';
import { AiModelConfigResponse, AiModelTestResult } from '../../types';

interface AiKeyItem {
  id: number;
  provider: string;
  key_name: string;
  masked_key: string;
  is_active: boolean;
  rpm_limit: number;
  rpd_limit: number;
  created_at: string;
  updated_at: string;
  current_rpm: number;
  daily_count: number;
  is_cooldown: boolean;
  cooldown_remaining_sec: number;
  total_success: number;
  total_errors: number;
}

const AiKeysTab: React.FC = () => {
  const [keys, setKeys] = useState<AiKeyItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [testingKeyId, setTestingKeyId] = useState<number | null>(null);
  const [testResults, setTestResults] = useState<Record<number, { is_alive: boolean; message: string; latency_ms?: number }>>({});

  // Form thêm key mới
  const [formProvider, setFormProvider] = useState<string>('gemini');
  const [formKeyName, setFormKeyName] = useState<string>('');
  const [formApiKey, setFormApiKey] = useState<string>('');
  const [formShowKey, setFormShowKey] = useState<boolean>(false);
  const [formRpmLimit, setFormRpmLimit] = useState<number>(10);
  const [formRpdLimit, setFormRpdLimit] = useState<number>(1200);
  const [formIsActive, setFormIsActive] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Dynamic AI Model Switcher State (v2.7.0)
  const [modelConfig, setModelConfig] = useState<AiModelConfigResponse | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<'gemini' | 'openai' | 'deepseek'>('gemini');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash-lite');
  const [isCustomModel, setIsCustomModel] = useState<boolean>(false);
  const [customModelName, setCustomModelName] = useState<string>('');
  const [temperature, setTemperature] = useState<number>(0.7);
  const [maxTokens, setMaxTokens] = useState<number>(4096);
  const [isSavingModel, setIsSavingModel] = useState<boolean>(false);
  const [isTestingModel, setIsTestingModel] = useState<boolean>(false);
  const [modelTestResult, setModelTestResult] = useState<AiModelTestResult | null>(null);

  const fetchKeys = async () => {
    setIsLoading(true);
    try {
      const res = await api.adminGetAiKeys();
      setKeys(res.ai_keys || []);
    } catch (err: any) {
      toast.error(err.message || 'Không thể tải danh sách AI Key');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchModelConfig = async () => {
    try {
      const res = await api.adminGetAiModelConfig();
      setModelConfig(res);
      const prov = (res.provider as 'gemini' | 'openai' | 'deepseek') || 'gemini';
      setSelectedProvider(prov);
      setTemperature(res.temperature ?? 0.7);
      setMaxTokens(res.max_tokens ?? 4096);

      // Check if current model belongs to presets
      const presets = res.available_models?.[prov] || [];
      const isPreset = presets.some(p => p.id === res.model);
      if (isPreset) {
        setSelectedModel(res.model);
        setIsCustomModel(false);
      } else {
        setSelectedModel('custom');
        setIsCustomModel(true);
        setCustomModelName(res.model);
      }
    } catch (err: any) {
      console.warn('Could not fetch model config:', err);
    }
  };

  useEffect(() => {
    fetchKeys();
    fetchModelConfig();
  }, []);

  const handleProviderSwitch = (prov: 'gemini' | 'openai' | 'deepseek') => {
    setSelectedProvider(prov);
    setModelTestResult(null);
    const presets = modelConfig?.available_models?.[prov] || [];
    if (presets.length > 0) {
      setSelectedModel(presets[0].id);
      setIsCustomModel(false);
    } else if (prov === 'deepseek') {
      setSelectedModel('deepseek-chat');
      setIsCustomModel(false);
    }
  };

  const handleModelSelect = (val: string) => {
    setModelTestResult(null);
    if (val === 'custom') {
      setIsCustomModel(true);
      setSelectedModel('custom');
    } else {
      setIsCustomModel(false);
      setSelectedModel(val);
    }
  };

  const handleTestCurrentModel = async () => {
    const effectiveModel = isCustomModel ? customModelName.trim() : selectedModel;
    if (!effectiveModel) {
      toast.error('Vui lòng nhập hoặc chọn tên Model cần kiểm tra');
      return;
    }
    setIsTestingModel(true);
    setModelTestResult(null);
    try {
      const res = await api.adminTestAiModel({
        provider: selectedProvider,
        model: effectiveModel
      });
      setModelTestResult(res);
      if (res.success) {
        toast.success(`Ping model ${effectiveModel} thành công (${res.latency_ms}ms)`);
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi ping test Model');
      setModelTestResult({ success: false, message: err.message });
    } finally {
      setIsTestingModel(false);
    }
  };

  const handleSaveModelConfig = async () => {
    const effectiveModel = isCustomModel ? customModelName.trim() : selectedModel;
    if (!effectiveModel) {
      toast.error('Vui lòng nhập hoặc chọn tên Model');
      return;
    }
    setIsSavingModel(true);
    try {
      const res = await api.adminSaveAiModelConfig({
        provider: selectedProvider,
        model: effectiveModel,
        temperature,
        max_tokens: maxTokens
      });
      toast.success(res.message || 'Đã áp dụng Model AI thành công!');
      fetchModelConfig();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi lưu cấu hình Model AI');
    } finally {
      setIsSavingModel(false);
    }
  };

  const handleToggleActive = async (keyItem: AiKeyItem) => {
    const newStatus = !keyItem.is_active;
    try {
      await api.adminUpdateAiKey(keyItem.id, { is_active: newStatus });
      toast.success(`Đã ${newStatus ? 'kích hoạt' : 'tạm dừng'} key: ${keyItem.key_name}`);
      setKeys(prev => prev.map(k => k.id === keyItem.id ? { ...k, is_active: newStatus } : k));
    } catch (err: any) {
      toast.error(err.message || 'Lỗi cập nhật trạng thái');
    }
  };

  const handleDeleteKey = async (keyItem: AiKeyItem) => {
    const confirmed = await confirmDestructive(
      'Xóa AI Key',
      `Bạn có chắc chắn muốn xóa key "${keyItem.key_name}" (${keyItem.masked_key}) khỏi cơ sở dữ liệu?`
    );
    if (!confirmed) return;

    try {
      await api.adminDeleteAiKey(keyItem.id);
      toast.success('Đã xóa AI Key thành công');
      setKeys(prev => prev.filter(k => k.id !== keyItem.id));
    } catch (err: any) {
      toast.error(err.message || 'Lỗi xóa AI Key');
    }
  };

  const handleTestKey = async (keyId: number) => {
    setTestingKeyId(keyId);
    try {
      const res = await api.adminTestAiKey(keyId);
      setTestResults(prev => ({
        ...prev,
        [keyId]: {
          is_alive: res.is_alive,
          message: res.message,
          latency_ms: res.latency_ms
        }
      }));
      if (res.is_alive) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      setTestResults(prev => ({
        ...prev,
        [keyId]: {
          is_alive: false,
          message: err.message || 'Lỗi kiểm tra kết nối'
        }
      }));
      toast.error(err.message || 'Kiểm tra thất bại');
    } finally {
      setTestingKeyId(null);
    }
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formKeyName.trim()) {
      toast.error('Vui lòng nhập tên gợi nhớ');
      return;
    }
    if (!formApiKey.trim()) {
      toast.error('Vui lòng nhập API Key');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.adminCreateAiKey({
        provider: formProvider,
        key_name: formKeyName.trim(),
        api_key: formApiKey.trim(),
        rpm_limit: formRpmLimit,
        rpd_limit: formRpdLimit,
        is_active: formIsActive
      });
      toast.success(res.message || 'Thêm AI Key thành công!');
      setShowAddModal(false);
      // Reset form
      setFormKeyName('');
      setFormApiKey('');
      setFormRpmLimit(10);
      setFormRpdLimit(1200);
      setFormIsActive(true);
      fetchKeys();
    } catch (err: any) {
      toast.error(err.message || 'Không thể tạo AI Key');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-900/60 border border-purple-900/30 rounded-2xl p-6 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-purple-300">
              AES-256 Fernet Encrypted Pool
            </span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            Quản Lý Hồ Chứa AI Key Gemini, OpenAI & DeepSeek
          </h2>
          <p className="text-xs text-stone-400 mt-1">
            Toàn bộ API Key được mã hóa đối xứng Fernet trong Database. Sliding Window điều phối luân phiên &lt; 10 RPM tránh triệt để lỗi HTTP 429.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchKeys}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-900/30 hover:bg-purple-800/50 border border-purple-700/40 text-xs font-semibold text-purple-200 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <RefreshCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-500 hover:to-pink-500 text-xs font-bold text-white shadow-lg shadow-purple-900/40 transition-all hover:scale-105 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Thêm AI Key Mới
          </button>
        </div>
      </div>

      {/* DYNAMIC AI MODEL SWITCHER CONTROL CARD (v2.7.0) */}
      <div className="bg-gradient-to-br from-stone-900/90 via-purple-950/40 to-stone-900/90 border border-purple-800/40 rounded-2xl p-5 shadow-2xl backdrop-blur-xl space-y-4">
        {/* Header with active model status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-900/30">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Cpu className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                Điều Hành Model AI & Live Reload
                <span className="text-[10px] bg-gradient-to-r from-purple-500 to-pink-500 text-white font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                  v2.7.0
                </span>
              </h3>
              <p className="text-[11px] text-stone-400">
                Chuyển đổi mô hình và tinh chỉnh tham số trực tiếp không cần khởi động lại máy chủ
              </p>
            </div>
          </div>

          {/* Active status pill */}
          <div className="flex items-center gap-2 bg-black/40 border border-purple-800/40 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-xs text-stone-400">Đang phục vụ:</span>
            <span className="text-xs font-mono font-bold text-emerald-300">
              {modelConfig?.model || selectedModel}
            </span>
            <span className="text-[10px] uppercase font-black text-purple-400 bg-purple-950/80 px-1.5 py-0.5 rounded border border-purple-800/40">
              {modelConfig?.provider || selectedProvider}
            </span>
          </div>
        </div>

        {/* Grid controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Col 1: Provider selection */}
          <div className="lg:col-span-4 space-y-2">
            <label className="text-xs font-bold text-stone-300 flex items-center justify-between">
              <span>Nhà Cung Cấp (Provider)</span>
              <span className="text-[10px] text-stone-400">
                {modelConfig?.key_counts?.[selectedProvider] ?? 0} Keys sẵn sàng
              </span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleProviderSwitch('gemini')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  selectedProvider === 'gemini'
                    ? 'bg-purple-900/60 border-purple-500 text-purple-200 shadow-md shadow-purple-900/30'
                    : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-300'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0"></span>
                <span className="truncate">Gemini</span>
              </button>
              <button
                type="button"
                onClick={() => handleProviderSwitch('openai')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  selectedProvider === 'openai'
                    ? 'bg-emerald-900/60 border-emerald-500 text-emerald-200 shadow-md shadow-emerald-900/30'
                    : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-300'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                <span className="truncate">OpenAI</span>
              </button>
              <button
                type="button"
                onClick={() => handleProviderSwitch('deepseek')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  selectedProvider === 'deepseek'
                    ? 'bg-sky-900/60 border-sky-400 text-sky-200 shadow-md shadow-sky-900/30'
                    : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-300'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0"></span>
                <span className="truncate">DeepSeek</span>
              </button>
            </div>
          </div>

          {/* Col 2: Model Preset Selector & Custom Input */}
          <div className="lg:col-span-8 space-y-2">
            <label className="text-xs font-bold text-stone-300 flex items-center justify-between">
              <span>Mô Hình AI (AI Model)</span>
              <span className="text-[10px] text-purple-400">
                {isCustomModel ? 'Chế độ: Tùy chỉnh (Custom)' : 'Chế độ: Đề xuất tối ưu'}
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={isCustomModel ? 'custom' : selectedModel}
                onChange={(e) => handleModelSelect(e.target.value)}
                className="w-full bg-stone-950 border border-purple-900/50 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-purple-400 cursor-pointer"
              >
                {(modelConfig?.available_models?.[selectedProvider] || []).map((preset) => (
                  <option key={preset.id} value={preset.id} className="bg-stone-900 text-stone-200 py-1">
                    {preset.name} [{preset.badge}]
                  </option>
                ))}
                <option value="custom" className="bg-stone-900 text-amber-300 font-bold py-1">
                  ⚙️ Nhập Model Tùy Biến (Custom ID)...
                </option>
              </select>

              {isCustomModel ? (
                <input
                  type="text"
                  placeholder="Ví dụ: gemini-1.5-pro, gpt-4o-2024-08-06..."
                  value={customModelName}
                  onChange={(e) => {
                    setCustomModelName(e.target.value);
                    setModelTestResult(null);
                  }}
                  className="w-full bg-stone-950 border border-amber-500/60 rounded-xl px-3 py-2 text-xs font-mono text-amber-200 focus:outline-none focus:border-amber-400"
                />
              ) : (
                <div className="text-[11px] text-stone-400 flex items-center px-3 py-1.5 bg-stone-950/40 rounded-xl border border-stone-800 truncate">
                  💡 {modelConfig?.available_models?.[selectedProvider]?.find(p => p.id === selectedModel)?.desc || 'Tối ưu cho Tarot Talk'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row: Generation Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {/* Temperature Slider */}
          <div className="bg-stone-950/50 border border-stone-800 rounded-xl p-3 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-stone-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-purple-400" />
                Temperature (Độ Sáng Tạo)
              </span>
              <span className="font-mono font-bold text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800/40">
                {temperature}
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-500">
              <span>0.1 (Tập trung, logic)</span>
              <span>0.7 (Chuẩn cân bằng)</span>
              <span>1.0 (Bay bổng, huyền bí)</span>
            </div>
          </div>

          {/* Max Output Tokens Slider */}
          <div className="bg-stone-950/50 border border-stone-800 rounded-xl p-3 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-stone-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-pink-400" />
                Max Tokens (Độ Dài Giới Hạn)
              </span>
              <span className="font-mono font-bold text-pink-300 bg-pink-950/80 px-2 py-0.5 rounded border border-pink-800/40">
                {maxTokens} tokens
              </span>
            </div>
            <input
              type="range"
              min="1024"
              max="4096"
              step="256"
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value))}
              className="w-full accent-pink-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-500">
              <span>1024 (Ngắn)</span>
              <span>2048 (Vừa)</span>
              <span>4096 (Toàn diện chi tiết)</span>
            </div>
          </div>
        </div>

        {/* Action Controls & Test Result Pill */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          {/* Left: Test result feedback */}
          <div className="w-full sm:w-auto">
            {modelTestResult ? (
              <div className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl border ${
                modelTestResult.success 
                  ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-300' 
                  : 'bg-red-950/60 border-red-800/60 text-red-300'
              }`}>
                {modelTestResult.success ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 text-red-400" />
                )}
                <span className="truncate max-w-md">{modelTestResult.message}</span>
              </div>
            ) : (
              <p className="text-[11px] text-stone-500 italic">
                * Nhấn "Kiểm Tra Model" để kiểm tra kết nối hồ chứa key tới model trước khi áp dụng.
              </p>
            )}
          </div>

          {/* Right: Buttons */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleTestCurrentModel}
              disabled={isTestingModel || isSavingModel}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-purple-800/50 text-xs font-bold text-purple-200 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isTestingModel ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                  <span>Đang Ping...</span>
                </>
              ) : (
                <>
                  <Activity className="w-3.5 h-3.5 text-purple-400" />
                  <span>Kiểm Tra Model (Ping Test)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSaveModelConfig}
              disabled={isSavingModel || isTestingModel}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-400/30 text-xs font-extrabold text-white shadow-lg shadow-purple-900/40 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSavingModel ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang Lưu...</span>
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>Lưu & Áp Dụng (Live Reload)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Key Table */}
      <div className="bg-stone-900/60 border border-purple-900/30 rounded-2xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-purple-900/30 bg-purple-950/20 text-[11px] font-bold uppercase tracking-wider text-purple-300">
                <th className="py-3.5 px-4">Tên Key & Provider</th>
                <th className="py-3.5 px-4">Mã Key (Che mặt nạ)</th>
                <th className="py-3.5 px-4">Trạng Thái</th>
                <th className="py-3.5 px-4">Tải Hiện Tại (RPM / RPD)</th>
                <th className="py-3.5 px-4">Kiểm Tra Kết Nối</th>
                <th className="py-3.5 px-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-500">
                    <RefreshCcw className="w-5 h-5 animate-spin mx-auto mb-2 text-purple-400" />
                    Đang nạp hồ chứa AI Key...
                  </td>
                </tr>
              ) : keys.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    <Key className="w-8 h-8 mx-auto mb-3 text-stone-600" />
                    <p className="font-semibold text-stone-300">Chưa có AI Key nào trong Cơ sở dữ liệu</p>
                    <p className="text-[11px] text-stone-500 mt-1 max-w-md mx-auto">
                      Hệ thống hiện đang sử dụng fallback key từ biến môi trường <code>.env</code>. 
                      Hãy bấm &quot;Thêm AI Key Mới&quot; để chuyển sang quản lý tập trung và bảo mật AES-256.
                    </p>
                  </td>
                </tr>
              ) : (
                keys.map((k) => {
                  const testInfo = testResults[k.id];
                  const rpmPercent = Math.round((k.current_rpm / k.rpm_limit) * 100);
                  const isHighLoad = k.current_rpm >= 8;

                  return (
                    <tr key={k.id} className="hover:bg-purple-950/10 transition-colors">
                      {/* Name & Provider */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs uppercase ${
                            k.provider === 'gemini' 
                              ? 'bg-gradient-to-br from-purple-900 to-indigo-900 text-purple-300 border border-purple-700/50' 
                              : k.provider === 'deepseek'
                              ? 'bg-sky-950 text-sky-300 border border-sky-700/50'
                              : 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                          }`}>
                            {k.provider === 'gemini' ? 'G' : k.provider === 'deepseek' ? 'DS' : 'AI'}
                          </div>
                          <div>
                            <div className="font-bold text-white flex items-center gap-1.5">
                              {k.key_name}
                              {k.is_cooldown && (
                                <span className="text-[10px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.2 rounded font-mono">
                                  Cooldown ({k.cooldown_remaining_sec}s)
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-stone-400 uppercase tracking-wider">
                              Provider: <span className="text-purple-300 font-semibold">{k.provider}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Masked Key */}
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-2 bg-stone-950/80 px-2.5 py-1 rounded-lg border border-stone-800 font-mono text-[11px] text-purple-200">
                          <Key className="w-3 h-3 text-stone-500" />
                          <span>{k.masked_key}</span>
                        </div>
                      </td>

                      {/* Status Toggle */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleActive(k)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                            k.is_active 
                              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/50 hover:bg-emerald-900/80' 
                              : 'bg-stone-800 text-stone-400 border border-stone-700 hover:bg-stone-700'
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          {k.is_active ? 'Đang Bật' : 'Tạm Tắt'}
                        </button>
                      </td>

                      {/* RPM / RPD Telemetry */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1 max-w-[140px]">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-stone-400">RPM (60s):</span>
                            <span className={`font-mono font-bold ${
                              isHighLoad ? 'text-rose-400' : 'text-emerald-400'
                            }`}>
                              {k.current_rpm} / {k.rpm_limit}
                            </span>
                          </div>
                          <div className="w-full bg-stone-800 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full ${
                                isHighLoad ? 'bg-rose-500' : 'bg-gradient-to-r from-emerald-500 to-purple-500'
                              } transition-all duration-300`}
                              style={{ width: `${Math.min(100, Math.max(5, rpmPercent))}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-stone-500 flex justify-between font-mono">
                            <span>Hôm nay: {k.daily_count}</span>
                            <span>Trần: {k.rpd_limit}</span>
                          </div>
                        </div>
                      </td>

                      {/* Ping Test */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <button
                            onClick={() => handleTestKey(k.id)}
                            disabled={testingKeyId === k.id}
                            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-[11px] font-semibold text-stone-200 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                          >
                            <Zap className={`w-3 h-3 text-amber-400 ${testingKeyId === k.id ? 'animate-bounce' : ''}`} />
                            {testingKeyId === k.id ? 'Đang test...' : 'Ping Test'}
                          </button>
                          {testInfo && (
                            <div className={`text-[10px] flex items-center gap-1 font-mono ${
                              testInfo.is_alive ? 'text-emerald-400' : 'text-rose-400'
                            }`}>
                              {testInfo.is_alive ? <CheckCircle className="w-3 h-3 shrink-0" /> : <AlertCircle className="w-3 h-3 shrink-0" />}
                              <span className="truncate max-w-[160px]" title={testInfo.message}>
                                {testInfo.is_alive ? `${testInfo.latency_ms}ms OK` : 'Lỗi kết nối'}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Delete Action */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteKey(k)}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-400 hover:bg-rose-950/40 border border-transparent hover:border-rose-800/40 transition-all"
                          title="Xóa AI Key"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Thêm Key Mới */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-stone-900 border border-purple-800/50 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-stone-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-900/50 border border-purple-700/50 flex items-center justify-center text-purple-300">
                  <Key className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-white text-base">Thêm AI Key Mới (Mã Hóa AES-256)</h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-stone-400 hover:text-white text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateKey} className="space-y-4">
              {/* Provider */}
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Nhà cung cấp (Provider)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormProvider('gemini')}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      formProvider === 'gemini' 
                        ? 'bg-purple-900/60 border-purple-500 text-purple-200' 
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    Google Gemini
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormProvider('openai')}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      formProvider === 'openai' 
                        ? 'bg-emerald-900/60 border-emerald-500 text-emerald-200' 
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    OpenAI
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormProvider('deepseek')}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      formProvider === 'deepseek' 
                        ? 'bg-sky-900/60 border-sky-400 text-sky-200' 
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    DeepSeek
                  </button>
                </div>
              </div>

              {/* Tên gợi nhớ */}
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Tên gợi nhớ (Key Name)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Gemini Free 01, DeepSeek V3 Key..."
                  value={formKeyName}
                  onChange={(e) => setFormKeyName(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 rounded-xl px-3 py-2 text-xs text-white placeholder-stone-600 outline-none transition-colors"
                />
              </div>

              {/* Raw API Key (Sẽ được mã hóa) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-stone-300">
                    API Key Nguyên Bản
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormShowKey(!formShowKey)}
                    className="text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-1"
                  >
                    {formShowKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {formShowKey ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={formShowKey ? 'text' : 'password'}
                    required
                    placeholder="AIzaSy... / sk-proj-... / sk-deepseek..."
                    value={formApiKey}
                    onChange={(e) => setFormApiKey(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 rounded-xl px-3 py-2 text-xs text-white placeholder-stone-600 outline-none font-mono transition-colors"
                  />
                </div>
                <p className="text-[10px] text-stone-500 mt-1">
                  Key sẽ được mã hóa Fernet SHA-256 ngay trước khi ghi vào Database.
                </p>
              </div>

              {/* Limits */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-300 mb-1">
                    Ngưỡng RPM (Phút)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={formRpmLimit}
                    onChange={(e) => setFormRpmLimit(parseInt(e.target.value) || 10)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-purple-500"
                  />
                  <span className="text-[10px] text-stone-500">Mặc định: 10 RPM</span>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-300 mb-1">
                    Trần RPD (Ngày)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    value={formRpdLimit}
                    onChange={(e) => setFormRpdLimit(parseInt(e.target.value) || 1200)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-purple-500"
                  />
                  <span className="text-[10px] text-stone-500">Mặc định: 1200 RPD</span>
                </div>
              </div>

              {/* Kích hoạt */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="formIsActive"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="rounded border-stone-700 bg-stone-950 text-purple-600 focus:ring-purple-500 w-4 h-4"
                />
                <label htmlFor="formIsActive" className="text-xs text-stone-300 cursor-pointer">
                  Kích hoạt key này ngay sau khi thêm
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-900/40 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang mã hóa & lưu...' : 'Mã Hóa & Lưu Key'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiKeysTab;
