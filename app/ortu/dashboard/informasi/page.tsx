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
    { icon: Phone, title: "Telepon", value: SITE.whatsapp, color: "text-emerald-500" },
    { icon: Clock, title: "Jam Operasional", value: SITE.hours, color: "text-purple-500" },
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
          <Megaphone size={18} className="text-indigo-500" />
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Pengumuman</h2>
        </div>

        {loadingAnn ? (
          <div className="clay rounded-2xl p-6 text-center text-slate-500 text-sm">Memuat pengumuman...</div>
        ) : regular.length === 0 ? (
          <div className="clay rounded-2xl p-6 text-center text-slate-500 text-sm">
            Belum ada pengumuman saat ini.
          </div>
        ) : (
          <div className="space-y-3">
            {regular.map((a) => (
              <div
                key={a.id}
                className={`clay rounded-2xl p-5 ${
                  a.is_pinned ? "border border-indigo-200/60 bg-indigo-50/30" : ""
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  {a.is_pinned && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-semibold uppercase tracking-wider flex items-center gap-1">
                      <Pin size={10} /> Penting
                    </span>
                  )}
                  <span className="text-[11px] text-slate-500 font-medium">{formatDate(a.starts_at)}</span>
                </div>
                <h3 className="font-bold text-slate-800 mb-1">{a.title}</h3>
                <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">{a.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Kontak */}
      <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">Kontak</h2>
      <div className="space-y-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.title} className="clay rounded-2xl p-4 flex items-start gap-3">
              <Icon className={c.color + " mt-0.5 flex-shrink-0"} size={20} />
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">{c.title}</p>
                <p className="text-sm text-slate-800 font-medium">{c.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <a
        href={waLink("Halo Admin Griya Ilmu, saya ingin bertanya.")}
        target="_blank"
        rel="noreferrer"
        className="mt-5 w-full px-5 py-3.5 rounded-2xl bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-200 flex items-center justify-center gap-2 text-sm font-bold transition-all"
      >
        <MessageCircle size={18} /> Chat Admin via WhatsApp
      </a>

      <div className="mt-5 clay rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen size={16} className="text-indigo-500" />
          <p className="text-sm font-bold text-slate-800">Program & FAQ</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/#program" className="text-xs px-3 py-2 rounded-xl clay text-slate-600 hover:text-indigo-600 font-medium">Program</a>
          <a href="/faq" className="text-xs px-3 py-2 rounded-xl clay text-slate-600 hover:text-indigo-600 font-medium">FAQ</a>
          <a href="/galeri" className="text-xs px-3 py-2 rounded-xl clay text-slate-600 hover:text-indigo-600 font-medium">Galeri</a>
        </div>
      </div>
    </div>
  );
}