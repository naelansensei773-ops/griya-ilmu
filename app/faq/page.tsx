"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE, waLink } from "@/lib/config";

const FAQS = [
  {
    q: "Bagaimana cara mendaftar les di Griya Ilmu?",
    a: "Sangat mudah! Anda bisa mengisi Formulir Pendaftaran Online di website ini, atau langsung menghubungi admin melalui WhatsApp untuk bertanya-tanya terlebih dahulu.",
  },
  {
    q: "Apa saja program yang tersedia?",
    a: "Kami menyediakan dua program utama: Reguler (belajar kelompok kecil) dan Private (satu pengajar satu siswa). Keduanya tersedia untuk jenjang SD/MI dan SMP/MTs.",
  },
  {
    q: "Berapa biaya les per bulannya?",
    a: "Biaya les bervariasi tergantung program dan jenjang. Silakan hubungi admin via WhatsApp untuk informasi rincian biaya dan promo yang sedang berlangsung.",
  },
  {
    q: "Apakah ada biaya pendaftaran awal?",
    a: "Untuk saat ini tidak ada biaya pendaftaran awal. Anda hanya perlu membayar biaya les bulanan (SPP) yang sudah disepakati.",
  },
  {
    q: "Bagaimana cara memantau perkembangan anak saya?",
    a: "Kami akan memberikan laporan absensi dan catatan belajar secara berkala. Anda juga bisa menanyakan langsung kondisi putra/putri Anda kepada pengajar.",
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <Navbar />
      
      {/* Background Blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px]" />
      </div>

      <main className="pt-32 pb-24 px-6 min-h-screen">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/"
            className="text-sm text-slate-400 hover:text-white mb-6 inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={16} /> Kembali ke Beranda
          </Link>

          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">
              Tanya <span className="gradient-text">Jawab</span>
            </h1>
            <p className="text-slate-400">
              Punya pertanyaan seputar Griya Ilmu? Temukan jawabannya di sini.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className={`glass rounded-2xl overflow-hidden transition-all duration-300 ${
                    isOpen ? "border-blue-400/30 bg-white/[0.07]" : ""
                  }`}
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                  >
                    <span className="font-semibold text-white pr-4">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={20}
                      className={`text-blue-400 shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${
                      isOpen ? "max-h-96 pb-5 opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <p className="text-slate-400 leading-relaxed text-sm">
                      {faq.a}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA WA */}
          <div className="mt-12 text-center glass-strong rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-white mb-2">
              Masih ada yang ingin ditanyakan?
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              Tim kami siap membantu Anda menjawab pertanyaan lainnya.
            </p>
            <a
              href={waLink(`Halo ${SITE.name}, saya ingin bertanya tentang les.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-primary font-medium"
            >
              <MessageCircle size={18} />
              Tanya Admin via WhatsApp
            </a>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  );
}