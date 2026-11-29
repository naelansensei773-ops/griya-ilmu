import { SITE } from "@/lib/config";

// ==== Format Rupiah ====
export function fmtRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

// ==== Format Periode (2025-11 → November 2025) ====
const MONTHS = [
  "Januari","Februari","Maret","April","Mei","Juni",
  "Juli","Agustus","September","Oktober","November","Desember",
];

export function fmtPeriod(p: string | null) {
  if (!p) return "-";
  const m = p.match(/^(\d{4})-(\d{2})$/);
  if (!m) return p;
  return `${MONTHS[parseInt(m[2], 10) - 1]} ${m[1]}`;
}

// ==== Bangun link wa.me ====
export function waLink(phone: string, message: string) {
  // Normalisasi: hapus +, spasi, strip, leading 0 → 62
  let clean = phone.replace(/[\s\-+]/g, "");
  if (clean.startsWith("0")) clean = "62" + clean.slice(1);
  if (!clean.startsWith("62")) clean = "62" + clean;
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

// ==== Template Pesan Tagihan ====
export function msgTagihan(opts: {
  parentName: string;
  studentName: string;
  period: string;
  amount: number;
  dueDate: string;
  invoiceNo: string;
}) {
  return `Assalamu'alaikum Bapak/Ibu ${opts.parentName || "Wali Murid"},

Kami dari *${SITE.name}* ingin menginformasikan tagihan les untuk:

👤 Siswa: ${opts.studentName}
📅 Periode: ${opts.period}
💰 Nominal: *${fmtRupiah(opts.amount)}*
🗓️ Jatuh tempo: ${opts.dueDate}
🧾 No. Invoice: ${opts.invoiceNo}

Pembayaran dapat dilakukan melalui:
• 💵 Tunai — langsung ke admin ${SITE.name}
• 🏦 Transfer — silakan hubungi admin untuk nomor rekening
• 📱 QRIS — silakan minta kode QR ke admin

Setelah melakukan pembayaran, mohon konfirmasi dengan mengirim bukti transfer ke nomor ini.

Terima kasih atas kepercayaan Bapak/Ibu. 🙏

_${SITE.name}_
${SITE.tagline}`;
}

// ==== Template Konfirmasi Lunas ====
export function msgLunas(opts: {
  parentName: string;
  studentName: string;
  period: string;
  amount: number;
  method: string;
  paidDate: string;
  invoiceNo: string;
}) {
  return `Assalamu'alaikum Bapak/Ibu ${opts.parentName || "Wali Murid"},

Pembayaran les *${SITE.name}* telah kami terima dengan detail:

👤 Siswa: ${opts.studentName}
📅 Periode: ${opts.period}
💰 Nominal: *${fmtRupiah(opts.amount)}*
💳 Metode: ${opts.method}
🗓️ Tanggal bayar: ${opts.paidDate}
🧾 No. Invoice: ${opts.invoiceNo}

✅ Status: *LUNAS*

Terima kasih atas pembayaran Bapak/Ibu. Semoga menjadi berkah. 🙏

_${SITE.name}_
${SITE.tagline}`;
}

// ==== Template Pengingat (opsional) ====
export function msgPengingat(opts: {
  parentName: string;
  studentName: string;
  period: string;
  amount: number;
  dueDate: string;
}) {
  return `Assalamu'alaikum Bapak/Ibu ${opts.parentName || "Wali Murid"},

Kami ingin mengingatkan tagihan les *${SITE.name}* yang akan/sudah jatuh tempo:

👤 Siswa: ${opts.studentName}
📅 Periode: ${opts.period}
💰 Nominal: *${fmtRupiah(opts.amount)}*
🗓️ Jatuh tempo: ${opts.dueDate}

Mohon segera melakukan pembayaran. Jika sudah dibayar, mohon abaikan pesan ini.

Terima kasih. 🙏

_${SITE.name}_`;
}