// lib/types/payment.ts

export type PaymentStatus = "tagihan" | "lunas" | "batal";
export type PeriodType = "bulanan" | "per-sesi";

export type Student = {
  id: string;
  name: string;
  grade_level: string | null;
  parent_name: string | null;
  parent_phone: string | null;
};

export type Payment = {
  id: string;
  student_id: string;
  amount: number;
  original_amount: number | null;
  discount: number | null;
  late_fee: number | null;
  payment_date: string;
  period: string | null;
  method: string | null;
  notes: string | null;
  status: PaymentStatus | null;
  due_date: string | null;
  paid_at: string | null;
  invoice_no: string | null;
  created_at: string;
  updated_at: string | null;
  student?: Student | null;
};

export type StudentFee = {
  id: string;
  student_id: string;
  class_id: string | null;
  amount: number;
  period_type: PeriodType;
  effective_from: string;
  effective_to: string | null;
  notes: string | null;
  created_at: string;
};

export type PaymentFilter = {
  status?: PaymentStatus | "semua" | string;
  search?: string;
  period?: string;
};

export type UpdateInvoicePayload = {
  amount: number;
  due_date: string | null;
  period: string | null;
  discount: number;
  late_fee: number;
  notes?: string | null;
};

export type MarkPaidPayload = {
  payment_date: string;
  method: string;
  notes?: string | null;
};

export type GenerateInvoiceParams = {
  month: number;
  year: number;
  skipStudentIds?: string[];
};

/**
 * Baris preview generate tagihan.
 *
 * ⚠️ Field relasi (`student`, `classes`) dan alias (`amount`, `skipReason`,
 * `periodType`, `sessionsCount`) dibuat **WAJIB + non-null** supaya komponen
 * yang mengaksesnya tanpa `?.` tetap lolos TypeScript.
 *
 * Service WAJIB mengisi semua field ini lewat `completePreviewRow()`.
 */
export type GeneratePreviewRow = {
  // identitas
  student_id: string;
  student_name: string;
  student: Student;                 // wajib, non-null
  class_id: string | null;
  class_name: string;
  classes: { id: string; name: string }[]; // wajib, array

  // tipe & nominal
  period_type: PeriodType;
  periodType: PeriodType;           // alias camelCase, wajib
  base_amount: number;
  session_count: number | null;
  sessionsCount: number | null;     // alias camelCase, wajib (boleh null)
  total_amount: number;
  amount: number;                   // alias, wajib

  // status
  already_exists: boolean;
  reason_skip: string | null;
  skipReason: string | null;        // alias camelCase, wajib (boleh null)
  selected: boolean;
};

export type GenerateResult = {
  created: number;
  skipped: number;
  invoices: { student_id: string; invoice_no: string }[];
  errors: string[];                 // wajib, array (boleh kosong)
};

/** Payload untuk generate per kelas (GenerateClassInvoiceModal) */
export type GenerateClassInvoiceParams = {
  class_id: string;
  month: number;
  year: number;
};