import { createClient } from "@/lib/supabase/client";
import type {
  Payment,
  Student,
  StudentFee,
  PaymentFilter,
  GenerateInvoiceParams,
  GeneratePreviewRow,
  GenerateClassInvoiceParams,
  UpdateInvoicePayload,
  MarkPaidPayload,
} from "@/lib/types/payment";

const supabase = createClient();

// ==========================================
// 1. FETCH HELPERS
// ==========================================
export async function fetchPayments(filter?: PaymentFilter) {
  let query = supabase.from("payments").select(`
    *,
    student:students(id, name, grade_level, parent_name, parent_phone)
  `).order("created_at", { ascending: false });

  if (filter?.status && filter.status !== "semua") {
    query = query.eq("status", filter.status);
  }
  if (filter?.period) {
    query = query.eq("period", filter.period);
  }
  if (filter?.search) {
    query = query.ilike("student.name", `%${filter.search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as Payment[];
}

export async function fetchStudents() {
  const { data, error } = await supabase
    .from("students")
    .select("id, name, grade_level, parent_name, parent_phone")
    .order("name");
  if (error) throw error;
  return data as Student[];
}

export async function fetchStudentFees(studentId?: string) {
  let query = supabase.from("student_fees").select("*").order("effective_from", { ascending: false });
  if (studentId) query = query.eq("student_id", studentId);
  
  const { data, error } = await query;
  if (error) throw error;
  return data as StudentFee[];
}

// ==========================================
// 2. UPDATE & STATUS HELPERS
// ==========================================
export async function updateInvoice(id: string, payload: UpdateInvoicePayload) {
  const { error } = await supabase
    .from("payments")
    .update({
      amount: payload.amount,
      due_date: payload.due_date,
      period: payload.period,
      discount: payload.discount,
      late_fee: payload.late_fee,
      notes: payload.notes,
    })
    .eq("id", id);
  if (error) throw error;
}

export async function markAsPaid(id: string, payload: MarkPaidPayload) {
  const { error } = await supabase
    .from("payments")
    .update({
      status: "lunas",
      payment_date: payload.payment_date,
      method: payload.method,
      notes: payload.notes,
      paid_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw error;
}

// ==========================================
// 3. PREVIEW & GENERATE LOGIC
// ==========================================
function normalizeGenerateParams(params: GenerateInvoiceParams | string): { month: number; year: number } {
  if (typeof params === "string") {
    const [year, month] = params.split("-").map(Number);
    return { year, month };
  }
  return params;
}

function completePreviewRow(row: any): GeneratePreviewRow {
  return {
    ...row,
    periodType: row.period_type,
    sessionsCount: row.session_count,
    skipReason: row.reason_skip,
    amount: row.total_amount ?? row.base_amount,
  };
}

export async function prepareMonthlyInvoices(params: GenerateInvoiceParams | string) {
  const { year, month } = normalizeGenerateParams(params);
  const periodStr = `${year}-${String(month).padStart(2, "0")}`;

  const { data: students, error: errStudents } = await supabase
    .from("students")
    .select(`
      id,
      name,
      grade_level,
      parent_name,
      parent_phone,
      student_fees!inner (
        id,
        class_id,
        amount,
        period_type,
        effective_from,
        effective_to
      ),
      classes:class_students (
        class_id,
        classes (
          id,
          name
        )
      )
    `);

  if (errStudents) throw errStudents;

  const { data: existingInvoices } = await supabase
    .from("payments")
    .select("student_id, invoice_no")
    .eq("period", periodStr);

  const existingMap = new Map(existingInvoices?.map((inv: any) => [inv.student_id, inv.invoice_no]) || []);

  const rows: GeneratePreviewRow[] = (students || []).map((s: any) => {
    const fee = s.student_fees?.[0] || {};
    const classes = s.classes?.map((c: any) => c.classes) || [];
    const alreadyExists = existingMap.has(s.id);

    let skipReason = null;
    if (alreadyExists) skipReason = "Sudah ada invoice";

    const baseAmount = fee.amount || 0;
    const sessionCount = fee.period_type === "per-sesi" ? 0 : null; 

    return completePreviewRow({
      student_id: s.id,
      student_name: s.name,
      student: {
        id: s.id,
        name: s.name,
        grade_level: s.grade_level,
        parent_name: s.parent_name,
        parent_phone: s.parent_phone,
      },
      class_id: fee.class_id || classes[0]?.id || null,
      class_name: classes[0]?.name || "Umum",
      classes: classes,
      period_type: fee.period_type || "bulanan",
      base_amount: baseAmount,
      session_count: sessionCount,
      total_amount: baseAmount,
      already_exists: alreadyExists,
      reason_skip: skipReason,
      selected: !alreadyExists,
    });
  });

  return rows;
}

export const buildGeneratePreview = prepareMonthlyInvoices;

export async function generateMonthlyInvoices(
  params: GenerateInvoiceParams | string,
  rows: GeneratePreviewRow[],
  dueDateOverride?: string
) {
  const { year, month } = normalizeGenerateParams(params);
  const periodStr = `${year}-${String(month).padStart(2, "0")}`;
  const dueDate = dueDateOverride || `${year}-${String(month).padStart(2, "0")}-10`;

  let created = 0;
  const errors: string[] = [];
  const invoices: { student_id: string; invoice_no: string }[] = [];

  const { data: lastInvoice } = await supabase
    .from("payments")
    .select("invoice_no")
    .like("invoice_no", `INV/${year}/${String(month).padStart(2, "0")}/%`)
    .order("invoice_no", { ascending: false })
    .limit(1)
    .single();

  let nextNum = 1;
  if (lastInvoice && lastInvoice.invoice_no) {
    const parts = lastInvoice.invoice_no.split("/");
    if (parts.length === 4) {
      nextNum = parseInt(parts[3], 10) + 1;
    }
  }

  for (const row of rows) {
    if (!row.selected || row.already_exists) continue;

    const invoiceNo = `INV/${year}/${String(month).padStart(2, "0")}/${String(nextNum).padStart(4, "0")}`;
    nextNum++;

    const { error } = await supabase.from("payments").insert({
      student_id: row.student_id,
      amount: row.amount,
      original_amount: row.amount,
      period: periodStr,
      due_date: dueDate,
      status: "tagihan",
      invoice_no: invoiceNo,
      notes: row.periodType === "per-sesi" ? `Tagihan per-sesi (${row.sessionsCount} sesi)` : null,
    });

    if (error) {
      errors.push(`Gagal membuat invoice untuk ${row.student_name}: ${error.message}`);
    } else {
      created++;
      invoices.push({ student_id: row.student_id, invoice_no: invoiceNo });
    }
  }

  return { created, skipped: rows.length - created, invoices, errors };
}

export async function generateClassInvoices(arg1: unknown, arg2?: any) {
  let params: GenerateClassInvoiceParams;
  if (typeof arg1 === "object" && arg1 !== null && "class_id" in arg1) {
    params = arg1 as GenerateClassInvoiceParams;
  } else {
    params = {
      class_id: arg1 as string,
      month: arg2 as number,
      year: (arg2 as any)?.year || new Date().getFullYear(),
    };
  }

  const { class_id, month, year } = params;
  const periodStr = `${year}-${String(month).padStart(2, "0")}`;
  const dueDate = `${year}-${String(month).padStart(2, "0")}-10`;

  const { data: classStudents, error: errCS } = await supabase
    .from("class_students")
    .select(`
      student_id,
      students (
        id, name, parent_name, parent_phone, grade_level,
        student_fees!inner (amount, period_type)
      )
    `)
    .eq("class_id", class_id);

  if (errCS) throw errCS;

  let created = 0;
  const errors: string[] = [];
  const invoices: { student_id: string; invoice_no: string }[] = [];

  const { data: lastInvoice } = await supabase
    .from("payments")
    .select("invoice_no")
    .like("invoice_no", `INV/${year}/${String(month).padStart(2, "0")}/%`)
    .order("invoice_no", { ascending: false })
    .limit(1)
    .single();

  let nextNum = 1;
  if (lastInvoice && lastInvoice.invoice_no) {
    const parts = lastInvoice.invoice_no.split("/");
    if (parts.length === 4) nextNum = parseInt(parts[3], 10) + 1;
  }

  for (const cs of classStudents || []) {
    const s = cs.students as any;
    const fee = s.student_fees?.[0] || {};
    const amount = fee.amount || 0;

    const invoiceNo = `INV/${year}/${String(month).padStart(2, "0")}/${String(nextNum).padStart(4, "0")}`;
    nextNum++;

    const { error } = await supabase.from("payments").insert({
      student_id: s.id,
      amount: amount,
      original_amount: amount,
      period: periodStr,
      due_date: dueDate,
      status: "tagihan",
      invoice_no: invoiceNo,
    });

    if (error) {
      errors.push(`Gagal: ${s.name} - ${error.message}`);
    } else {
      created++;
      invoices.push({ student_id: s.id, invoice_no: invoiceNo });
    }
  }

  return { created, skipped: 0, invoices, errors };
}

// ==========================================
// 4. MANUAL INVOICE
// ==========================================
export async function createManualInvoice(payload: {
  student_id: string;
  amount: number;
  period: string;
  due_date: string;
  notes?: string | null;
}) {
  const [year, month] = payload.period.split("-");
  
  const { data: lastInvoice } = await supabase
    .from("payments")
    .select("invoice_no")
    .like("invoice_no", `INV/${year}/${month}/%`)
    .order("invoice_no", { ascending: false })
    .limit(1)
    .single();

  let nextNum = 1;
  if (lastInvoice && lastInvoice.invoice_no) {
    const parts = lastInvoice.invoice_no.split("/");
    if (parts.length === 4) {
      nextNum = parseInt(parts[3], 10) + 1;
    }
  }
  
  const invoiceNo = `INV/${year}/${month}/${String(nextNum).padStart(4, "0")}`;

  const { data, error } = await supabase
    .from("payments")
    .insert({
      student_id: payload.student_id,
      amount: payload.amount,
      original_amount: payload.amount,
      period: payload.period,
      due_date: payload.due_date,
      notes: payload.notes,
      status: "tagihan",
      invoice_no: invoiceNo,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==========================================
// 5. STUDENT FEE MANAGEMENT (BARU DITAMBAHKAN)
// ==========================================
export async function upsertStudentFee(payload: {
  id?: string;
  student_id: string;
  class_id: string | null;
  amount: number;
  period_type: "bulanan" | "per-sesi";
  effective_from: string;
  effective_to: string | null;
  notes?: string | null;
}) {
  const { data, error } = await supabase
    .from("student_fees")
    .upsert(payload)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteStudentFee(id: string) {
  const { error } = await supabase
    .from("student_fees")
    .delete()
    .eq("id", id);
  
  if (error) throw error;
}

// ==========================================
// 6. DELETE PAYMENT
// ==========================================
export async function deletePayment(id: string) {
  const { error } = await supabase
    .from("payments")
    .delete()
    .eq("id", id);
  
  if (error) throw error;
}