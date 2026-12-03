// lib/types/payment.ts

export type PaymentStatus = "tagihan" | "lunas" | "batal";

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
  period: string | null; // Sekarang kita pakai ini untuk keterangan (misal: "Paket 10 Sesi - Des 2026")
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
  period_type: "bulanan" | "per-sesi" | "paket" | "program"; 
  effective_from: string;
  effective_to: string | null;
  notes: string | null;
  created_at: string;
};

// Tipe untuk generate tagihan massal
export type GenerateClassInvoiceParams = {
  class_id: string;
  period_label: string; // Contoh: "Paket Desember 2026"
  due_date: string;
  amount: number;
  skipStudentIds?: string[];
};