"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Edit3, BookOpen, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
type Teacher = { id: string; name: string };
type ClassRow = {
  id: string;
  name: string;
  subject: string | null;
  teacher_id: string | null;
  day_of_week: string | null;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  created_at: string;
};

const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

export default function ClassesPage() {
  const supabase = createClient();
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [day, setDay] = useState("Senin");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [room, setRoom] = useState("");

  async function loadData() {
    setLoading(true);
    const [classesRes, teachersRes] = await Promise.all([
      supabase.from("classes").select("*").order("created_at", { ascending: false }),
      supabase.from("teachers").select("id, name").order("name"),
    ]);
    if (classesRes.error) setError(classesRes.error.message);
    else setClasses(classesRes.data ?? []);
    if (teachersRes.data) setTeachers(teachersRes.data);
    setLoading(false);
  }

  const teacherMap = useMemo(() => {
    const map = new Map<string, string>();
    teachers.forEach((t) => map.set(t.id, t.name));
    return map;
  }, [teachers]);

  const sortedClasses = useMemo(() => {
    return [...classes].sort((a, b) => {
      const da = a.day_of_week ? DAYS.indexOf(a.day_of_week) : 999;
      const db = b.day_of_week ? DAYS.indexOf(b.day_of_week) : 999;
      if (da !== db) return da - db;
      return (a.start_time ?? "").localeCompare(b.start_time ?? "");
    });
  }, [classes]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setSubject("");
    setTeacherId("");
    setDay("Senin");
    setStartTime("");
    setEndTime("");
    setRoom("");
    setError("");
  }

  function startEdit(c: ClassRow) {
    setEditingId(c.id);
    setName(c.name);
    setSubject(c.subject ?? "");
    setTeacherId(c.teacher_id ?? "");
    setDay(c.day_of_week ?? "Senin");
    setStartTime(c.start_time ? c.start_time.slice(0, 5) : "");
    setEndTime(c.end_time ? c.end_time.slice(0, 5) : "");
    setRoom(c.room ?? "");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Nama kelas wajib diisi.");
      return;
    }
    if (startTime && endTime && startTime >= endTime) {
      setError("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      name: name.trim(),
      subject: subject.trim() || null,
      teacher_id: teacherId || null,
      day_of_week: day || null,
      start_time: startTime ? `${startTime}:00` : null,
      end_time: endTime ? `${endTime}:00` : null,
      room: room.trim() || null,
    };
    const { error } = editingId
      ? await supabase.from("classes").update(payload).eq("id", editingId)
      : await supabase.from("classes").insert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success(editingId ? "Kelas diperbarui" : "Kelas ditambahkan");
    resetForm();
    loadData();
  }

  async function handleDelete(id: string, nama: string) {
    if (
      !confirm(
        `Hapus kelas "${nama}"? Sesi & absensi terkait juga akan terhapus.`
      )
    )
      return;
    const { error } = await supabase.from("classes").delete().eq("id", id);
    if (error) {
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success("Kelas dihapus");
    loadData();
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function fmtTime(t: string | null) {
    if (!t) return "-";
    return t.slice(0, 5).replace(":", ".");
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">
          Data Kelas & Jadwal
        </h1>
        <p className="text-slate-400 text-sm">
          {classes.length} kelas terdaftar
        </p>
      </div>

      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4 text-white flex items-center gap-2">
          {editingId ? (
            <>
              <Edit3 size={18} className="text-blue-400" /> Edit Kelas
            </>
          ) : (
            <>
              <Plus size={18} className="text-blue-400" /> Tambah Kelas Baru
            </>
          )}
        </h2>

        {teachers.length === 0 && (
          <div className="mb-4 text-sm text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3">
            Belum ada pengajar.{" "}
            <Link href="/admin/teachers" className="font-semibold underline">
              Tambah pengajar dulu
            </Link>{" "}
            sebelum membuat kelas.
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <input
            className={input}
            placeholder="Nama kelas * (contoh: Kelas 5A Matematika)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className={input}
            placeholder="Mata pelajaran"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <select
            className={input}
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
          >
            <option value="">— Pilih pengajar —</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            className={input}
            value={day}
            onChange={(e) => setDay(e.target.value)}
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-400 whitespace-nowrap">
              Mulai
            </label>
            <input
              type="time"
              className={`${input} flex-1`}
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-400 whitespace-nowrap">
              Selesai
            </label>
            <input
              type="time"
              className={`${input} flex-1`}
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
          <input
            className={`${input} sm:col-span-2`}
            placeholder="Ruang (contoh: Ruang 1)"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
          />
          {error && (
            <div className="sm:col-span-2 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
              {error}
            </div>
          )}
          <div className="sm:col-span-2 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl btn-primary text-sm"
            >
              {saving
                ? "Menyimpan..."
                : editingId
                ? "Simpan Perubahan"
                : "Tambah Kelas"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl btn-glass text-sm"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] glass-table">
            <thead>
              <tr>
                <th className="p-4 text-left">Kelas</th>
                <th className="p-4 text-left">Pengajar</th>
                <th className="p-4 text-left">Hari</th>
                <th className="p-4 text-left">Jam</th>
                <th className="p-4 text-left">Ruang</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500 text-sm">
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading && sortedClasses.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">
                    <BookOpen size={32} className="mx-auto mb-2 text-slate-600" />
                    Belum ada kelas.
                  </td>
                </tr>
              )}
              {!loading &&
                sortedClasses.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4">
                      <div className="text-sm font-medium text-white">
                        {c.name}
                      </div>
                      {c.subject && (
                        <div className="text-xs text-slate-500">{c.subject}</div>
                      )}
                    </td>
                    <td className="p-4 text-sm text-slate-400">
                      {c.teacher_id ? teacherMap.get(c.teacher_id) ?? "-" : "-"}
                    </td>
                    <td className="p-4 text-sm text-slate-400">
                      {c.day_of_week || "-"}
                    </td>
                    <td className="p-4 text-sm text-slate-400 whitespace-nowrap">
                      {c.start_time && c.end_time
                        ? `${fmtTime(c.start_time)} – ${fmtTime(c.end_time)}`
                        : "-"}
                    </td>
                    <td className="p-4 text-sm text-slate-400">
                      {c.room || "-"}
                    </td>
                    <td className="p-4 text-sm text-right whitespace-nowrap">
                      <Link
                        href={`/admin/classes/${c.id}`}
                        className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium mr-3 transition-colors"
                      >
                        Kelola <ArrowRight size={12} />
                      </Link>
                      <button
                        onClick={() => startEdit(c)}
                        className="text-blue-400 hover:text-blue-300 font-medium mr-3 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(c.id, c.name)}
                        className="text-red-400 hover:text-red-300 font-medium transition-colors"
                      >
                        Hapus
                      </button>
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