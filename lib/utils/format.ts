// lib/utils/format.ts

/** "Rp 1.250.000" */
export function formatRupiah(n: number | null | undefined): string {
  if (n == null || isNaN(n)) return "Rp 0";
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

/** "1 Des 2025" — fallback "-" jika null */
export function formatDateShort(d: string | null | undefined): string {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** "1 Desember 2025" */
export function formatDateLong(d: string | null | undefined): string {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** "Desember 2025" dari "2025-12" */
export function formatPeriodLong(period: string | null | undefined): string {
  if (!period) return "-";
  const [year, month] = period.split("-");
  if (!year || !month) return period;
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

/** Periode bulan ini → "2025-12" */
export function currentPeriod(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Periode bulan depan → "2026-01" */
export function nextMonthPeriod(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Hitung berapa sesi terjadwal di suatu bulan berdasarkan day_of_week kelas.
 * Dipakai untuk perhitungan per-sesi.
 * @param dayOfWeek "Senin" | "Selasa" | ... | "Fleksibel"
 * @param period "2025-12"
 */
export function countSessionsInMonth(
  dayOfWeek: string | null,
  period: string
): number {
  if (!dayOfWeek) return 0;
  const dayMap: Record<string, number> = {
    minggu: 0, senin: 1, selasa: 2, rabu: 3,
    kamis: 4, jumat: 5, sabtu: 6,
  };
  const target = dayMap[dayOfWeek.toLowerCase()];
  if (target === undefined) return 0; // "Fleksibel" atau tidak dikenal

  const [year, month] = period.split("-").map(Number);
  if (!year || !month) return 0;

  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  let count = 0;
  for (let d = 1; d <= lastDay.getDate(); d++) {
    if (new Date(year, month - 1, d).getDay() === target) count++;
  }
  return count;
}

/** Total bersih = amount − discount + late_fee */
export function netAmount(
  amount: number,
  discount: number | null,
  lateFee: number | null
): number {
  return amount - (discount ?? 0) + (lateFee ?? 0);
}