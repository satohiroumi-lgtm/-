import { supabase } from "./supabase";
import type { NewStudent, Student } from "../data/students";
import { DEFAULT_PHASE } from "../data/students";

export async function createStudent(input: NewStudent): Promise<{ error: string | null }> {
  const { error } = await supabase.from("students").insert({
    ...input,
    phase: DEFAULT_PHASE,
    notes: "",
  });
  if (error) {
    return { error: error.message };
  }
  return { error: null };
}

export async function fetchStudents(): Promise<{ data: Student[]; error: string | null }> {
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }
  return { data: (data ?? []) as Student[], error: null };
}

export async function updateStudent(
  id: string,
  patch: Partial<Pick<Student, "phase" | "notes">>,
): Promise<{ error: string | null }> {
  const { error } = await supabase.from("students").update(patch).eq("id", id);
  if (error) {
    return { error: error.message };
  }
  return { error: null };
}
