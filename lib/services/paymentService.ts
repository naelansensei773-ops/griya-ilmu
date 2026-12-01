// lib/services/paymentService.ts
import { createClient } from "@/lib/supabase/client";
import type {
  Payment,
  Student,
  StudentFee,
  ClassInfo,
  GeneratePreviewRow,
  UpdateInvoicePayload,
  MarkPaidPayload,
} from "@/lib/types/payment";
import { countSessionsInMonth } from "@/lib/utils/format";

const supabase = createClient();

// ============================================================
// READ
// ============================================================

export async function fetchPayments(): Promise<Payment[]> {
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .order("payment_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Payment[];
}

export async function fetchStudents(): Promise<Student[]> {
  const { data, error } = await supabase
    .from("students")
    .select("id, name, grade_level, parent_name, parent_phone")
    .order("name");
  if (error) throw error;
  return (data ?? []) as Student[];
}

// ============================================================
// INVOICE NUMBER — format INV/2025/12/0001
// ============================================================

export async function generateInvoiceNo(period: string): Promise<string> {
  const [year, month] = period.split("-");
  if (!year || !month) throw new Error("Format periode tidak valid");

  const prefix = `INV/${year}/${month}/`;

  // Cari invoice terakhir dengan prefix sama
  const { data, error } = await supabase
    .from("payments")
    .select("invoice_no")
    .like("invoice_no", `${prefix}%`)
    .order("invoice_no", { ascending: false })
    .limit(1);

  if (error) throw error;

  let nextNum = 1;
  if (data && data.length > 0 && data[0].invoice_no) {
    const lastNo = data[0].invoice_no as string;
    const parts = lastNo.split("/");
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastSeq)) nextNum = lastSeq + 1;
  }

  return `${prefix}${String(nextNum).padStart(4, "0")}`;
}

// ============================================================
// UPDATE / MARK PAID / CANCEL
// ============================================================

export async function updateInvoice(
  id: string,
  payload: UpdateInvoicePayload
): Promise<void> {
  const { error } = await supabase
    .from("payments")
    .update({
      amount: payload.amount,
      period: payload.period,
      due_date: payload.due_date,
      discount: payload.discount,
      late_fee: payload.late_fee,
      notes: payload.notes,
      original_amount: payload.amount, // audit: simpan nominal dasar
    })
    .eq("id", id);
  if (error) throw error;
}

export async function markAsPaid(
  id: string,
  payload: MarkPaidPayload
): Promise<void> {
  const { error } = await supabase
    .from("payments")
    .update({
      status: "lunas",
      payment_date: payload.payment_date,
      paid_at: new Date().toISOString(),
      method: payload.method,
      notes: payload.notes,
    })
    .eq("id", id);
  if (error) throw error;
}

export async function cancelInvoice(id: string, reason?: string): Promise<void> {
  const { error } = await supabase
    .from("payments")
    .update({
      status: "batal",
      notes: reason ?? "Dibatalkan oleh admin",
    })
    .eq("id", id);
  if (error) throw error;
}

// ============================================================
// STUDENT FEES (harga custom per siswa)
// ============================================================

export async function fetchStudentFees(studentId: string): Promise<StudentFee[]> {
  const { data, error } = await supabase
    .from("student_fees")
    .select("*")
    .eq("student_id", studentId)
    .order("effective_from", { ascending: false });
  if (error) throw error;
  return (data ?? []) as StudentFee[];
}

export async function getActiveFeeForStudent(
  studentId: string,
  period: string
): Promise<StudentFee | null> {
  // period = "2025-12" → cari yang effective_from <= period_start & effective_to null/>= period_end
  const [year, month] = period.split("-").map(Number);
  const periodStart = `${year}-${String(month).padStart(2, "0")}-01`;
  const periodEnd = new Date(year, month, 0).toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("student_fees")
    .select("*")
    .eq("student_id", studentId)
    .lte("effective_from", periodEnd)
    .or(`effective_to.is.null,effective_to.gte.${periodStart}`)
    .order("effective_from", { ascending: false })
    .limit(1);

  if (error) throw error;
  return (data?.[0] as StudentFee) ?? null;
}

export async function upsertStudentFee(payload: {
  student_id: string;
  class_id: string | null;
  amount: number;
  period_type: "bulanan" | "per-sesi";
  effective_from: string;
  effective_to: string | null;
  notes: string | null;
}): Promise<void> {
  const { error } = await supabase.from("student_fees").insert(payload);
  if (error) throw error;
}

export async function deleteStudentFee(id: string): Promise<void> {
  const { error } = await supabase.from("student_fees").delete().eq("id", id);
  if (error) throw error;
}

// ============================================================
// GENERATE MONTHLY INVOICES — fungsi inti ⭐
// ============================================================

/**
 * Bangun preview tagihan bulanan tanpa menyimpan ke DB.
 * Admin bisa uncheck siswa tertentu sebelum generate final.
 */
export async function buildGeneratePreview(
  period: string
): Promise<GeneratePreviewRow[]> {
  const [year, month] = period.split("-").map(Number);
  if (!year || !month) throw new Error("Periode tidak valid");
  const periodStart = `${year}-${String(month).padStart(2, "0")}-01`;

  // 1. Ambil siswa aktif + kelasnya
  const { data: students, error: sErr } = await supabase
    .from("students")
    .select(
      `id, name, grade_level, parent_name, parent_phone, status,
       class_students!inner(
         classes(id, name, subject, type, price, day_of_week, start_time, end_time)
       )`
    )
    .eq("status", "aktif");

  if (sErr) throw sErr;

  // 2. Ambil fees aktif untuk semua siswa ini (batch)
  const studentIds = (students ?? []).map((s: any) => s.id);
  let feesMap = new Map<string, StudentFee>();
  if (studentIds.length > 0) {
    const { data: fees, error: fErr } = await supabase
      .from("student_fees")
      .select("*")
      .in("student_id", studentIds)
      .lte("effective_from", periodStart)
      .or(`effective_to.is.null,effective_to.gte.${periodStart}`);
    if (fErr) throw fErr;
    (fees ?? []).forEach((f: StudentFee) => {
      // Ambil fee paling baru per siswa
      const existing = feesMap.get(f.student_id);
      if (!existing || f.effective_from > existing.effective_from) {
        feesMap.set(f.student_id, f);
      }
    });
  }

  // 3. Cek invoice duplikat untuk periode ini
  const { data: existing, error: eErr } = await supabase
    .from("payments")
    .select("student_id")
    .eq("period", period)
    .neq("status", "batal");
  if (eErr) throw eErr;
  const existingSet = new Set((existing ?? []).map((e: any) => e.student_id));

  // 4. Bangun preview
  const preview: GeneratePreviewRow[] = (students ?? []).map((s: any) => {
    const classes: ClassInfo[] = (s.class_students ?? [])
      .map((cs: any) => cs.classes)
      .filter(Boolean);

    const fee = feesMap.get(s.id) ?? null;
    const periodType = fee?.period_type ?? "bulanan";

    // Hitung amount
    let amount = 0;
    let sessionsCount = 0;

    if (periodType === "bulanan") {
      // prioritas: fee.amount → total harga kelas (jika multiple classes, jumlahkan)
      amount = fee
        ? fee.amount
        : classes.reduce((sum, c) => sum + Number(c.price ?? 0), 0);
    } else {
      // per-sesi: hitung sesi per kelas × jumlah kelas
      for (const c of classes) {
        const sessions = countSessionsInMonth(c.day_of_week, period);
        sessionsCount += sessions;
        amount += sessions * (fee?.amount ?? Number(c.price ?? 0));
      }
    }

    // Cek skip reason
    let skipReason: string | null = null;
    if (existingSet.has(s.id)) skipReason = "Sudah ada invoice periode ini";
    else if (classes.length === 0) skipReason = "Belum terdaftar di kelas manapun";
    else if (amount <= 0) skipReason = "Tarif belum diset";

    return {
      student: {
        id: s.id,
        name: s.name,
        grade_level: s.grade_level,
        parent_name: s.parent_name,
        parent_phone: s.parent_phone,
      },
      classes,
      fee,
      periodType,
      sessionsCount,
      amount,
      skipReason,
    };
  });

  return preview;
}

/**
 * Simpan tagihan bulanan berdasarkan preview yang sudah dipilih admin.
 */
export async function generateMonthlyInvoices(
  period: string,
  rows: GeneratePreviewRow[],
  dueDate: string
): Promise<{ created: number; errors: string[] }> {
  const errors: string[] = [];
  let created = 0;

  for (const row of rows) {
    if (row.skipReason) continue;
    try {
      const invoiceNo = await generateInvoiceNo(period);
      const { error } = await supabase.from("payments").insert({
        student_id: row.student.id,
        amount: row.amount,
        original_amount: row.amount,
        discount: 0,
        late_fee: 0,
        payment_date: new Date().toISOString().slice(0, 10),
        period,
        method: null,
        status: "tagihan",
        due_date: dueDate,
        notes:
          row.periodType === "per-sesi"
            ? `Tagihan ${row.sessionsCount} sesi × tarif per-sesi`
            : "Tagihan bulanan",
        invoice_no: invoiceNo,
      });
      if (error) throw error;
      created++;
    } catch (e: any) {
      errors.push(`${row.student.name}: ${e.message ?? "gagal"}`);
    }
  }

  return { created, errors };
}