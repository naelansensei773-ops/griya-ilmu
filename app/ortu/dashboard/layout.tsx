"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CalendarCheck, Wallet, Info, User, LogOut, Menu, X,
} from "lucide-react";
import { toast } from "sonner";
import { getCurrentParent, logoutParent } from "@/lib/services/parentAuthService";
import type { ParentSession } from "@/lib/types/parent";
import { displayPhone } from "@/lib/utils/phone";

const MENU = [
  { href: "/ortu/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/ortu/dashboard/absensi", label: "Absensi", icon: CalendarCheck },
  { href: "/ortu/dashboard/pembayaran", label: "Tagihan", icon: Wallet },
  { href: "/ortu/dashboard/informasi", label: "Informasi", icon: Info },
  { href: "/ortu/dashboard/profil", label: "Profil", icon: User },
];

export default function ParentDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<ParentSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    getCurrentParent()
      .then((s) => {
        if (!s) {
          router.replace("/ortu/login");
          return;
        }
        setSession(s);
      })
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  async function handleLogout() {
    if (!confirm("Yakin keluar dari portal?")) return;
    await logoutParent();
    toast.success("Berhasil keluar");
    router.replace("/ortu/login");
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Memuat...</div>;
  }
  if (!session) return null;

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/10">
        <Link href="/ortu/dashboard" className="flex items-center gap-3">
          <img src="/logo.png" alt="Griya Ilmu" className="w-10 h-10 rounded-lg" />
          <div>
            <p className="text-sm font-bold text-white leading-tight">Griya Ilmu</p>
            <p className="text-[10px] text-blue-300 uppercase tracking-wider">Portal Ortu</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {MENU.map((m) => {
          const active = pathname === m.href;
          const Icon = m.icon;
          return (
            <Link
              key={m.href}
              href={m.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                active
                  ? "bg-blue-500/20 text-blue-200 border border-blue-500/30"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} /> {m.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="px-3 py-2 mb-2">
          <p className="text-xs text-slate-400 truncate">{session.name ?? "Orang Tua"}</p>
          <p className="text-[11px] text-blue-300 font-mono">{displayPhone(session.phone)}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30"
        >
          <LogOut size={16} /> Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:block w-64 glass border-r border-white/10">
        {SidebarContent}
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 glass border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <Link href="/ortu/dashboard" className="flex items-center gap-2">
          <img src="/logo.png" alt="Griya Ilmu" className="w-8 h-8 rounded-lg" />
          <span className="text-sm font-bold text-white">Portal Ortu</span>
        </Link>
        <button onClick={() => setMobileOpen(true)} className="text-white p-1">
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              className="w-72 h-full glass border-r border-white/10"
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end p-3">
                <button onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              {SidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main */}
      <main className="flex-1 min-w-0 pt-14 md:pt-0">
        {children}
      </main>
    </div>
  );
}