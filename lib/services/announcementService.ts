// lib/services/announcementService.ts
import { createClient } from "@/lib/supabase/client";
import type { Announcement, AnnouncementPayload } from "@/lib/types/announcement";

const supabase = createClient();

/** Admin: semua pengumuman (termasuk nonaktif & terjadwal). */
export async function getAllAnnouncements(): Promise<Announcement[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("starts_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Announcement[];
}

/** Publik/ortu: hanya yang aktif & sedang berlaku. */
export async function getActiveAnnouncements(): Promise<Announcement[]> {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("is_active", true)
    .lte("starts_at", today)
    .or(`ends_at.is.null,ends_at.gte.${today}`)
    .order("is_pinned", { ascending: false })
    .order("starts_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Announcement[];
}

export async function createAnnouncement(payload: AnnouncementPayload): Promise<Announcement> {
  const { data, error } = await supabase
    .from("announcements")
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as Announcement;
}

export async function updateAnnouncement(
  id: string,
  payload: AnnouncementPayload,
): Promise<Announcement> {
  const { data, error } = await supabase
    .from("announcements")
    .update(payload)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Announcement;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw error;
}

export async function toggleAnnouncementActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase
    .from("announcements")
    .update({ is_active: isActive })
    .eq("id", id);
  if (error) throw error;
}