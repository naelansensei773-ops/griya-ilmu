"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { toast } from "sonner";
import type { Announcement, AnnouncementPayload } from "@/lib/types/announcement";
import { createAnnouncement, updateAnnouncement } from "@/lib/services/announcementService";

type Props = {
  open: boolean;
  editing: Announcement | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function AnnouncementFormModal({ open, editing, onClose, onSuccess }: Props) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [startsAt, setStartsAt] = useState(new Date().toISOString().slice(0, 10));
  const [endsAt, setEndsAt] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      setTitle(editing.title);
      setContent(editing.content);
      setStartsAt(editing.starts_at);
      setEndsAt(editing.ends_at ?? "");
      setIsPinned(editing.is_pinned);
      setIsActive(editing.is_active);
    } else {
      setTitle("");
      setContent("");
      setStartsAt(new Date().toISOString().slice(0, 10));
      setEndsAt("");
      setIsPinned(false);
      setIsActive(true);
    }
  }, [editing, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return toast.error("Judul wajib diisi");
    if (!content.trim()) return toast.error("Isi pengumuman wajib diisi");
    if (endsAt && endsAt < startsAt) return toast.error("Tanggal berakhir tidak boleh sebelum mulai");

    setSaving(true);
    try {
      const payload: AnnouncementPayload = {
        title: title.trim(),
        content: content.trim(),
        starts_at: startsAt,
        ends_at: endsAt || null,
        is_pinned: isPinned,
        is_active: isActive,
      };
      if (editing) {
        await updateAnnouncement(editing.id, payload);
        toast.success("Pengumuman diperbarui");
      } else {
        await createAnnouncement(payload);
        toast.success("Pengumuman ditambahkan");
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Gagal: " + (err.message ?? "unknown"));
    } finally {
      setSaving(false);
    }
  }

  const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="glass rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-800">
                {editing ? "Edit Pengumuman" : "Tambah Pengumuman"}
              </h2>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-800 p-1">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Judul</label>
                <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: Libur Lebaran" />
              </div>
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Isi Pengumuman</label>
                <textarea
                  className={input + " min-h-[100px]"}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tulis pengumuman lengkap di sini..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Mulai</label>
                  <input type="date" className={input} value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Berakhir (opsional)</label>
                  <input type="date" className={input} value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} className="rounded" />
                Pin di atas (selalu tampil paling atas)
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded" />
                Aktifkan (tampil di portal ortu)
              </label>

              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="flex-1 px-5 py-2.5 rounded-xl btn-primary text-sm">
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
                <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl btn-glass text-sm">Batal</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}