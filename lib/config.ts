export const SITE = {  year: 2025, // ← update tiap tahun baru
  // ==== IDENTITAS ====
  name: "Griya Ilmu",
  initials: "GI",
  tagline: "Mendampingi Langkah, Membuka Wawasan",
  description:
    'Griya Ilmu hadir sebagai ruang belajar yang nyaman dan hangat layaknya rumah kedua bagi siswa. Dengan tagline "Mendampingi Langkah, Membuka Wawasan" kami berkomitmen membimbing setiap anak memahami konsep pelajaran secara mendalam, bukan sekadar menghafal.',

  // ==== KONTAK ====
  whatsapp: "085155221293",
  whatsappIntl: "6285155221293", // format internasional untuk wa.me
  email: "griyailmunomor1@gmail.com",
  address: "Dk. Muntuk RT 02 RW 03, Desa Kajoran, Kec. Karanggayam, Kab. Kebumen",
  hours: "Senin – Sabtu, 14.00 – 20.00 WIB", // ← placeholder, ganti nanti
  instagram: "", // ← TBD

  // ==== PROGRAM ====
  levels: ["SD/MI", "SMP/MTs"],
  programs: [
    {
      name: "Reguler",
      desc: "Belajar bersama dalam kelompok kecil dengan kurikulum yang terstruktur. Cocok untuk siswa yang ingin memperkuat pemahaman pelajaran sekolah.",
    },
    {
      name: "Private",
      desc: "Pendampingan personal satu-satu dengan pengajar. Materi dan tempo belajar disesuaikan dengan kebutuhan dan kecepatan masing-masing siswa.",
    },
  ],

  // ==== KEUNGGULAN (bisa diganti nanti) ====
  advantages: [
    {
      title: "Belajar Memahami, Bukan Menghafal",
      desc: "Setiap konsep dijelaskan sampai siswa benar-benar paham, bukan sekadar hafal rumus.",
    },
    {
      title: "Pengajar yang Mendampingi",
      desc: "Pengajar hadir sebagai pembimbing yang sabar, telaten, dan peduli pada perkembangan tiap anak.",
    },
    {
      title: "Suasana Seperti Rumah",
      desc: "Ruang belajar yang nyaman dan hangat, membuat siswa betah dan bersemangat belajar.",
    },
    {
      title: "Kelas Kecil, Perhatian Maksimal",
      desc: "Jumlah siswa dibatasi agar setiap anak mendapat perhatian yang cukup dari pengajar.",
    },
  ],
};

export const waLink = (message?: string) => {
  const base = `https://wa.me/${SITE.whatsappIntl}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
};