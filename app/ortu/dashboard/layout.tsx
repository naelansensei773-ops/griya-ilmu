"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  CalendarCheck,
  Wallet,
  Info,
  User,
  LogOut,
  Menu,
  X,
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

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    if (!confirm("Yakin keluar dari portal?")) return;
    await logoutParent();
    toast.success("Berhasil keluar");
    router.replace("/ortu/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Memuat...
      </div>
    );
  }
  if (!session) return null;

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-slate-300/50">
        <Link href="/ortu/dashboard" className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-2xl overflow-hidden shadow-[4px_4px_10px_rgba(174,186,214,0.5),-4px_-4px_10px_rgba(255,255,255,0.9)]">
            <img
              src="/logo.png"
              alt="Griya Ilmu"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 leading-tight">Griya Ilmu</p>
            <p className="text-[10px] text-indigo-500 uppercase tracking-wider font-semibold">
              Portal Ortu
            </p>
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
              className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                active
                  ? "bg-gradient-to-br from-indigo-400 to-indigo-600 text-slate-800 shadow-[4px_4px_10px_rgba(99,102,241,0.4),-3px_-3px_8px_rgba(255,255,255,0.6)]"
                  : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-800"
              }`}
            >
              <Icon size={18} /> {m.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-300/50">
        <div className="px-3 py-2 mb-2">
          <p className="text-xs text-slate-600 truncate font-medium">
            {session.name ?? "Orang Tua"}
          </p>
          <p className="text-[11px] text-indigo-500 font-mono">
            {displayPhone(session.phone)}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-2xl text-sm text-rose-600 bg-rose-100/60 hover:bg-rose-100 border border-rose-200 transition"
        >
          <LogOut size={16} /> Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      <aside className="hidden md:block w-64 clay-strong">{SidebarContent}</aside>

      <div className="md:hidden fixed top-0 inset-x-0 z-40 clay-strong px-4 py-3 flex items-center justify-between">
        <Link href="/ortu/dashboard" className="flex items-center gap-2">
          <div className="relative w-8 h-8 rounded-xl overflow-hidden shadow-[3px_3px_8px_rgba(174,186,214,0.5),-3px_-3px_8px_rgba(255,255,255,0.9)]">
            <img
              src="/logo.png"
              alt="Griya Ilmu"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-sm font-bold text-slate-800">Portal Ortu</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl clay text-slate-700"
        >
          <Menu size={22} />
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="md:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              className="w-72 h-full clay-strong"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end p-3">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="text-slate-600 hover:text-slate-800"
                >
                  <X size={20} />
                </button>
              </div>
              {SidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 min-w-0 pt-14 md:pt-0">{children}</main>
    </div>
  );
}