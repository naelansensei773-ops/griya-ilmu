"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Users, Clock, MapPin, Edit, Trash2, Power, BookOpen, Settings } from "lucide-react";
import type { ClassItem } from "@/lib/types/class";
import { formatRupiah } from "@/lib/utils/format";

type Props = {
  item: ClassItem;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
};

export default function ClassCard({ item, onEdit, onDelete, onToggleActive }: Props) {
  const isBundle = (item.class_subjects?.length ?? 0) > 0;
  const subjects = isBundle
    ? item.class_subjects!.map((s) => s.subject).join(" + ")
    : item.subject ?? "â€”";

  return (
    <motion.div
      layout
      className={`glass rounded-2xl p-5 relative ${!item.is_active ? "opacity-60" : ""}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider ${item.type === "private" ? "bg-purple-500/15 text-purple-600 border border-purple-500/30" : "bg-blue-500/15 text-indigo-600 border border-blue-500/30"}`}>
              {item.type}
            </span>
            {isBundle && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-600 border border-amber-500/30">
                Bundle
              </span>
            )}
            {!item.is_active && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider bg-slate-500/15 text-slate-500 border border-slate-500/30">
                Nonaktif
              </span>
            )}
          </div>
          <Link
            href={`/admin/classes/${item.id}`}
            className="font-semibold text-slate-800 hover:text-indigo-600 transition-colors"
          >
            {item.name}
          </Link>
          <p className="text-xs text-indigo-600 mt-0.5 flex items-center gap-1">
            <BookOpen size={12} /> {subjects}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-emerald-600">{formatRupiah(item.price)}</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider">/ bulan</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs text-slate-500 mb-3">
        <div className="flex items-center gap-1">
          <Clock size={12} /> {item.day_of_week ?? "â€”"}
        </div>
        <div className="flex items-center gap-1">
          {item.start_time?.slice(0, 5) ?? "â€”"}â€“{item.end_time?.slice(0, 5) ?? "â€”"}
        </div>
        <div className="flex items-center gap-1">
          <MapPin size={12} /> {item.room ?? "â€”"}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
        <span className="flex items-center gap-1">
          <Users size={12} /> {item.student_count ?? 0}
          {item.max_students ? ` / ${item.max_students}` : ""} siswa
        </span>
        {item.teacher?.name && <span>{item.teacher.name}</span>}
      </div>

      <div className="flex gap-2 pt-3 border-t border-slate-200/60">
        <Link
          href={`/admin/classes/${item.id}`}
          className="flex-1 text-xs px-3 py-1.5 rounded-lg bg-blue-500/15 text-indigo-600 hover:bg-blue-500/25 border border-blue-500/30 flex items-center justify-center gap-1 font-medium"
        >
          <Settings size={12} /> Kelola
        </Link>
        <button onClick={onEdit} className="text-xs px-3 py-1.5 rounded-lg btn-glass flex items-center justify-center gap-1">
          <Edit size={12} />
        </button>
        <button onClick={onToggleActive} className="text-xs px-3 py-1.5 rounded-lg btn-glass flex items-center justify-center gap-1">
          <Power size={12} />
        </button>
        <button onClick={onDelete} className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border border-rose-500/30 flex items-center justify-center gap-1">
          <Trash2 size={12} />
        </button>
      </div>
    </motion.div>
  );
}