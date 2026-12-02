"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Edit3, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Teacher = {
  id: string;
  name: string;
  subject: string | null;
  phone: string | null;
  email: string | null;
  created_at: string;
};

const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

export default function TeachersPage() {
  const supabase = createClient();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  async function loadTeachers() {
    setLoading(true);
    const { data, error } = await supabase
      .from("teachers")
      .select("*")
      .order("name");
    if (error) setError(error.message);
    else setTeachers(data ?? []);
    setLoading(false);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setSubject("");
    setPhone("");
    setEmail("");
    setError("");
  }

  function startEdit(t: Teacher) {
    setEditingId(t.id);
    setName(t.name);
    setSubject(t.subject ?? "");
    setPhone(t.phone ?? "");
    setEmail(t.email ?? "");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Nama pengajar wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      name: name.trim(),
      subject: subject.trim() || null,
      phone: phone.trim() || null,
      email: email.trim() || null,
    };
    const { error } = editingId
      ? await supabase.from("teachers").update(payload).eq("id", editingId)
      : await supabase.from("teachers").insert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success(editingId ? "Pengajar diperbarui" : "Pengajar ditambahkan");
    resetForm();
    loadTeachers();
  }

  async function handleDelete(id: string, nama: string) {
    if (!confirm(`Hapus pengajar "${nama}"?`)) return;
    const { error } = await supabase.from("teachers").delete().eq("id", id);
    if (error) {
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success("Pengajar dihapus");
    loadTeachers();
  }

  useEffect(() => {
    loadTeachers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">Data Pengajar</h1>
        <p className="text-slate-500 text-sm">
          {teachers.length} pengajar terdaftar
        </p>
      </div>

      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4 text-slate-800 flex items-center gap-2">
          {editingId ? (
            <>
              <Edit3 size={18} className="text-indigo-500" />
              Edit Pengajar
            </>
          ) : (
            <>
              <Plus size={18} className="text-indigo-500" />
              Tambah Pengajar Baru
            </>
          )}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <input
            className={input}
            placeholder="Nama pengajar *"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className={input}
            placeholder="Mata pelajaran"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <input
            className={input}
            placeholder="Nomor telepon / WA"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            type="email"
            className={input}
            placeholder="Email (opsional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && (
            <div className="sm:col-span-2 text-sm text-rose-600 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
              {error}
            </div>
          )}
          <div className="sm:col-span-2 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl btn-primary text-sm"
            >
              {saving
                ? "Menyimpan..."
                : editingId
                ? "Simpan Perubahan"
                : "Tambah Pengajar"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl btn-glass text-sm"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full glass-table">
            <thead>
              <tr>
                <th className="p-4 text-left">Nama</th>
                <th className="p-4 text-left">Mapel</th>
                <th className="p-4 text-left">Telepon</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500 text-sm">
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading && teachers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500 text-sm">
                    <GraduationCap size={32} className="mx-auto mb-2 text-slate-600" />
                    Belum ada pengajar.
                  </td>
                </tr>
              )}
              {!loading &&
                teachers.map((t) => (
                  <tr key={t.id}>
                    <td className="p-4 text-sm font-medium text-slate-800">
                      {t.name}
                    </td>
                    <td className="p-4 text-sm text-slate-500">
                      {t.subject || "-"}
                    </td>
                    <td className="p-4 text-sm text-slate-500">
                      {t.phone || "-"}
                    </td>
                    <td className="p-4 text-sm text-slate-500 break-all">
                      {t.email || "-"}
                    </td>
                    <td className="p-4 text-sm text-right whitespace-nowrap">
                      <button
                        onClick={() => startEdit(t)}
                        className="text-indigo-500 hover:text-indigo-600 font-medium mr-3 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(t.id, t.name)}
                        className="text-rose-600 hover:text-rose-600 font-medium transition-colors"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}