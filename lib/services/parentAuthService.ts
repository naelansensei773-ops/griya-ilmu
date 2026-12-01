// lib/services/parentAuthService.ts
import { createClient } from "@/lib/supabase/client";
import type { ParentSession, ParentChild } from "@/lib/types/parent";
import { normalizePhone, phoneToDummyEmail, defaultParentPassword } from "@/lib/utils/phone";

const supabase = createClient();

/**
 * Login ortu via nomor WA.
 * - Coba signIn dengan password yang diberikan.
 * - Jika gagal & password == default (griya + 4 digit), coba signUp sekali
 *   (akun mungkin belum dibuat admin).
 */
export async function loginParent(rawPhone: string, password: string): Promise<ParentSession> {
  const phone = normalizePhone(rawPhone);
  if (phone.length < 10) throw new Error("Nomor WA tidak valid");
  const email = phoneToDummyEmail(phone);

  let { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const defaultPwd = defaultParentPassword(phone);
    if (password === defaultPwd) {
      // coba daftar otomatis
      const signUp = await supabase.auth.signUp({
        email,
        password: defaultPwd,
        options: { data: { phone, role: "parent" } },
      });
      if (signUp.error) throw new Error("Login gagal. Hubungi admin.");
      if (signUp.data.session) {
        data = signUp.data;
      } else {
        // signUp tanpa session (email confirmation aktif) — coba signIn lagi
        const retry = await supabase.auth.signInWithPassword({ email, password });
        if (retry.error) throw new Error("Login gagal. Hubungi admin.");
        data = retry.data;
      }
    } else {
      throw new Error("Nomor WA atau password salah");
    }
  }

  if (!data.user) throw new Error("Login gagal");
  return {
    user_id: data.user.id,
    email,
    phone,
    name: (data.user.user_metadata?.name as string) ?? null,
  };
}

export async function logoutParent(): Promise<void> {
  await supabase.auth.signOut();
}

export async function getCurrentParent(): Promise<ParentSession | null> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const email = data.user.email ?? "";
  const phone = email.split("@")[0] ?? "";
  return {
    user_id: data.user.id,
    email,
    phone,
    name: (data.user.user_metadata?.name as string) ?? null,
  };
}

export async function changeParentPassword(newPassword: string): Promise<void> {
  if (newPassword.length < 6) throw new Error("Password minimal 6 karakter");
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

/**
 * Ambil semua anak berdasarkan parent_phone = nomor ortu (normalized).
 * Satu akun ortu → semua anak dengan nomor WA sama.
 */
export async function getMyChildren(phone: string): Promise<ParentChild[]> {
  const normalized = normalizePhone(phone);
  const variants = Array.from(new Set([normalized, "0" + normalized.slice(2)]));

  const { data: students, error } = await supabase
    .from("students")
    .select("id, name, grade_level, parent_name, parent_phone, status")
    .in("parent_phone", variants);
  if (error) throw error;
  if (!students?.length) return [];

  const ids = students.map((s) => s.id);
  const { data: cs } = await supabase
    .from("class_students")
    .select("student_id, classes:classes(id, name, subject, day_of_week, start_time, end_time)")
    .in("student_id", ids);

  return students.map((s) => ({
    ...s,
    classes: (cs ?? [])
      .filter((r) => r.student_id === s.id)
      .map((r) => r.classes as unknown as ParentChild["classes"][number])
      .filter(Boolean),
  }));
}