// lib/services/parentAuthService.ts
import { createClient } from "@/lib/supabase/client";
import type { ParentSession, ParentChild } from "@/lib/types/parent";
import { normalizePhone, phoneToDummyEmail, defaultParentPassword } from "@/lib/utils/phone";

const supabase = createClient();

/**
 * Login ortu via nomor WA.
 * - Coba signIn dulu.
 * - Jika gagal & password == default (griya + 4 digit), coba signUp sekali.
 */
export async function loginParent(rawPhone: string, password: string): Promise<ParentSession> {
  const phone = normalizePhone(rawPhone);
  if (phone.length < 10) throw new Error("Nomor WA tidak valid");
  const email = phoneToDummyEmail(phone);

  let userId: string | null = null;

  const signIn = await supabase.auth.signInWithPassword({ email, password });
  if (!signIn.error && signIn.data.user) {
    userId = signIn.data.user.id;
  } else {
    const defaultPwd = defaultParentPassword(phone);
    if (password === defaultPwd) {
      const signUp = await supabase.auth.signUp({
        email,
        password: defaultPwd,
        options: { data: { phone, role: "parent" } },
      });
      if (signUp.error) throw new Error("Login gagal. Hubungi admin.");

      if (signUp.data.session && signUp.data.user) {
        userId = signUp.data.user.id;
      } else {
        // signUp tanpa session — coba signIn ulang
        const retry = await supabase.auth.signInWithPassword({ email, password });
        if (retry.error || !retry.data.user) {
          throw new Error("Login gagal. Hubungi admin.");
        }
        userId = retry.data.user.id;
      }
    } else {
      throw new Error("Nomor WA atau password salah");
    }
  }

  if (!userId) throw new Error("Login gagal");

  const { data: userData } = await supabase.auth.getUser();
  return {
    user_id: userId,
    email,
    phone,
    name: (userData.user?.user_metadata?.name as string) ?? null,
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