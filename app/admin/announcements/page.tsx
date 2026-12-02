"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Power, Pin, Megaphone } from "lucide-react";
import type { Announcement } from "@/lib/types/announcement";
import {
  getAllAnnouncements, deleteAnnouncement, toggleAnnouncementActive,
} from "@/lib/services/announcementService";
import AnnouncementFormModal from "@/components/announcement/AnnouncementFormModal";
import { formatDate } from "@/lib/utils/format";

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);

  async function load() {
    setLoading(true);
    try {
      setItems(await getAllAnnouncements());
    } catch (err: any) {
      toast.error("Gagal memuat: " + (err.message ?? "unknown"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(item: Announcement) {
    if (!confirm(`Hapus pengumuman "${item.title}"?`)) return;
    try {
      await deleteAnnouncement(item.id);
      toast.success("Pengumuman dihapus");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    }
  }

  async function handleToggle(item: Announcement) {
    try {
      await toggleAnnouncementActive(item.id, !item.is_active);
      toast.success(item.is_active ? "Dinonaktifkan" : "Diaktifkan");
      load();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pengumuman</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola pengumuman yang tampil di portal orang tua
          </p>
        </div>
        <button
          onClick={() => { setEditing(null); setModalOpen(true); }}
          className="px-4 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-1.5"
        >
          <Plus size={16} /> Tambah
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Memuat...</div>
      ) : items.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-slate-500">
          <Megaphone size={36} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">Belum ada pengumuman. Klik "Tambah" untuk mulai.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const now = new Date().toISOString().slice(0, 10);
            const aktifSekarang =
              item.is_active &&
              item.starts_at <= now &&
              (!item.ends_at || item.ends_at >= now);
            return (
              <div key={item.id} className={`glass rounded-2xl p-4 ${!aktifSekarang ? "opacity-70" : ""}`}>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {item.is_pinned && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 border border-amber-500/30 uppercase tracking-wider flex items-center gap-1">
                          <Pin size={10} /> Pinned
                        </span>
                      )}
                      {aktifSekarang ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                          Tampil
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-500 border border-slate-500/30 uppercase tracking-wider">
                          Tidak Tampil
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-800">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatDate(item.starts_at)}
                      {item.ends_at && ` â€” ${formatDate(item.ends_at)}`}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 whitespace-pre-wrap mb-3">{item.content}</p>
                <div className="flex gap-2 pt-2 border-t border-slate-200/60">
                  <button onClick={() => { setEditing(item); setModalOpen(true); }} className="text-xs px-3 py-1.5 rounded-lg btn-glass flex items-center gap-1">
                    <Edit size={12} /> Edit
                  </button>
                  <button onClick={() => handleToggle(item)} className="text-xs px-3 py-1.5 rounded-lg btn-glass flex items-center gap-1">
                    <Power size={12} /> {item.is_active ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                  <button onClick={() => handleDelete(item)} className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border border-rose-500/30 flex items-center gap-1">
                    <Trash2 size={12} /> Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AnnouncementFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSuccess={load}
      />
    </div>
  );
}