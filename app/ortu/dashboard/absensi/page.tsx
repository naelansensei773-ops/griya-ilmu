"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarCheck, Printer } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getCurrentParent, getMyChildren } from "@/lib/services/parentAuthService";
import type { ParentChild, AttendanceRow } from "@/lib/types/parent";
import { formatDate } from "@/lib/utils/format";

const STATUS_STYLE: Record<string, string> = {
  hadir: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  izin: "bg-amber-500/15 text-amber-600 border-amber-500/30",
  sakit: "bg-blue-500/15 text-indigo-600 border-blue-500/30",
  alfa: "bg-rose-500/15 text-rose-600 border-rose-500/30",
};

export default function AbsensiPage() {
  const [children, setChildren] = useState<ParentChild[]>([]);
  const [childId, setChildId] = useState<string>("");
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const p = await getCurrentParent();
      if (!p) return;
      const kids = await getMyChildren(p.phone);
      setChildren(kids);
      if (kids.length > 0) setChildId(kids[0].id);
    })();
  }, []);

  useEffect(() => {
    if (!childId) return;
    (async () => {
      setLoading(true);
      try {
        const supabase = createClient();
        const start = `${month}-01`;
        const [y, m] = month.split("-").map(Number);
        const end = new Date(y, m, 0).toISOString().slice(0, 10);

        const { data, error } = await supabase
          .from("attendance")
          .select("id, session_id, student_id, status, session:sessions(id, date, topic, class_id, class:classes(id, name, subject))")
          .eq("student_id", childId)
          .gte("session.date", start)
          .lte("session.date", end)
          .order("session(date)", { ascending: false });
        if (error) throw error;
        setRows((data ?? []) as unknown as AttendanceRow[]);
      } catch (err: any) {
        toast.error("Gagal memuat absensi: " + (err.message ?? "unknown"));
      } finally {
        setLoading(false);
      }
    })();
  }, [childId, month]);

  const stats = useMemo(() => {
    const s = { hadir: 0, izin: 0, sakit: 0, alfa: 0 };
    rows.forEach((r) => { if (r.status in s) s[r.status as keyof typeof s]++; });
    const total = rows.length;
    const rate = total > 0 ? Math.round((s.hadir / total) * 100) : 0;
    return { ...s, total, rate };
  }, [rows]);

  function handlePrint() {
    window.print();
  }

  const input = "px-4 py-2.5 rounded-xl glass-input text-sm";

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Absensi</h1>
          <p className="text-sm text-slate-500 mt-1">Riwayat kehadiran anak</p>
        </div>
        <button onClick={handlePrint} className={`${input} flex items-center gap-2 hover:border-blue-500/40`}>
          <Printer size={16} /> Print
        </button>
      </div>

      <div className="glass rounded-2xl p-4 mb-4 flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Pilih Anak</label>
          <select className={input + " w-full"} value={childId} onChange={(e) => setChildId(e.target.value)}>
            {children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="flex-1">
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Bulan</label>
          <input type="month" className={input + " w-full"} value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        {(["hadir", "izin", "sakit", "alfa"] as const).map((k) => (
          <div key={k} className="glass rounded-xl p-3 text-center">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{k}</p>
            <p className={`text-2xl font-bold ${k === "hadir" ? "text-emerald-600" : k === "alfa" ? "text-rose-600" : k === "izin" ? "text-amber-600" : "text-indigo-500"}`}>
              {stats[k]}
            </p>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl p-4 mb-4 text-center">
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Persentase Kehadiran</p>
        <p className="text-4xl font-bold text-slate-800">{stats.rate}%</p>
        <p className="text-xs text-slate-500 mt-1">{stats.hadir} hadir dari {stats.total} sesi</p>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-slate-500">Memuat...</p>
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-slate-500">Belum ada data absensi bulan ini.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-100/60 text-xs text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="text-left p-3">Tanggal</th>
                <th className="text-left p-3">Kelas</th>
                <th className="text-left p-3">Topik</th>
                <th className="text-center p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-slate-200/40">
                  <td className="p-3 text-slate-600">{formatDate(r.session?.date)}</td>
                  <td className="p-3 text-slate-600">{r.session?.class?.name ?? "â€”"}</td>
                  <td className="p-3 text-slate-500">{r.session?.topic ?? "â€”"}</td>
                  <td className="p-3 text-center">
                    <span className={`text-[11px] px-2 py-1 rounded-lg border ${STATUS_STYLE[r.status]}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}