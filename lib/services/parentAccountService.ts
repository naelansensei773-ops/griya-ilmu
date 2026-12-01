// lib/services/parentAccountService.ts
// ⚠️ SERVER-ONLY — dipanggil dari API route
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizePhone, phoneToDummyEmail, defaultParentPassword } from "@/lib/utils/phone";

export type ParentAccountRow = {
  phone: string;
  display_phone: string;
  parent_name: string | null;
  children: { id: string; name: string; grade_level: string | null }[];
  has_account: boolean;
  user_id: string | null;
  last_sign_in: string | null;
  created_at: string | null;
};

/** Ambil semua akun ortu (group by parent_phone). */
export async function listParentAccounts(): Promise<ParentAccountRow[]> {
  const admin = createAdminClient();

  // 1. Ambil semua siswa + parent_phone
  const { data: students, error } = await admin
    .from("students")
    .select("id, name, grade_level, parent_name, parent_phone")
    .not("parent_phone", "is", null);
  if (error) throw error;

  // 2. Group by normalized phone
  const grouped = new Map<string, ParentAccountRow>();
  for (const s of students ?? []) {
    const phone = normalizePhone(s.parent_phone ?? "");
    if (!phone) continue;
    if (!grouped.has(phone)) {
      grouped.set(phone, {
        phone,
        display_phone: phone.startsWith("62") ? "0" + phone.slice(2) : phone,
        parent_name: s.parent_name ?? null,
        children: [],
        has_account: false,
        user_id: null,
        last_sign_in: null,
        created_at: null,
      });
    }
    grouped.get(phone)!.children.push({
      id: s.id,
      name: s.name,
      grade_level: s.grade_level,
    });
  }

  // 3. Ambil semua user auth (paginate)
  const allUsers: { id: string; email: string | null; last_sign_in_at: string | null; created_at: string }[] = [];
  let page = 1;
  const perPage = 1000;
  while (true) {
    const { data, error: errUsers } = await admin.auth.admin.listUsers({ page, perPage });
    if (errUsers) throw errUsers;
    allUsers.push(...(data.users as any));
    if (data.users.length < perPage) break;
    page++;
  }

  const userByEmail = new Map(allUsers.map((u) => [u.email ?? "", u]));

  // 4. Cocokkan phone → user
  for (const row of grouped.values()) {
    const email = phoneToDummyEmail(row.phone);
    const u = userByEmail.get(email);
    if (u) {
      row.has_account = true;
      row.user_id = u.id;
      row.last_sign_in = u.last_sign_in_at;
      row.created_at = u.created_at;
    }
  }

  return Array.from(grouped.values()).sort((a, b) => a.display_phone.localeCompare(b.display_phone));
}

/** Generate akun ortu baru (email dummy + password default). */
export async function generateParentAccount(phone: string): Promise<{ phone: string; password: string }> {
  const admin = createAdminClient();
  const normalized = normalizePhone(phone);
  if (normalized.length < 10) throw new Error("Nomor WA tidak valid");

  const email = phoneToDummyEmail(normalized);
  const password = defaultParentPassword(normalized);

  // Cek apakah sudah ada
  const { data: existing } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const found = existing?.users.find((u) => u.email === email);
  if (found) throw new Error("Akun sudah ada. Gunakan Reset Password.");

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // langsung aktif tanpa konfirmasi
    user_metadata: { phone: normalized, role: "parent" },
  });
  if (error) throw error;
  if (!data.user) throw new Error("Gagal membuat akun");

  return { phone: normalized, password };
}

/** Reset password ke default. */
export async function resetParentPassword(phone: string): Promise<{ phone: string; password: string }> {
  const admin = createAdminClient();
  const normalized = normalizePhone(phone);
  const password = defaultParentPassword(normalized);

  const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const found = list?.users.find((u) => u.email === phoneToDummyEmail(normalized));
  if (!found) throw new Error("Akun tidak ditemukan");

  const { error } = await admin.auth.admin.updateUserById(found.id, { password });
  if (error) throw error;

  return { phone: normalized, password };
}