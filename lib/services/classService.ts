// lib/services/classService.ts
import { createClient } from "@/lib/supabase/client";
import { ClassItem, ClassPayload } from "@/lib/types/program";

const supabase = createClient();

const CLASS_SELECT = `
  *,
  program:programs(*),
  class_days(day_id, days(*)),
  class_students(count)
`;

export async function getClasses(opts?: { programId?: string; status?: string; jenjang?: string }): Promise<ClassItem[]> {
  let q = supabase.from("classes").select(CLASS_SELECT).order("created_at", { ascending: false });
  if (opts?.programId) q = q.eq("program_id", opts.programId);
  if (opts?.status) q = q.eq("status", opts.status);
  if (opts?.jenjang) q = q.eq("jenjang", opts.jenjang);

  const { data, error } = await q;
  if (error) throw error;

  return (data ?? []).map((r: any) => ({
    ...r,
    student_count: r.class_students?.[0]?.count ?? 0,
  })) as ClassItem[];
}

export async function createClass(payload: ClassPayload): Promise<ClassItem> {
  const { days, ...classData } = payload;
  const { data: inserted, error } = await supabase.from("classes").insert(classData).select().single();
  if (error) throw error;

  if (days && days.length > 0) {
    const rows = days.map((dayId) => ({ class_id: inserted.id, day_id: dayId }));
    const { error: errDays } = await supabase.from("class_days").insert(rows);
    if (errDays) throw errDays;
  }
  return inserted as ClassItem;
}

export async function updateClass(id: string, payload: ClassPayload): Promise<ClassItem> {
  const { days, ...classData } = payload;
  const { data: updated, error } = await supabase.from("classes").update(classData).eq("id", id).select().single();
  if (error) throw error;

  // Replace days
  await supabase.from("class_days").delete().eq("class_id", id);
  if (days && days.length > 0) {
    const rows = days.map((dayId) => ({ class_id: id, day_id: dayId }));
    const { error: errDays } = await supabase.from("class_days").insert(rows);
    if (errDays) throw errDays;
  }
  return updated as ClassItem;
}

export async function deleteClass(id: string): Promise<void> {
  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) throw error;
}