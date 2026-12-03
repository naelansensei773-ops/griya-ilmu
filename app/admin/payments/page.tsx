"use client";

import { useState, useEffect } from "react";
import { Search, Plus, FileText, CheckCircle2, AlertCircle, Eye, Edit, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";

// Services & Types
import { fetchPayments, fetchStudents, deletePayment } from "@/lib/services/paymentService";
import { fmtRupiah, fmtPeriod } from "@/lib/payments";
import type { Payment, PaymentFilter, Student } from "@/lib/types/payment";

// Components
import GenerateInvoiceModal from "@/components/payment/GenerateInvoiceModal";
import ManualInvoiceModal from "@/components/payment/ManualInvoiceModal";
import UpdateInvoiceModal from "@/components/payment/UpdateInvoiceModal";
import MarkPaidModal from "@/components/payment/MarkPaidModal";
import PaymentDetailDrawer from "@/components/payment/PaymentDetailDrawer";
import InvoicePDF from "@/components/InvoicePDF";

const TABS = [
  { key: "semua", label: "Semua" },
  { key: "tagihan", label: "Tagihan" },
  { key: "lunas", label: "Lunas" },
  { key: "batal", label: "Batal" },
] as const;

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [filter, setFilter] = useState<PaymentFilter>({ status: "semua", search: "" });
  
  // Modal States
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [isMarkPaidOpen, setIsMarkPaidOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [detailPayment, setDetailPayment] = useState<Payment | null>(null);

  // Load Data
  async function loadData() {
    setLoading(true);
    try {
      const [pRes, sRes] = await Promise.all([
        fetchPayments(filter),
        fetchStudents()
      ]);
      setPayments(pRes);
      setStudents(sRes);
    } catch (err: any) {
      toast.error("Gagal memuat data: " + (err.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [filter.status]);

  // Handlers
  const handleUpdateClick = (p: Payment) => {
    setSelectedPayment(p);
    setIsUpdateOpen(true);
  };

  const handleMarkPaidClick = (p: Payment) => {
    setSelectedPayment(p);
    setIsMarkPaidOpen(true);
  };

  const handleDetailClick = (p: Payment) => {
    setDetailPayment(p);
    setIsDetailOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus tagihan ini? Tindakan ini tidak dapat dibatalkan.")) return;
    try {
      await deletePayment(id);
      toast.success("Tagihan berhasil dihapus");
      loadData();
    } catch (err: any) {
      toast.error("Gagal menghapus: " + (err.message ?? "Unknown"));
    }
  };

  const handleSuccess = () => {
    loadData();
    setIsUpdateOpen(false);
    setIsMarkPaidOpen(false);
    setIsGenerateOpen(false);
    setIsManualOpen(false);
    setSelectedPayment(null);
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "lunas":
        return <span className="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 flex items-center gap-1 w-fit"><CheckCircle2 size={12} /> Lunas</span>;
      case "batal":
        return <span className="px-2 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 flex items-center gap-1 w-fit"><AlertCircle size={12} /> Batal</span>;
      default:
        return <span className="px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 flex items-center gap-1 w-fit"><FileText size={12} /> Tagihan</span>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pembayaran & Tagihan</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola invoice, status pembayaran, dan generate tagihan massal.</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setIsManualOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-100 text-emerald-700 hover:bg-emerald-200 text-sm font-semibold flex items-center gap-2 transition"
          >
            <Plus size={16} /> Input Manual
          </button>
          
          <button
            onClick={() => setIsGenerateOpen(true)}
            className="px-4 py-2.5 rounded-xl btn-primary text-sm font-semibold flex items-center gap-2 transition"
          >
            <Sparkles size={16} /> Generate Tagihan Bulanan
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="clay rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter((prev) => ({ ...prev, status: tab.key }))}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                filter.status === tab.key
                  ? "bg-indigo-500 text-white shadow-md"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Cari nama siswa..."
            className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            value={filter.search || ""}
            onChange={(e) => setFilter((prev) => ({ ...prev, search: e.target.value }))}
          />
        </div>
      </div>

      {/* Table */}
      <div className="clay rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Memuat data tagihan...</div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center text-slate-500">Tidak ada data tagihan.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">No. Invoice</th>
                  <th className="px-4 py-3">Siswa</th>
                  <th className="px-4 py-3">Periode</th>
                  <th className="px-4 py-3 text-right">Jumlah</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.invoice_no || "-"}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{p.student?.name || "Siswa Dihapus"}</div>
                      <div className="text-xs text-slate-500">{p.student?.parent_name || "-"}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.period ? fmtPeriod(p.period) : "-"}
                      {p.due_date && <div className="text-xs text-rose-500 mt-0.5">Jatuh tempo: {new Date(p.due_date).toLocaleDateString("id-ID")}</div>}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-800">
                      {fmtRupiah(p.amount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {getStatusBadge(p.status)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleDetailClick(p)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition"
                          title="Detail"
                        >
                          <Eye size={16} />
                        </button>
                        
                        {p.status === "tagihan" && (
                          <>
                            <button
                              onClick={() => handleUpdateClick(p)}
                              className="p-2 rounded-lg text-slate-500 hover:bg-amber-50 hover:text-amber-600 transition"
                              title="Edit Invoice"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleMarkPaidClick(p)}
                              className="p-2 rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 transition"
                              title="Tandai Lunas"
                            >
                              <CheckCircle2 size={16} />
                            </button>
                          </>
                        )}
                        
                        {/* TOMBOL HAPUS BARU */}
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                          title="Hapus Tagihan"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* MODALS & DRAWERS                           */}
      {/* ========================================== */}
      
      <GenerateInvoiceModal
        open={isGenerateOpen}
        onClose={() => setIsGenerateOpen(false)}
        onSuccess={handleSuccess}
      />

      <ManualInvoiceModal
        open={isManualOpen}
        onClose={() => setIsManualOpen(false)}
        onSuccess={handleSuccess}
      />

      {selectedPayment && (
        <>
          <UpdateInvoiceModal
            payment={selectedPayment}
            onClose={() => { setIsUpdateOpen(false); setSelectedPayment(null); }}
            onSuccess={handleSuccess}
          />
          <MarkPaidModal
            payment={selectedPayment}
            studentName={selectedPayment.student?.name ?? "-"}
            onClose={() => { setIsMarkPaidOpen(false); setSelectedPayment(null); }}
            onSuccess={handleSuccess}
          />
        </>
      )}

      {detailPayment && (
        <PaymentDetailDrawer
          payment={detailPayment}
          student={detailPayment.student ?? null}
          onClose={() => { setIsDetailOpen(false); setDetailPayment(null); }}
        />
      )}

      {detailPayment && detailPayment.status !== "batal" && (
        <div className="hidden">
          <InvoicePDF
            invoiceNo={detailPayment.invoice_no || "DRAFT"}
            date={new Date(detailPayment.created_at).toLocaleDateString("id-ID")}
            studentName={detailPayment.student?.name || "-"}
            parentName={detailPayment.student?.parent_name || "-"}
            period={detailPayment.period ? fmtPeriod(detailPayment.period) : "-"}
            amount={detailPayment.amount}
            method={detailPayment.method || "Belum Dibayar"}
            status={detailPayment.status === "lunas" ? "lunas" : "tagihan"}
            dueDate={detailPayment.due_date || undefined}
            notes={detailPayment.notes || undefined}
          />
        </div>
      )}
    </div>
  );
}