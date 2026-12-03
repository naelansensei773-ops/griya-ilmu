"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { getClasses, deleteClass } from "@/lib/services/classService";
import { getPrograms, getDays } from "@/lib/services/programService";
import type { ClassItem, Program, Day } from "@/lib/types/program";
import ClassCard from "@/components/class/ClassCard";
import ClassFormModal from "@/components/class/ClassFormModal";
import { Plus, Search } from "lucide-react";

export default function AdminKelasPage() {
  const [items, setItems] = useState<ClassItem[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [days, setDays] = useState<Day[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClassItem | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [cls, progs, dys] = await Promise.all([getClasses(), getPrograms(), getDays()]);
      setItems(cls);
      setPrograms(progs);
      setDays(dys);
    } catch (err: any) {
      toast.error("Gagal memuat: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const s = search.toLowerCase();
    return items.filter(
      (r) => r.name.toLowerCase().includes(s) || (r.mapel ?? "").toLowerCase().includes(s)
    );
  }, [items, search]);

  async function handleDelete(item: ClassItem) {
    if (!confirm(`Hapus kelas "${item.name}"?`)) return;
    try {
      await deleteClass(item.id);
      toast.success("Kelas dihapus");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + err.message);
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manajemen Kelas</h1>
          <p className="text-sm text-slate-500 mt-1">Daftar kelas dari semua program.</p>
        </div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-1.5">
          <Plus size={16} /> Tambah Kelas
        </button>
      </div>

      <div className="relative mb-5">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama kelas / mapel..." className="w-full pl-9 pr-4 py-2.5 rounded-xl clay-input text-sm" />
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Memuat kelas...</div>
      ) : filtered.length === 0 ? (
        <div className="clay rounded-2xl p-10 text-center text-slate-500">Belum ada kelas.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <ClassCard key={item.id} item={item} onEdit={() => { setEditing(item); setModalOpen(true); }} onDelete={() => handleDelete(item)} />
          ))}
        </div>
      )}

      <ClassFormModal open={modalOpen} editing={editing} programs={programs} days={days} onClose={() => setModalOpen(false)} onSuccess={load} />
    </div>
  );
}