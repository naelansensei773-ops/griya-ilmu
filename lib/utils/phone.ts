// lib/utils/phone.ts

/** Normalisasi nomor WA Indonesia ke format 62xxx (tanpa + dan spasi). */
export function normalizePhone(input: string): string {
  let s = (input ?? "").replace(/[^\d]/g, "");
  if (s.startsWith("0")) s = "62" + s.slice(1);
  if (s.startsWith("8")) s = "62" + s;
  return s;
}

/** Format 62xxx → 08xxx untuk tampilan. */
export function displayPhone(input: string): string {
  const s = normalizePhone(input);
  if (s.startsWith("62")) return "0" + s.slice(2);
  return s;
}

/** Email dummy Supabase Auth dari nomor WA. */
export function phoneToDummyEmail(phone: string): string {
  return `${normalizePhone(phone)}@griya-ilmu.local`;
}

/** Password default ortu: griya + 4 digit terakhir nomor WA. */
export function defaultParentPassword(phone: string): string {
  const s = normalizePhone(phone);
  return "griya" + s.slice(-4);
}