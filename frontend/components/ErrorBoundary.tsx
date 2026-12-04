import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCcw, Sparkles } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[Tarot ErrorBoundary] Uncaught runtime exception caught:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="w-full max-w-xl mx-auto my-12 p-8 md:p-12 text-center bg-white/90 dark:bg-[#0e0e1a]/90 backdrop-blur-2xl rounded-[2.5rem] border border-amber-500/40 dark:border-purple-500/30 shadow-[0_15px_40px_rgba(180,140,80,0.15)] dark:shadow-[0_0_60px_rgba(168,85,247,0.2)] animate-in fade-in duration-500">
          <div className="relative inline-block mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-purple-600/30 flex items-center justify-center border border-amber-400/40 dark:border-purple-400/30 mx-auto">
              <Sparkles className="w-8 h-8 text-amber-600 dark:text-purple-400 animate-pulse" />
            </div>
          </div>

          <h3 className="text-xl md:text-2xl font-black bg-gradient-to-r from-purple-700 via-pink-600 to-amber-600 dark:from-purple-300 dark:via-pink-300 dark:to-amber-200 bg-clip-text text-transparent mb-3">
            {this.props.fallbackTitle || 'Năng Lượng Vũ Trụ Cần Được Tái Định Hình'}
          </h3>

          <p className="text-sm md:text-base text-[#4a3b68] dark:text-purple-200/70 mb-6 font-medium leading-relaxed">
            Hệ thống trải bài đã bắt giữ được một dao động bất thường và bảo vệ giao diện không bị gián đoạn. Bạn có thể nhấn làm mới để tiếp tục kết nối với tụ bài.
          </p>

          {this.state.error && (
            <div className="mb-6 p-3 rounded-xl bg-amber-50/80 dark:bg-black/40 border border-amber-300/40 dark:border-white/10 text-xs font-mono text-[#5a4878] dark:text-purple-300/60 max-h-24 overflow-y-auto text-left">
              {this.state.error.message}
            </div>
          )}

          <button
            onClick={this.handleReset}
            className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl shadow-lg shadow-purple-500/25 active:scale-95 transition-all"
          >
            <RefreshCcw className="w-4 h-4" />
            <span>TÁI KẾT NỐI NĂNG LƯỢNG / RETRY</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
