import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/config";

export const metadata = {
  title: `FAQ — ${SITE.name}`,
  description: "Pertanyaan yang sering diajukan tentang bimbel Griya Ilmu.",
};

const FAQ = [
  {
    q: "Bagaimana cara mendaftar?",
    a: "Klik tombol 'Daftar Online' di halaman utama, isi formulir, lalu tim admin akan menghubungi via WhatsApp untuk konfirmasi jadwal.",
  },
  {
    q: "Apa perbedaan kelas Reguler dan Private?",
    a: "Reguler belajar bersama kelompok kecil (3–8 siswa). Private 1-on-1 dengan jadwal dan materi yang disesuaikan.",
  },
  {
    q: "Berapa biaya les?",
    a: "Biaya bervariasi tergantung jenjang dan program. Silakan hubungi admin untuk informasi harga terbaru.",
  },
  {
    q: "Apakah bisa ganti jadwal?",
    a: "Bisa, dengan pemberitahuan minimal 1 hari sebelumnya ke admin.",
  },
  {
    q: "Bagaimana cara memantau perkembangan anak?",
    a: "Orang tua mendapat akses Portal Ortu untuk melihat absensi, tagihan, dan pengumuman dari bimbel.",
  },
];

export default function FaqPage() {
  return (
    <>
      <Navbar />
      <main className="pt-32 pb-24 px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-800 mb-3">
            Pertanyaan <span className="gradient-text">Umum</span>
          </h1>
          <p className="text-slate-600">Jawaban untuk pertanyaan yang sering diajukan.</p>
        </div>

        <div className="space-y-4">
          {FAQ.map((item, i) => (
            <div key={i} className="clay p-6">
              <h3 className="font-bold text-slate-800 mb-2">{item.q}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}