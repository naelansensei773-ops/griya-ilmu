import Image from "next/image";
import { SITE, waLink } from "@/lib/config";
import { Mail, MapPin, MessageCircle, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-16 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            {/* Logo Gambar Footer */}
            <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-[0_0_20px_rgba(59,130,246,0.5)]">
              <Image 
                src="/logo.png" 
                alt="Logo Griya Ilmu" 
                fill 
                className="object-cover" 
              />
            </div>
            <span className="font-semibold text-lg text-white">{SITE.name}</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            {SITE.tagline}
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-blue-300">
            Kontak
          </h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-center gap-2.5">
              <MessageCircle size={16} className="text-blue-400 shrink-0" />
              <a
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                {SITE.whatsapp}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="text-blue-400 shrink-0" />
              <a
                href={`mailto:${SITE.email}`}
                className="hover:text-white transition-colors break-all"
              >
                {SITE.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-blue-300">
            Lokasi
          </h4>
          <div className="flex gap-2.5 text-sm text-slate-400">
            <MapPin size={16} className="text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{SITE.address}</p>
          </div>
          <div className="flex gap-2.5 text-sm text-slate-400 mt-3">
            <Clock size={16} className="text-blue-400 shrink-0 mt-0.5" />
            <p>{SITE.hours}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 text-xs text-slate-500 text-center">
          © 2025 {SITE.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}