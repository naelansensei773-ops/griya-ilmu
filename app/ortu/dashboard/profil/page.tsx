"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { User, Users, KeyRound, LogOut } from "lucide-react";
import { getCurrentParent, getMyChildren, changeParentPassword, logoutParent } from "@/lib/services/parentAuthService";
import type { ParentSession, ParentChild } from "@/lib/types/parent";
import { displayPhone } from "@/lib/utils/phone";

export default function ProfilPage() {
  const router = useRouter();
  const [session, setSession] = useState<ParentSession | null>(null);
  const [children, setChildren] = useState<ParentChild[]>([]);
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await getCurrentParent();
      if (!p) return;
      setSession(p);
      setChildren(await getMyChildren(p.phone));
    })();
  }, []);

  async function handleChangePwd(e: React.FormEvent) {
    e.preventDefault();
    if (newPwd.length < 6) return toast.error("Password minimal 6 karakter");
    if (newPwd !== confirmPwd) return toast.error("Konfirmasi password tidak cocok");
    setSaving(true);
    try {
      await changeParentPassword(newPwd);
      toast.success("Password berhasil diubah");
      setOldPwd(""); setNewPwd(""); setConfirmPwd("");
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    if (!confirm("Yakin keluar?")) return;
    await logoutParent();
    router.replace("/ortu/login");
  }

  const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold text-slate-800">Profil</h1>

      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <User size={16} className="text-indigo-500" />
          <p className="text-sm font-semibold text-slate-800">Data Orang Tua</p>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Nama</span>
            <span className="text-slate-800">{session?.name ?? "â€”"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Nomor WA</span>
            <span className="text-slate-800 font-mono">{session ? displayPhone(session.phone) : "â€”"}</span>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Users size={16} className="text-emerald-600" />
          <p className="text-sm font-semibold text-slate-800">Anak Terdaftar</p>
        </div>
        {children.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada anak terdaftar.</p>
        ) : (
          <div className="space-y-2">
            {children.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-slate-100/60 border border-slate-200/60">
                <p className="text-sm font-medium text-slate-800">{c.name}</p>
                <p className="text-xs text-slate-500">
                  {c.grade_level ?? "â€”"} â€¢ {c.status ?? "â€”"} â€¢ {c.classes.length} kelas
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleChangePwd} className="glass rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <KeyRound size={16} className="text-amber-600" />
          <p className="text-sm font-semibold text-slate-800">Ganti Password</p>
        </div>
        <input type="password" className={input} placeholder="Password lama (opsional)" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} />
        <input type="password" className={input} placeholder="Password baru" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} />
        <input type="password" className={input} placeholder="Konfirmasi password baru" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} />
        <button type="submit" disabled={saving} className="w-full px-5 py-2.5 rounded-xl btn-primary text-sm">
          {saving ? "Menyimpan..." : "Simpan Password"}
        </button>
      </form>

      <button onClick={handleLogout} className="w-full px-5 py-3 rounded-xl bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border border-rose-500/30 flex items-center justify-center gap-2 text-sm">
        <LogOut size={16} /> Keluar dari Portal
      </button>
    </div>
  );
}