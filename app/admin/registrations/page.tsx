"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MessageCircle, CheckCircle2, Clock, Trash2, Phone } from "lucide-react";
import { getRegistrations, updateRegistrationStatus, acceptRegistration, deleteRegistration, type RegistrationRow } from "@/lib/services/registrationService";
import { waLink } from "@/lib/config";
import { formatDate } from "@/lib/utils/format";

const TABS = [
  { key: "pending", label: "Pending", icon: Clock },
  { key: "dihubungi", label: "Dihubungi", icon: Phone },
  { key: "diterima_selesai", label: "Diterima / Selesai", icon: CheckCircle2 },
] as const;

export default function AdminRegistrationsPage() {
  const [items, setItems] = useState<RegistrationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"pending" | "dihubungi" | "diterima_selesai">("pending");
  const [processing, setProcessing] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setItems(await getRegistrations());
    } catch (err: any) {
      toast.error("Gagal memuat: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = items.filter((i) => i.status === activeTab);

  async function handleHubungi(item: RegistrationRow) {
    const msg = `Halo Bapak/Ibu ${item.parent_name}, kami dari Griya Ilmu ingin mengonfirmasi pendaftaran ananda ${item.student_name} untuk kelas ${item.class?.name}.`;
    window.open(waLink(msg), "_blank");
    
    if (item.status === "pending") {
      try {
        await updateRegistrationStatus(item.id, "dihubungi");
        toast.success("Status diubah ke Dihubungi");
        load();
      } catch (err: any) {
        toast.error("Gagal update status: " + err.message);
      }
    }
  }

  async function handleTerima(item: RegistrationRow) {
    if (!confirm(`Terima ${item.student_name} sebagai siswa dan masukkan ke kelas?`)) return;
    setProcessing(item.id);
    try {
      await acceptRegistration(item);
      toast.success("Siswa berhasil diterima & didaftarkan ke kelas");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + err.message);
    } finally {
      setProcessing(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus data pendaftaran ini?")) return;
    try {
      await deleteRegistration(id);
      toast.success("Data dihapus");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + err.message);
    }
  }

  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Pendaftar</h1>
        <p className="text-sm text-slate-500 mt-1">Kelola pendaftaran calon siswa baru.</p>
      </div>

      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const count = items.filter((i) => i.status === t.key).length;
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 whitespace-nowrap transition ${
                activeTab === t.key ? "bg-indigo-500 text-white shadow-md" : "clay-input text-slate-600"
              }`}
            >
              <Icon size={16} /> {t.label} 
              {count > 0 && <span className={`text-[10px] px-1.5 rounded-full ${activeTab === t.key ? "bg-white/20" : "bg-slate-200"}`}>{count}</span>}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Memuat data...</div>
      ) : filtered.length === 0 ? (
        <div className="clay rounded-2xl p-10 text-center text-slate-500">Tidak ada pendaftar di tab ini.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="clay rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <h3 className="font-bold text-slate-800 text-lg">{item.student_name}</h3>
                <p className="text-sm text-slate-600">Ortu: {item.parent_name} • {item.phone}</p>
                <p className="text-xs text-indigo-600 mt-1 font-semibold">
                  {item.class?.program?.name} - {item.class?.name}
                </p>
                <p className="text-xs text-slate-500 mt-1">Daftar: {formatDate(item.created_at)}</p>
              </div>
              
              <div className="flex gap-2 shrink-0">
                {item.status === "pending" && (
                  <button onClick={() => handleHubungi(item)} className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-700 hover:bg-emerald-200 text-sm font-semibold flex items-center gap-2 transition">
                    <MessageCircle size={16} /> Hubungi via WA
                  </button>
                )}
                {item.status === "dihubungi" && (
                  <button 
                    onClick={() => handleTerima(item)} 
                    disabled={processing === item.id}
                    className="px-4 py-2 rounded-xl btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
                  >
                    <CheckCircle2 size={16} /> {processing === item.id ? "Memproses..." : "Terima Siswa"}
                  </button>
                )}
                <button onClick={() => handleDelete(item.id)} className="p-2 rounded-xl text-rose-500 hover:bg-rose-100 transition">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}