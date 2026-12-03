"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Users, Edit, Trash2, BookOpen, Clock } from "lucide-react";
import type { ClassItem } from "@/lib/types/program";
import { formatRupiah } from "@/lib/utils/format";

type Props = {
  item: ClassItem;
  onEdit: () => void;
  onDelete: () => void;
};

export default function ClassCard({ item, onEdit, onDelete }: Props) {
  const days = item.class_days?.map((cd) => cd.days?.name).filter(Boolean).join(", ") ?? "Fleksibel";
  const statusColor = item.status === "dibuka" ? "bg-emerald-100 text-emerald-700" : item.status === "draft" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600";
  const billingLabel = item.billing_mode === "paket_sesi" ? `${item.session_count} Sesi` : "Per Program";

  return (
    <motion.div layout className="clay rounded-2xl p-5 relative">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700">
              {item.program?.name ?? "Program"}
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${statusColor}`}>
              {item.status}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-purple-100 text-purple-700">
              {billingLabel}
            </span>
          </div>
          <Link href={`/admin/classes/${item.id}`} className="font-bold text-slate-800 hover:text-indigo-600 transition-colors">
            {item.name}
          </Link>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <BookOpen size={12} /> {item.mapel ?? "—"} • {item.jenjang ?? "—"} {item.tingkat ?? ""}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-indigo-600">{formatRupiah(item.price)}</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider">{item.billing_mode === "paket_sesi" ? "per paket" : "per program"}</p>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
        <span className="flex items-center gap-1"><Clock size={12} /> {days}</span>
        <span className="flex items-center gap-1"><Users size={12} /> {item.student_count ?? 0} / {item.capacity_max} siswa</span>
      </div>

      <div className="flex gap-2 pt-3 border-t border-slate-200/60">
        <Link href={`/admin/classes/${item.id}`} className="flex-1 text-xs px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 flex items-center justify-center gap-1 font-semibold">
          Kelola Kelas
        </Link>
        <button onClick={onEdit} className="text-xs px-3 py-1.5 rounded-lg btn-glass flex items-center justify-center gap-1"><Edit size={12} /></button>
        <button onClick={onDelete} className="text-xs px-3 py-1.5 rounded-lg bg-rose-100 text-rose-600 hover:bg-rose-200 border border-rose-200 flex items-center justify-center gap-1"><Trash2 size={12} /></button>
      </div>
    </motion.div>
  );
}