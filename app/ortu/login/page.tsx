"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, EyeOff, LogIn, MessageCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { loginParent } from "@/lib/services/parentAuthService";
import { SITE, waLink } from "@/lib/config";

export default function ParentLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return toast.error("Nomor WA wajib diisi");
    if (!password) return toast.error("Password wajib diisi");
    setLoading(true);
    try {
      await loginParent(phone, password);
      toast.success("Login berhasil");
      router.push("/ortu/dashboard");
    } catch (err: any) {
      toast.error(err.message ?? "Login gagal");
    } finally {
      setLoading(false);
    }
  }

  const waAdmin = waLink("Halo Admin Griya Ilmu, saya lupa password portal orang tua.");
  const input = "w-full px-4 py-3 rounded-2xl clay-input text-sm";

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="clay-strong rounded-[2rem] w-full max-w-md p-8"
      >
        <div className="text-center mb-6">
          <div className="relative w-16 h-16 mx-auto mb-3 rounded-2xl overflow-hidden shadow-[4px_4px_10px_rgba(174,186,214,0.5),-4px_-4px_10px_rgba(255,255,255,0.9)]">
            <img src="/logo.png" alt={SITE.name} className="w-full h-full object-cover" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">Portal Orang Tua</h1>
          <p className="text-xs text-slate-500 mt-1">{SITE.tagline}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Nomor WhatsApp</label>
            <input
              className={input}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08123456789"
              inputMode="numeric"
            />
          </div>
          <div>
            <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Password</label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                className={input + " pr-10"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-5 py-3 rounded-2xl btn-primary text-sm flex items-center justify-center gap-2 mt-2"
          >
            <LogIn size={16} /> {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="text-[11px] text-slate-500 mt-4 leading-relaxed">
          Gunakan nomor WA yang terdaftar saat mendaftarkan anak. Password default:{" "}
          <span className="text-indigo-600 font-mono font-semibold">griya</span> + 4 digit terakhir nomor WA
          (contoh: <span className="font-mono">griya6789</span>).
        </p>

        <div className="mt-5 pt-4 border-t border-slate-300/50 flex items-center justify-between text-xs">
          <Link href="/" className="text-slate-500 hover:text-slate-800 flex items-center gap-1">
            <ArrowLeft size={14} /> Beranda
          </Link>
          <a
            href={waAdmin}
            target="_blank"
            rel="noreferrer"
            className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 font-medium"
          >
            <MessageCircle size={14} /> Lupa password? Hubungi admin
          </a>
        </div>
      </motion.div>
    </main>
  );
}