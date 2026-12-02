"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Student, StudentFee } from "@/lib/types/payment";
import {
  fetchStudentFees,
  upsertStudentFee,
  deleteStudentFee,
} from "@/lib/services/paymentService";
import { formatRupiah, formatDateShort } from "@/lib/utils/format";

type Props = {
  student: Student | null;
  onClose: () => void;
};

export default function StudentFeeModal({ student, onClose }: Props) {
  const [fees, setFees] = useState<StudentFee[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [amount, setAmount] = useState("");
  const [periodType, setPeriodType] = useState<"bulanan" | "per-sesi">("bulanan");
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().slice(0, 10));
  const [effectiveTo, setEffectiveTo] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (student) loadFees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student]);

  async function loadFees() {
    if (!student) return;
    setLoading(true);
    try {
      const data = await fetchStudentFees(student.id);
      setFees(data);
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!student) return;
    const amt = Number(amount);
    if (!amt || amt <= 0) return toast.error("Jumlah harus > 0");

    setSaving(true);
    try {
      await upsertStudentFee({
        student_id: student.id,
        class_id: null,
        amount: amt,
        period_type: periodType,
        effective_from: effectiveFrom,
        effective_to: effectiveTo || null,
        notes: notes.trim() || null,
      });
      toast.success("Tarif ditambahkan");
      setAmount(""); setNotes(""); setEffectiveTo("");
      loadFees();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus tarif ini?")) return;
    try {
      await deleteStudentFee(id);
      toast.success("Dihapus");
      loadFees();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    }
  }

  if (!student) return null;

  const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="glass rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
          initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-slate-800">Tarif Custom Siswa</h2>
              <p className="text-xs text-slate-500 mt-0.5">{student.name}</p>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1">
              <X size={20} />
            </button>
          </div>

          {/* Existing fees */}
          <div className="mb-4">
            <div className="text-xs text-indigo-600 mb-2 uppercase tracking-wider">Tarif Aktif</div>
            {loading ? (
              <div className="text-sm text-slate-500 text-center py-3">Memuat...</div>
            ) : fees.length === 0 ? (
              <div className="text-sm text-slate-500 text-center py-3 glass-input rounded-xl">
                Belum ada tarif custom. Akan pakai harga default kelas.
              </div>
            ) : (
              <div className="space-y-2">
                {fees.map((f) => (
                  <div key={f.id} className="glass-input rounded-xl p-3 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">
                        {formatRupiah(f.amount)}{" "}
                        <span className="text-xs text-indigo-600 font-normal">
                          /{f.period_type === "per-sesi" ? "sesi" : "bulan"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {formatDateShort(f.effective_from)}
                        {f.effective_to ? ` â†’ ${formatDateShort(f.effective_to)}` : " â†’ seterusnya"}
                      </div>
                      {f.notes && <div className="text-xs text-slate-500 mt-0.5 italic">{f.notes}</div>}
                    </div>
                    <button onClick={() => handleDelete(f.id)} className="text-rose-600 hover:text-rose-600 p-1.5">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add form */}
          <form onSubmit={handleAdd} className="space-y-3 border-t border-slate-200/60 pt-4">
            <div className="text-xs text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Plus size={14} /> Tambah Tarif Baru
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Jumlah (Rp)</label>
                <input type="number" min="0" step="1000" className={input} value={amount} onChange={(e) => setAmount(e.target.value)} required />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Tipe</label>
                <select className={input} value={periodType} onChange={(e) => setPeriodType(e.target.value as any)}>
                  <option value="bulanan">Bulanan</option>
                  <option value="per-sesi">Per Sesi</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Berlaku Dari</label>
                <input type="date" className={input} value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} required />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Sampai (opsional)</label>
                <input type="date" className={input} value={effectiveTo} onChange={(e) => setEffectiveTo(e.target.value)} />
              </div>
            </div>

            <input className={input} placeholder="Catatan (opsional)" value={notes} onChange={(e) => setNotes(e.target.value)} />

            <button type="submit" disabled={saving} className="w-full px-5 py-2.5 rounded-xl btn-primary text-sm">
              {saving ? "Menyimpan..." : "Tambah Tarif"}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}