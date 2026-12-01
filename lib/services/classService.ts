// lib/services/classService.ts
import { createClient } from "@/lib/supabase/client";
import {
  ClassItem,
  ClassFormPayload,
  ClassSubject,
} from "@/lib/types/class";

const supabase = createClient();

const CLASS_SELECT =
  "*, teacher:teachers(id, name), class_subjects(*), class_students(count)";

// ============ READ ============

export async function getClasses(opts?: {
  type?: "reguler" | "private";
  onlyActive?: boolean;
  gradeLevel?: string;
}): Promise<ClassItem[]> {
  let q = supabase.from("classes").select(CLASS_SELECT).order("created_at", { ascending: false });
  if (opts?.type) q = q.eq("type", opts.type);
  if (opts?.onlyActive) q = q.eq("is_active", true);

  const { data, error } = await q;
  if (error) throw error;

  let rows = (data ?? []) as unknown as (ClassItem & {
    class_students?: { count: number }[];
  })[];

  // filter jenjang di client (name mengandung "SD"/"SMP"/"SMA")
  if (opts?.gradeLevel) {
    const g = opts.gradeLevel.toLowerCase();
    rows = rows.filter((r) => r.name.toLowerCase().includes(g));
  }

  return rows.map((r) => ({
    ...r,
    student_count: r.class_students?.[0]?.count ?? 0,
  }));
}

export async function getClassDetail(id: string): Promise<ClassItem | null> {
  const { data, error } = await supabase
    .from("classes")
    .select(CLASS_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as ClassItem) ?? null;
}

/** Daftar mapel unik dari semua kelas (untuk dropdown filter). */
export async function getUniqueSubjects(): Promise<string[]> {
  const { data, error } = await supabase
    .from("class_subjects")
    .select("subject")
    .order("subject");
  if (error) throw error;
  const set = new Set((data ?? []).map((r) => r.subject));
  return Array.from(set);
}

// ============ CREATE / UPDATE ============

export async function createClass(payload: ClassFormPayload): Promise<ClassItem> {
  const { subjects, ...classData } = payload;
  const { data: inserted, error } = await supabase
    .from("classes")
    .insert(classData)
    .select()
    .single();
  if (error) throw error;

  if (subjects?.length) {
    const rows = subjects.map((s) => ({
      class_id: inserted.id,
      subject: s.subject,
      teacher_id: s.teacher_id,
      sessions_per_week: s.sessions_per_week,
    }));
    const { error: errSub } = await supabase.from("class_subjects").insert(rows);
    if (errSub) throw errSub;
  }
  return inserted as ClassItem;
}

export async function updateClass(id: string, payload: ClassFormPayload): Promise<ClassItem> {
  const { subjects, ...classData } = payload;
  const { data: updated, error } = await supabase
    .from("classes")
    .update(classData)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;

  // replace class_subjects
  await supabase.from("class_subjects").delete().eq("class_id", id);
  if (subjects?.length) {
    const rows = subjects.map((s) => ({
      class_id: id,
      subject: s.subject,
      teacher_id: s.teacher_id,
      sessions_per_week: s.sessions_per_week,
    }));
    const { error: errSub } = await supabase.from("class_subjects").insert(rows);
    if (errSub) throw errSub;
  }
  return updated as ClassItem;
}

export async function toggleClassActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from("classes").update({ is_active: isActive }).eq("id", id);
  if (error) throw error;
}

export async function deleteClass(id: string): Promise<void> {
  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) throw error;
}

// ============ KELAS SUBJECTS (bundle) ============

export async function getClassSubjects(classId: string): Promise<ClassSubject[]> {
  const { data, error } = await supabase
    .from("class_subjects")
    .select("*")
    .eq("class_id", classId);
  if (error) throw error;
  return (data ?? []) as ClassSubject[];
}