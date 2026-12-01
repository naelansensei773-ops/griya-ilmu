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
  period: string | null;
  method: string | null;
  notes: string | null;
  status: PaymentStatus | null;
  due_date: string | null;
  paid_at: string | null;
  invoice_no: string | null;
  created_at: string;
  updated_at: string | null;
};

export type StudentFee = {
  id: string;
  student_id: string;
  class_id: string | null;
  amount: number;
  period_type: "bulanan" | "per-sesi";
  effective_from: string;
  effective_to: string | null;
  notes: string | null;
  created_at: string;
};

export type ClassInfo = {
  id: string;
  name: string;
  subject: string;
  type: "reguler" | "private";
  price: number;
  day_of_week: string | null;
  start_time: string | null;
  end_time: string | null;
};

export type GeneratePreviewRow = {
  student: Student;
  classes: ClassInfo[];
  fee: StudentFee | null;
  periodType: "bulanan" | "per-sesi";
  sessionsCount: number; // untuk per-sesi
  amount: number;
  skipReason: string | null; // null = siap di-generate
};

export type UpdateInvoicePayload = {
  amount: number;
  period: string | null;
  due_date: string | null;
  discount: number;
  late_fee: number;
  notes: string | null;
};

export type MarkPaidPayload = {
  payment_date: string;
  method: string;
  notes: string | null;
};