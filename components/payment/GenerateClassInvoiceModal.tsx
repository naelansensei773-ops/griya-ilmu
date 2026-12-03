"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Receipt, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { generateClassInvoices } from "@/lib/services/paymentService";
import { formatRupiah } from "@/lib/utils/format";

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function GenerateClassInvoiceModal({ open, onClose, onSuccess }: Props) {
  const [classes, setClasses] = useState<any[]>([]);
  const [classId, setClassId] = useState("");
  const [periodLabel, setPeriodLabel] = useState(`Paket Sesi - ${new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" })}`);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7); // Default 7 hari dari sekarang
    return d.toISOString().slice(0, 10);
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Ambil daftar kelas
  useEffect(() => {
    if (open) {
      const supabase = createClient();
      supabase.from("classes").select("id, name, price, billing_mode, program:programs(name)").order("name").then(({ data }) => setClasses(data ?? []));
    }
  }, [open]);

  const selectedClass = classes.find(c => c.id === classId);

  // Otomatis isi harga ketika kelas dipilih
  useEffect(() => {
    if (selectedClass) {
      setPeriodLabel(selectedClass.billing_mode === "paket_sesi" ? `Paket Sesi - ${new Date().getFullYear()}` : `Program ${selectedClass.name}`);
    }
  }, [selectedClass]);

  async function handleGenerate() {
    if (!classId) return toast.error("Pilih kelas terlebih dahulu");
    if (!selectedClass?.price) return toast.error("Harga kelas belum diatur");
    
    setSaving(true);
    try {
      const res = await generateClassInvoices({
        class_id: classId,
        period_label: periodLabel,
        due_date: dueDate,
        amount: selectedClass.price,
      });
      toast.success(`Berhasil membuat ${res.created} tagihan. Dilewati: ${res.skipped}`);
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
          <motion.div className="clay-strong rounded-[2rem] w-full max-w-lg p-6" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800">Generate Tagihan Kelas</h2>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1"><X size={20} /></button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Pilih Kelas</label>
                <select className={input} value={classId} onChange={(e) => setClassId(e.target.value)}>
                  <option value="">— Pilih Kelas —</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.billing_mode})</option>
                  ))}
                </select>
              </div>

              {selectedClass && (
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-800 space-y-1 mb-2">
                  <p><strong>Harga Tagihan:</strong> {formatRupiah(selectedClass.price)}</p>
                  <p><strong>Tipe:</strong> {selectedClass.billing_mode === "paket_sesi" ? "Paket Sesi (10x pertemuan)" : "Per Program (Intensif/Karantina)"}</p>
                </div>
              )}

              <div>
                <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Keterangan Tagihan (Periode)</label>
                <input className={input} value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} placeholder="Contoh: Paket Desember 2026" />
              </div>

              <div>
                <label className="text-xs text-indigo-600 font-semibold mb-1.5 block uppercase tracking-wider">Jatuh Tempo</label>
                <input type="date" className={input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={onClose} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
                <button onClick={handleGenerate} disabled={saving || !classId} className="flex-1 px-5 py-2.5 rounded-xl btn-primary text-sm flex items-center justify-center gap-2">
                  {saving ? <><Loader2 size={14} className="animate-spin" /> Memproses...</> : <><Receipt size={16} /> Generate Tagihan</>}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}