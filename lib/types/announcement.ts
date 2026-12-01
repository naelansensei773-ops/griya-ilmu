// lib/types/announcement.ts

export type Announcement = {
  id: string;
  title: string;
  content: string;
  starts_at: string;
  ends_at: string | null;
  is_pinned: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type AnnouncementPayload = {
  title: string;
  content: string;
  starts_at: string;
  ends_at: string | null;
  is_pinned: boolean;
  is_active: boolean;
};