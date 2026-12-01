// lib/types/parent.ts

export type ParentChild = {
  id: string;
  name: string;
  grade_level: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  status: string | null;
  classes: { id: string; name: string; subject: string | null; day_of_week: string | null; start_time: string | null; end_time: string | null }[];
};

export type ParentSession = {
  user_id: string;
  email: string;
  phone: string; // normalized 62xxx
  name: string | null;
};

export type AttendanceRow = {
  id: string;
  session_id: string;
  student_id: string;
  status: "hadir" | "izin" | "sakit" | "alfa";
  session?: {
    id: string;
    date: string;
    topic: string | null;
    class_id: string;
    class?: { id: string; name: string; subject: string | null } | null;
  } | null;
};

export type ChildPayment = {
  id: string;
  student_id: string;
  invoice_no: string | null;
  amount: number;
  discount: number | null;
  late_fee: number | null;
  period: string | null;
  due_date: string | null;
  paid_at: string | null;
  payment_date: string;
  method: string | null;
  status: "tagihan" | "lunas" | "batal" | null;
  notes: string | null;
};