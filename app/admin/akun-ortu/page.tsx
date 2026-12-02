"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Users, Search, RefreshCw, KeyRound, UserPlus, MessageCircle } from "lucide-react";
import type { ParentAccountRow } from "@/lib/services/parentAccountService";
import { waLink } from "@/lib/config";

export default function AkunOrtuPage() {
  const [rows, setRows] = useState<ParentAccountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [processing, setProcessing] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/parent-accounts");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal memuat");
      setRows(json.data ?? []);
    } catch (err: any) {
      toast.error(err.message ?? "Gagal memuat");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      r.display_phone.includes(s) ||
      (r.parent_name ?? "").toLowerCase().includes(s) ||
      r.children.some((c) => c.name.toLowerCase().includes(s))
    );
  });

  async function handleGenerate(phone: string) {
    if (!confirm("Generate akun ortu baru? Password default akan dibuat.")) return;
    setProcessing(phone);
    try {
      const res = await fetch("/api/admin/parent-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal");
      toast.success(`Akun dibuat. Password: ${json.data.password}`);
      load();
    } catch (err: any) {
      toast.error(err.message ?? "Gagal");
    } finally {
      setProcessing(null);
    }
  }

  async function handleReset(phone: string) {
    if (!confirm("Reset password ke default? Password lama tidak berlaku.")) return;
    setProcessing(phone);
    try {
      const res = await fetch("/api/admin/parent-accounts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal");
      toast.success(`Password direset ke: ${json.data.password}`);
      load();
    } catch (err: any) {
      toast.error(err.message ?? "Gagal");
    } finally {
      setProcessing(null);
    }
  }

  function handleWA(row: ParentAccountRow) {
    const msg = row.has_account
      ? `Halo ${row.parent_name ?? "Bapak/Ibu"}, akun portal orang tua Griya Ilmu sudah aktif.\n\nLogin di: ${typeof window !== "undefined" ? window.location.origin : ""}/ortu/login\nNomor WA: ${row.display_phone}\nPassword: griya${row.phone.slice(-4)}\n\nSilakan ganti password setelah login pertama.`
      : `Halo ${row.parent_name ?? "Bapak/Ibu"}, akun portal orang tua Griya Ilmu akan segera dibuat. Mohon tunggu informasi selanjutnya.`;
    window.open(waLink(msg), "_blank");
  }

  const stats = {
    total: rows.length,
    aktif: rows.filter((r) => r.has_account).length,
    belum: rows.filter((r) => !r.has_account).length,
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Akun Orang Tua</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola akun portal orang tua â€” generate & reset password
          </p>
        </div>
        <button onClick={load} className="px-3 py-2 rounded-xl btn-glass text-sm flex items-center gap-1.5">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wider">Total Ortu</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-emerald-300 uppercase tracking-wider">Sudah Aktif</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.aktif}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-amber-600 uppercase tracking-wider">Belum Dibuat</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.belum}</p>
        </div>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor WA, nama ortu, atau nama anak..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-sm"
        />
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Memuat...</div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-slate-500">
          <Users size={32} className="mx-auto mb-2 opacity-40" />
          {search ? "Tidak ada akun yang cocok." : "Belum ada data ortu."}
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100/60 text-xs text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="text-left p-3">Orang Tua</th>
                <th className="text-left p-3">Anak</th>
                <th className="text-center p-3">Status</th>
                <th className="text-left p-3">Login Terakhir</th>
                <th className="text-right p-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.phone} className="border-t border-slate-200/40">
                  <td className="p-3">
                    <p className="text-slate-800 font-medium">{r.parent_name ?? "â€”"}</p>
                    <p className="text-xs text-indigo-600 font-mono">{r.display_phone}</p>
                  </td>
                  <td className="p-3 text-slate-600">
                    {r.children.map((c) => (
                      <div key={c.id} className="text-xs">
                        {c.name} <span className="text-slate-500">({c.grade_level ?? "â€”"})</span>
                      </div>
                    ))}
                  </td>
                  <td className="p-3 text-center">
                    {r.has_account ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                        Aktif
                      </span>
                    ) : (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 border border-amber-500/30 uppercase tracking-wider">
                        Belum
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-xs text-slate-500">
                    {r.last_sign_in ? new Date(r.last_sign_in).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "â€”"}
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1.5">
                      {r.has_account ? (
                        <button
                          onClick={() => handleReset(r.phone)}
                          disabled={processing === r.phone}
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border border-amber-500/30 flex items-center gap-1"
                          title="Reset password ke default"
                        >
                          <KeyRound size={12} /> Reset
                        </button>
                      ) : (
                        <button
                          onClick={() => handleGenerate(r.phone)}
                          disabled={processing === r.phone}
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-blue-500/10 text-indigo-600 hover:bg-blue-500/20 border border-blue-500/30 flex items-center gap-1"
                          title="Buat akun baru"
                        >
                          <UserPlus size={12} /> Generate
                        </button>
                      )}
                      <button
                        onClick={() => handleWA(r)}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30 flex items-center gap-1"
                        title="Kirim info login via WA"
                      >
                        <MessageCircle size={12} /> WA
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}