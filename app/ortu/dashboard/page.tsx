"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users, CalendarCheck, Wallet, ArrowRight, AlertTriangle, GraduationCap,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { getCurrentParent, getMyChildren } from "@/lib/services/parentAuthService";
import type { ParentChild, ChildPayment } from "@/lib/types/parent";
import { formatRupiah, formatDate, formatPeriod } from "@/lib/utils/format";

type ChildSummary = ParentChild & {
  attendanceRate: number | null;
  totalHadir: number;
  totalSesi: number;
  unpaidTotal: number;
  unpaidCount: number;
  lastPayment: ChildPayment | null;
};

export default function ParentDashboardHome() {
  const [children, setChildren] = useState<ChildSummary[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const parent = await getCurrentParent();
        if (!parent) return;
        const kids = await getMyChildren(parent.phone);
        const supabase = createClient();

        const enriched = await Promise.all(
          kids.map(async (k): Promise<ChildSummary> => {
            // Absensi bulan ini
            const now = new Date();
            const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
            const { data: att } = await supabase
              .from("attendance")
              .select("status, session:sessions(date)")
              .eq("student_id", k.id)
              .gte("session.date", start);

            const rows = (att ?? []) as unknown as { status: string }[];
            const totalHadir = rows.filter((r) => r.status === "hadir").length;
            const totalSesi = rows.length;
            const attendanceRate = totalSesi > 0 ? Math.round((totalHadir / totalSesi) * 100) : null;

            // Tagihan belum lunas
            const { data: pays } = await supabase
              .from("payments")
              .select("*")
              .eq("student_id", k.id)
              .order("payment_date", { ascending: false });

            const paymentRows = (pays ?? []) as ChildPayment[];
            const unpaid = paymentRows.filter((p) => p.status === "tagihan");
            const unpaidTotal = unpaid.reduce(
              (s, p) => s + Number(p.amount) - Number(p.discount ?? 0) + Number(p.late_fee ?? 0),
              0,
            );
            const lastPayment =
              paymentRows.find((p) => p.status === "lunas") ?? null;

            return {
              ...k,
              totalHadir, totalSesi, attendanceRate,
              unpaidTotal, unpaidCount: unpaid.length,
              lastPayment,
            };
          }),
        );

        setChildren(enriched);
      } catch (err: any) {
        toast.error("Gagal memuat data: " + (err.message ?? "unknown"));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const active = children[activeIdx];

  const totalUnpaidAll = useMemo(
    () => children.reduce((s, c) => s + c.unpaidTotal, 0),
    [children],
  );

  if (loading) {
    return <div className="p-6 text-slate-400">Memuat dashboard...</div>;
  }

  if (children.length === 0) {
    return (
      <div className="p-6">
        <div className="glass rounded-2xl p-8 text-center">
          <Users size={40} className="mx-auto text-blue-400 mb-3" />
          <h2 className="text-lg font-bold text-white mb-2">Belum Ada Data Anak</h2>
          <p className="text-sm text-slate-400">
            Nomor WA Anda belum terdaftar pada data siswa. Hubungi admin untuk mendaftarkan anak.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-white">Selamat Datang</h1>
        <p className="text-sm text-slate-400 mt-1">{formatDate(new Date(), { weekday: "long" })}</p>
      </div>

      {totalUnpaidAll > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30"
        >
          <AlertTriangle size={18} className="text-amber-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-amber-200 font-medium">Ada tagihan belum lunas</p>
            <p className="text-xs text-amber-300/80 mt-0.5">
              Total {formatRupiah(totalUnpaidAll)} dari {children.reduce((s, c) => s + c.unpaidCount, 0)} tagihan.
            </p>
          </div>
          <Link href="/ortu/dashboard/pembayaran" className="text-xs text-amber-300 hover:text-amber-200 flex items-center gap-1 whitespace-nowrap">
            Lihat <ArrowRight size={12} />
          </Link>
        </motion.div>
      )}

      {/* Anak selector */}
      {children.length > 1 && (
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {children.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setActiveIdx(i)}
              className={`px-4 py-2 rounded-xl text-sm whitespace-nowrap transition ${
                i === activeIdx
                  ? "bg-blue-500/20 text-blue-200 border border-blue-500/40"
                  : "glass-input text-slate-400"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {active && (
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Kartu anak */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h2 className="text-lg font-bold text-white">{active.name}</h2>
                <p className="text-xs text-blue-300">{active.grade_level ?? "—"} • {active.status ?? "—"}</p>
              </div>
              <GraduationCap className="text-blue-400" size={28} />
            </div>
            <div className="flex flex-wrap gap-2">
              {active.classes.map((c) => (
                <span key={c.id} className="text-[11px] px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                  {c.name}
                </span>
              ))}
              {active.classes.length === 0 && (
                <span className="text-xs text-slate-500">Belum terdaftar di kelas</span>
              )}
            </div>
          </div>

          {/* Statistik */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 text-blue-300 mb-2">
                <CalendarCheck size={16} /> <span className="text-xs uppercase tracking-wider">Kehadiran Bulan Ini</span>
              </div>
              {active.attendanceRate === null ? (
                <p className="text-sm text-slate-400">Belum ada sesi</p>
              ) : (
                <>
                  <p className="text-3xl font-bold text-white">{active.attendanceRate}%</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {active.totalHadir} hadir / {active.totalSesi} sesi
                  </p>
                </>
              )}
              <Link href="/ortu/dashboard/absensi" className="mt-2 text-[11px] text-blue-300 hover:text-blue-200 flex items-center gap-1">
                Detail <ArrowRight size={10} />
              </Link>
            </div>

            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 text-emerald-300 mb-2">
                <Wallet size={16} /> <span className="text-xs uppercase tracking-wider">Tagihan Belum Lunas</span>
              </div>
              {active.unpaidTotal > 0 ? (
                <>
                  <p className="text-2xl font-bold text-rose-400">{formatRupiah(active.unpaidTotal)}</p>
                  <p className="text-xs text-slate-400 mt-1">{active.unpaidCount} tagihan</p>
                </>
              ) : (
                <p className="text-sm text-emerald-400">✓ Lunas semua</p>
              )}
              <Link href="/ortu/dashboard/pembayaran" className="mt-2 text-[11px] text-blue-300 hover:text-blue-200 flex items-center gap-1">
                Detail <ArrowRight size={10} />
              </Link>
            </div>

            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 text-purple-300 mb-2">
                <Wallet size={16} /> <span className="text-xs uppercase tracking-wider">Pembayaran Terakhir</span>
              </div>
              {active.lastPayment ? (
                <>
                  <p className="text-sm font-semibold text-white">{formatRupiah(active.lastPayment.amount)}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {formatPeriod(active.lastPayment.period)} • {formatDate(active.lastPayment.paid_at)}
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-400">Belum ada</p>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-3 gap-2">
            <Link href="/ortu/dashboard/absensi" className="glass rounded-xl p-3 text-center hover:border-blue-500/40 transition">
              <CalendarCheck className="mx-auto text-blue-400 mb-1" size={20} />
              <p className="text-xs text-slate-300">Absensi</p>
            </Link>
            <Link href="/ortu/dashboard/pembayaran" className="glass rounded-xl p-3 text-center hover:border-blue-500/40 transition">
              <Wallet className="mx-auto text-emerald-400 mb-1" size={20} />
              <p className="text-xs text-slate-300">Tagihan</p>
            </Link>
            <Link href="/ortu/dashboard/informasi" className="glass rounded-xl p-3 text-center hover:border-blue-500/40 transition">
              <Info className="mx-auto text-purple-400 mb-1" size={20} />
              <p className="text-xs text-slate-300">Info</p>
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// fallback kecil agar tidak perlu import terpisah
import { Info } from "lucide-react";