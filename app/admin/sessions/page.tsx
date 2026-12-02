"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  CalendarCheck, Plus, Search, Trash2, ClipboardCheck, X, RefreshCw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils/format";

type SessionRow = {
  id: string;
  class_id: string;
  date: string;
  topic: string | null;
  notes: string | null;
  created_at: string;
  class: { id: string; name: string; subject: string | null } | null;
  hadir_count: number;
  total_attendance: number;
};

type ClassOption = { id: string; name: string };

export default function SesiAbsensiPage() {
  const [rows, setRows] = useState<SessionRow[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<string>("");
  const [monthFilter, setMonthFilter] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [showForm, setShowForm] = useState(false);
  const [formClass, setFormClass] = useState("");
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formTopic, setFormTopic] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const supabase = createClient();
      // 1. Daftar kelas
      const { data: cls } = await supabase
        .from("classes")
        .select("id, name")
        .order("name");
      setClasses(cls ?? []);

      // 2. Daftar sesi + kelas
      const { data: ses, error } = await supabase
        .from("sessions")
        .select("id, class_id, date, topic, notes, created_at, class:classes(id, name, subject)")
        .order("date", { ascending: false });
      if (error) throw error;

      // 3. Hitung jumlah absensi per sesi
      const ids = (ses ?? []).map((s: any) => s.id);
      let counts: Record<string, { hadir: number; total: number }> = {};
      if (ids.length > 0) {
        const { data: att } = await supabase
          .from("attendance")
          .select("session_id, status")
          .in("session_id", ids);
        for (const a of (att ?? []) as any[]) {
          if (!counts[a.session_id]) counts[a.session_id] = { hadir: 0, total: 0 };
          counts[a.session_id].total++;
          if (a.status === "hadir") counts[a.session_id].hadir++;
        }
      }

      setRows(
        ((ses ?? []) as any[]).map((s) => ({
          ...s,
          hadir_count: counts[s.id]?.hadir ?? 0,
          total_attendance: counts[s.id]?.total ?? 0,
        })),
      );
    } catch (err: any) {
      toast.error("Gagal memuat: " + (err.message ?? "unknown"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    let r = rows;
    if (classFilter) r = r.filter((x) => x.class_id === classFilter);
    if (monthFilter) r = r.filter((x) => x.date.startsWith(monthFilter));
    if (search.trim()) {
      const s = search.toLowerCase();
      r = r.filter(
        (x) =>
          (x.class?.name ?? "").toLowerCase().includes(s) ||
          (x.topic ?? "").toLowerCase().includes(s),
      );
    }
    return r;
  }, [rows, classFilter, monthFilter, search]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!formClass) return toast.error("Pilih kelas");
    if (!formDate) return toast.error("Tanggal wajib diisi");
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("sessions").insert({
        class_id: formClass,
        date: formDate,
        topic: formTopic.trim() || null,
        notes: formNotes.trim() || null,
      });
      if (error) throw error;
      toast.success("Sesi dibuat");
      setShowForm(false);
      setFormClass("");
      setFormDate(new Date().toISOString().slice(0, 10));
      setFormTopic("");
      setFormNotes("");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row: SessionRow) {
    if (!confirm(`Hapus sesi "${row.class?.name ?? "â€”"}" tanggal ${formatDate(row.date)}? Absensi terkait akan ikut terhapus.`)) return;
    try {
      const supabase = createClient();
      const { error } = await supabase.from("sessions").delete().eq("id", row.id);
      if (error) throw error;
      toast.success("Sesi dihapus");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    }
  }

  const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

  return (
    <div className="p-6">
      <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Sesi & Absensi</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daftar semua sesi pertemuan lintas kelas â€” input absensi per pertemuan
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="px-3 py-2 rounded-xl btn-glass text-sm flex items-center gap-1.5">
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="px-4 py-2 rounded-xl btn-primary text-sm flex items-center gap-1.5"
          >
            {showForm ? <X size={14} /> : <Plus size={16} />}
            {showForm ? "Batal" : "Sesi Baru"}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass rounded-2xl p-5 mb-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-800">Buat Sesi Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Kelas</label>
              <select className={input} value={formClass} onChange={(e) => setFormClass(e.target.value)}>
                <option value="">â€” Pilih kelas â€”</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Tanggal</label>
              <input type="date" className={input} value={formDate} onChange={(e) => setFormDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Topik</label>
            <input className={input} value={formTopic} onChange={(e) => setFormTopic(e.target.value)} placeholder="Contoh: Persamaan Linear" />
          </div>
          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Catatan (opsional)</label>
            <input className={input} value={formNotes} onChange={(e) => setFormNotes(e.target.value)} placeholder="Catatan tambahan" />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl btn-primary text-sm">
              {saving ? "Menyimpan..." : "Simpan Sesi"}
            </button>
          </div>
        </form>
      )}

      <div className="glass rounded-2xl p-4 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Kelas</label>
          <select className={input} value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
            <option value="">Semua kelas</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Bulan</label>
          <input type="month" className={input} value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Cari</label>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className={input + " pl-9"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kelas / topik..."
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Memuat sesi...</div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-slate-500">
          <CalendarCheck size={36} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">
            {rows.length === 0
              ? "Belum ada sesi. Klik 'Sesi Baru' untuk memulai."
              : "Tidak ada sesi yang cocok dengan filter."}
          </p>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100/60 text-xs text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="text-left p-3">Tanggal</th>
                <th className="text-left p-3">Kelas</th>
                <th className="text-left p-3">Topik</th>
                <th className="text-center p-3">Kehadiran</th>
                <th className="text-right p-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const sudahDiisi = row.total_attendance > 0;
                return (
                  <tr key={row.id} className="border-t border-slate-200/40 hover:bg-slate-50">
                    <td className="p-3 text-slate-600 whitespace-nowrap">
                      {formatDate(row.date)}
                    </td>
                    <td className="p-3 text-slate-800 font-medium">
                      {row.class?.name ?? "â€”"}
                    </td>
                    <td className="p-3 text-slate-500">
                      {row.topic ?? "â€”"}
                    </td>
                    <td className="p-3 text-center">
                      {sudahDiisi ? (
                        <span className="text-xs px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          {row.hadir_count} / {row.total_attendance} hadir
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-1 rounded-lg bg-amber-500/15 text-amber-600 border border-amber-500/30">
                          Belum diisi
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1.5">
                        <Link
                          href={`/admin/sessions/${row.id}`}
                          className="text-xs px-3 py-1.5 rounded-lg bg-blue-500/15 text-indigo-600 hover:bg-blue-500/25 border border-blue-500/30 flex items-center gap-1 font-medium"
                        >
                          <ClipboardCheck size={12} /> Isi Absensi
                        </Link>
                        <button
                          onClick={() => handleDelete(row)}
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border border-rose-500/30"
                          title="Hapus sesi"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}