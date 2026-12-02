"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Wallet, Sparkles, CheckCircle2, Bell, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Payment, Student } from "@/lib/types/payment";
import {
  fetchPayments,
  fetchStudents,
  cancelInvoice,
} from "@/lib/services/paymentService";
import {
  formatRupiah,
  currentPeriod,
  netAmount,
} from "@/lib/utils/format";
import PaymentTable from "@/components/payment/PaymentTable";
import UpdateInvoiceModal from "@/components/payment/UpdateInvoiceModal";
import MarkPaidModal from "@/components/payment/MarkPaidModal";
import GenerateInvoiceModal from "@/components/payment/GenerateInvoiceModal";
import StudentFeeModal from "@/components/payment/StudentFeeModal";
import PaymentDetailDrawer from "@/components/payment/PaymentDetailDrawer";

const METHODS = ["Tunai", "Transfer", "QRIS", "Lainnya"];
const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

function genInvoiceNo() {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `GI-${yy}${mm}-${rand}`;
}

export default function PaymentsPage() {
  return (
    <Suspense fallback={<PaymentsSkeleton />}>
      <PaymentsContent />
    </Suspense>
  );
}

function PaymentsContent() {
  const supabase = createClient();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [filterStudent, setFilterStudent] = useState("");
  const [filterPeriod, setFilterPeriod] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [period, setPeriod] = useState(currentPeriod());
  const [method, setMethod] = useState("Tunai");
  const [status, setStatus] = useState<"tagihan" | "lunas">("lunas");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [invoiceNo, setInvoiceNo] = useState(genInvoiceNo());

  // Modal states
  const [editModal, setEditModal] = useState<Payment | null>(null);
  const [markPaidModal, setMarkPaidModal] = useState<Payment | null>(null);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [feeStudent, setFeeStudent] = useState<Student | null>(null);
  const [detailPayment, setDetailPayment] = useState<Payment | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [payData, stuData] = await Promise.all([
        fetchPayments(),
        fetchStudents(),
      ]);
      setPayments(payData);
      setStudents(stuData);
      setError("");
    } catch (err: any) {
      setError(err.message ?? "Gagal load data");
      toast.error("Gagal load data");
    } finally {
      setLoading(false);
    }
  }

  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    students.forEach((s) => map.set(s.id, s));
    return map;
  }, [students]);

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (filterStudent && p.student_id !== filterStudent) return false;
      if (filterPeriod && p.period !== filterPeriod) return false;
      if (filterStatus && p.status !== filterStatus) return false;
      if (searchQuery) {
        const st = studentMap.get(p.student_id);
        const q = searchQuery.toLowerCase();
        const hay = `${st?.name ?? ""} ${p.invoice_no ?? ""} ${p.period ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [payments, filterStudent, filterPeriod, filterStatus, searchQuery, studentMap]);

  const stats = useMemo(() => {
    let totalLunas = 0, totalTagihan = 0, countLunas = 0, countTagihan = 0, countBatal = 0;
    payments.forEach((p) => {
      const total = netAmount(p.amount, p.discount, p.late_fee);
      if (p.status === "lunas") { totalLunas += total; countLunas++; }
      else if (p.status === "batal") { countBatal++; }
      else { totalTagihan += total; countTagihan++; }
    });
    return { totalLunas, totalTagihan, countLunas, countTagihan, countBatal };
  }, [payments]);

  function resetForm() {
    setEditingId(null);
    setStudentId("");
    setAmount("");
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setPeriod(currentPeriod());
    setMethod("Tunai");
    setStatus("lunas");
    setDueDate("");
    setNotes("");
    setInvoiceNo(genInvoiceNo());
    setError("");
  }

  function startEdit(p: Payment) {
    setEditingId(p.id);
    setStudentId(p.student_id);
    setAmount(String(p.amount));
    setPaymentDate(p.payment_date);
    setPeriod(p.period ?? currentPeriod());
    setMethod(p.method ?? "Tunai");
    setStatus((p.status as "tagihan" | "lunas") ?? "lunas");
    setDueDate(p.due_date ?? "");
    setNotes(p.notes ?? "");
    setInvoiceNo(p.invoice_no ?? genInvoiceNo());
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!studentId) return setError("Pilih siswa terlebih dahulu.");
    const amt = Number(amount);
    if (!amt || amt <= 0) return setError("Jumlah harus lebih dari 0.");

    setSaving(true);
    setError("");
    const payload: any = {
      student_id: studentId,
      amount: amt,
      original_amount: amt,
      payment_date: paymentDate,
      period: period || null,
      method: method || null,
      status,
      due_date: dueDate || null,
      notes: notes.trim() || null,
      invoice_no: invoiceNo,
      paid_at: status === "lunas" ? new Date().toISOString() : null,
    };
    const { error } = editingId
      ? await supabase.from("payments").update(payload).eq("id", editingId)
      : await supabase.from("payments").insert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success(editingId ? "Transaksi diperbarui" : "Transaksi disimpan");
    resetForm();
    loadData();
  }

  async function handleCancel(p: Payment) {
    if (!confirm(`Batalkan invoice ${p.invoice_no}? Status jadi "Batal".`)) return;
    try {
      await cancelInvoice(p.id, "Dibatalkan via dashboard");
      toast.success("Invoice dibatalkan");
      loadData();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Pembayaran</h1>
          <p className="text-slate-500 text-sm">{payments.length} transaksi tercatat</p>
        </div>
        <button
          onClick={() => setGenerateOpen(true)}
          className="px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-2"
        >
          <Sparkles size={16} /> Generate Tagihan Bulanan
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-600" /> Lunas
          </div>
          <div className="text-xl font-bold text-emerald-600">{formatRupiah(stats.totalLunas)}</div>
          <div className="text-xs text-slate-500 mt-0.5">{stats.countLunas} transaksi</div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
            <Bell size={14} className="text-orange-400" /> Tagihan
          </div>
          <div className="text-xl font-bold text-orange-400">{formatRupiah(stats.totalTagihan)}</div>
          <div className="text-xs text-slate-500 mt-0.5">{stats.countTagihan} transaksi</div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
            <XCircle size={14} className="text-rose-600" /> Batal
          </div>
          <div className="text-xl font-bold text-rose-600">{stats.countBatal}</div>
          <div className="text-xs text-slate-500 mt-0.5">invoice</div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-500 mb-1">Total</div>
          <div className="text-xl font-bold text-slate-800">{payments.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">transaksi</div>
        </div>
      </div>

      {/* Form manual */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4 text-slate-800 flex items-center gap-2">
          <Plus size={18} className="text-indigo-500" />
          {editingId ? "Edit Transaksi" : "Catat Pembayaran / Buat Tagihan Manual"}
        </h2>

        {students.length === 0 && (
          <div className="mb-4 text-sm text-amber-600 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3">
            Belum ada siswa. <Link href="/admin/students" className="font-semibold underline">Tambah siswa dulu</Link>.
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2 flex gap-2">
            <button type="button" onClick={() => setStatus("tagihan")} className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${status === "tagihan" ? "bg-orange-500/20 text-orange-300 border border-orange-500/50" : "glass-input text-slate-500"}`}>
              â³ Tagihan (belum dibayar)
            </button>
            <button type="button" onClick={() => setStatus("lunas")} className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${status === "lunas" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50" : "glass-input text-slate-500"}`}>
              âœ… Lunas (sudah dibayar)
            </button>
          </div>

          <select className={input} value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">â€” Pilih siswa * â€”</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}{s.parent_phone ? ` Â· WA: ${s.parent_phone}` : " Â· âš ï¸ WA kosong"}
              </option>
            ))}
          </select>

          <input type="number" min="0" step="1000" className={input} placeholder="Jumlah (Rp) *" value={amount} onChange={(e) => setAmount(e.target.value)} />

          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">
              {status === "lunas" ? "Tanggal Bayar *" : "Tanggal Tagihan"}
            </label>
            <input type="date" className={input} value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Periode</label>
            <input type="month" className={input} value={period} onChange={(e) => setPeriod(e.target.value)} />
          </div>

          <select className={input} value={method} onChange={(e) => setMethod(e.target.value)}>
            {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>

          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Jatuh Tempo</label>
            <input type="date" className={input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <input className={`${input} sm:col-span-2`} placeholder="Catatan (opsional)" value={notes} onChange={(e) => setNotes(e.target.value)} />

          {error && (
            <div className="sm:col-span-2 text-sm text-rose-600 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{error}</div>
          )}

          <div className="sm:col-span-2 flex gap-2">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl btn-primary text-sm">
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : status === "lunas" ? "Catat Pembayaran" : "Buat Tagihan"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
            )}
          </div>
        </form>
      </div>

      {/* Filter */}
      <div className="glass rounded-2xl p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Cari</label>
          <input className={input} placeholder="Cari nama / invoice..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Siswa</label>
          <select className={input} value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)}>
            <option value="">Semua siswa</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="min-w-[150px]">
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Periode</label>
          <input type="month" className={input} value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)} />
        </div>
        <div className="min-w-[130px]">
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Status</label>
          <select className={input} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">Semua</option>
            <option value="lunas">Lunas</option>
            <option value="tagihan">Tagihan</option>
            <option value="batal">Batal</option>
          </select>
        </div>
        {(filterStudent || filterPeriod || filterStatus || searchQuery) && (
          <button onClick={() => { setFilterStudent(""); setFilterPeriod(""); setFilterStatus(""); setSearchQuery(""); }} className="text-sm text-slate-500 hover:text-slate-800 px-3 py-2.5">
            âœ• Reset
          </button>
        )}
      </div>

      {/* Table */}
      <PaymentTable
        payments={filtered}
        studentMap={studentMap}
        loading={loading}
        onEdit={(p) => setEditModal(p)}
        onMarkPaid={(p) => setMarkPaidModal(p)}
        onViewDetail={(p) => setDetailPayment(p)}
        onCancel={handleCancel}
        onManageFee={(s) => setFeeStudent(s)}
      />

      {/* Modals */}
      <UpdateInvoiceModal
        payment={editModal}
        onClose={() => setEditModal(null)}
        onSuccess={loadData}
      />
      <MarkPaidModal
        payment={markPaidModal}
        studentName={markPaidModal ? studentMap.get(markPaidModal.student_id)?.name ?? "-" : "-"}
        onClose={() => setMarkPaidModal(null)}
        onSuccess={loadData}
      />
      <GenerateInvoiceModal
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        onSuccess={loadData}
      />
      <StudentFeeModal
        student={feeStudent}
        onClose={() => setFeeStudent(null)}
      />
      <PaymentDetailDrawer
        payment={detailPayment}
        student={detailPayment ? studentMap.get(detailPayment.student_id) ?? null : null}
        onClose={() => setDetailPayment(null)}
      />
    </div>
  );
}

function PaymentsSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-48 bg-slate-100 rounded" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 bg-slate-100/60 rounded-2xl" />)}
      </div>
      <div className="h-64 bg-slate-100/60 rounded-2xl" />
    </div>
  );
}