"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { GeneratePreviewRow } from "@/lib/types/payment";
import {
  buildGeneratePreview,
  generateMonthlyInvoices,
} from "@/lib/services/paymentService";
import { formatRupiah, formatPeriodLong, nextMonthPeriod } from "@/lib/utils/format";

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function GenerateInvoiceModal({ open, onClose, onSuccess }: Props) {
  const [period, setPeriod] = useState(nextMonthPeriod());
  const [dueDate, setDueDate] = useState("");
  const [rows, setRows] = useState<GeneratePreviewRow[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [step, setStep] = useState<"config" | "preview">("config");

  useEffect(() => {
    if (open) {
      setPeriod(nextMonthPeriod());
      setStep("config");
      setRows([]);
      setSelected(new Set());
      // default due date = tanggal 10 bulan periode
      const [y, m] = nextMonthPeriod().split("-");
      setDueDate(`${y}-${m}-10`);
    }
  }, [open]);

  useEffect(() => {
    if (step === "config" && period) {
      const [y, m] = period.split("-");
      if (y && m) setDueDate(`${y}-${m}-10`);
    }
  }, [period, step]);

  async function loadPreview() {
    if (!period) return toast.error("Pilih periode dulu");
    setLoading(true);
    try {
      const preview = await buildGeneratePreview(period);
      setRows(preview);
      // auto-check yang siap di-generate
      const ready = preview.filter((r) => !r.skipReason).map((r) => r.student.id);
      setSelected(new Set(ready));
      setStep("preview");
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    } finally {
      setLoading(false);
    }
  }

  function toggle(id: string) {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  }

  async function handleGenerate() {
    if (!dueDate) return toast.error("Jatuh tempo wajib diisi");
    const picked = rows.filter((r) => !r.skipReason && selected.has(r.student.id));
    if (picked.length === 0) return toast.error("Tidak ada siswa dipilih");

    setGenerating(true);
    try {
      const { created, errors } = await generateMonthlyInvoices(period, picked, dueDate);
      if (errors.length > 0) {
        toast.warning(`${created} dibuat, ${errors.length} gagal`);
        errors.forEach((e) => console.error(e));
      } else {
        toast.success(`${created} tagihan berhasil dibuat`);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    } finally {
      setGenerating(false);
    }
  }

  if (!open) return null;

  const readyCount = rows.filter((r) => !r.skipReason).length;
  const selectedCount = rows.filter((r) => !r.skipReason && selected.has(r.student.id)).length;
  const totalAmount = rows
    .filter((r) => !r.skipReason && selected.has(r.student.id))
    .reduce((s, r) => s + r.amount, 0);

  const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="glass rounded-2xl w-full max-w-3xl p-6 max-h-[90vh] overflow-y-auto"
          initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-500" /> Generate Tagihan Bulanan
            </h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1">
              <X size={20} />
            </button>
          </div>

          {step === "config" && (
            <div className="space-y-4">
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Periode</label>
                <input type="month" className={input} value={period} onChange={(e) => setPeriod(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Jatuh Tempo</label>
                <input type="date" className={input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
              <div className="text-xs text-slate-500 bg-blue-500/5 border border-blue-500/20 rounded-xl px-4 py-3">
                ðŸ’¡ Sistem akan otomatis menghitung tarif dari <b>harga custom siswa</b> atau <b>harga kelas</b>,
                lalu mengecek siswa yang sudah punya invoice periode ini.
              </div>
              <button
                onClick={loadPreview}
                disabled={loading}
                className="w-full px-5 py-2.5 rounded-xl btn-primary text-sm flex items-center justify-center gap-2"
              >
                {loading ? <><Loader2 size={16} className="animate-spin" /> Memuat preview...</> : "Preview Tagihan â†’"}
              </button>
            </div>
          )}

          {step === "preview" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <div className="text-slate-500">
                  Periode <b className="text-slate-800">{formatPeriodLong(period)}</b>
                </div>
                <button onClick={() => setStep("config")} className="text-xs text-indigo-500 hover:text-indigo-600">â† Ubah</button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="glass-input rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-500">Siap</div>
                  <div className="text-lg font-bold text-slate-800">{readyCount}</div>
                </div>
                <div className="glass-input rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-500">Dipilih</div>
                  <div className="text-lg font-bold text-emerald-600">{selectedCount}</div>
                </div>
                <div className="glass-input rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-500">Total</div>
                  <div className="text-sm font-bold text-slate-800">{formatRupiah(totalAmount)}</div>
                </div>
              </div>

              <div className="max-h-[400px] overflow-y-auto rounded-xl border border-slate-200/60">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-slate-900/90 backdrop-blur">
                    <tr className="text-xs text-slate-500">
                      <th className="p-2 w-8"></th>
                      <th className="p-2 text-left">Siswa</th>
                      <th className="p-2 text-left">Kelas</th>
                      <th className="p-2 text-left">Tipe</th>
                      <th className="p-2 text-right">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const isSkip = !!r.skipReason;
                      const isChecked = selected.has(r.student.id);
                      return (
                        <tr key={r.student.id} className={`border-t border-slate-200/40 ${isSkip ? "opacity-50" : ""}`}>
                          <td className="p-2 text-center">
                            <input
                              type="checkbox"
                              disabled={isSkip}
                              checked={isChecked && !isSkip}
                              onChange={() => toggle(r.student.id)}
                              className="accent-blue-500"
                            />
                          </td>
                          <td className="p-2">
                            <div className="text-slate-800 font-medium">{r.student.name}</div>
                            {r.student.grade_level && <div className="text-xs text-slate-500">{r.student.grade_level}</div>}
                          </td>
                          <td className="p-2 text-xs text-slate-500">
                            {r.classes.length > 0 ? r.classes.map((c) => c.name).join(", ") : "â€”"}
                          </td>
                          <td className="p-2 text-xs">
                            {r.periodType === "per-sesi" ? (
                              <span className="text-amber-600">{r.sessionsCount}Ã— sesi</span>
                            ) : (
                              <span className="text-indigo-600">Bulanan</span>
                            )}
                          </td>
                          <td className="p-2 text-right">
                            {isSkip ? (
                              <span className="text-xs text-rose-600 flex items-center gap-1 justify-end">
                                <AlertTriangle size={12} /> {r.skipReason}
                              </span>
                            ) : (
                              <span className="font-semibold text-slate-800">{formatRupiah(r.amount)}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleGenerate}
                  disabled={generating || selectedCount === 0}
                  className="flex-1 px-5 py-2.5 rounded-xl btn-primary text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {generating ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><CheckCircle2 size={16} /> Generate {selectedCount} Tagihan</>}
                </button>
                <button onClick={onClose} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}