// lib/services/paymentService.ts
import { createClient } from "@/lib/supabase/client";
import type { Payment, UpdateInvoicePayload, MarkPaidPayload, GenerateClassInvoiceParams } from "@/lib/types/payment";
import { buildInvoiceNo, invoicePrefix } from "@/lib/utils/format";

const supabase = createClient();

const PAYMENT_SELECT = "*, student:students(id, name, grade_level, parent_name, parent_phone)";

export async function getPayments(filter: { status?: string; search?: string } = {}): Promise<Payment[]> {
  let q = supabase.from("payments").select(PAYMENT_SELECT).order("created_at", { ascending: false });
  if (filter.status && filter.status !== "semua") q = q.eq("status", filter.status);
  
  const { data, error } = await q;
  if (error) throw error;
  let rows = (data ?? []) as unknown as Payment[];
  
  if (filter.search) {
    const s = filter.search.trim().toLowerCase();
    rows = rows.filter((r) => 
      r.invoice_no?.toLowerCase().includes(s) || 
      r.period?.toLowerCase().includes(s) ||
      r.student?.name?.toLowerCase().includes(s)
    );
  }
  return rows;
}

export async function updateInvoice(id: string, payload: UpdateInvoicePayload): Promise<Payment> {
  const { data: existing } = await supabase.from("payments").select("original_amount, amount").eq("id", id).single();
  
  const update: any = {
    amount: payload.amount,
    due_date: payload.due_date,
    period: payload.period,
    discount: payload.discount,
    late_fee: payload.late_fee,
    notes: payload.notes ?? null,
  };
  if (existing?.original_amount == null) update.original_amount = existing?.amount ?? payload.amount;

  const { data, error } = await supabase.from("payments").update(update).eq("id", id).select(PAYMENT_SELECT).single();
  if (error) throw error;
  return data as Payment;
}

export async function markAsPaid(id: string, payload: MarkPaidPayload): Promise<Payment> {
  const { data, error } = await supabase
    .from("payments")
    .update({
      status: "lunas",
      payment_date: payload.payment_date,
      method: payload.method,
      notes: payload.notes ?? null,
      paid_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select(PAYMENT_SELECT)
    .single();
  if (error) throw error;
  return data as Payment;
}

export async function cancelInvoice(id: string, reason?: string): Promise<void> {
  const { error } = await supabase.from("payments").update({ status: "batal", notes: reason ?? null }).eq("id", id);
  if (error) throw error;
}

/** 
 * Generate tagihan massal untuk 1 kelas.
 * Semua siswa di kelas akan ditagih sesuai tipe tagihan kelas (Paket / Program).
 */
export async function generateClassInvoices(params: GenerateClassInvoiceParams): Promise<{ created: number; skipped: number }> {
  const { class_id, period_label, due_date, amount, skipStudentIds = [] } = params;

  // 1. Ambil siswa di kelas
  const { data: students, error: errS } = await supabase
    .from("class_students")
    .select("student_id, students(name)")
    .eq("class_id", class_id);
  if (errS) throw errS;
  if (!students || students.length === 0) throw new Error("Tidak ada siswa di kelas ini");

  // 2. Cek duplikat berdasarkan period_label dan class_id
  const { data: existing } = await supabase
    .from("payments")
    .select("student_id")
    .eq("period", period_label)
    .not("invoice_no", "is", null);
  
  const existingSet = new Set((existing ?? []).map(e => e.student_id));

  // 3. Filter siswa yang belum punya tagihan & tidak di-skip
  const toInsert = students.filter(s => 
    !existingSet.has(s.student_id) && 
    !skipStudentIds.includes(s.student_id)
  );

  if (toInsert.length === 0) return { created: 0, skipped: students.length };

  // 4. Generate Invoice Number
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const prefix = invoicePrefix(year, month);
  
  const { data: lastInv } = await supabase
    .from("payments")
    .select("invoice_no")
    .like("invoice_no", `${prefix}%`)
    .order("invoice_no", { ascending: false })
    .limit(1)
    .maybeSingle();

  let counter = 0;
  if (lastInv?.invoice_no) {
    const parts = lastInv.invoice_no.split("/");
    counter = parseInt(parts[parts.length - 1] ?? "0", 10) || 0;
  }

  const payloads = toInsert.map(s => {
    counter++;
    return {
      student_id: s.student_id,
      amount,
      original_amount: amount,
      discount: 0,
      late_fee: 0,
      payment_date: new Date().toISOString().slice(0, 10),
      period: period_label,
      due_date,
      status: "tagihan",
      invoice_no: buildInvoiceNo(year, month, counter),
      notes: `Tagihan untuk kelas`,
    };
  });

  const { data, error } = await supabase.from("payments").insert(payloads).select("id");
  if (error) throw error;

  return { created: data?.length ?? 0, skipped: students.length - toInsert.length };
}