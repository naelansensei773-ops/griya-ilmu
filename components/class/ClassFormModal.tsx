"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ClassItem, ClassFormPayload, ClassType } from "@/lib/types/class";
import { createClass, updateClass } from "@/lib/services/classService";

type Props = {
  open: boolean;
  editing: ClassItem | null;
  teachers: { id: string; name: string }[];
  onClose: () => void;
  onSuccess: () => void;
};

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu", "Fleksibel"];

export default function ClassFormModal({ open, editing, teachers, onClose, onSuccess }: Props) {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [day, setDay] = useState("Senin");
  const [startTime, setStartTime] = useState("15:00");
  const [endTime, setEndTime] = useState("16:30");
  const [room, setRoom] = useState("");
  const [type, setType] = useState<ClassType>("reguler");
  const [price, setPrice] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [maxStudents, setMaxStudents] = useState("");
  const [duration, setDuration] = useState("90");
  const [subjects, setSubjects] = useState<
    { subject: string; teacher_id: string; sessions_per_week: number }[]
  >([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setSubject(editing.subject ?? "");
      setTeacherId(editing.teacher_id ?? "");
      setDay(editing.day_of_week ?? "Senin");
      setStartTime(editing.start_time ?? "15:00");
      setEndTime(editing.end_time ?? "16:30");
      setRoom(editing.room ?? "");
      setType(editing.type ?? "reguler");
      setPrice(String(editing.price ?? 0));
      setIsActive(editing.is_active ?? true);
      setMaxStudents(editing.max_students ? String(editing.max_students) : "");
      setDuration(String(editing.duration_minutes ?? 90));
      setSubjects(
        (editing.class_subjects ?? []).map((s) => ({
          subject: s.subject,
          teacher_id: s.teacher_id ?? "",
          sessions_per_week: s.sessions_per_week,
        })),
      );
    } else {
      setName("");
      setSubject("");
      setTeacherId("");
      setDay("Senin");
      setStartTime("15:00");
      setEndTime("16:30");
      setRoom("");
      setType("reguler");
      setPrice("0");
      setIsActive(true);
      setMaxStudents("");
      setDuration("90");
      setSubjects([]);
    }
  }, [editing, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast.error("Nama kelas wajib diisi");
    if (subjects.length > 0 && subjects.some((s) => !s.subject.trim()))
      return toast.error("Semua mapel bundle harus diisi");

    setSaving(true);
    try {
      const payload: ClassFormPayload = {
        name: name.trim(),
        subject: subjects.length > 0 ? null : subject.trim() || null,
        teacher_id: teacherId || null,
        day_of_week: day,
        start_time: startTime,
        end_time: endTime,
        room: room.trim() || null,
        type,
        price: Number(price) || 0,
        is_active: isActive,
        max_students: maxStudents ? Number(maxStudents) : null,
        duration_minutes: Number(duration) || 90,
        subjects: subjects.map((s) => ({
          subject: s.subject.trim(),
          teacher_id: s.teacher_id || null,
          sessions_per_week: s.sessions_per_week,
        })),
      };
      if (editing) {
        await updateClass(editing.id, payload);
        toast.success("Kelas diperbarui");
      } else {
        await createClass(payload);
        toast.success("Kelas ditambahkan");
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    } finally {
      setSaving(false);
    }
  }

  const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="glass rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-800">
                {editing ? "Edit Kelas" : "Tambah Kelas"}
              </h2>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Nama Kelas</label>
                <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Matematika SMP Reguler A" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Tipe</label>
                  <select className={input} value={type} onChange={(e) => setType(e.target.value as ClassType)}>
                    <option value="reguler">Reguler</option>
                    <option value="private">Private</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Harga (Rp)</label>
                  <input type="number" min="0" step="1000" className={input} value={price} onChange={(e) => setPrice(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Hari</label>
                  <select className={input} value={day} onChange={(e) => setDay(e.target.value)}>
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Ruangan</label>
                  <input className={input} value={room} onChange={(e) => setRoom(e.target.value)} placeholder="Ruang 1" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Mulai</label>
                  <input type="time" className={input} value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Selesai</label>
                  <input type="time" className={input} value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Durasi (mnt)</label>
                  <input type="number" min="30" step="15" className={input} value={duration} onChange={(e) => setDuration(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Guru (single)</label>
                  <select className={input} value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                    <option value="">â€” Pilih guru â€”</option>
                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Maks. Siswa</label>
                  <input type="number" min="1" className={input} value={maxStudents} onChange={(e) => setMaxStudents(e.target.value)} placeholder="Kosongkan jika tak terbatas" />
                </div>
              </div>

              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Mapel (single-subject)</label>
                <input className={input} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Matematika (kosongkan jika pakai bundle)" disabled={subjects.length > 0} />
              </div>

              <div className="border-t border-slate-200/60 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs text-indigo-600 uppercase tracking-wider">Mapel Bundle (opsional)</label>
                  <button type="button" onClick={() => setSubjects((s) => [...s, { subject: "", teacher_id: "", sessions_per_week: 1 }])} className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center gap-1">
                    <Plus size={14} /> Tambah
                  </button>
                </div>
                {subjects.length === 0 && (
                  <p className="text-xs text-slate-500">Kosong = kelas single-subject. Isi untuk paket multi-mapel.</p>
                )}
                {subjects.map((s, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 mb-2">
                    <input className={input + " col-span-5"} placeholder="Mapel" value={s.subject} onChange={(e) => setSubjects((arr) => arr.map((x, j) => j === i ? { ...x, subject: e.target.value } : x))} />
                    <select className={input + " col-span-4"} value={s.teacher_id} onChange={(e) => setSubjects((arr) => arr.map((x, j) => j === i ? { ...x, teacher_id: e.target.value } : x))}>
                      <option value="">â€” Guru â€”</option>
                      {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <input type="number" min="1" className={input + " col-span-2"} value={s.sessions_per_week} onChange={(e) => setSubjects((arr) => arr.map((x, j) => j === i ? { ...x, sessions_per_week: Number(e.target.value) || 1 } : x))} />
                    <button type="button" onClick={() => setSubjects((arr) => arr.filter((_, j) => j !== i))} className="col-span-1 text-rose-600 hover:text-rose-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded" />
                Aktifkan kelas (muncul di form pendaftaran publik)
              </label>

              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="flex-1 px-5 py-2.5 rounded-xl btn-primary text-sm">
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
                <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}