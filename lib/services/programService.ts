// lib/services/programService.ts
import { createClient } from "@/lib/supabase/client";
import type { Program, ProgramPayload, Day } from "@/lib/types/program";

const supabase = createClient();

export async function getPrograms(onlyActive = false): Promise<Program[]> {
  let q = supabase.from("programs").select("*").order("created_at", { ascending: true });
  if (onlyActive) q = q.eq("is_active", true);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Program[];
}

export async function createProgram(payload: ProgramPayload): Promise<Program> {
  const { data, error } = await supabase.from("programs").insert(payload).select().single();
  if (error) throw error;
  return data as Program;
}

export async function updateProgram(id: string, payload: ProgramPayload): Promise<Program> {
  const { data, error } = await supabase.from("programs").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data as Program;
}

export async function deleteProgram(id: string): Promise<void> {
  const { error } = await supabase.from("programs").delete().eq("id", id);
  if (error) throw error;
}

export async function getDays(): Promise<Day[]> {
  const { data, error } = await supabase.from("days").select("*").order("sort_order");
  if (error) throw error;
  return (data ?? []) as Day[];
}