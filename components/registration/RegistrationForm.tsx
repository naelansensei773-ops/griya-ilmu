"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import type { ClassItem, ClassType, RegistrationFormPayload } from "@/lib/types/class";
import { getClasses } from "@/lib/services/classService";
import { submitRegistration } from "@/lib/services/registrationService";
import { formatRupiah } from "@/lib/utils/format";

const GRADE_LEVELS = ["SD", "SMP", "SMA"];
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

type Step = "tipe" | "jenjang" | "kelas" | "preferensi" | "data" | "done";

export default function RegistrationForm() {
  const [step, setStep] = useState<Step>("tipe");
  const [registrationType, setRegistrationType] = useState<ClassType>("reguler");
  const [gradeLevel, setGradeLevel] = useState("");
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [preferredDays, setPreferredDays] = useState<string[]>([]);
  const [preferredTime, setPreferredTime] = useState("");
  const [studentName, setStudentName] = useState("");
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (step !== "kelas") return;
    setLoading(true);
    getClasses({ type: registrationType, onlyActive: true, gradeLevel })
      .then(setClasses)
      .catch((err) => toast.error("Gagal memuat kelas: " + err.message))
      .finally(() => setLoading(false));
  }, [step, registrationType, gradeLevel]);

  const selectedClasses = useMemo(
    () => classes.filter((c) => selectedClassIds.includes(c.id)),
    [classes, selectedClassIds],
  );
  const totalPrice = useMemo(
    () => selectedClasses.reduce((sum, c) => sum + (c.price ?? 0), 0),
    [selectedClasses],
  );

  function toggleClass(id: string) {
    setSelectedClassIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleDay(d: string) {
    setPreferredDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
    );
  }

  async function handleSubmit() {
    if (!studentName.trim()) return toast.error("Nama anak wajib diisi");
    if (!parentName.trim()) return toast.error("Nama orang tua wajib diisi");
    if (!phone.trim()) return toast.error("Nomor WA wajib diisi");
    if (selectedClassIds.length === 0) return toast.error("Pilih minimal 1 kelas");

    setSubmitting(true);
    try {
      const payload: RegistrationFormPayload = {
        student_name: studentName.trim(),
        grade_level: gradeLevel,
        parent_name: parentName.trim(),
        phone: phone.trim(),
        address: address.trim() || null,
        notes: notes.trim() || null,
        registration_type: registrationType,
        preferred_days: preferredDays.length ? preferredDays : null,
        preferred_time: preferredTime || null,
        classes: selectedClassIds.map((id) => ({ class_id: id })),
      };
      await submitRegistration(payload);
      setStep("done");
    } catch (err: any) {
      toast.error("Gagal kirim: " + (err.message ?? "unknown"));
    } finally {
      setSubmitting(false);
    }
  }

  const input = "w-full px-4 py-3 rounded-xl clay-input text-sm";

  // ---------- STEP RENDER ----------
  if (step === "done") {
    return (
      <div className="clay rounded-2xl p-8 text-center max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
          <Check className="text-emerald-600" size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Pendaftaran Terkirim!</h2>
        <p className="text-sm text-slate-500 mb-4">
          Terima kasih. Admin akan menghubungi Anda via WhatsApp untuk konfirmasi jadwal.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-xl btn-glass text-sm"
        >
          Daftar Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="clay rounded-2xl p-6 max-w-2xl mx-auto">
      <StepHeader step={step} />

      {/* STEP 1: TIPE */}
      {step === "tipe" && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-800 mb-2">Pilih Tipe Kelas</h3>
          {(["reguler", "private"] as ClassType[]).map((t) => (
            <button
              key={t}
              onClick={() => { setRegistrationType(t); setStep("jenjang"); }}
              className="w-full text-left p-4 rounded-xl clay-input hover:border-blue-500/40 transition flex items-center justify-between"
            >
              <div>
                <p className="font-semibold text-slate-800 capitalize">{t}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t === "reguler" ? "Belajar berkelompok, jadwal tetap" : "1-on-1, jadwal fleksibel"}
                </p>
              </div>
              <ChevronRight size={18} className="text-indigo-500" />
            </button>
          ))}
        </div>
      )}

      {/* STEP 2: JENJANG */}
      {step === "jenjang" && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-800 mb-2">Pilih Jenjang</h3>
          {GRADE_LEVELS.map((g) => (
            <button
              key={g}
              onClick={() => { setGradeLevel(g); setSelectedClassIds([]); setStep("kelas"); }}
              className="w-full text-left p-4 rounded-xl clay-input hover:border-blue-500/40 transition flex items-center justify-between"
            >
              <span className="font-semibold text-slate-800">{g}</span>
              <ChevronRight size={18} className="text-indigo-500" />
            </button>
          ))}
        </div>
      )}

      {/* STEP 3: KELAS */}
      {step === "kelas" && (
        <div>
          <h3 className="text-sm font-semibold text-slate-800 mb-2">Pilih Kelas (bisa lebih dari 1)</h3>
          {loading ? (
            <div className="text-center py-8 text-slate-500"><Loader2 className="animate-spin inline" /> Memuat...</div>
          ) : classes.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Belum ada kelas aktif untuk {gradeLevel} {registrationType}. Hubungi admin.
            </p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {classes.map((c) => {
                const checked = selectedClassIds.includes(c.id);
                const isBundle = (c.class_subjects?.length ?? 0) > 0;
                const subjLabel = isBundle
                  ? c.class_subjects!.map((s) => s.subject).join(" + ")
                  : c.subject ?? "Ã¢â‚¬â€";
                return (
                  <label
                    key={c.id}
                    className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer border transition ${
                      checked ? "bg-blue-500/10 border-blue-500/40" : "clay-input border-transparent"
                    }`}
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggleClass(c.id)} className="mt-1 rounded" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{c.name}</p>
                      <p className="text-xs text-indigo-600">{subjLabel}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {c.day_of_week} Ã¢â‚¬Â¢ {c.start_time?.slice(0, 5)}Ã¢â‚¬â€œ{c.end_time?.slice(0, 5)} Ã¢â‚¬Â¢ {c.room ?? "Ã¢â‚¬â€"}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-emerald-600 whitespace-nowrap">{formatRupiah(c.price)}</p>
                  </label>
                );
              })}
            </div>
          )}

          {selectedClassIds.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm">
              <span className="text-emerald-300">Total: {formatRupiah(totalPrice)} / bulan</span>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button onClick={() => setStep("jenjang")} className="px-4 py-2.5 rounded-xl btn-glass text-sm">Kembali</button>
            <button
              onClick={() => setStep("preferensi")}
              disabled={selectedClassIds.length === 0}
              className="flex-1 px-4 py-2.5 rounded-xl btn-primary text-sm disabled:opacity-40"
            >
              Lanjut
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PREFERENSI */}
      {step === "preferensi" && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-800 mb-2">Preferensi Jadwal (opsional)</h3>
          <div>
            <p className="text-xs text-indigo-600 mb-2 uppercase tracking-wider">Hari yang diinginkan</p>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button
                  key={d} type="button" onClick={() => toggleDay(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                    preferredDays.includes(d)
                      ? "bg-blue-500/20 border-blue-500/40 text-indigo-600"
                      : "clay-input border-transparent text-slate-500"
                  }`}
                >{d}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Jam favorit</label>
            <select className={input} value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)}>
              <option value="">Ã¢â‚¬â€ Fleksibel Ã¢â‚¬â€</option>
              <option value="pagi">Pagi (08:00Ã¢â‚¬â€œ11:00)</option>
              <option value="siang">Siang (13:00Ã¢â‚¬â€œ15:00)</option>
              <option value="sore">Sore (15:00Ã¢â‚¬â€œ18:00)</option>
              <option value="malam">Malam (18:00Ã¢â‚¬â€œ20:00)</option>
            </select>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setStep("kelas")} className="px-4 py-2.5 rounded-xl btn-glass text-sm">Kembali</button>
            <button onClick={() => setStep("data")} className="flex-1 px-4 py-2.5 rounded-xl btn-primary text-sm">Lanjut</button>
          </div>
        </div>
      )}

      {/* STEP 5: DATA */}
      {step === "data" && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-800 mb-2">Data Pendaftar</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Nama Anak</label>
              <input className={input} value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Nama lengkap" />
            </div>
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Nama Orang Tua</label>
              <input className={input} value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="Nama lengkap" />
            </div>
          </div>
          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Nomor WA</label>
            <input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08123456789" />
          </div>
          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Alamat</label>
            <input className={input} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Opsional" />
          </div>
          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Catatan</label>
            <input className={input} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Opsional" />
          </div>

          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-indigo-700 space-y-1">
            <p><strong>Tipe:</strong> {registrationType}</p>
            <p><strong>Jenjang:</strong> {gradeLevel}</p>
            <p><strong>Kelas:</strong> {selectedClasses.map((c) => c.name).join(", ")}</p>
            <p><strong>Total:</strong> {formatRupiah(totalPrice)} / bulan</p>
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={() => setStep("preferensi")} className="px-4 py-2.5 rounded-xl btn-glass text-sm">Kembali</button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center justify-center gap-2"
            >
              {submitting ? <><Loader2 size={14} className="animate-spin" /> Mengirim...</> : "Kirim Pendaftaran"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StepHeader({ step }: { step: Step }) {
  const steps: { key: Step; label: string }[] = [
    { key: "tipe", label: "Tipe" },
    { key: "jenjang", label: "Jenjang" },
    { key: "kelas", label: "Kelas" },
    { key: "preferensi", label: "Jadwal" },
    { key: "data", label: "Data" },
  ];
  const idx = steps.findIndex((s) => s.key === step);
  return (
    <div className="flex items-center justify-between mb-5">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center flex-1 last:flex-none">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i <= idx ? "bg-blue-500 text-slate-800" : "bg-slate-100 text-slate-500"}`}>
            {i + 1}
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-0.5 mx-1 ${i < idx ? "bg-blue-500" : "bg-slate-100"}`} />
          )}
        </div>
      ))}
    </div>
  );
}