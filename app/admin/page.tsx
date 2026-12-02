import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  Users,
  GraduationCap,
  BookOpen,
  Wallet,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default function AdminDashboard() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">Dashboard</h1>
        <p className="text-slate-500 text-sm">
          Ringkasan operasional Griya Ilmu
        </p>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

async function DashboardContent() {
  await connection();
  const supabase = await createClient();

  const [students, teachers, classes, payments] = await Promise.all([
    supabase.from("students").select("*", { count: "exact", head: true }),
    supabase.from("teachers").select("*", { count: "exact", head: true }),
    supabase.from("classes").select("*", { count: "exact", head: true }),
    supabase
      .from("payments")
      .select("*", { count: "exact", head: true })
      .eq("status", "tagihan"),
  ]);

  const stats = [
    {
      label: "Total Siswa",
      value: students.count ?? 0,
      href: "/admin/students",
      icon: Users,
      gradient: "from-blue-400 to-blue-600",
      glow: "rgba(59,130,246,0.4)",
    },
    {
      label: "Total Pengajar",
      value: teachers.count ?? 0,
      href: "/admin/teachers",
      icon: GraduationCap,
      gradient: "from-cyan-400 to-blue-500",
      glow: "rgba(56,189,248,0.4)",
    },
    {
      label: "Total Kelas",
      value: classes.count ?? 0,
      href: "/admin/classes",
      icon: BookOpen,
      gradient: "from-purple-400 to-blue-500",
      glow: "rgba(139,92,246,0.4)",
    },
    {
      label: "Tagihan Aktif",
      value: payments.count ?? 0,
      href: "/admin/payments",
      icon: Wallet,
      gradient: "from-orange-400 to-red-500",
      glow: "rgba(251,146,60,0.4)",
    },
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className="glass rounded-2xl p-6 hover:bg-slate-100/80 hover:border-blue-400/30 transition-all duration-300 group"
            >
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-4`}
                style={{ boxShadow: `0 0 20px ${s.glow}` }}
              >
                <Icon size={20} className="text-slate-800" />
              </div>
              <div className="text-xs text-slate-500 mb-1">{s.label}</div>
              <div className="text-3xl font-bold text-slate-800">{s.value}</div>
            </Link>
          );
        })}
      </div>

      <div className="glass rounded-2xl p-6">
        <h2 className="font-semibold mb-4 text-slate-800">Mulai Kelola</h2>
        <div className="flex flex-wrap gap-3">
          {stats.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl btn-glass text-sm"
            >
              {s.label}
              <ArrowRight size={14} />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass rounded-2xl p-6">
            <div className="w-11 h-11 rounded-xl bg-slate-100 mb-4" />
            <div className="h-3 w-20 bg-slate-100 rounded mb-2" />
            <div className="h-8 w-12 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}