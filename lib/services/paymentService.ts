// lib/services/paymentService.ts
import { createClient } from "@/lib/supabase/client";
import type {
  Payment,
  PaymentFilter,
  PaymentStatus,
  StudentFee,
  UpdateInvoicePayload,
  MarkPaidPayload,
  GenerateInvoiceParams,
  GeneratePreviewRow,
  GenerateResult,
  PeriodType,
  Student,
} from "@/lib/types/payment";
import {
  buildInvoiceNo,
  countDayOfWeekInMonth,
  invoicePrefix,
  periodToEndDate,
  periodToStartDate,
} from "@/lib/utils/format";

const supabase = createClient();

const PAYMENT_SELECT =
  "*, student:students(id, name, grade_level, parent_name, parent_phone)";

/**
 * Normalisasi parameter generate.
 * Menerima:
 *   - string "YYYY-MM"  (dipakai GenerateInvoiceModal)
 *   - { month, year }   (dipakai internal / modal lain)
 */
function normalizeGenerateParams(
  arg: GenerateInvoiceParams | string | unknown,
): GenerateInvoiceParams {
  if (typeof arg === "string") {
    const [y, m] = arg.split("-").map(Number);
    if (y && m) return { month: m, year: y };
  }
  if (arg && typeof arg === "object") {
    const o = arg as Record<string, unknown>;
    if (typeof o.month === "number" && typeof o.year === "number") {
      return { month: o.month, year: o.year };
    }
  }
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

// ============ READ ============
export async function getPayments(filter: PaymentFilter = {}): Promise<Payment[]> {
  let q = supabase
    .from("payments")
    .select(PAYMENT_SELECT)
    .order("created_at", { ascending: false });

  if (filter.status && filter.status !== "semua") q = q.eq("status", filter.status);
  if (filter.period) q = q.eq("period", filter.period);

  const { data, error } = await q;
  if (error) throw error;

  let rows = (data ?? []) as unknown as Payment[];
  if (filter.search) {
    const s = filter.search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        r.invoice_no?.toLowerCase().includes(s) ||
        r.period?.toLowerCase().includes(s) ||
        r.student?.name?.toLowerCase().includes(s),
    );
  }
  return rows;
}

export const fetchPayments = getPayments;

export async function getPaymentDetail(id: string): Promise<Payment | null> {
  const { data, error } = await supabase
    .from("payments")
    .select(PAYMENT_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as Payment) ?? null;
}

export async function getStudents(): Promise<Student[]> {
  const { data, error } = await supabase
    .from("students")
    .select("id, name, grade_level, parent_name, parent_phone")
    .eq("status", "aktif")
    .order("name");
  if (error) throw error;
  return (data ?? []) as Student[];
}

export const fetchStudents = getStudents;

// ============ UPDATE / PELUNASAN ============
export async function updateInvoice(id: string, payload: UpdateInvoicePayload): Promise<Payment> {
  const { data: existing, error: err1 } = await supabase
    .from("payments")
    .select("original_amount, amount")
    .eq("id", id)
    .single();
  if (err1) throw err1;

  const update: Record<string, unknown> = {
    amount: payload.amount,
    due_date: payload.due_date,
    period: payload.period,
    discount: payload.discount,
    late_fee: payload.late_fee,
    notes: payload.notes ?? null,
  };
  if (existing.original_amount == null) update.original_amount = existing.amount;

  const { data, error } = await supabase
    .from("payments")
    .update(update)
    .eq("id", id)
    .select(PAYMENT_SELECT)
    .single();
  if (error) throw error;
  return data as unknown as Payment;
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
  return data as unknown as Payment;
}

export async function cancelInvoice(id: string, reason?: string): Promise<Payment> {
  const { data, error } = await supabase
    .from("payments")
    .update({ status: "batal", notes: reason ?? null })
    .eq("id", id)
    .select(PAYMENT_SELECT)
    .single();
  if (error) throw error;
  return data as unknown as Payment;
}

// ============ STUDENT FEE ============
export async function getStudentFees(studentId: string): Promise<StudentFee[]> {
  const { data, error } = await supabase
    .from("student_fees")
    .select("*")
    .eq("student_id", studentId)
    .order("effective_from", { ascending: false });
  if (error) throw error;
  return (data ?? []) as StudentFee[];
}

export const fetchStudentFees = getStudentFees;

export async function upsertStudentFee(payload: {
  id?: string;
  student_id: string;
  class_id: string | null;
  amount: number;
  period_type: PeriodType;
  effective_from: string;
  effective_to?: string | null;
  notes?: string | null;
}): Promise<StudentFee> {
  if (payload.id) {
    const { data, error } = await supabase
      .from("student_fees")
      .update(payload)
      .eq("id", payload.id)
      .select()
      .single();
    if (error) throw error;
    return data as StudentFee;
  }
  const { data, error } = await supabase
    .from("student_fees")
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as StudentFee;
}

export async function deleteStudentFee(id: string): Promise<void> {
  const { error } = await supabase.from("student_fees").delete().eq("id", id);
  if (error) throw error;
}

// ============ HELPER ============
const EMPTY_STUDENT: Student = {
  id: "",
  name: "",
  grade_level: null,
  parent_name: null,
  parent_phone: null,
};

function completePreviewRow(r: {
  student_id: string;
  student_name: string;
  student?: Student | null;
  class_id: string | null;
  class_name: string;
  classes?: { id: string; name: string }[];
  period_type: PeriodType;
  periodType?: PeriodType;
  base_amount: number;
  session_count: number | null;
  sessionsCount?: number | null;
  total_amount: number;
  amount?: number;
  already_exists: boolean;
  reason_skip: string | null;
  skipReason?: string | null;
  selected: boolean;
}): GeneratePreviewRow {
  return {
    student_id: r.student_id,
    student_name: r.student_name,
    student: r.student ?? EMPTY_STUDENT,
    class_id: r.class_id,
    class_name: r.class_name,
    classes: r.classes ?? [],
    period_type: r.period_type,
    periodType: r.periodType ?? r.period_type,
    base_amount: r.base_amount,
    session_count: r.session_count,
    sessionsCount: r.sessionsCount ?? r.session_count,
    total_amount: r.total_amount,
    amount: r.amount ?? r.total_amount,
    already_exists: r.already_exists,
    reason_skip: r.reason_skip,
    skipReason: r.skipReason ?? r.reason_skip,
    selected: r.selected,
  };
}

// ============ GENERATE (preview) ============
/**
 * ✅ Terima `string "YYYY-MM"` ATAU `{ month, year }`.
 * Ini yang membuat `GenerateInvoiceModal` (yang kirim string) tetap jalan.
 */
export async function prepareMonthlyInvoices(
  params: GenerateInvoiceParams | string,
): Promise<GeneratePreviewRow[]> {
  const { month, year } = normalizeGenerateParams(params);
  const period = `${year}-${String(month).padStart(2, "0")}`;
  const periodStart = periodToStartDate(period);
  const periodEnd = periodToEndDate(period);

  const { data: students, error: errS } = await supabase
    .from("students")
    .select("id, name, grade_level, parent_name, parent_phone")
    .eq("status", "aktif");
  if (errS) throw errS;
  if (!students?.length) return [];

  const { data: cs, error: errCS } = await supabase
    .from("class_students")
    .select("student_id, class_id, classes:classes(id, name, subject, day_of_week, price, type)")
    .in("student_id", students.map((s) => s.id));
  if (errCS) throw errCS;

  const { data: fees, error: errF } = await supabase
    .from("student_fees")
    .select("*")
    .in("student_id", students.map((s) => s.id))
    .lte("effective_from", periodEnd)
    .or(`effective_to.is.null,effective_to.gte.${periodStart}`);
  if (errF) throw errF;
  const feeRows = (fees ?? []) as StudentFee[];

  const { data: existing, error: errE } = await supabase
    .from("payments")
    .select("student_id")
    .eq("period", period);
  if (errE) throw errE;
  const existsSet = new Set((existing ?? []).map((r) => r.student_id));

  const rows: GeneratePreviewRow[] = [];

  for (const student of students) {
    const studentClasses = (cs ?? []).filter((r) => r.student_id === student.id);

    if (!studentClasses.length) {
      rows.push(
        completePreviewRow({
          student_id: student.id,
          student_name: student.name,
          student,
          class_id: null,
          class_name: "—",
          classes: [],
          period_type: "bulanan",
          base_amount: 0,
          session_count: null,
          total_amount: 0,
          already_exists: false,
          reason_skip: "Belum terdaftar di kelas manapun",
          selected: false,
        }),
      );
      continue;
    }

    let totalAmount = 0;
    let chosenPeriodType: PeriodType = "bulanan";
    let hasValid = false;
    let sessionCountSum: number | null = null;
    const classNames: string[] = [];
    const classRefs: { id: string; name: string }[] = [];

    for (const sc of studentClasses) {
      const cls = sc.classes as unknown as {
        id: string;
        name: string;
        subject: string;
        day_of_week: string;
        price: number;
        type: string;
      } | null;
      if (!cls) continue;

      const specificFee = feeRows.find(
        (f) => f.student_id === student.id && f.class_id === cls.id,
      );
      const globalFee = feeRows.find(
        (f) => f.student_id === student.id && f.class_id === null,
      );
      const fee = specificFee ?? globalFee;

      const periodType: PeriodType = fee?.period_type ?? "bulanan";
      const baseAmount = Number(fee?.amount ?? cls.price ?? 0);

      if (periodType === "per-sesi") {
        const count = countDayOfWeekInMonth(year, month, cls.day_of_week);
        totalAmount += baseAmount * count;
        sessionCountSum = (sessionCountSum ?? 0) + count;
        chosenPeriodType = "per-sesi";
      } else {
        totalAmount += baseAmount;
      }
      if (baseAmount > 0) hasValid = true;
      classNames.push(cls.name);
      classRefs.push({ id: cls.id, name: cls.name });
    }

    if (!hasValid) {
      rows.push(
        completePreviewRow({
          student_id: student.id,
          student_name: student.name,
          student,
          class_id: null,
          class_name: classNames.join(", "),
          classes: classRefs,
          period_type: chosenPeriodType,
          base_amount: 0,
          session_count: sessionCountSum,
          total_amount: 0,
          already_exists: false,
          reason_skip: "Tarif belum diset (kelas / student_fees)",
          selected: false,
        }),
      );
      continue;
    }

    const duplicate = existsSet.has(student.id);
    rows.push(
      completePreviewRow({
        student_id: student.id,
        student_name: student.name,
        student,
        class_id: studentClasses[0].class_id,
        class_name: classNames.join(", "),
        classes: classRefs,
        period_type: chosenPeriodType,
        base_amount: totalAmount,
        session_count: sessionCountSum,
        total_amount: totalAmount,
        already_exists: duplicate,
        reason_skip: duplicate ? "Invoice periode ini sudah ada" : null,
        selected: !duplicate,
      }),
    );
  }

  return rows;
}

/** Alias → prepareMonthlyInvoices (terima string atau object) */
export const buildGeneratePreview = prepareMonthlyInvoices;

/**
 * ✅ generateClassInvoices — fleksibel:
 *   - 1 argumen: rows array
 *   - 1 argumen: object apa pun (mis. { class_id, month, year })
 *   - 2 argumen: (params, rows)
 */
export async function generateClassInvoices(
  arg1: unknown,
  arg2?: GeneratePreviewRow[],
): Promise<GenerateResult> {
  let params: GenerateInvoiceParams | string = normalizeGenerateParams(arg1);
  let rows: GeneratePreviewRow[] = [];

  if (Array.isArray(arg1)) {
    rows = arg1 as GeneratePreviewRow[];
  } else if (arg1 && typeof arg1 === "object") {
    const obj = arg1 as Record<string, unknown>;
    if (Array.isArray(obj.rows)) rows = obj.rows as GeneratePreviewRow[];
    if (arg2) rows = arg2;
  } else if (arg2) {
    rows = arg2;
  }

  return generateMonthlyInvoices(params, rows);
}

// ============ GENERATE (eksekusi) ============
/**
 * ✅ Terima `string "YYYY-MM"` ATAU `{ month, year }` sebagai params.
 * ✅ Terima `dueDate` sebagai argumen ke-3 (opsional, format "YYYY-MM-DD").
 */
export async function generateMonthlyInvoices(
  params: GenerateInvoiceParams | string,
  rows: GeneratePreviewRow[],
  dueDateOverride?: string,
): Promise<GenerateResult> {
  const { month, year } = normalizeGenerateParams(params);
  const period = `${year}-${String(month).padStart(2, "0")}`;
  const dueDate = dueDateOverride || periodToEndDate(period);

  const prefix = invoicePrefix(year, month);
  const { data: lastInv, error: errLast } = await supabase
    .from("payments")
    .select("invoice_no")
    .like("invoice_no", `${prefix}%`)
    .order("invoice_no", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (errLast) throw errLast;

  let counter = 0;
  if (lastInv?.invoice_no) {
    const parts = lastInv.invoice_no.split("/");
    counter = parseInt(parts[parts.length - 1] ?? "0", 10) || 0;
  }

  const toInsert = rows.filter((r) => r.selected && !r.already_exists && !r.reason_skip);
  if (!toInsert.length) {
    return { created: 0, skipped: rows.length, invoices: [], errors: [] };
  }

  const payloads = toInsert.map((r) => {
    counter += 1;
    return {
      student_id: r.student_id,
      amount: r.amount,
      original_amount: r.amount,
      discount: 0,
      late_fee: 0,
      payment_date: periodToStartDate(period),
      period,
      due_date: dueDate,
      status: "tagihan" as PaymentStatus,
      method: null,
      paid_at: null,
      invoice_no: buildInvoiceNo(year, month, counter),
      notes:
        r.periodType === "per-sesi"
          ? `Tagihan per-sesi (${r.sessionsCount} sesi)`
          : null,
    };
  });

  const { data, error } = await supabase
    .from("payments")
    .insert(payloads)
    .select("student_id, invoice_no");
  if (error) throw error;

  return {
    created: data?.length ?? 0,
    skipped: rows.length - toInsert.length,
    invoices: (data ?? []) as { student_id: string; invoice_no: string }[],
    errors: [],
  };
}