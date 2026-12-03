"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Power, Package } from "lucide-react";
import { getPrograms, createProgram, updateProgram, deleteProgram } from "@/lib/services/programService";
import type { Program, ProgramPayload, BillingType } from "@/lib/types/program";
import { formatRupiah } from "@/lib/utils/format";

export default function AdminProgramsPage() {
  const [items, setItems] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Program | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [billingType, setBillingType] = useState<BillingType>("paket_sesi");
  const [sessionCount, setSessionCount] = useState("10");
  const [desc, setDesc] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setItems(await getPrograms());
    } catch (err: any) {
      toast.error("Gagal memuat: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openForm(p: Program | null) {
    setEditing(p);
    setName(p?.name ?? "");
    setBillingType(p?.billing_type ?? "paket_sesi");
    setSessionCount(p?.session_count?.toString() ?? "10");
    setDesc(p?.description ?? "");
    setIsActive(p?.is_active ?? true);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast.error("Nama program wajib diisi");
    setSaving(true);
    try {
      const payload: ProgramPayload = {
        name: name.trim(),
        billing_type: billingType,
        session_count: billingType === "paket_sesi" ? Number(sessionCount) : null,
        description: desc.trim() || null,
        is_active: isActive,
      };
      if (editing) {
        await updateProgram(editing.id, payload);
        toast.success("Program diperbarui");
      } else {
        await createProgram(payload);
        toast.success("Program ditambahkan");
      }
      setShowForm(false);
      load();
    } catch (err: any) {
      toast.error("Gagal: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus program "${name}"? Kelas yang terkait juga bisa terhapus.`)) return;
    try {
      await deleteProgram(id);
      toast.success("Program dihapus");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + err.message);
    }
  }

  const input = "w-full px-4 py-2.5 rounded-xl clay-input text-sm";

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manajemen Program</h1>
          <p className="text-sm text-slate-500 mt-1">Induk dari semua kelas (Reguler, Privat, dll)</p>
        </div>
        <button onClick={() => openForm(null)} className="px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-1.5">
          <Plus size={16} /> Tambah Program
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="clay-strong rounded-2xl p-5 mb-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-800">{editing ? "Edit Program" : "Tambah Program"}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Nama Program</label>
              <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Reguler" />
            </div>
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Tipe Tagihan</label>
              <select className={input} value={billingType} onChange={(e) => setBillingType(e.target.value as BillingType)}>
                <option value="paket_sesi">Paket Sesi</option>
                <option value="per_program">Per Program</option>
              </select>
            </div>
          </div>
          {billingType === "paket_sesi" && (
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Jumlah Sesi (Paket)</label>
              <input type="number" className={input} value={sessionCount} onChange={(e) => setSessionCount(e.target.value)} placeholder="10" />
            </div>
          )}
          <div>
            <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Deskripsi</label>
            <input className={input} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Penjelasan singkat" />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded" />
            Aktifkan program (tampil di form pendaftaran publik)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl btn-primary text-sm">{saving ? "Menyimpan..." : "Simpan"}</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-10 text-slate-500">Memuat program...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((p) => (
            <div key={p.id} className={`clay rounded-2xl p-5 ${!p.is_active ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${p.billing_type === "per_program" ? "bg-purple-100 text-purple-700" : "bg-indigo-100 text-indigo-700"}`}>
                    {p.billing_type === "paket_sesi" ? `${p.session_count} Sesi` : "Per Program"}
                  </span>
                  <h3 className="text-lg font-bold text-slate-800 mt-1">{p.name}</h3>
                </div>
                <Package className="text-indigo-400" size={24} />
              </div>
              <p className="text-sm text-slate-600 mb-4">{p.description || "—"}</p>
              <div className="flex gap-2 border-t border-slate-200/60 pt-3">
                <button onClick={() => openForm(p)} className="flex-1 text-xs px-2 py-1.5 rounded-lg btn-glass flex items-center justify-center gap-1">
                  <Edit size={12} /> Edit
                </button>
                <button onClick={() => handleDelete(p.id, p.name)} className="text-xs px-2 py-1.5 rounded-lg bg-rose-100 text-rose-600 hover:bg-rose-200 flex items-center justify-center gap-1">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}