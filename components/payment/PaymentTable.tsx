"use client";

import { useState } from "react";
import {
  MessageCircle,
  Bell,
  CheckCircle2,
  MoreVertical,
  Pencil,
  Eye,
  XCircle,
  Wallet,
  Clock,
} from "lucide-react";
import InvoicePDF from "@/components/InvoicePDF";
import type { Payment, Student } from "@/lib/types/payment";
import {
  formatRupiah,
  formatDateShort,
  formatPeriodLong,
  netAmount,
} from "@/lib/utils/format";
import {
  waLink,
  msgTagihan,
  msgLunas,
  msgPengingat,
  fmtPeriod,
} from "@/lib/payments";
import { toast } from "sonner";

type Props = {
  payments: Payment[];
  studentMap: Map<string, Student>;
  loading: boolean;
  onEdit: (p: Payment) => void;
  onMarkPaid: (p: Payment) => void;
  onViewDetail: (p: Payment) => void;
  onCancel: (p: Payment) => void;
  onManageFee: (s: Student) => void;
};

export default function PaymentTable({
  payments,
  studentMap,
  loading,
  onEdit,
  onMarkPaid,
  onViewDetail,
  onCancel,
  onManageFee,
}: Props) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  function handleKirimTagihan(p: Payment) {
    const st = studentMap.get(p.student_id);
    if (!st?.parent_phone) return toast.error("Nomor WA orang tua belum diisi.");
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
    if (!st?.parent_phone) return toast.error("Nomor WA orang tua belum diisi.");
    const message = msgLunas({
      parentName: st.parent_name ?? "",
      studentName: st.name,
      period: fmtPeriod(p.period),
      amount: Number(p.amount),
      method: p.method ?? "-",
      paidDate: new Date(p.payment_date).toLocaleDateString("id-ID", {
        day: "numeric", month: "long", year: "numeric",
      }),
      invoiceNo: p.invoice_no ?? "-",
    });
    window.open(waLink(st.parent_phone, message), "_blank");
  }

  function handlePengingat(p: Payment) {
    const st = studentMap.get(p.student_id);
    if (!st?.parent_phone) return toast.error("Nomor WA orang tua belum diisi.");
    const message = msgPengingat({
      parentName: st.parent_name ?? "",
      studentName: st.name,
      period: fmtPeriod(p.period),
      amount: Number(p.amount),
      dueDate: p.due_date ?? "-",
    });
    window.open(waLink(st.parent_phone, message), "_blank");
  }

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] glass-table">
          <thead>
            <tr>
              <th className="p-4 text-left">Invoice</th>
              <th className="p-4 text-left">Siswa</th>
              <th className="p-4 text-left">Periode</th>
              <th className="p-4 text-left">Jumlah</th>
              <th className="p-4 text-left">Pembayaran Terakhir</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-500 text-sm">
                  Memuat data...
                </td>
              </tr>
            )}
            {!loading && payments.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500 text-sm">
                  <Wallet size={32} className="mx-auto mb-2 text-slate-600" />
                  Tidak ada transaksi.
                </td>
              </tr>
            )}
            {!loading &&
              payments.map((p) => {
                const st = studentMap.get(p.student_id);
                const isLunas = p.status === "lunas";
                const isBatal = p.status === "batal";
                const total = netAmount(p.amount, p.discount, p.late_fee);

                return (
                  <tr key={p.id} className={`align-top ${isBatal ? "opacity-50" : ""}`}>
                    <td className="p-4 text-sm">
                      <div className="font-mono text-xs text-indigo-600">
                        {p.invoice_no ?? "-"}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {formatDateShort(p.payment_date)}
                      </div>
                    </td>
                    <td className="p-4 text-sm">
                      <div className="font-medium text-slate-800">{st?.name ?? "-"}</div>
                      {st?.parent_phone && (
                        <div className="text-xs text-emerald-600 mt-0.5">
                          WA: {st.parent_phone}
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-sm text-slate-500">
                      {formatPeriodLong(p.period)}
                    </td>
                    <td className="p-4 text-sm font-semibold text-slate-800 whitespace-nowrap">
                      {formatRupiah(total)}
                      {(p.discount ?? 0) > 0 || (p.late_fee ?? 0) > 0 ? (
                        <div className="text-[10px] text-slate-500 font-normal">
                          {p.discount ? `âˆ’ ${formatRupiah(p.discount)}` : ""}
                          {p.late_fee ? ` + ${formatRupiah(p.late_fee)}` : ""}
                        </div>
                      ) : null}
                    </td>
                    <td className="p-4 text-sm">
                      {isLunas && p.paid_at ? (
                        <div>
                          <div className="text-xs text-emerald-600 flex items-center gap-1">
                            <CheckCircle2 size={12} /> {p.method ?? "-"}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {formatDateShort(p.paid_at)}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 flex items-center gap-1">
                          <Clock size={12} /> Belum dibayar
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-sm">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isLunas
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : isBatal
                            ? "bg-rose-500/15 text-rose-600 border border-rose-500/30"
                            : "bg-orange-500/15 text-orange-300 border border-orange-500/30"
                        }`}
                      >
                        {isLunas ? "âœ… Lunas" : isBatal ? "âœ• Batal" : "â³ Tagihan"}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-right">
                      <div className="flex flex-wrap gap-1.5 justify-end items-center">
                        <InvoicePDF
                          invoiceNo={p.invoice_no ?? "-"}
                          date={new Date(p.payment_date).toLocaleDateString("id-ID", {
                            day: "numeric", month: "long", year: "numeric",
                          })}
                          studentName={st?.name ?? "-"}
                          parentName={st?.parent_name ?? ""}
                          period={p.period ?? ""}
                          amount={total}
                          method={p.method ?? "-"}
                          status={isLunas ? "lunas" : "tagihan"}
                          dueDate={p.due_date ?? undefined}
                          notes={p.notes ?? undefined}
                        />

                        {!isLunas && !isBatal && (
                          <>
                            <button
                              onClick={() => handleKirimTagihan(p)}
                              className="text-xs px-2.5 py-1.5 rounded-lg font-medium text-slate-800 bg-emerald-600 hover:bg-emerald-500 transition-colors flex items-center gap-1"
                              title="Kirim tagihan via WA"
                            >
                              <MessageCircle size={12} /> Tagih
                            </button>
                            <button
                              onClick={() => handlePengingat(p)}
                              className="text-xs px-2.5 py-1.5 rounded-lg font-medium text-slate-800 bg-orange-600 hover:bg-orange-500 transition-colors flex items-center gap-1"
                              title="Kirim pengingat"
                            >
                              <Bell size={12} /> Ingatkan
                            </button>
                            <button
                              onClick={() => onMarkPaid(p)}
                              className="text-xs px-2 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 transition-colors"
                            >
                              Lunas
                            </button>
                          </>
                        )}

                        {isLunas && (
                          <button
                            onClick={() => handleKirimLunas(p)}
                            className="text-xs px-2.5 py-1.5 rounded-lg font-medium text-slate-800 bg-emerald-600 hover:bg-emerald-500 transition-colors flex items-center gap-1"
                            title="Konfirmasi lunas via WA"
                          >
                            <CheckCircle2 size={12} /> Konfirmasi
                          </button>
                        )}

                        <div className="relative">
                          <button
                            onClick={() => setOpenMenuId(openMenuId === p.id ? null : p.id)}
                            className="text-xs px-1.5 py-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                          >
                            <MoreVertical size={14} />
                          </button>
                          {openMenuId === p.id && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setOpenMenuId(null)}
                              />
                              <div className="absolute right-0 top-full mt-1 z-20 w-44 glass rounded-xl overflow-hidden border border-slate-200/60 shadow-xl">
                                <button
                                  onClick={() => {
                                    onViewDetail(p);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-2 text-left text-xs text-slate-800 hover:bg-slate-100 flex items-center gap-2"
                                >
                                  <Eye size={12} /> Lihat Detail
                                </button>
                                <button
                                  onClick={() => {
                                    onEdit(p);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-2 text-left text-xs text-slate-800 hover:bg-slate-100 flex items-center gap-2"
                                >
                                  <Pencil size={12} /> Update Tagihan
                                </button>
                                {st && (
                                  <button
                                    onClick={() => {
                                      onManageFee(st);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-3 py-2 text-left text-xs text-indigo-600 hover:bg-slate-100 flex items-center gap-2"
                                  >
                                    <Wallet size={12} /> Atur Tarif
                                  </button>
                                )}
                                {!isBatal && !isLunas && (
                                  <button
                                    onClick={() => {
                                      onCancel(p);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-500/10 flex items-center gap-2"
                                  >
                                    <XCircle size={12} /> Batalkan
                                  </button>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}