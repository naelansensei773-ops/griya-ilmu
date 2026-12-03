"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronRight, Loader2, BookOpen, Clock, Users } from "lucide-react";
import type { Program, ClassItem } from "@/lib/types/program";
import { getPrograms } from "@/lib/services/programService";
import { getClasses } from "@/lib/services/classService";
import { submitRegistration } from "@/lib/services/registrationService";
import { formatRupiah } from "@/lib/utils/format";

type Step = "program" | "kelas" | "data" | "done";

export default function RegistrationForm() {
  const [step, setStep] = useState<Step>("program");
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
  
  // Data Diri
  const [studentName, setStudentName] = useState("");
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch Programs
  useEffect(() => {
    getPrograms(true).then(setPrograms).catch((err) => toast.error("Gagal memuat program: " + err.message));
  }, []);

  // Fetch Classes when Program selected
  useEffect(() => {
    if (selectedProgram) {
      setLoading(true);
      getClasses({ programId: selectedProgram.id, status: "dibuka" })
        .then(setClasses)
        .catch((err) => toast.error("Gagal memuat kelas: " + err.message))
        .finally(() => setLoading(false));
    }
  }, [selectedProgram]);

  async function handleSubmit() {
    if (!studentName.trim()) return toast.error("Nama anak wajib diisi");
    if (!parentName.trim()) return toast.error("Nama orang tua wajib diisi");
    if (!phone.trim()) return toast.error("Nomor WA wajib diisi");
    if (!selectedClass) return toast.error("Pilih kelas terlebih dahulu");

    setSubmitting(true);
    try {
      await submitRegistration({
        student_name: studentName.trim(),
        parent_name: parentName.trim(),
        phone: phone.trim(),
        class_id: selectedClass.id,
        notes: notes.trim() || null,
      });
      setStep("done");
    } catch (err: any) {
      toast.error("Gagal kirim: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const input = "w-full px-4 py-3 rounded-2xl clay-input text-sm";

  if (step === "done") {
    return (
      <div className="clay-strong rounded-[2rem] p-8 text-center max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
          <Check className="text-emerald-600" size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Pendaftaran Terkirim!</h2>
        <p className="text-sm text-slate-600 mb-4">
          Terima kasih. Tim admin akan menghubungi Anda via WhatsApp untuk konfirmasi jadwal.
        </p>
        <button onClick={() => window.location.reload()} className="px-5 py-2.5 rounded-xl btn-glass text-sm">
          Kembali ke Awal
        </button>
      </div>
    );
  }

  return (
    <div className="clay-strong rounded-[2rem] p-6 max-w-2xl mx-auto">
      {/* STEP 1: PROGRAM */}
      {step === "program" && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-800 mb-2">1. Pilih Program</h3>
          {programs.map((p) => (
            <button
              key={p.id}
              onClick={() => { setSelectedProgram(p); setStep("kelas"); }}
              className="w-full text-left p-4 rounded-2xl clay-input hover:border-indigo-300 transition flex items-center justify-between"
            >
              <div>
                <p className="font-bold text-slate-800">{p.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{p.description}</p>
              </div>
              <ChevronRight size={18} className="text-indigo-500" />
            </button>
          ))}
        </div>
      )}

      {/* STEP 2: KELAS */}
      {step === "kelas" && (
        <div>
          <h3 className="text-sm font-bold text-slate-800 mb-2">2. Pilih Kelas ({selectedProgram?.name})</h3>
          {loading ? (
            <div className="text-center py-8 text-slate-500"><Loader2 className="animate-spin inline" /> Memuat...</div>
          ) : classes.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">Belum ada kelas yang dibuka untuk program ini.</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {classes.map((c) => {
                const days = c.class_days?.map((cd) => cd.days?.name).filter(Boolean).join(", ") ?? "Fleksibel";
                return (
                  <label
                    key={c.id}
                    className={`flex items-start gap-3 p-4 rounded-2xl cursor-pointer border transition ${
                      selectedClass?.id === c.id ? "bg-indigo-50 border-indigo-300" : "clay-input border-transparent"
                    }`}
                  >
                    <input type="radio" checked={selectedClass?.id === c.id} onChange={() => setSelectedClass(c)} className="mt-1" />
                    <div className="flex-1">
                      <p className="font-bold text-slate-800">{c.name}</p>
                      <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-600">
                        <span className="flex items-center gap-1"><BookOpen size={12} /> {c.mapel} ({c.jenjang} {c.tingkat})</span>
                        <span className="flex items-center gap-1"><Clock size={12} /> {days} • {c.duration_minutes} mnt</span>
                        <span className="flex items-center gap-1"><Users size={12} /> Maks {c.capacity_max} siswa</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600">{formatRupiah(c.price)}</p>
                      <p className="text-[10px] text-slate-500">{c.billing_mode === "paket_sesi" ? `${c.session_count} Sesi` : "Per Program"}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button onClick={() => setStep("program")} className="px-4 py-2.5 rounded-xl btn-glass text-sm">Kembali</button>
            <button
              onClick={() => setStep("data")}
              disabled={!selectedClass}
              className="flex-1 px-4 py-2.5 rounded-xl btn-primary text-sm disabled:opacity-40"
            >
              Lanjut Isi Data
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: DATA DIRI */}
      {step === "data" && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-800 mb-2">3. Data Pendaftar</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Nama Anak</label>
              <input className={input} value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Nama lengkap" />
            </div>
            <div>
              <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Nama Orang Tua</label>
              <input className={input} value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="Nama lengkap" />
            </div>
          </div>
          <div>
            <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Nomor WA</label>
            <input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08123456789" />
          </div>
          <div>
            <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Catatan (opsional)</label>
            <input className={input} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Kebutuhan khusus, dll" />
          </div>

          <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-800 space-y-1">
            <p><strong>Program:</strong> {selectedProgram?.name}</p>
            <p><strong>Kelas:</strong> {selectedClass?.name}</p>
            <p><strong>Biaya:</strong> {formatRupiah(selectedClass?.price ?? 0)}</p>
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={() => setStep("kelas")} className="px-4 py-2.5 rounded-xl btn-glass text-sm">Kembali</button>
            <button onClick={handleSubmit} disabled={submitting} className="flex-1 px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center justify-center gap-2">
              {submitting ? <><Loader2 size={14} className="animate-spin" /> Mengirim...</> : "Kirim Pendaftaran"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}