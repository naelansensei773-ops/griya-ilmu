"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, EyeOff, LogIn, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { SITE } from "@/lib/config";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return toast.error("Email dan password wajib diisi");
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Login berhasil");
      router.push("/admin");
      router.refresh();
    }
  }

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
          <h1 className="text-xl font-bold text-slate-800">Login Admin</h1>
          <p className="text-xs text-slate-500 mt-1">{SITE.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Email</label>
            <input
              type="email"
              className={input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@griyailmu.com"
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

        <div className="mt-5 pt-4 border-t border-slate-300/50 text-center">
          <Link href="/" className="text-xs text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1">
            <ArrowLeft size={14} /> Kembali ke Beranda
          </Link>
        </div>
      </motion.div>
    </main>
  );
}