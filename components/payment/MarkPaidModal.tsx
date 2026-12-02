"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { Payment } from "@/lib/types/payment";
import { markAsPaid } from "@/lib/services/paymentService";
import { formatRupiah, formatPeriodLong } from "@/lib/utils/format";

const METHODS = ["Tunai", "Transfer", "QRIS", "Lainnya"];

type Props = {
  payment: Payment | null;
  studentName: string;
  onClose: () => void;
  onSuccess: () => void;
};

export default function MarkPaidModal({ payment, studentName, onClose, onSuccess }: Props) {
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState("Tunai");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (payment) {
      setPaymentDate(new Date().toISOString().slice(0, 10));
      setMethod("Tunai");
      setNotes("");
    }
  }, [payment]);

  if (!payment) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await markAsPaid(payment!.id, {
        payment_date: paymentDate,
        method,
        notes: notes.trim() || null,
      });
      toast.success("Ditandai LUNAS");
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
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="glass rounded-2xl w-full max-w-md p-6"
          initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-600" /> Tandai Lunas
            </h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1">
              <X size={20} />
            </button>
          </div>

          <div className="glass-input rounded-xl p-4 mb-4 space-y-1">
            <div className="text-xs text-slate-500 font-mono">{payment.invoice_no}</div>
            <div className="text-sm text-slate-800 font-medium">{studentName}</div>
            <div className="text-xs text-slate-500">Periode: {formatPeriodLong(payment.period)}</div>
            <div className="text-lg font-bold text-emerald-600 mt-1">
              {formatRupiah(payment.amount)}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Tanggal Bayar</label>
              <input type="date" className={input} value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Metode</label>
              <select className={input} value={method} onChange={(e) => setMethod(e.target.value)}>
                {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Catatan</label>
              <input className={input} placeholder="Opsional" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={saving} className="flex-1 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-800 text-sm font-medium transition-colors">
                {saving ? "Menyimpan..." : "Konfirmasi Lunas"}
              </button>
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}