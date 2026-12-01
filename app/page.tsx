import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  Users,
  Home,
  Sparkles,
  ArrowRight,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE, waLink } from "@/lib/config";

const ICONS = [BookOpen, Users, Home, Sparkles];

export default function HomePage() {
  return (
    <>
      <Navbar />

      {/* Background soft blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-400/15 rounded-full blur-[120px] animate-pulse-glow" />
        <div
          className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-400/15 rounded-full blur-[120px] animate-pulse-glow"
          style={{ animationDelay: "2.5s" }}
        />
      </div>

      {/* ===== HERO ===== */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full clay text-xs font-semibold text-indigo-600 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Bimbingan Belajar SD/MI & SMP/MTs
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold leading-tight mb-6 text-slate-800">
              <span className="gradient-text">{SITE.name}</span>
            </h1>

            <p className="text-xl sm:text-2xl text-slate-600 mb-8 leading-relaxed font-medium">
              {SITE.tagline}
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/daftar"
                className="px-7 py-3.5 rounded-2xl btn-primary font-semibold text-center flex items-center justify-center gap-2"
              >
                <UserPlus size={18} />
                Daftar Online
              </Link>
              <a
                href={waLink(`Halo ${SITE.name}, saya ingin mendaftar les.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 rounded-2xl btn-glass font-medium text-center flex items-center justify-center gap-2"
              >
                <MessageCircle size={18} />
                Daftar via WhatsApp
              </a>
              <a
                href="#program"
                className="px-7 py-3.5 rounded-2xl btn-glass font-medium text-center flex items-center justify-center gap-2"
              >
                Lihat Program
                <ArrowRight size={18} />
              </a>
            </div>
          </div>

          {/* Hero visual — clay 3D */}
          <div className="hidden md:flex justify-center">
            <div className="relative w-80 h-80 animate-float">
              <div className="clay-strong w-full h-full flex flex-col items-center justify-center gap-5 p-8">
                <div className="relative w-32 h-32 rounded-[2rem] overflow-hidden shadow-[6px_6px_16px_rgba(174,186,214,0.5),-6px_-6px_16px_rgba(255,255,255,0.9)]">
                  <Image
                    src="/logo.png"
                    alt="Logo Griya Ilmu"
                    fill
                    className="object-cover"
                  />
                </div>

                <p className="text-sm text-slate-600 text-center leading-relaxed font-medium">
                  Ruang belajar yang nyaman,
                  <br />
                  seperti rumah kedua.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TENTANG ===== */}
      <section id="tentang" className="relative py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="clay p-10 sm:p-14 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-6 text-slate-800">
              Tentang <span className="gradient-text">{SITE.name}</span>
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              {SITE.description}
            </p>
          </div>
        </div>
      </section>

      {/* ===== PROGRAM ===== */}
      <section id="program" className="relative py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-3 text-slate-800">
              Program Belajar
            </h2>
            <p className="text-slate-600">
              Dua pilihan program untuk mendukung gaya belajar setiap anak.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 mb-12">
            {SITE.programs.map((p, i) => (
              <div
                key={p.name}
                className="clay p-8 hover:-translate-y-1 transition-all duration-500 group"
              >
                <div
                  className={`w-16 h-16 rounded-3xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110 ${
                    i === 0
                      ? "bg-gradient-to-br from-indigo-400 to-indigo-600 shadow-[6px_6px_16px_rgba(99,102,241,0.4),-4px_-4px_12px_rgba(255,255,255,0.6)]"
                      : "bg-gradient-to-br from-purple-400 to-purple-600 shadow-[6px_6px_16px_rgba(139,92,246,0.4),-4px_-4px_12px_rgba(255,255,255,0.6)]"
                  }`}
                >
                  <BookOpen size={28} className="text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-800">
                  {p.name}
                </h3>
                <p className="text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <p className="text-xs text-slate-500 mb-4 uppercase tracking-[0.2em] font-semibold">
              Jenjang yang dilayani
            </p>
            <div className="flex justify-center flex-wrap gap-3">
              {SITE.levels.map((lvl) => (
                <span
                  key={lvl}
                  className="px-6 py-3 rounded-full clay text-slate-700 font-semibold text-sm"
                >
                  {lvl}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== KEUNGGULAN ===== */}
      <section id="keunggulan" className="relative py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-3 text-slate-800">
              Mengapa Memilih Kami?
            </h2>
            <p className="text-slate-600">
              Kami percaya setiap anak bisa berkembang dengan pendampingan yang
              tepat.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {SITE.advantages.map((a, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <div
                  key={a.title}
                  className="clay p-6 flex gap-4 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center shadow-[4px_4px_10px_rgba(99,102,241,0.35),-3px_-3px_8px_rgba(255,255,255,0.7)]">
                    <Icon size={22} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-2 text-slate-800">
                      {a.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {a.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="relative py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="clay-strong p-10 sm:p-14 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4 text-slate-800">
              Siap Memulai Perjalanan Belajar?
            </h2>
            <p className="text-slate-600 mb-8 text-lg">
              Daftar online atau hubungi kami untuk konsultasi gratis.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/daftar"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl btn-primary font-semibold"
              >
                <UserPlus size={20} />
                Daftar Online
              </Link>
              <a
                href={waLink(
                  `Halo ${SITE.name}, saya ingin bertanya tentang pendaftaran les.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl btn-glass font-semibold"
              >
                <MessageCircle size={20} />
                Chat via WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== KONTAK ===== */}
      <section id="kontak" className="relative py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-3 text-slate-800">
              Hubungi Kami
            </h2>
            <p className="text-slate-600">
              Kami siap membantu menjawab pertanyaan Anda.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <a
              href={waLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="clay p-6 hover:-translate-y-1 transition-all text-center group"
            >
              <MessageCircle
                size={26}
                className="mx-auto mb-3 text-indigo-500 group-hover:scale-110 transition-transform"
              />
              <div className="text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">
                WhatsApp
              </div>
              <div className="font-bold text-slate-800">{SITE.whatsapp}</div>
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="clay p-6 hover:-translate-y-1 transition-all text-center group"
            >
              <MessageCircle
                size={26}
                className="mx-auto mb-3 text-indigo-500 group-hover:scale-110 transition-transform"
              />
              <div className="text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">
                Email
              </div>
              <div className="font-bold text-slate-800 text-sm break-all">
                {SITE.email}
              </div>
            </a>
            <div className="clay p-6 text-center">
              <div className="text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">
                Jam Buka
              </div>
              <div className="font-bold text-slate-800">{SITE.hours}</div>
            </div>
            <div className="clay p-6 text-center">
              <div className="text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">
                Alamat
              </div>
              <div className="font-bold text-slate-800 text-sm">
                {SITE.address}
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/daftar"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl btn-primary font-semibold"
            >
              <UserPlus size={20} />
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}