import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="glass-strong rounded-3xl p-10 max-w-md">
        <WifiOff size={56} className="mx-auto mb-4 text-blue-400" />
        <h1 className="text-2xl font-bold text-white mb-2">Anda Sedang Offline</h1>
        <p className="text-slate-400 mb-6">
          Koneksi internet tidak tersedia. Silakan periksa jaringan Anda dan coba lagi.
        </p>
        <Link
          href="/"
          className="px-6 py-2.5 rounded-xl btn-primary inline-block"
        >
          Coba Lagi
        </Link>
      </div>
    </div>
  );
}