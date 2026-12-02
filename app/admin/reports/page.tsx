"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Search,
  Download,
  Printer,
  Users,
  TrendingUp,
  Wallet,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { exportToExcel } from "@/lib/excel";
import { fmtRupiah } from "@/lib/payments";

type StudentReport = {
  id: string;
  name: string;
  grade_level: string | null;
  status: string;
  hadir: number;
  izin: number;
  sakit: number;
  alfa: number;
  total_sessions: number;
  percentage: number;
  total_paid: number;
  total_outstanding: number;
};

export default function ReportsPage() {
  return (
    <Suspense fallback={<ReportsSkeleton />}>
      <ReportsContent />
    </Suspense>
  );
}

function ReportsContent() {
  const supabase = createClient();
  const [students, setStudents] = useState<StudentReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function loadData() {
    setLoading(true);
    const [studentsRes, attendanceRes, paymentsRes] = await Promise.all([
      supabase
        .from("students")
        .select("id, name, grade_level, status")
        .order("name"),
      supabase.from("attendance").select("student_id, status"),
      supabase.from("payments").select("student_id, amount, status"),
    ]);

    const studentsData = studentsRes.data ?? [];
    const attendanceData = attendanceRes.data ?? [];
    const paymentsData = paymentsRes.data ?? [];

    const report: StudentReport[] = studentsData.map((s) => {
      const myAtt = attendanceData.filter((a) => a.student_id === s.id);
      const hadir = myAtt.filter((a) => a.status === "hadir").length;
      const izin = myAtt.filter((a) => a.status === "izin").length;
      const sakit = myAtt.filter((a) => a.status === "sakit").length;
      const alfa = myAtt.filter((a) => a.status === "alfa").length;
      const total = myAtt.length;

      const myPay = paymentsData.filter((p) => p.student_id === s.id);
      const paid = myPay
        .filter((p) => p.status === "lunas")
        .reduce((sum, p) => sum + Number(p.amount), 0);
      const outstanding = myPay
        .filter((p) => p.status === "tagihan")
        .reduce((sum, p) => sum + Number(p.amount), 0);

      return {
        id: s.id,
        name: s.name,
        grade_level: s.grade_level,
        status: s.status,
        hadir,
        izin,
        sakit,
        alfa,
        total_sessions: total,
        percentage: total > 0 ? Math.round((hadir / total) * 100) : 0,
        total_paid: paid,
        total_outstanding: outstanding,
      };
    });

    setStudents(report);
    setLoading(false);
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.grade_level ?? "").toLowerCase().includes(q)
    );
  }, [students, search]);

  const stats = useMemo(() => {
    const totalStudents = students.length;
    const totalSessions = students.reduce((sum, s) => sum + s.total_sessions, 0);
    const totalHadir = students.reduce((sum, s) => sum + s.hadir, 0);
    const avgPercentage =
      totalSessions > 0 ? Math.round((totalHadir / totalSessions) * 100) : 0;
    const totalPaid = students.reduce((sum, s) => sum + s.total_paid, 0);
    const totalOutstanding = students.reduce(
      (sum, s) => sum + s.total_outstanding,
      0
    );
    return {
      totalStudents,
      avgPercentage,
      totalPaid,
      totalOutstanding,
    };
  }, [students]);

  async function handleExportExcel() {
    try {
      const data = filtered.map((s) => ({
        Nama: s.name,
        Kelas: s.grade_level ?? "-",
        Status: s.status,
        Hadir: s.hadir,
        Izin: s.izin,
        Sakit: s.sakit,
        Alfa: s.alfa,
        "Total Sesi": s.total_sessions,
        "Kehadiran (%)": s.percentage,
        "Total Terbayar (Rp)": s.total_paid,
        "Total Tagihan (Rp)": s.total_outstanding,
      }));
      await exportToExcel(
        data,
        `Laporan-Siswa-${new Date().toISOString().slice(0, 10)}.xlsx`,
        "Rekap Siswa"
      );
      toast.success("File Excel berhasil diunduh");
    } catch (err) {
      toast.error("Gagal export: " + (err as Error).message);
    }
  }

  function handlePrint() {
    window.print();
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3 no-print">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">
            Laporan & Rekap
          </h1>
          <p className="text-slate-500 text-sm">
            Rekap absensi & pembayaran seluruh siswa
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-2"
          >
            <Download size={16} /> Export Excel
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl btn-glass text-sm flex items-center gap-2"
          >
            <Printer size={16} /> Cetak / PDF
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
            <Users size={14} className="text-indigo-500" /> Total Siswa
          </div>
          <div className="text-2xl font-bold text-slate-800">
            {stats.totalStudents}
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
            <TrendingUp size={14} className="text-emerald-600" /> Rata-rata
            Kehadiran
          </div>
          <div className="text-2xl font-bold text-emerald-600">
            {stats.avgPercentage}%
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
            <Wallet size={14} className="text-cyan-400" /> Total Terbayar
          </div>
          <div className="text-lg font-bold text-cyan-400">
            {fmtRupiah(stats.totalPaid)}
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
            <AlertCircle size={14} className="text-orange-400" /> Total Tagihan
          </div>
          <div className="text-lg font-bold text-orange-400">
            {fmtRupiah(stats.totalOutstanding)}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="glass rounded-2xl p-4 mb-4 no-print">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama siswa atau kelas..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl glass-input text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] glass-table">
            <thead>
              <tr>
                <th className="p-4 text-left">Nama Siswa</th>
                <th className="p-4 text-left">Kelas</th>
                <th className="p-4 text-center">Hadir</th>
                <th className="p-4 text-center">Izin</th>
                <th className="p-4 text-center">Sakit</th>
                <th className="p-4 text-center">Alfa</th>
                <th className="p-4 text-center">Kehadiran</th>
                <th className="p-4 text-right">Terbayar</th>
                <th className="p-4 text-right">Tagihan</th>
                <th className="p-4 text-right no-print">Detail</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={10}
                    className="p-6 text-center text-slate-500 text-sm"
                  >
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="p-8 text-center text-slate-500 text-sm"
                  >
                    {students.length === 0
                      ? "Belum ada siswa."
                      : "Tidak ada siswa sesuai pencarian."}
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="p-4 text-sm font-medium text-slate-800">
                      {s.name}
                    </td>
                    <td className="p-4 text-sm text-slate-500">
                      {s.grade_level || "-"}
                    </td>
                    <td className="p-4 text-sm text-center text-emerald-600 font-medium">
                      {s.hadir}
                    </td>
                    <td className="p-4 text-sm text-center text-indigo-500">
                      {s.izin}
                    </td>
                    <td className="p-4 text-sm text-center text-yellow-400">
                      {s.sakit}
                    </td>
                    <td className="p-4 text-sm text-center text-rose-600">
                      {s.alfa}
                    </td>
                    <td className="p-4 text-sm text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          s.percentage >= 80
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : s.percentage >= 60
                            ? "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30"
                            : "bg-red-500/15 text-rose-600 border border-red-500/30"
                        }`}
                      >
                        {s.percentage}%
                      </span>
                    </td>
                    <td className="p-4 text-sm text-right text-cyan-400 font-medium whitespace-nowrap">
                      {fmtRupiah(s.total_paid)}
                    </td>
                    <td className="p-4 text-sm text-right whitespace-nowrap">
                      {s.total_outstanding > 0 ? (
                        <span className="text-orange-400 font-medium">
                          {fmtRupiah(s.total_outstanding)}
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-right no-print">
                      <Link
                        href={`/admin/reports/students/${s.id}`}
                        className="inline-flex items-center gap-1 text-indigo-500 hover:text-indigo-600 font-medium transition-colors"
                      >
                        Detail <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ReportsSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-48 bg-slate-100 rounded" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-slate-100/60 rounded-2xl" />
        ))}
      </div>
      <div className="h-64 bg-slate-100/60 rounded-2xl" />
    </div>
  );
}