"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Plus,
  Wallet,
  MessageCircle,
  Bell,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import InvoicePDF from "@/components/InvoicePDF";
import {
  waLink,
  msgTagihan,
  msgLunas,
  msgPengingat,
  fmtRupiah,
  fmtPeriod,
} from "@/lib/payments";

type Student = {
  id: string;
  name: string;
  grade_level: string | null;
  parent_name: string | null;
  parent_phone: string | null;
};
type Payment = {
  id: string;
  student_id: string;
  amount: number;
  payment_date: string;
  period: string | null;
  method: string | null;
  notes: string | null;
  status: string | null;
  due_date: string | null;
  paid_at: string | null;
  invoice_no: string | null;
  created_at: string;
};

const METHODS = ["Tunai", "Transfer", "QRIS", "Lainnya"];
const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

function currentPeriod() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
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

  const [editingId, setEditingId] = useState<string | null>(null);
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [period, setPeriod] = useState(currentPeriod());
  const [method, setMethod] = useState("Tunai");
  const [status, setStatus] = useState<"tagihan" | "lunas">("lunas");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [invoiceNo, setInvoiceNo] = useState(genInvoiceNo());

  async function loadData() {
    setLoading(true);
    const [payRes, stuRes] = await Promise.all([
      supabase
        .from("payments")
        .select("*")
        .order("payment_date", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("students")
        .select("id, name, grade_level, parent_name, parent_phone")
        .order("name"),
    ]);
    if (payRes.error) setError(payRes.error.message);
    else setPayments(payRes.data ?? []);
    if (stuRes.data) setStudents(stuRes.data);
    setLoading(false);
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
      return true;
    });
  }, [payments, filterStudent, filterPeriod, filterStatus]);

  const stats = useMemo(() => {
    let totalLunas = 0;
    let totalTagihan = 0;
    let countLunas = 0;
    let countTagihan = 0;
    payments.forEach((p) => {
      if (p.status === "lunas") {
        totalLunas += Number(p.amount);
        countLunas++;
      } else {
        totalTagihan += Number(p.amount);
        countTagihan++;
      }
    });
    return { totalLunas, totalTagihan, countLunas, countTagihan };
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
    if (!studentId) {
      setError("Pilih siswa terlebih dahulu.");
      return;
    }
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      setError("Jumlah harus lebih dari 0.");
      return;
    }
    setSaving(true);
    setError("");
    const payload: any = {
      student_id: studentId,
      amount: amt,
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

  async function handleDelete(id: string, nama: string, amt: number) {
    if (!confirm(`Hapus transaksi ${fmtRupiah(amt)} dari "${nama}"?`)) return;
    const { error } = await supabase.from("payments").delete().eq("id", id);
    if (error) {
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success("Transaksi dihapus");
    loadData();
  }

  async function markLunas(p: Payment) {
    if (!confirm("Tandai transaksi ini sebagai LUNAS?")) return;
    const { error } = await supabase
      .from("payments")
      .update({ status: "lunas", paid_at: new Date().toISOString() })
      .eq("id", p.id);
    if (error) {
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success("Ditandai lunas");
    loadData();
  }

  function handleKirimTagihan(p: Payment) {
    const st = studentMap.get(p.student_id);
    if (!st?.parent_phone) {
      toast.error("Nomor WA orang tua belum diisi.");
      return;
    }
    const message = msgTagihan({
      parentName: st.parent_name ?? "",
      studentName: st.name,
      period: fmtPeriod(p.period),
      amount: Number(p.amount),
      dueDate: p.due_date ?? "-",
      invoiceNo: p.invoice_no ?? "-",
    });
    window.open(waLink(st.parent_phone, message), "_blank");
  }
  function handleKirimLunas(p: Payment) {
    const st = studentMap.get(p.student_id);
    if (!st?.parent_phone) {
      toast.error("Nomor WA orang tua belum diisi.");
      return;
    }
    const message = msgLunas({
      parentName: st.parent_name ?? "",
      studentName: st.name,
      period: fmtPeriod(p.period),
      amount: Number(p.amount),
      method: p.method ?? "-",
      paidDate: new Date(p.payment_date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      invoiceNo: p.invoice_no ?? "-",
    });
    window.open(waLink(st.parent_phone, message), "_blank");
  }
  function handlePengingat(p: Payment) {
    const st = studentMap.get(p.student_id);
    if (!st?.parent_phone) {
      toast.error("Nomor WA orang tua belum diisi.");
      return;
    }
    const message = msgPengingat({
      parentName: st.parent_name ?? "",
      studentName: st.name,
      period: fmtPeriod(p.period),
      amount: Number(p.amount),
      dueDate: p.due_date ?? "-",
    });
    window.open(waLink(st.parent_phone, message), "_blank");
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Pembayaran</h1>
        <p className="text-slate-400 text-sm">
          {payments.length} transaksi tercatat
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-400" />
            Lunas
          </div>
          <div className="text-xl font-bold text-emerald-400">
            {fmtRupiah(stats.totalLunas)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {stats.countLunas} transaksi
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-1.5">
            <Bell size={14} className="text-orange-400" />
            Tagihan
          </div>
          <div className="text-xl font-bold text-orange-400">
            {fmtRupiah(stats.totalTagihan)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {stats.countTagihan} transaksi
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-slate-400 mb-1">Total Transaksi</div>
          <div className="text-xl font-bold text-white">{payments.length}</div>
        </div>
      </div>

      {/* Form */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4 text-white flex items-center gap-2">
          <Plus size={18} className="text-blue-400" />
          {editingId ? "Edit Transaksi" : "Buat Tagihan / Catat Pembayaran"}
        </h2>

        {students.length === 0 && (
          <div className="mb-4 text-sm text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3">
            Belum ada siswa.{" "}
            <Link href="/admin/students" className="font-semibold underline">
              Tambah siswa dulu
            </Link>
            .
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2 flex gap-2">
            <button
              type="button"
              onClick={() => setStatus("tagihan")}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                status === "tagihan"
                  ? "bg-orange-500/20 text-orange-300 border border-orange-500/50 shadow-[0_0_20px_rgba(251,146,60,0.2)]"
                  : "glass-input text-slate-400"
              }`}
            >
              ⏳ Tagihan (belum dibayar)
            </button>
            <button
              type="button"
              onClick={() => setStatus("lunas")}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                status === "lunas"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                  : "glass-input text-slate-400"
              }`}
            >
              ✅ Lunas (sudah dibayar)
            </button>
          </div>

          <select
            className={input}
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          >
            <option value="">— Pilih siswa * —</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.parent_phone ? ` · WA: ${s.parent_phone}` : " · ⚠️ WA kosong"}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            step="1000"
            className={input}
            placeholder="Jumlah (Rp) *"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <div>
            <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
              {status === "lunas" ? "Tanggal Bayar *" : "Tanggal Tagihan"}
            </label>
            <input
              type="date"
              className={input}
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
              Periode
            </label>
            <input
              type="month"
              className={input}
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            />
          </div>

          <select
            className={input}
            value={method}
            onChange={(e) => setMethod(e.target.value)}
          >
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <div>
            <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
              Jatuh Tempo
            </label>
            <input
              type="date"
              className={input}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <input
            className={`${input} sm:col-span-2`}
            placeholder="Catatan (opsional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          {error && (
            <div className="sm:col-span-2 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div className="sm:col-span-2 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl btn-primary text-sm"
            >
              {saving
                ? "Menyimpan..."
                : editingId
                ? "Simpan Perubahan"
                : status === "lunas"
                ? "Catat Pembayaran"
                : "Buat Tagihan"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl btn-glass text-sm"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Filter */}
      <div className="glass rounded-2xl p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[180px]">
          <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
            Siswa
          </label>
          <select
            className={input}
            value={filterStudent}
            onChange={(e) => setFilterStudent(e.target.value)}
          >
            <option value="">Semua siswa</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[150px]">
          <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
            Periode
          </label>
          <input
            type="month"
            className={input}
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value)}
          />
        </div>
        <div className="min-w-[130px]">
          <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
            Status
          </label>
          <select
            className={input}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">Semua</option>
            <option value="lunas">Lunas</option>
            <option value="tagihan">Tagihan</option>
          </select>
        </div>
        {(filterStudent || filterPeriod || filterStatus) && (
          <button
            onClick={() => {
              setFilterStudent("");
              setFilterPeriod("");
              setFilterStatus("");
            }}
            className="text-sm text-slate-400 hover:text-white px-3 py-2.5"
          >
            ✕ Reset
          </button>
        )}
      </div>

      {/* Tabel */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] glass-table">
            <thead>
              <tr>
                <th className="p-4 text-left">Invoice</th>
                <th className="p-4 text-left">Siswa</th>
                <th className="p-4 text-left">Periode</th>
                <th className="p-4 text-left">Jumlah</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500 text-sm">
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">
                    <Wallet size={32} className="mx-auto mb-2 text-slate-600" />
                    {payments.length === 0
                      ? "Belum ada transaksi."
                      : "Tidak ada transaksi sesuai filter."}
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((p) => {
                  const st = studentMap.get(p.student_id);
                  const isLunas = p.status === "lunas";
                  return (
                    <tr key={p.id} className="align-top">
                      <td className="p-4 text-sm">
                        <div className="font-mono text-xs text-blue-300">
                          {p.invoice_no ?? "-"}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {new Date(p.payment_date).toLocaleDateString(
                            "id-ID",
                            { day: "2-digit", month: "short", year: "numeric" }
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-sm">
                        <div className="font-medium text-white">
                          {st?.name ?? "-"}
                        </div>
                        {st?.parent_phone && (
                          <div className="text-xs text-emerald-400 mt-0.5">
                            WA: {st.parent_phone}
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-sm text-slate-400">
                        {fmtPeriod(p.period)}
                      </td>
                      <td className="p-4 text-sm font-semibold text-white whitespace-nowrap">
                        {fmtRupiah(Number(p.amount))}
                      </td>
                      <td className="p-4 text-sm">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            isLunas
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-orange-500/15 text-orange-300 border border-orange-500/30"
                          }`}
                        >
                          {isLunas ? "✅ Lunas" : "⏳ Tagihan"}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-right">
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          <InvoicePDF
                            invoiceNo={p.invoice_no ?? "-"}
                            date={new Date(p.payment_date).toLocaleDateString(
                              "id-ID",
                              { day: "numeric", month: "long", year: "numeric" }
                            )}
                            studentName={st?.name ?? "-"}
                            parentName={st?.parent_name ?? ""}
                            period={p.period ?? ""}
                            amount={Number(p.amount)}
                            method={p.method ?? "-"}
                            status={isLunas ? "lunas" : "tagihan"}
                            dueDate={p.due_date ?? undefined}
                            notes={p.notes ?? undefined}
                          />

                          {!isLunas && (
                            <button
                              onClick={() => handleKirimTagihan(p)}
                              className="text-xs px-2.5 py-1.5 rounded-lg font-medium text-white bg-emerald-600 hover:bg-emerald-500 transition-colors flex items-center gap-1"
                              title="Kirim tagihan via WA"
                            >
                              <MessageCircle size={12} /> Tagih
                            </button>
                          )}
                          {!isLunas && (
                            <button
                              onClick={() => handlePengingat(p)}
                              className="text-xs px-2.5 py-1.5 rounded-lg font-medium text-white bg-orange-600 hover:bg-orange-500 transition-colors flex items-center gap-1"
                              title="Kirim pengingat"
                            >
                              <Bell size={12} /> Ingatkan
                            </button>
                          )}
                          {isLunas && (
                            <button
                              onClick={() => handleKirimLunas(p)}
                              className="text-xs px-2.5 py-1.5 rounded-lg font-medium text-white bg-emerald-600 hover:bg-emerald-500 transition-colors flex items-center gap-1"
                              title="Konfirmasi lunas via WA"
                            >
                              <CheckCircle2 size={12} /> Konfirmasi
                            </button>
                          )}
                          {!isLunas && (
                            <button
                              onClick={() => markLunas(p)}
                              className="text-xs px-2 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 transition-colors"
                            >
                              Tandai Lunas
                            </button>
                          )}
                          <button
                            onClick={() => startEdit(p)}
                            className="text-xs text-blue-400 hover:text-blue-300 font-medium px-1 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(
                                p.id,
                                st?.name ?? "siswa",
                                Number(p.amount)
                              )
                            }
                            className="text-xs text-red-400 hover:text-red-300 font-medium px-1 transition-colors"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PaymentsSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-48 bg-white/10 rounded" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-white/5 rounded-2xl" />
        ))}
      </div>
      <div className="h-64 bg-white/5 rounded-2xl" />
    </div>
  );
}