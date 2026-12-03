"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { toast } from "sonner";
import type { ClassItem, ClassPayload, BillingType, ScheduleType, ClassStatus, Intensity, ReportFrequency, Program, Day } from "@/lib/types/program";
import { createClass, updateClass } from "@/lib/services/classService";

type Props = {
  open: boolean;
  editing: ClassItem | null;
  programs: Program[];
  days: Day[];
  onClose: () => void;
  onSuccess: () => void;
};

export default function ClassFormModal({ open, editing, programs, days, onClose, onSuccess }: Props) {
  const [name, setName] = useState("");
  const [programId, setProgramId] = useState("");
  const [jenjang, setJenjang] = useState<"TK" | "SD" | "SMP" | "SMA">("SD");
  const [tingkat, setTingkat] = useState("");
  const [mapel, setMapel] = useState("");
  const [scheduleType, setScheduleType] = useState<ScheduleType>("hari_tertentu");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [capacityMin, setCapacityMin] = useState("1");
  const [capacityMax, setCapacityMax] = useState("8");
  const [duration, setDuration] = useState("90");
  const [billingMode, setBillingMode] = useState<BillingType>("paket_sesi");
  const [sessionCount, setSessionCount] = useState("10");
  const [price, setPrice] = useState("0");
  const [intensity, setIntensity] = useState<Intensity | "">("");
  const [reportFreq, setReportFreq] = useState<ReportFrequency | "">("");
  const [canChangeTutor, setCanChangeTutor] = useState(false);
  const [status, setStatus] = useState<ClassStatus>("draft");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setProgramId(editing.program_id);
      setJenjang(editing.jenjang ?? "SD");
      setTingkat(editing.tingkat ?? "");
      setMapel(editing.mapel ?? "");
      setScheduleType(editing.schedule_type);
      setSelectedDays(editing.class_days?.map((cd) => cd.day_id) ?? []);
      setCapacityMin(String(editing.capacity_min ?? 1));
      setCapacityMax(String(editing.capacity_max ?? 8));
      setDuration(String(editing.duration_minutes ?? 90));
      setBillingMode(editing.billing_mode);
      setSessionCount(editing.session_count?.toString() ?? "10");
      setPrice(String(editing.price ?? 0));
      setIntensity(editing.intensity ?? "");
      setReportFreq(editing.report_frequency ?? "");
      setCanChangeTutor(editing.can_change_tutor);
      setStatus(editing.status);
    } else {
      setName("");
      setProgramId(programs[0]?.id ?? "");
      setJenjang("SD");
      setTingkat("");
      setMapel("");
      setScheduleType("hari_tertentu");
      setSelectedDays([]);
      setCapacityMin("1");
      setCapacityMax("8");
      setDuration("90");
      setBillingMode("paket_sesi");
      setSessionCount("10");
      setPrice("0");
      setIntensity("reguler");
      setReportFreq("bulanan");
      setCanChangeTutor(false);
      setStatus("draft");
    }
  }, [editing, open, programs]);

  function toggleDay(id: number) {
    setSelectedDays((prev) => prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast.error("Nama kelas wajib diisi");
    if (!programId) return toast.error("Program wajib dipilih");
    if (scheduleType === "hari_tertentu" && selectedDays.length === 0) return toast.error("Pilih minimal 1 hari");

    setSaving(true);
    try {
      const payload: ClassPayload = {
        name: name.trim(),
        program_id: programId,
        jenjang,
        tingkat: tingkat.trim() || null,
        mapel: mapel.trim() || null,
        schedule_type: scheduleType,
        capacity_min: Number(capacityMin) || 1,
        capacity_max: Number(capacityMax) || 8,
        duration_minutes: Number(duration) || 90,
        billing_mode: billingMode,
        session_count: billingMode === "paket_sesi" ? Number(sessionCount) : null,
        price: Number(price) || 0,
        intensity: intensity || null,
        report_frequency: reportFreq || null,
        can_change_tutor: canChangeTutor,
        status,
        days: scheduleType === "hari_tertentu" ? selectedDays : [],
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
      toast.error("Gagal: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  const input = "w-full px-4 py-2.5 rounded-xl clay-input text-sm";

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="clay-strong rounded-[2rem] w-full max-w-3xl p-6 max-h-[90vh] overflow-y-auto" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800">{editing ? "Edit Kelas" : "Tambah Kelas"}</h2>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Nama Kelas</label>
                  <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Reguler SD5 Matematika" />
                </div>
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Program</label>
                  <select className={input} value={programId} onChange={(e) => setProgramId(e.target.value)}>
                    {programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Jenjang</label>
                  <select className={input} value={jenjang} onChange={(e) => setJenjang(e.target.value as any)}>
                    <option value="TK">TK</option><option value="SD">SD</option><option value="SMP">SMP</option><option value="SMA">SMA</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Tingkat</label>
                  <input className={input} value={tingkat} onChange={(e) => setTingkat(e.target.value)} placeholder="5 / 8 / 11" />
                </div>
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Mapel</label>
                  <input className={input} value={mapel} onChange={(e) => setMapel(e.target.value)} placeholder="Matematika" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Tipe Jadwal</label>
                  <select className={input} value={scheduleType} onChange={(e) => setScheduleType(e.target.value as ScheduleType)}>
                    <option value="hari_tertentu">Hari Tertentu (Reguler)</option>
                    <option value="fleksibel">Fleksibel (Privat/Semi)</option>
                    <option value="per_program">Per Program (Khusus)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Durasi (menit)</label>
                  <input type="number" className={input} value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="90" />
                </div>
              </div>

              {scheduleType === "hari_tertentu" && (
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Pilih Hari</label>
                  <div className="flex flex-wrap gap-2">
                    {days.map((d) => (
                      <button key={d.id} type="button" onClick={() => toggleDay(d.id)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${selectedDays.includes(d.id) ? "bg-indigo-500 text-white border-indigo-500" : "clay-input text-slate-600 border-transparent"}`}>
                        {d.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Kapasitas Min (Info)</label>
                  <input type="number" className={input} value={capacityMin} onChange={(e) => setCapacityMin(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Kapasitas Max (Info)</label>
                  <input type="number" className={input} value={capacityMax} onChange={(e) => setCapacityMax(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Mode Tagihan</label>
                  <select className={input} value={billingMode} onChange={(e) => setBillingMode(e.target.value as BillingType)}>
                    <option value="paket_sesi">Paket Sesi</option>
                    <option value="per_program">Per Program</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Harga (Rp)</label>
                  <input type="number" className={input} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="500000" />
                </div>
              </div>

              {billingMode === "paket_sesi" && (
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Jumlah Sesi</label>
                  <input type="number" className={input} value={sessionCount} onChange={(e) => setSessionCount(e.target.value)} placeholder="10" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Intensitas</label>
                  <select className={input} value={intensity} onChange={(e) => setIntensity(e.target.value as any)}>
                    <option value="">— Pilih —</option>
                    <option value="reguler">Reguler</option>
                    <option value="intensif">Intensif</option>
                    <option value="karantina">Karantina</option>
                    <option value="persiapan_ujian">Persiapan Ujian</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Laporan</label>
                  <select className={input} value={reportFreq} onChange={(e) => setReportFreq(e.target.value as any)}>
                    <option value="">— Pilih —</option>
                    <option value="harian">Harian</option>
                    <option value="mingguan">Mingguan</option>
                    <option value="bulanan">Bulanan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Status Kelas</label>
                  <select className={input} value={status} onChange={(e) => setStatus(e.target.value as ClassStatus)}>
                    <option value="draft">Draft</option>
                    <option value="dibuka">Dibuka</option>
                    <option value="ditutup">Ditutup</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700 mt-6">
                  <input type="checkbox" checked={canChangeTutor} onChange={(e) => setCanChangeTutor(e.target.checked)} className="rounded" />
                  Bisa ganti tutor (khusus privat)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl btn-primary text-sm">{saving ? "Menyimpan..." : "Simpan Kelas"}</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}