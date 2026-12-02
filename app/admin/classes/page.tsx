"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { ClassItem, ClassType } from "@/lib/types/class";
import { getClasses, deleteClass, toggleClassActive } from "@/lib/services/classService";
import ClassCard from "@/components/class/ClassCard";
import ClassFilterBar from "@/components/class/ClassFilterBar";
import ClassFormModal from "@/components/class/ClassFormModal";

export default function AdminKelasPage() {
  const [items, setItems] = useState<ClassItem[]>([]);
  const [teachers, setTeachers] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ClassType | "semua">("semua");
  const [onlyActive, setOnlyActive] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClassItem | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [cls, supabase] = await Promise.all([
        getClasses({ onlyActive }),
        Promise.resolve(createClient()),
      ]);
      setItems(cls);
      const { data: t } = await supabase.from("teachers").select("id, name").order("name");
      setTeachers(t ?? []);
    } catch (err: any) {
      toast.error("Gagal memuat: " + (err.message ?? "unknown"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [onlyActive]);

  const filtered = useMemo(() => {
    let rows = items;
    if (typeFilter !== "semua") rows = rows.filter((r) => r.type === typeFilter);
    if (search.trim()) {
      const s = search.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(s) ||
          (r.subject ?? "").toLowerCase().includes(s) ||
          (r.class_subjects ?? []).some((cs) => cs.subject.toLowerCase().includes(s)),
      );
    }
    return rows;
  }, [items, typeFilter, search]);

  async function handleDelete(item: ClassItem) {
    if (!confirm(`Hapus kelas "${item.name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await deleteClass(item.id);
      toast.success("Kelas dihapus");
      load();
    } catch (err: any) {
      toast.error("Gagal hapus: " + (err.message ?? "unknown"));
    }
  }

  async function handleToggle(item: ClassItem) {
    try {
      await toggleClassActive(item.id, !item.is_active);
      toast.success(item.is_active ? "Kelas dinonaktifkan" : "Kelas diaktifkan");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    }
  }

  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Manajemen Kelas</h1>
        <p className="text-sm text-slate-500 mt-1">
          Kelola kelas reguler & private, atur harga, dan mapel bundle.
        </p>
      </div>

      <ClassFilterBar
        search={search} onSearch={setSearch}
        typeFilter={typeFilter} onTypeFilter={setTypeFilter}
        onlyActive={onlyActive} onOnlyActive={setOnlyActive}
        onAdd={() => { setEditing(null); setModalOpen(true); }}
      />

      {loading ? (
        <div className="text-center py-16 text-slate-500">Memuat kelas...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          {search || typeFilter !== "semua"
            ? "Tidak ada kelas yang cocok dengan filter."
            : "Belum ada kelas. Klik 'Tambah Kelas' untuk mulai."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <ClassCard
              key={item.id}
              item={item}
              onEdit={() => { setEditing(item); setModalOpen(true); }}
              onDelete={() => handleDelete(item)}
              onToggleActive={() => handleToggle(item)}
            />
          ))}
        </div>
      )}

      <ClassFormModal
        open={modalOpen}
        editing={editing}
        teachers={teachers}
        onClose={() => setModalOpen(false)}
        onSuccess={load}
      />
    </div>
  );
}