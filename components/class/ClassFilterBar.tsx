"use client";

import { Search, Plus } from "lucide-react";
import type { ClassType } from "@/lib/types/class";

type Props = {
  search: string;
  onSearch: (v: string) => void;
  typeFilter: ClassType | "semua";
  onTypeFilter: (v: ClassType | "semua") => void;
  onlyActive: boolean;
  onOnlyActive: (v: boolean) => void;
  onAdd: () => void;
};

export default function ClassFilterBar({
  search, onSearch, typeFilter, onTypeFilter, onlyActive, onOnlyActive, onAdd,
}: Props) {
  const tabs: { key: ClassType | "semua"; label: string }[] = [
    { key: "semua", label: "Semua" },
    { key: "reguler", label: "Reguler" },
    { key: "private", label: "Private" },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-3 mb-5">
      <div className="flex gap-1 p-1 rounded-xl glass w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => onTypeFilter(t.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              typeFilter === t.key
                ? "bg-blue-500/20 text-indigo-600 border border-blue-500/30"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="relative flex-1">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Cari nama kelas / mapel..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-sm"
        />
      </div>

      <label className="flex items-center gap-2 text-xs text-slate-600 px-3 py-2 rounded-xl glass cursor-pointer whitespace-nowrap">
        <input type="checkbox" checked={onlyActive} onChange={(e) => onOnlyActive(e.target.checked)} className="rounded" />
        Hanya aktif
      </label>

      <button onClick={onAdd} className="px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-1.5 whitespace-nowrap">
        <Plus size={16} /> Tambah Kelas
      </button>
    </div>
  );
}