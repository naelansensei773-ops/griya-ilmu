"use client";

import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { MessageCircle, Trash2, CheckCircle2, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { waLink } from "@/lib/payments";

type Registration = {
  id: string;
  student_name: string;
  grade_level: string | null;
  parent_name: string;
  phone: string;
  address: string | null;
  notes: string | null;
  status: string;
  created_at: string;
};

export default function RegistrationsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-500">Memuat...</div>}>
      <RegistrationsContent />
    </Suspense>
  );
}

function RegistrationsContent() {
  const supabase = createClient();
  const [data, setData] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const { data: res, error } = await supabase
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (error) toast.error(error.message);
    else setData(res ?? []);
    setLoading(false);
  }

  async function updateStatus(id: string, newStatus: string) {
    const { error } = await supabase
      .from("registrations")
      .update({ status: newStatus })
      .eq("id", id);
    
    if (error) return toast.error(error.message);
    toast.success("Status diperbarui");
    loadData();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus data pendaftaran "${name}"?`)) return;
    const { error } = await supabase.from("registrations").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Data dihapus");
    loadData();
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">Pendaftar Baru</h1>
        <p className="text-slate-500 text-sm">Daftar calon siswa dari formulir online</p>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] glass-table">
            <thead>
              <tr>
                <th className="p-4 text-left">Tanggal</th>
                <th className="p-4 text-left">Nama Anak</th>
                <th className="p-4 text-left">Ortu & WA</th>
                <th className="p-4 text-left">Catatan</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500 text-sm">Memuat data...</td></tr>
              )}
              {!loading && data.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500 text-sm">Belum ada pendaftar baru.</td></tr>
              )}
              {!loading && data.map((r) => (
                <tr key={r.id}>
                  <td className="p-4 text-sm text-slate-500 whitespace-nowrap">
                    {new Date(r.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td className="p-4 text-sm">
                    <div className="font-medium text-slate-800">{r.student_name}</div>
                    <div className="text-xs text-slate-500">{r.grade_level}</div>
                  </td>
                  <td className="p-4 text-sm">
                    <div className="text-slate-800">{r.parent_name}</div>
                    <div className="text-xs text-emerald-600">{r.phone}</div>
                  </td>
                  <td className="p-4 text-sm text-slate-500 max-w-[200px] truncate" title={r.notes || ""}>
                    {r.notes || "-"}
                  </td>
                  <td className="p-4 text-sm">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      r.status === "pending" ? "bg-orange-500/15 text-orange-300 border-orange-500/30" :
                      r.status === "dihubungi" ? "bg-blue-500/15 text-indigo-600 border-blue-500/30" :
                      "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                    }`}>
                      {r.status === "pending" ? <Clock size={12}/> : <CheckCircle2 size={12}/>}
                      {r.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-right whitespace-nowrap">
                    <a
                      href={waLink(r.phone, `Halo Bapak/Ibu ${r.parent_name}, kami dari Griya Ilmu ingin menindaklanjuti pendaftaran ananda ${r.student_name}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-800 font-medium mr-2 transition-colors"
                    >
                      <MessageCircle size={12} /> Chat
                    </a>
                    <select
                      className="text-xs bg-transparent border border-slate-600 rounded-lg px-2 py-1.5 text-slate-600 mr-2 cursor-pointer focus:outline-none"
                      value={r.status}
                      onChange={(e) => updateStatus(r.id, e.target.value)}
                    >
                      <option value="pending" className="bg-slate-800">Pending</option>
                      <option value="dihubungi" className="bg-slate-800">Dihubungi</option>
                      <option value="selesai" className="bg-slate-800">Selesai</option>
                    </select>
                    <button onClick={() => handleDelete(r.id, r.student_name)} className="text-rose-600 hover:text-rose-600 p-1.5 transition-colors">
                      <Trash2 size={16} />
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