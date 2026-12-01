// lib/types/class.ts

export type ClassType = "reguler" | "private";

export type ClassSubject = {
  id: string;
  class_id: string;
  subject: string;
  teacher_id: string | null;
  sessions_per_week: number;
  created_at: string;
};

export type ClassItem = {
  id: string;
  name: string;
  subject: string | null;
  teacher_id: string | null;
  day_of_week: string | null;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  created_at: string;
  // kolom baru Batch 4.5B
  type: ClassType;
  price: number;
  is_active: boolean;
  max_students: number | null;
  duration_minutes: number;
  // relasi opsional
  teacher?: { id: string; name: string } | null;
  class_subjects?: ClassSubject[];
  student_count?: number;
};

export type ClassFormPayload = {
  name: string;
  subject: string | null;
  teacher_id: string | null;
  day_of_week: string | null;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  type: ClassType;
  price: number;
  is_active: boolean;
  max_students: number | null;
  duration_minutes: number;
  // mapel bundle (opsional — kalau diisi, override subject tunggal)
  subjects: { subject: string; teacher_id: string | null; sessions_per_week: number }[];
};

export type RegistrationClassPayload = {
  class_id: string;
  notes?: string | null;
};

export type RegistrationFormPayload = {
  student_name: string;
  grade_level: string;
  parent_name: string;
  phone: string;
  address: string | null;
  notes: string | null;
  registration_type: ClassType;
  preferred_days: string[] | null;
  preferred_time: string | null;
  classes: RegistrationClassPayload[];
};