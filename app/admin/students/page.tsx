"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Plus,
  Edit3,
  Users,
  Search,
  Upload,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Student = {
  id: string;
  name: string;
  phone: string | null;
  grade_level: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  status: string;
};

const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

export default function StudentsPage() {
  const supabase = createClient();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [status, setStatus] = useState("aktif");
  const [error, setError] = useState("");

  async function loadStudents() {
    setLoading(true);
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("name");
    if (error) setError(error.message);
    else setStudents(data ?? []);
    setLoading(false);
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.grade_level ?? "").toLowerCase().includes(q) ||
        (s.parent_name ?? "").toLowerCase().includes(q) ||
        (s.parent_phone ?? "").includes(q) ||
        (s.phone ?? "").includes(q)
    );
  }, [students, search]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setPhone("");
    setGrade("");
    setParentName("");
    setParentPhone("");
    setStatus("aktif");
    setError("");
  }

  function startEdit(s: Student) {
    setEditingId(s.id);
    setName(s.name);
    setPhone(s.phone ?? "");
    setGrade(s.grade_level ?? "");
    setParentName(s.parent_name ?? "");
    setParentPhone(s.parent_phone ?? "");
    setStatus(s.status);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Nama siswa wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      name: name.trim(),
      phone: phone.trim() || null,
      grade_level: grade.trim() || null,
      parent_name: parentName.trim() || null,
      parent_phone: parentPhone.trim() || null,
      status,
    };
    const { error } = editingId
      ? await supabase.from("students").update(payload).eq("id", editingId)
      : await supabase.from("students").insert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      toast.error("Gagal menyimpan: " + error.message);
      return;
    }
    toast.success(editingId ? "Siswa diperbarui" : "Siswa ditambahkan");
    resetForm();
    loadStudents();
  }

  async function handleDelete(id: string, nama: string) {
    if (!confirm(`Hapus siswa "${nama}"? Semua data terkait akan terhapus.`))
      return;
    const { error } = await supabase.from("students").delete().eq("id", id);
    if (error) {
      toast.error("Gagal menghapus: " + error.message);
      return;
    }
    toast.success("Siswa dihapus");
    loadStudents();
  }

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Data Siswa</h1>
          <p className="text-slate-500 text-sm">
            {students.length} siswa terdaftar
          </p>
        </div>
        <Link
          href="/admin/students/import"
          className="px-4 py-2.5 rounded-xl btn-glass text-sm flex items-center gap-2"
        >
          <Upload size={16} /> Import Excel
        </Link>
      </div>

      {/* Form */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4 text-slate-800 flex items-center gap-2">
          {editingId ? (
            <>
              <Edit3 size={18} className="text-indigo-500" />
              Edit Siswa
            </>
          ) : (
            <>
              <Plus size={18} className="text-indigo-500" />
              Tambah Siswa Baru
            </>
          )}
        </h2>

        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <input
            className={input}
            placeholder="Nama siswa *"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className={input}
            placeholder="Kelas (contoh: 5A)"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
          />
          <input
            className={input}
            placeholder="Telepon siswa (opsional)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <select
            className={input}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>

          <div className="sm:col-span-2 border-t border-slate-200/60 pt-3 mt-1">
            <p className="text-xs text-indigo-600 mb-2 font-medium uppercase tracking-wider">
              Data Orang Tua (untuk penagihan WA)
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className={input}
                placeholder="Nama orang tua / wali"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
              />
              <input
                className={input}
                placeholder="No. WhatsApp orang tua (081xxx)"
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
              />
            </div>
          </div>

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
                : "Tambah Siswa"}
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

      {/* Search */}
      <div className="glass rounded-2xl p-4 mb-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama siswa, kelas, nama/WA orang tua..."
            className="w-full pl-11 pr-10 py-2.5 rounded-xl glass-input text-sm"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 transition-colors"
              aria-label="Hapus pencarian"
            >
              <X size={16} />
            </button>
          )}
        </div>
        {search && (
          <p className="text-xs text-slate-500 mt-2">
            {filtered.length} hasil ditemukan
          </p>
        )}
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] glass-table">
            <thead>
              <tr>
                <th className="p-4 text-left">Nama</th>
                <th className="p-4 text-left">Kelas</th>
                <th className="p-4 text-left">Orang Tua</th>
                <th className="p-4 text-left">WA</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-6 text-center text-slate-500 text-sm"
                  >
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-slate-500 text-sm"
                  >
                    <Users
                      size={32}
                      className="mx-auto mb-2 text-slate-600"
                    />
                    {students.length === 0
                      ? "Belum ada siswa. Tambah yang pertama di atas."
                      : "Tidak ada siswa sesuai pencarian."}
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="p-4 text-sm font-medium text-slate-800">
                      {s.name}
                    </td>
                    <td className="p-4 text-sm text-slate-500">
                      {s.grade_level || "-"}
                    </td>
                    <td className="p-4 text-sm text-slate-500">
                      {s.parent_name || "-"}
                    </td>
                    <td className="p-4 text-sm">
                      {s.parent_phone ? (
                        <span className="text-emerald-600">
                          {s.parent_phone}
                        </span>
                      ) : (
                        <span className="text-amber-600 text-xs">
                          âš ï¸ kosong
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-sm">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          s.status === "aktif"
                            ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                            : "bg-slate-500/10 text-slate-500 border border-slate-500/30"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-right whitespace-nowrap">
                      <button
                        onClick={() => startEdit(s)}
                        className="text-indigo-500 hover:text-indigo-600 font-medium mr-3 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(s.id, s.name)}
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