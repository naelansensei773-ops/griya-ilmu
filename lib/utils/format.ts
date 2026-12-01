// lib/utils/format.ts
// Versi lengkap — kompatibel Batch 4.5A & Batch 5

// ============ RUPIAH ============

export function formatRupiah(value: number | null | undefined): string {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);
}

// ============ TANGGAL ============

/** Format tanggal panjang: 01 Des 2024 */
export function formatDateLong(
  value: string | Date | null | undefined,
  opts?: Intl.DateTimeFormatOptions,
): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

/** Alias — dipakai di Batch 5 */
export const formatDate = formatDateLong;

/** Format tanggal + jam: 01 Des 2024, 14:30 */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ============ PERIODE (YYYY-MM) ============

/** "2024-12" -> "Desember 2024" */
export function formatPeriod(period: string | null | undefined): string {
  if (!period) return "—";
  const [y, m] = period.split("-").map(Number);
  if (!y || !m) return period;
  return new Date(y, m - 1, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

/** Alias jika ada kode lama yang pakai formatMonth */
export const formatMonth = formatPeriod;

/** "2024-12" -> "2024-12-01" */
export function periodToStartDate(period: string): string {
  return `${period}-01`;
}

/** "2024-12" -> "2024-12-31" */
export function periodToEndDate(period: string): string {
  const [y, m] = period.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return `${period}-${String(last).padStart(2, "0")}`;
}

// ============ PERHITUNGAN TAGIHAN ============

/** Total bersih = amount - discount + late_fee (tidak boleh negatif) */
export function netAmount(
  amount: number,
  discount = 0,
  lateFee = 0,
): number {
  return Math.max(0, Number(amount) - Number(discount) + Number(lateFee));
}

// ============ HITUNG HARI DALAM BULAN ============

/** Hitung jumlah kemunculan hari tertentu dalam 1 bulan. */
export function countDayOfWeekInMonth(
  year: number,
  month: number,
  dayOfWeek: string,
): number {
  const map: Record<string, number> = {
    minggu: 0,
    senin: 1,
    selasa: 2,
    rabu: 3,
    kamis: 4,
    jumat: 5,
    sabtu: 6,
  };
  const target = map[dayOfWeek?.toLowerCase() ?? ""];
  if (target === undefined) return 4; // fallback "Fleksibel" = 4 sesi/bulan
  let count = 0;
  const days = new Date(year, month, 0).getDate();
  for (let d = 1; d <= days; d++) {
    if (new Date(year, month - 1, d).getDay() === target) count++;
  }
  return count;
}

// ============ INVOICE NUMBER ============

/** Generate invoice number: INV/2024/12/0001 */
export function buildInvoiceNo(
  year: number,
  month: number,
  counter: number,
): string {
  return `INV/${year}/${String(month).padStart(2, "0")}/${String(counter).padStart(4, "0")}`;
}

/** Prefix query counter: INV/2024/12/ */
export function invoicePrefix(year: number, month: number): string {
  return `INV/${year}/${String(month).padStart(2, "0")}/`;
}