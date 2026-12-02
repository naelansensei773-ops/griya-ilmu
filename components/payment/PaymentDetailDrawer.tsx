"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Clock, CheckCircle2, FileText } from "lucide-react";
import type { Payment, Student } from "@/lib/types/payment";
import { formatRupiah, formatDateLong, formatPeriodLong, netAmount } from "@/lib/utils/format";

type Props = {
  payment: Payment | null;
  student: Student | null;
  onClose: () => void;
};

export default function PaymentDetailDrawer({ payment, student, onClose }: Props) {
  if (!payment) return null;

  const total = netAmount(payment.amount, payment.discount, payment.late_fee);
  const isLunas = payment.status === "lunas";

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="glass w-full max-w-md h-full overflow-y-auto p-6"
          initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-slate-800">Detail Invoice</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4">
            <div className="glass-input rounded-xl p-4">
              <div className="text-xs text-slate-500 font-mono">{payment.invoice_no}</div>
              <div className="text-lg font-bold text-slate-800 mt-1">{student?.name ?? "-"}</div>
              <div className="text-xs text-slate-500 mt-0.5">Periode: {formatPeriodLong(payment.period)}</div>
              <div className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                isLunas
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "bg-orange-500/15 text-orange-300 border border-orange-500/30"
              }`}>
                {isLunas ? "âœ… Lunas" : "â³ Tagihan"}
              </div>
            </div>

            <div className="glass-input rounded-xl p-4 space-y-2">
              <div className="text-xs text-indigo-600 uppercase tracking-wider mb-2">Rincian</div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Nominal dasar</span>
                <span className="text-slate-800">{formatRupiah(payment.amount)}</span>
              </div>
              {(payment.discount ?? 0) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Diskon</span>
                  <span className="text-rose-600">âˆ’ {formatRupiah(payment.discount)}</span>
                </div>
              )}
              {(payment.late_fee ?? 0) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Denda</span>
                  <span className="text-amber-600">+ {formatRupiah(payment.late_fee)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm border-t border-slate-200/60 pt-2 mt-2">
                <span className="text-slate-800 font-semibold">Total</span>
                <span className="text-emerald-600 font-bold">{formatRupiah(total)}</span>
              </div>
            </div>

            <div className="glass-input rounded-xl p-4">
              <div className="text-xs text-indigo-600 uppercase tracking-wider mb-3">Timeline</div>
              <div className="space-y-3">
                <TimelineItem icon={<FileText size={14} />} label="Invoice dibuat" date={formatDateLong(payment.created_at)} color="text-indigo-500" />
                {payment.due_date && (
                  <TimelineItem icon={<Clock size={14} />} label="Jatuh tempo" date={formatDateLong(payment.due_date)} color="text-amber-600" />
                )}
                {isLunas && payment.paid_at && (
                  <TimelineItem icon={<CheckCircle2 size={14} />} label={`Lunas (${payment.method ?? "-"})`} date={formatDateLong(payment.paid_at)} color="text-emerald-600" />
                )}
              </div>
            </div>

            {payment.notes && (
              <div className="glass-input rounded-xl p-4">
                <div className="text-xs text-indigo-600 uppercase tracking-wider mb-1.5">Catatan</div>
                <div className="text-sm text-slate-600 italic">{payment.notes}</div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function TimelineItem({ icon, label, date, color }: { icon: React.ReactNode; label: string; date: string; color: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className={`mt-0.5 ${color}`}>{icon}</div>
      <div className="flex-1">
        <div className="text-sm text-slate-800">{label}</div>
        <div className="text-xs text-slate-500">{date}</div>
      </div>
    </div>
  );
}