"use client";

import { MapPin, Phone, Clock, MessageCircle, BookOpen } from "lucide-react";
import { SITE, waLink } from "@/lib/config";

export default function InformasiPage() {
  const cards = [
    { icon: MapPin, title: "Alamat", value: SITE.address, color: "text-blue-400" },
    { icon: Phone, title: "Telepon", value: SITE.whatsapp, color: "text-emerald-400" },
    { icon: Clock, title: "Jam Operasional", value: SITE.hours, color: "text-purple-400" },
  ];

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Informasi Bimbel</h1>
      <p className="text-sm text-slate-400 mb-5">Kontak & info {SITE.name}</p>

      <div className="space-y-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.title} className="glass rounded-2xl p-4 flex items-start gap-3">
              <Icon className={c.color + " mt-0.5 flex-shrink-0"} size={20} />
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{c.title}</p>
                <p className="text-sm text-white">{c.value}</p>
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
          <BookOpen size={16} className="text-blue-400" />
          <p className="text-sm font-semibold text-white">Program & FAQ</p>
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