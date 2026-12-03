"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { createManualInvoice } from "@/lib/services/paymentService";

const supabase = createClient();

type Student = { id: string; name: string };

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function ManualInvoiceModal({ open, onClose, onSuccess }: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState("");
  const [period, setPeriod] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadStudents();
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      setPeriod(`${yyyy}-${mm}`);
      setDueDate(`${yyyy}-${mm}-10`);
      setAmount("");
      setNotes("");
      setStudentId("");
    }
  }, [open]);

  async function loadStudents() {
    try {
      const { data } = await supabase.from('students').select('id, name').order('name');
      setStudents(data || []);
    } catch (err) {
      console.error("Gagal memuat siswa:", err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!studentId || !amount || !period || !dueDate) {
      return toast.error("Semua field wajib diisi");
    }

    setLoading(true);
    try {
      await createManualInvoice({
        student_id: studentId,
        amount: Number(amount),
        period,
        due_date: dueDate,
        notes: notes || null,
      });
      toast.success("Tagihan manual berhasil dibuat");
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "Unknown error"));
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  const inputClass = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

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
              <Plus size={18} className="text-indigo-500" /> Input Tagihan Manual
            </h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Siswa</label>
              <select className={inputClass} value={studentId} onChange={(e) => setStudentId(e.target.value)} required>
                <option value="">Pilih Siswa...</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Jumlah (Rp)</label>
              <input 
                type="number" 
                className={inputClass} 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                placeholder="Contoh: 150000"
                required 
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Periode</label>
                <input type="month" className={inputClass} value={period} onChange={(e) => setPeriod(e.target.value)} required />
              </div>
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Jatuh Tempo</label>
                <input type="date" className={inputClass} value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Catatan</label>
              <textarea 
                className={`${inputClass} resize-none`} 
                rows={3}
                value={notes} 
                onChange={(e) => setNotes(e.target.value)} 
                placeholder="Misal: Pelunasan sisa sesi ke-8"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-5 py-2.5 rounded-xl btn-primary text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <><Loader2 size={16} className="animate-spin" /> Menyimpan...</> : "Buat Tagihan"}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}