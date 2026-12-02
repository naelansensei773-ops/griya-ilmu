import Image from "next/image";
import { SITE, waLink } from "@/lib/config";
import { Mail, MapPin, MessageCircle, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative mt-20 px-4 sm:px-6 pb-6">
      <div className="max-w-7xl mx-auto clay-strong p-8 sm:p-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="relative w-11 h-11 rounded-2xl overflow-hidden shadow-[4px_4px_10px_rgba(174,186,214,0.5),-4px_-4px_10px_rgba(255,255,255,0.9)]">
                <Image
                  src="/logo.png"
                  alt="Logo Griya Ilmu"
                  fill
                  className="object-cover"
                />
              </div>
              <span className="font-bold text-lg text-slate-800">{SITE.name}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {SITE.tagline}
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-indigo-600">
              Kontak
            </h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-center gap-2.5">
                <MessageCircle size={16} className="text-indigo-500 shrink-0" />
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-indigo-600 transition-colors"
                >
                  {SITE.whatsapp}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-indigo-500 shrink-0" />
                <a
                  href={`mailto:${SITE.email}`}
                  className="hover:text-indigo-600 transition-colors break-all"
                >
                  {SITE.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-indigo-600">
              Lokasi
            </h4>
            <div className="flex gap-2.5 text-sm text-slate-600">
              <MapPin size={16} className="text-indigo-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{SITE.address}</p>
            </div>
            <div className="flex gap-2.5 text-sm text-slate-600 mt-3">
              <Clock size={16} className="text-indigo-500 shrink-0 mt-0.5" />
              <p>{SITE.hours}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-300/40 text-xs text-slate-500 text-center">
          © {SITE.year ?? 2025} {SITE.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}