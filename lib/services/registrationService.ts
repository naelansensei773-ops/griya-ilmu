// lib/services/registrationService.ts
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

export type RegistrationPayload = {
  student_name: string;
  parent_name: string;
  phone: string;
  class_id: string;
  notes: string | null;
};

export async function submitRegistration(payload: RegistrationPayload): Promise<string> {
  const { data, error } = await supabase
    .from("registrations")
    .insert({
      student_name: payload.student_name,
      parent_name: payload.parent_name,
      phone: payload.phone,
      class_id: payload.class_id,
      notes: payload.notes,
      status: "pending",
    })
    .select("id")
    .single();
  
  if (error) throw error;
  return data.id;
}

export type RegistrationRow = {
  id: string;
  student_name: string;
  parent_name: string;
  phone: string;
  class_id: string;
  notes: string | null;
  status: "pending" | "dihubungi" | "diterima_selesai";
  created_at: string;
  updated_at: string;
  class?: {
    id: string;
    name: string;
    program?: { name: string };
  };
};

export async function getRegistrations(): Promise<RegistrationRow[]> {
  const { data, error } = await supabase
    .from("registrations")
    .select(`
      *,
      class:classes(id, name, program:programs(name))
    `)
    .order("created_at", { ascending: false });
  
  if (error) throw error;
  return (data ?? []) as unknown as RegistrationRow[];
}

export async function updateRegistrationStatus(
  id: string, 
  status: "dihubungi"
): Promise<void> {
  const { error } = await supabase
    .from("registrations")
    .update({ status, contacted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

/** 
 * Terima siswa: 
 * 1. Buat data di tabel students
 * 2. Daftarkan ke class_students
 * 3. Ubah status pendaftaran
 */
export async function acceptRegistration(row: RegistrationRow): Promise<void> {
  // 1. Insert ke tabel students
  const { data: student, error: errStudent } = await supabase
    .from("students")
    .insert({
      name: row.student_name,
      parent_name: row.parent_name,
      parent_phone: row.phone,
      status: "aktif",
      grade_level: null,
    })
    .select("id")
    .single();
  
  if (errStudent) throw new Error("Gagal membuat data siswa: " + errStudent.message);

  // 2. Daftarkan ke kelas
  const { error: errClass } = await supabase
    .from("class_students")
    .insert({
      class_id: row.class_id,
      student_id: student.id,
    });
  
  if (errClass) throw new Error("Gagal mendaftarkan ke kelas: " + errClass.message);

  // 3. Update status pendaftaran
  const { error: errReg } = await supabase
    .from("registrations")
    .update({ status: "diterima_selesai", accepted_at: new Date().toISOString() })
    .eq("id", row.id);
  
  if (errReg) throw errReg;
}

export async function deleteRegistration(id: string): Promise<void> {
  const { error } = await supabase.from("registrations").delete().eq("id", id);
  if (error) throw error;
}