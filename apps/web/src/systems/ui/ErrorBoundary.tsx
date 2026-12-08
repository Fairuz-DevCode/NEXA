import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home, AlertCircle } from "lucide-react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error in application:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] text-gray-900 flex flex-col items-center justify-center p-4 sm:p-6 font-body">
          <div className="max-w-lg w-full bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-gray-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] text-center space-y-6">
            {/* Header Brand */}
            <div className="flex flex-col items-center justify-center">
              <span className="font-black text-xl text-gray-900 tracking-wider font-headline leading-none">
                NEXA<span className="text-blue-600">.</span>
              </span>
              <span className="text-[10px] font-bold tracking-widest text-gray-400 uppercase font-label mt-0.5">
                Streetwear
              </span>
            </div>

            {/* Icon */}
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-amber-50 text-amber-500 border border-amber-200/60 flex items-center justify-center mx-auto shadow-xs">
              <AlertTriangle className="w-9 h-9 sm:w-10 sm:h-10 stroke-[1.8]" />
            </div>

            {/* Heading & Subtitle */}
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
                Terjadi Kendala Teknis
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
                Aplikasi mengalami kendala tak terduga saat memproses permintaan Anda.
              </p>
            </div>

            {/* Kotak Pemberitahuan Sistem */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-left space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold font-label text-amber-800">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Pemberitahuan Sistem</span>
              </div>
              <p className="text-xs text-amber-800/90 leading-relaxed font-body">
                Kendala ini terjadi sementara dan tim kami akan segera memperbaikinya. Tenang, data akun, keranjang, dan transaksi Anda tetap aman.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-label font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/20 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Muat Ulang Halaman</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.href = '/';
                }}
                className="flex-1 py-3 px-5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-label font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Kembali ke Beranda</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
