// lib/types/program.ts

export type BillingType = "paket_sesi" | "per_program";
export type ScheduleType = "hari_tertentu" | "fleksibel" | "per_program";
export type ClassStatus = "draft" | "dibuka" | "ditutup";
export type Intensity = "reguler" | "intensif" | "karantina" | "persiapan_ujian";
export type ReportFrequency = "harian" | "mingguan" | "bulanan";

export type Program = {
  id: string;
  name: string;
  billing_type: BillingType;
  session_count: number | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Day = {
  id: number;
  name: string;
  sort_order: number;
};

export type ClassItem = {
  id: string;
  program_id: string;
  name: string;
  jenjang: "TK" | "SD" | "SMP" | "SMA" | null;
  tingkat: string | null;
  mapel: string | null;
  schedule_type: ScheduleType;
  capacity_min: number;
  capacity_max: number;
  duration_minutes: number;
  billing_mode: BillingType;
  session_count: number | null;
  price: number;
  intensity: Intensity | null;
  report_frequency: ReportFrequency | null;
  can_change_tutor: boolean;
  status: ClassStatus;
  created_at: string;
  // Relasi
  program?: Program;
  class_days?: { day_id: number; days: Day }[];
  student_count?: number;
};

export type ProgramPayload = Omit<Program, "id" | "created_at" | "updated_at">;
export type ClassPayload = Omit<ClassItem, "id" | "created_at" | "program" | "class_days" | "student_count"> & {
  days: number[]; // array of day_id
};