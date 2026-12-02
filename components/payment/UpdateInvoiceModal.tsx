"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { Payment, UpdateInvoicePayload } from "@/lib/types/payment";
import { updateInvoice } from "@/lib/services/paymentService";
import { formatRupiah, netAmount } from "@/lib/utils/format";

type Props = {
  payment: Payment | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function UpdateInvoiceModal({ payment, onClose, onSuccess }: Props) {
  const [amount, setAmount] = useState("");
  const [discount, setDiscount] = useState("0");
  const [lateFee, setLateFee] = useState("0");
  const [period, setPeriod] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (payment) {
      setAmount(String(payment.amount));
      setDiscount(String(payment.discount ?? 0));
      setLateFee(String(payment.late_fee ?? 0));
      setPeriod(payment.period ?? "");
      setDueDate(payment.due_date ?? "");
      setNotes(payment.notes ?? "");
    }
  }, [payment]);

  if (!payment) return null;

  // âœ… Variabel lokal non-null agar TypeScript yakin payment bukan null
  const inv = payment;

  const amt = Number(amount) || 0;
  const disc = Number(discount) || 0;
  const late = Number(lateFee) || 0;
  const total = netAmount(amt, disc, late);
  const isLunas = inv.status === "lunas";
  const amountChanged = amt !== Number(inv.amount);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (amt < 0) return toast.error("Jumlah tidak boleh negatif");
    if (disc > amt) return toast.error("Diskon melebihi jumlah tagihan");
    if (isLunas && amountChanged && !confirm("Invoice ini sudah LUNAS. Yakin ubah jumlah?")) return;

    setSaving(true);
    try {
      const payload: UpdateInvoicePayload = {
        amount: amt,
        period: period || null,
        due_date: dueDate || null,
        discount: disc,
        late_fee: late,
        notes: notes.trim() || null,
      };
      await updateInvoice(inv.id, payload);
      toast.success("Tagihan diperbarui");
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
          className="glass rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
          initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Update Tagihan</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1">
              <X size={20} />
            </button>
          </div>

          <div className="text-xs text-indigo-600 font-mono mb-4">{inv.invoice_no}</div>

          {isLunas && (
            <div className="mb-4 text-sm text-amber-600 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 flex items-start gap-2">
              <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
              Invoice ini sudah LUNAS. Perubahan jumlah akan mempengaruhi riwayat.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Jumlah (Rp)</label>
              <input type="number" min="0" step="1000" className={input} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Diskon (Rp)</label>
                <input type="number" min="0" step="1000" className={input} value={discount} onChange={(e) => setDiscount(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Denda (Rp)</label>
                <input type="number" min="0" step="1000" className={input} value={lateFee} onChange={(e) => setLateFee(e.target.value)} />
              </div>
            </div>

            <div className="glass-input rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-500 uppercase tracking-wider">Total Bersih</span>
              <span className="text-lg font-bold text-emerald-600">{formatRupiah(total)}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Periode</label>
                <input type="month" className={input} value={period} onChange={(e) => setPeriod(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Jatuh Tempo</label>
                <input type="date" className={input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Catatan</label>
              <input className={input} placeholder="Opsional" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={saving} className="flex-1 px-5 py-2.5 rounded-xl btn-primary text-sm">
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}