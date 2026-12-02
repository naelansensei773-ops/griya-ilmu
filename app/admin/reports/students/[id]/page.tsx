"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Download,
  Printer,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { exportToExcel } from "@/lib/excel";
import { fmtRupiah, fmtPeriod } from "@/lib/payments";

type Student = {
  id: string;
  name: string;
  grade_level: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  status: string;
};

// Sudah dinormalisasi: setiap baris punya session.date & session.className
type AttendanceRow = {
  id: string;
  status: string;
  session: {
    date: string;
    className: string;
  };
};

type PaymentRow = {
  id: string;
  amount: number;
  payment_date: string;
  period: string | null;
  method: string | null;
  status: string | null;
  invoice_no: string | null;
  due_date: string | null;
};

const STATUS_COLORS: Record<string, string> = {
  hadir: "text-emerald-600",
  izin: "text-indigo-500",
  sakit: "text-yellow-400",
  alfa: "text-rose-600",
};

export default function StudentReportPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <StudentReportContent />
    </Suspense>
  );
}

function StudentReportContent() {
  const params = useParams();
  const studentId = params.id as string;
  const supabase = createClient();

  const [student, setStudent] = useState<Student | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    // 1. Ambil data siswa
    const { data: studentData, error: sErr } = await supabase
      .from("students")
      .select("id, name, grade_level, parent_name, parent_phone, status")
      .eq("id", studentId)
      .single();

    if (sErr || !studentData) {
      setError("Siswa tidak ditemukan.");
      setLoading(false);
      return;
    }
    setStudent(studentData);

    // 2. Ambil data kehadiran + normalisasi sessions
    const { data: attData } = await supabase
      .from("attendance")
      .select("id, status, sessions(date, classes(name))")
      .eq("student_id", studentId);

    const normalized: AttendanceRow[] = ((attData ?? []) as any[])
      .map((a) => {
        let s = a.sessions;
        if (Array.isArray(s)) s = s[0];
        let cls = s?.classes;
        if (Array.isArray(cls)) cls = cls[0];
        return {
          id: a.id,
          status: a.status,
          session: {
            date: s?.date ?? "",
            className: cls?.name ?? "",
          },
        };
      })
      .sort((a, b) => b.session.date.localeCompare(a.session.date));

    setAttendance(normalized);

    // 3. Ambil data pembayaran
    const { data: payData } = await supabase
      .from("payments")
      .select(
        "id, amount, payment_date, period, method, status, invoice_no, due_date"
      )
      .eq("student_id", studentId)
      .order("payment_date", { ascending: false });
    setPayments(payData ?? []);

    setLoading(false);
  }

  const attStats = useMemo(() => {
    const hadir = attendance.filter((a) => a.status === "hadir").length;
    const izin = attendance.filter((a) => a.status === "izin").length;
    const sakit = attendance.filter((a) => a.status === "sakit").length;
    const alfa = attendance.filter((a) => a.status === "alfa").length;
    const total = attendance.length;
    return {
      hadir,
      izin,
      sakit,
      alfa,
      total,
      percentage: total > 0 ? Math.round((hadir / total) * 100) : 0,
    };
  }, [attendance]);

  const payStats = useMemo(() => {
    const paid = payments
      .filter((p) => p.status === "lunas")
      .reduce((sum, p) => sum + Number(p.amount), 0);
    const outstanding = payments
      .filter((p) => p.status === "tagihan")
      .reduce((sum, p) => sum + Number(p.amount), 0);
    return { paid, outstanding };
  }, [payments]);

  async function handleExportExcel() {
    if (!student) return;
    try {
      const summary = [
        { Keterangan: "Nama", Nilai: student.name },
        { Keterangan: "Kelas", Nilai: student.grade_level ?? "-" },
        { Keterangan: "Orang Tua", Nilai: student.parent_name ?? "-" },
        { Keterangan: "WA Orang Tua", Nilai: student.parent_phone ?? "-" },
        { Keterangan: "Total Sesi", Nilai: attStats.total },
        { Keterangan: "Hadir", Nilai: attStats.hadir },
        { Keterangan: "Izin", Nilai: attStats.izin },
        { Keterangan: "Sakit", Nilai: attStats.sakit },
        { Keterangan: "Alfa", Nilai: attStats.alfa },
        { Keterangan: "Kehadiran (%)", Nilai: attStats.percentage },
        { Keterangan: "Total Terbayar", Nilai: payStats.paid },
        { Keterangan: "Total Tagihan", Nilai: payStats.outstanding },
      ];
      await exportToExcel(
        summary,
        `Rekap-${student.name.replace(/\s+/g, "-")}-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx`,
        "Ringkasan"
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
    if (studentId) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  if (loading) return <DetailSkeleton />;

  if (error || !student) {
    return (
      <div>
        <div className="bg-red-500/10 border border-red-500/30 text-rose-600 p-4 rounded-xl mb-4">
          {error || "Siswa tidak ditemukan"}
        </div>
        <Link
          href="/admin/reports"
          className="text-indigo-500 hover:text-indigo-600 text-sm"
        >
          â† Kembali ke laporan
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3 no-print">
        <Link
          href="/admin/reports"
          className="text-sm text-slate-500 hover:text-slate-800 inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft size={16} /> Kembali ke laporan
        </Link>
        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2 rounded-xl btn-primary text-sm flex items-center gap-2"
          >
            <Download size={14} /> Excel
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl btn-glass text-sm flex items-center gap-2"
          >
            <Printer size={14} /> Cetak / PDF
          </button>
        </div>
      </div>

      {/* Student header */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-1">{student.name}</h1>
        <p className="text-sm text-slate-500">
          Kelas: {student.grade_level || "-"} Â· Status: {student.status}
          {student.parent_name && ` Â· Ortu: ${student.parent_name}`}
          {student.parent_phone && ` (${student.parent_phone})`}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1">Total Sesi</div>
          <div className="text-2xl font-bold text-slate-800">
            {attStats.total}
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1">Kehadiran</div>
          <div className="text-2xl font-bold text-emerald-600">
            {attStats.percentage}%
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {attStats.hadir} dari {attStats.total} sesi
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1">Total Terbayar</div>
          <div className="text-lg font-bold text-cyan-400">
            {fmtRupiah(payStats.paid)}
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1">Total Tagihan</div>
          <div className="text-lg font-bold text-orange-400">
            {fmtRupiah(payStats.outstanding)}
          </div>
        </div>
      </div>

      {/* Detail kehadiran */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-semibold text-slate-800 mb-4">
          Detail Kehadiran ({attendance.length})
        </h2>
        {attendance.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            Belum ada data absensi.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full glass-table">
              <thead>
                <tr>
                  <th className="p-3 text-left">Tanggal</th>
                  <th className="p-3 text-left">Kelas</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a) => (
                  <tr key={a.id}>
                    <td className="p-3 text-sm text-slate-800 whitespace-nowrap">
                      {a.session.date
                        ? new Date(a.session.date).toLocaleDateString("id-ID", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"}
                    </td>
                    <td className="p-3 text-sm text-slate-500">
                      {a.session.className || "-"}
                    </td>
                    <td className="p-3 text-sm text-right">
                      <span
                        className={`font-medium capitalize ${
                          STATUS_COLORS[a.status] ?? "text-slate-500"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail pembayaran */}
      <div className="glass rounded-2xl p-6">
        <h2 className="font-semibold text-slate-800 mb-4">
          Detail Pembayaran ({payments.length})
        </h2>
        {payments.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            Belum ada transaksi pembayaran.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full glass-table">
              <thead>
                <tr>
                  <th className="p-3 text-left">Invoice</th>
                  <th className="p-3 text-left">Periode</th>
                  <th className="p-3 text-left">Tanggal</th>
                  <th className="p-3 text-left">Metode</th>
                  <th className="p-3 text-right">Jumlah</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const isLunas = p.status === "lunas";
                  return (
                    <tr key={p.id}>
                      <td className="p-3 text-xs font-mono text-indigo-600">
                        {p.invoice_no ?? "-"}
                      </td>
                      <td className="p-3 text-sm text-slate-800">
                        {fmtPeriod(p.period)}
                      </td>
                      <td className="p-3 text-sm text-slate-500 whitespace-nowrap">
                        {new Date(p.payment_date).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="p-3 text-sm text-slate-500">
                        {p.method ?? "-"}
                      </td>
                      <td className="p-3 text-sm text-right font-medium text-slate-800 whitespace-nowrap">
                        {fmtRupiah(Number(p.amount))}
                      </td>
                      <td className="p-3 text-sm text-right">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                            isLunas
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-orange-500/15 text-orange-300 border border-orange-500/30"
                          }`}
                        >
                          {isLunas ? (
                            <>
                              <CheckCircle2 size={10} /> Lunas
                            </>
                          ) : (
                            <>
                              <Clock size={10} /> Tagihan
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-4 w-32 bg-slate-100 rounded" />
      <div className="glass rounded-2xl p-6 h-24" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-slate-100/60 rounded-2xl" />
        ))}
      </div>
      <div className="glass rounded-2xl p-6 h-64" />
    </div>
  );
}