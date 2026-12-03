"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Wallet, RefreshCw, Plus, Search } from "lucide-react";
import { getPayments, markAsPaid, updateInvoice, cancelInvoice } from "@/lib/services/paymentService";
import type { Payment } from "@/lib/types/payment";
import { formatRupiah, formatDate } from "@/lib/utils/format";
import UpdateInvoiceModal from "@/components/payment/UpdateInvoiceModal";
import MarkPaidModal from "@/components/payment/MarkPaidModal";
import GenerateClassInvoiceModal from "@/components/payment/GenerateClassInvoiceModal";
import PaymentDetailDrawer from "@/components/payment/PaymentDetailDrawer";
import InvoicePDF from "@/components/InvoicePDF";

const STATUS_STYLE: Record<string, string> = {
  tagihan: "bg-amber-100 text-amber-700",
  lunas: "bg-emerald-100 text-emerald-700",
  batal: "bg-rose-100 text-rose-700",
};

export default function AdminPembayaranPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");

  const [showGenerate, setShowGenerate] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [payingPayment, setPayingPayment] = useState<Payment | null>(null);
  const [detailPayment, setDetailPayment] = useState<Payment | null>(null);

  async function load() {
    setLoading(true);
    try {
      setItems(await getPayments({ status: filterStatus, search }));
    } catch (err: any) {
      toast.error("Gagal memuat: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [filterStatus]);

  const tabs = [
    { key: "semua", label: "Semua" },
    { key: "tagihan", label: "Tagihan" },
    { key: "lunas", label: "Lunas" },
  ];

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pembayaran</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola tagihan paket sesi & program.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="px-3 py-2.5 rounded-xl btn-glass text-sm flex items-center gap-1.5"><RefreshCw size={14} /> Refresh</button>
          <button onClick={() => setShowGenerate(true)} className="px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-1.5"><Plus size={16} /> Generate Tagihan</button>
        </div>
      </div>

      <div className="clay rounded-2xl p-4 mb-5 flex flex-col md:flex-row gap-3">
        <div className="flex gap-1 p-1 rounded-xl clay-input w-fit">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setFilterStatus(t.key)} className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${filterStatus === t.key ? "bg-indigo-500 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200/50"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Cari invoice / nama siswa..." className="w-full pl-9 pr-4 py-2.5 rounded-xl clay-input text-sm" />
        </div>
      </div>

      <div className="clay rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-500">Memuat data...</div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-slate-500"><Wallet size={32} className="mx-auto mb-2 opacity-30" /> Tidak ada data tagihan.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-indigo-600 uppercase tracking-wider">
              <tr>
                <th className="text-left p-4">Invoice</th>
                <th className="text-left p-4">Siswa</th>
                <th className="text-left p-4">Keterangan</th>
                <th className="text-right p-4">Jumlah</th>
                <th className="text-center p-4">Status</th>
                <th className="text-right p-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                  <td className="p-4 font-mono text-xs text-slate-600">{p.invoice_no}</td>
                  <td className="p-4">
                    <p className="font-bold text-slate-800">{p.student?.name ?? "—"}</p>
                    <p className="text-[11px] text-slate-500">{p.student?.grade_level}</p>
                  </td>
                  <td className="p-4 text-slate-600 text-xs">
                    <p>{p.period}</p>
                    <p className="text-[11px] text-slate-400">Jatuh tempo: {formatDate(p.due_date)}</p>
                  </td>
                  <td className="p-4 text-right font-bold text-slate-800">{formatRupiah(p.amount)}</td>
                  <td className="p-4 text-center">
                    <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${STATUS_STYLE[p.status ?? "tagihan"]}`}>{p.status}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1.5 items-center">
                      <button onClick={() => setDetailPayment(p)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600" title="Detail">👁️</button>
                      {p.status === "tagihan" && (
                        <>
                          <button onClick={() => setEditingPayment(p)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600" title="Edit">✏️</button>
                          <button onClick={() => setPayingPayment(p)} className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-semibold hover:bg-emerald-200">Lunas</button>
                        </>
                      )}
                      <InvoicePDF
                        invoiceNo={p.invoice_no ?? "-"}
                        date={formatDate(p.created_at)}
                        studentName={p.student?.name ?? "-"}
                        parentName={p.student?.parent_name ?? ""}
                        period={p.period ?? ""}
                        amount={p.amount}
                        method={p.method ?? ""}
                        status={p.status === "lunas" ? "lunas" : "tagihan"}
                        dueDate={p.due_date ? formatDate(p.due_date) : undefined}
                        notes={p.notes ?? undefined}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <GenerateClassInvoiceModal open={showGenerate} onClose={() => setShowGenerate(false)} onSuccess={load} />
      {editingPayment && <UpdateInvoiceModal payment={editingPayment} onClose={() => setEditingPayment(null)} onSuccess={load} />}
      {payingPayment && (
        <MarkPaidModal
          payment={payingPayment}
          studentName={payingPayment.student?.name ?? "-"}
          onClose={() => setPayingPayment(null)}
          onSuccess={load}
        />
      )}
      {detailPayment && (
        <PaymentDetailDrawer
          payment={detailPayment}
          student={detailPayment.student ?? null}
          onClose={() => setDetailPayment(null)}
        />
      )}
    </div>
  );
}