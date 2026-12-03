"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Wallet,
  BarChart3,
  LogOut,
  Menu,
  X,
  Home,
  UserPlus,
  Image as ImageIcon,
  UserCog,
  CalendarCheck,
  Megaphone,
  Package,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SITE } from "@/lib/config";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Pendaftar", href: "/admin/registrations", icon: UserPlus },
  { label: "Siswa", href: "/admin/students", icon: Users },
  { label: "Akun Ortu", href: "/admin/akun-ortu", icon: UserCog },
  { label: "Pengajar", href: "/admin/teachers", icon: GraduationCap },
  { label: "Program", href: "/admin/programs", icon: Package },
  { label: "Kelas", href: "/admin/classes", icon: BookOpen },
  { label: "Sesi & Absensi", href: "/admin/sessions", icon: CalendarCheck },
  { label: "Pengumuman", href: "/admin/announcements", icon: Megaphone },
  { label: "Pembayaran", href: "/admin/payments", icon: Wallet },
  { label: "Laporan", href: "/admin/reports", icon: BarChart3 },
  { label: "Galeri", href: "/admin/gallery", icon: ImageIcon },
];

export default function AdminSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-2xl clay text-slate-700 no-print"
        aria-label="Buka menu"
      >
        <Menu size={20} />
      </button>

      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0
          clay-strong
          flex flex-col no-print
          transform transition-transform duration-300 ease-out
          ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="p-6 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5 group">
            <div className="relative w-10 h-10 rounded-2xl overflow-hidden shadow-[4px_4px_10px_rgba(174,186,214,0.5),-4px_-4px_10px_rgba(255,255,255,0.9)] group-hover:scale-105 transition-transform">
              <Image src="/logo.png" alt="Logo Griya Ilmu" fill className="object-cover" />
            </div>
            <div>
              <div className="font-bold text-slate-800 text-sm">{SITE.name}</div>
              <div className="text-[10px] text-indigo-500 uppercase tracking-widest font-semibold">
                Admin
              </div>
            </div>
          </Link>
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-200/60"
          >
            <X size={18} className="text-slate-700" />
          </button>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-1">
            {NAV.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`
                    group flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium
                    transition-all duration-200
                    ${
                      active
                        ? "bg-gradient-to-br from-indigo-400 to-indigo-600 text-white shadow-[4px_4px_10px_rgba(99,102,241,0.4),-3px_-3px_8px_rgba(255,255,255,0.6)]"
                        : "text-slate-600 hover:text-slate-800 hover:bg-slate-100/70"
                    }
                  `}
                >
                  <Icon
                    size={18}
                    className={
                      active
                        ? "text-white"
                        : "text-slate-500 group-hover:text-indigo-500 transition-colors"
                    }
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-slate-300/50 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100/70 transition-all"
          >
            <Home size={18} className="text-slate-500" />
            Lihat Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-100/60 transition-all"
          >
            <LogOut size={18} className="text-slate-500" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}