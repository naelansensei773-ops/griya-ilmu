// lib/services/registrationService.ts
import { createClient } from "@/lib/supabase/client";
import type { RegistrationFormPayload } from "@/lib/types/class";

const supabase = createClient();

export async function submitRegistration(payload: RegistrationFormPayload): Promise<string> {
  // 1. insert ke registrations
  const { data: reg, error } = await supabase
    .from("registrations")
    .insert({
      student_name: payload.student_name,
      grade_level: payload.grade_level,
      parent_name: payload.parent_name,
      phone: payload.phone,
      address: payload.address,
      notes: payload.notes,
      registration_type: payload.registration_type,
      preferred_days: payload.preferred_days,
      preferred_time: payload.preferred_time,
      status: "pending",
    })
    .select("id")
    .single();
  if (error) throw error;

  // 2. insert registration_classes (many-to-many)
  if (payload.classes.length > 0) {
    const rows = payload.classes.map((c) => ({
      registration_id: reg.id,
      class_id: c.class_id,
      notes: c.notes ?? null,
    }));
    const { error: errClasses } = await supabase.from("registration_classes").insert(rows);
    if (errClasses) throw errClasses;
  }

  return reg.id as string;
}