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

      {/* Background glow blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px] animate-pulse-glow" />
        <div
          className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-500/15 rounded-full blur-[120px] animate-pulse-glow"
          style={{ animationDelay: "2.5s" }}
        />
      </div>

      {/* ===== HERO ===== */}
      <section className="relative pt-32 pb-24 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-medium text-blue-300 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              Bimbingan Belajar SD/MI & SMP/MTs
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold leading-tight mb-6 text-white">
              <span className="gradient-text glow-text">{SITE.name}</span>
            </h1>

            <p className="text-xl sm:text-2xl text-slate-300 mb-8 leading-relaxed">
              {SITE.tagline}
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/daftar"
                className="px-7 py-3.5 rounded-xl btn-primary font-medium text-center flex items-center justify-center gap-2"
              >
                <UserPlus size={18} />
                Daftar Online
              </Link>
              <a
                href={waLink(`Halo ${SITE.name}, saya ingin mendaftar les.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 rounded-xl btn-glass font-medium text-center flex items-center justify-center gap-2"
              >
                <MessageCircle size={18} />
                Daftar via WhatsApp
              </a>
              <a
                href="#program"
                className="px-7 py-3.5 rounded-xl btn-glass font-medium text-center flex items-center justify-center gap-2"
              >
                Lihat Program
                <ArrowRight size={18} />
              </a>
            </div>
          </div>

          {/* Hero visual */}
          <div className="hidden md:flex justify-center">
            <div className="relative w-80 h-80 animate-float">
              <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-blue-500/30 to-cyan-500/30 blur-2xl" />
              
              <div className="relative glass-strong rounded-[2.5rem] w-full h-full flex flex-col items-center justify-center gap-5 p-8">
                
                {/* Logo Gambar di Hero Section */}
                <div className="relative w-32 h-32 rounded-3xl overflow-hidden shadow-[0_0_30px_rgba(59,130,246,0.6)]">
                  <Image 
                    src="/logo.png" 
                    alt="Logo Griya Ilmu" 
                    fill 
                    className="object-cover" 
                  />
                </div>

                <p className="text-sm text-slate-300 text-center leading-relaxed">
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
      <section id="tentang" className="relative py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6 text-white">
            Tentang <span className="gradient-text">{SITE.name}</span>
          </h2>
          <p className="text-lg text-slate-300 leading-relaxed">
            {SITE.description}
          </p>
        </div>
      </section>

      {/* ===== PROGRAM ===== */}
      <section id="program" className="relative py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3 text-white">
              Program Belajar
            </h2>
            <p className="text-slate-400">
              Dua pilihan program untuk mendukung gaya belajar setiap anak.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 mb-12">
            {SITE.programs.map((p, i) => (
              <div
                key={p.name}
                className="glass rounded-3xl p-8 hover:bg-white/[0.07] hover:border-blue-400/30 transition-all duration-500 group"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 ${
                    i === 0
                      ? "bg-gradient-to-br from-blue-400 to-blue-600 shadow-[0_0_25px_rgba(59,130,246,0.4)] group-hover:shadow-[0_0_40px_rgba(59,130,246,0.7)]"
                      : "bg-gradient-to-br from-cyan-400 to-blue-500 shadow-[0_0_25px_rgba(56,189,248,0.4)] group-hover:shadow-[0_0_40px_rgba(56,189,248,0.7)]"
                  }`}
                >
                  <BookOpen size={24} className="text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white">
                  {p.name}
                </h3>
                <p className="text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <p className="text-xs text-slate-500 mb-4 uppercase tracking-[0.2em]">
              Jenjang yang dilayani
            </p>
            <div className="flex justify-center flex-wrap gap-3">
              {SITE.levels.map((lvl) => (
                <span
                  key={lvl}
                  className="px-6 py-2.5 rounded-full glass text-slate-200 font-medium text-sm"
                >
                  {lvl}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== KEUNGGULAN ===== */}
      <section id="keunggulan" className="relative py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3 text-white">
              Mengapa Memilih Kami?
            </h2>
            <p className="text-slate-400">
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
                  className="glass rounded-2xl p-6 flex gap-4 hover:bg-white/[0.07] hover:border-blue-400/30 transition-all duration-300"
                >
                  <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-400/30 flex items-center justify-center">
                    <Icon size={20} className="text-blue-300" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2 text-white">
                      {a.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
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
      <section className="relative py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="relative glass-strong rounded-3xl p-12 overflow-hidden text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-cyan-500/10" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                Siap Memulai Perjalanan Belajar?
              </h2>
              <p className="text-slate-300 mb-8 text-lg">
                Daftar online atau hubungi kami untuk konsultasi gratis.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/daftar"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl btn-primary font-semibold"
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
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl btn-glass font-semibold"
                >
                  <MessageCircle size={20} />
                  Chat via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== KONTAK ===== */}
      <section id="kontak" className="relative py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3 text-white">
              Hubungi Kami
            </h2>
            <p className="text-slate-400">
              Kami siap membantu menjawab pertanyaan Anda.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <a
              href={waLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="glass rounded-2xl p-6 hover:bg-white/[0.07] hover:border-blue-400/30 transition-all text-center group"
            >
              <MessageCircle
                size={24}
                className="mx-auto mb-3 text-blue-400 group-hover:scale-110 transition-transform"
              />
              <div className="text-xs text-slate-500 mb-1">WhatsApp</div>
              <div className="font-semibold text-white">{SITE.whatsapp}</div>
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="glass rounded-2xl p-6 hover:bg-white/[0.07] hover:border-blue-400/30 transition-all text-center group"
            >
              <MessageCircle
                size={24}
                className="mx-auto mb-3 text-blue-400 group-hover:scale-110 transition-transform"
              />
              <div className="text-xs text-slate-500 mb-1">Email</div>
              <div className="font-semibold text-white text-sm break-all">
                {SITE.email}
              </div>
            </a>
            <div className="glass rounded-2xl p-6 text-center">
              <div className="text-xs text-slate-500 mb-1">Jam Buka</div>
              <div className="font-semibold text-white">{SITE.hours}</div>
            </div>
            <div className="glass rounded-2xl p-6 text-center">
              <div className="text-xs text-slate-500 mb-1">Alamat</div>
              <div className="font-semibold text-white text-sm">
                {SITE.address}
              </div>
            </div>
          </div>

          {/* CTA bawah section Kontak */}
          <div className="mt-10 text-center">
            <Link
              href="/daftar"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl btn-primary font-semibold"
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