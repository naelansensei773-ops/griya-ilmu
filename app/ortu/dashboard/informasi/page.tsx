"use client";

import { useEffect, useState } from "react";
import { MapPin, Phone, Clock, MessageCircle, BookOpen, Megaphone, Pin } from "lucide-react";
import { SITE, waLink } from "@/lib/config";
import { getActiveAnnouncements } from "@/lib/services/announcementService";
import type { Announcement } from "@/lib/types/announcement";
import { formatDate } from "@/lib/utils/format";
import PinnedMarquee from "@/components/announcement/PinnedMarquee";

export default function InformasiPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingAnn, setLoadingAnn] = useState(true);

  useEffect(() => {
    getActiveAnnouncements()
      .then(setAnnouncements)
      .catch(() => {})
      .finally(() => setLoadingAnn(false));
  }, []);

  const pinned = announcements.filter((a) => a.is_pinned);
  const regular = announcements;

  const cards = [
    { icon: MapPin, title: "Alamat", value: SITE.address, color: "text-indigo-500" },
    { icon: Phone, title: "Telepon", value: SITE.whatsapp, color: "text-emerald-600" },
    { icon: Clock, title: "Jam Operasional", value: SITE.hours, color: "text-purple-600" },
  ];

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">Informasi</h1>
      <p className="text-sm text-slate-500 mb-5">Pengumuman & kontak {SITE.name}</p>

      {/* Running text untuk pengumuman pinned */}
      {!loadingAnn && <PinnedMarquee items={pinned} />}

      {/* Daftar pengumuman */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Megaphone size={18} className="text-amber-600" />
          <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Pengumuman</h2>
        </div>

        {loadingAnn ? (
          <div className="glass rounded-2xl p-6 text-center text-slate-500 text-sm">Memuat pengumuman...</div>
        ) : regular.length === 0 ? (
          <div className="glass rounded-2xl p-6 text-center text-slate-500 text-sm">
            Belum ada pengumuman saat ini.
          </div>
        ) : (
          <div className="space-y-3">
            {regular.map((a) => (
              <div
                key={a.id}
                className={`glass rounded-2xl p-4 ${
                  a.is_pinned ? "border-amber-500/30 bg-amber-500/[0.03]" : ""
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {a.is_pinned && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 border border-amber-500/30 uppercase tracking-wider flex items-center gap-1">
                      <Pin size={10} /> Penting
                    </span>
                  )}
                  <span className="text-[11px] text-slate-500">{formatDate(a.starts_at)}</span>
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">{a.title}</h3>
                <p className="text-sm text-slate-600 whitespace-pre-wrap">{a.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Kontak */}
      <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3">Kontak</h2>
      <div className="space-y-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.title} className="glass rounded-2xl p-4 flex items-start gap-3">
              <Icon className={c.color + " mt-0.5 flex-shrink-0"} size={20} />
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{c.title}</p>
                <p className="text-sm text-slate-800">{c.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <a
        href={waLink("Halo Admin Griya Ilmu, saya ingin bertanya.")}
        target="_blank"
        rel="noreferrer"
        className="mt-5 w-full px-5 py-3 rounded-xl bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 flex items-center justify-center gap-2 text-sm font-medium"
      >
        <MessageCircle size={18} /> Chat Admin via WhatsApp
      </a>

      <div className="mt-5 glass rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen size={16} className="text-indigo-500" />
          <p className="text-sm font-semibold text-slate-800">Program & FAQ</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/#program" className="text-xs px-3 py-1.5 rounded-lg glass-input hover:border-blue-500/40">Program</a>
          <a href="/faq" className="text-xs px-3 py-1.5 rounded-lg glass-input hover:border-blue-500/40">FAQ</a>
          <a href="/galeri" className="text-xs px-3 py-1.5 rounded-lg glass-input hover:border-blue-500/40">Galeri</a>
        </div>
      </div>
    </div>
  );
}