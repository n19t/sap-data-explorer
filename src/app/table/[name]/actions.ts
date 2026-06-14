"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function toggleBookmark(tableId: string, tableName: string) {
  const { supabase, user } = await requireUser();

  const { data: existing } = await supabase
    .from("bookmarks")
    .select("id")
    .eq("user_id", user.id)
    .eq("table_id", tableId)
    .maybeSingle();

  if (existing) {
    await supabase.from("bookmarks").delete().eq("id", existing.id);
  } else {
    await supabase.from("bookmarks").insert({ user_id: user.id, table_id: tableId });
  }

  revalidatePath(`/table/${tableName}`);
  revalidatePath("/dashboard");
}

export async function addNote(tableId: string, tableName: string, noteText: string) {
  const { supabase, user } = await requireUser();

  if (!noteText.trim()) return;

  await supabase
    .from("user_notes")
    .insert({ user_id: user.id, table_id: tableId, note_text: noteText.trim() });

  revalidatePath(`/table/${tableName}`);
  revalidatePath("/dashboard");
}

export async function updateNote(noteId: string, tableName: string, noteText: string) {
  const { supabase } = await requireUser();

  if (!noteText.trim()) return;

  await supabase
    .from("user_notes")
    .update({ note_text: noteText.trim(), updated_at: new Date().toISOString() })
    .eq("id", noteId);

  revalidatePath(`/table/${tableName}`);
  revalidatePath("/dashboard");
}

export async function deleteNote(noteId: string, tableName: string) {
  const { supabase } = await requireUser();

  await supabase.from("user_notes").delete().eq("id", noteId);

  revalidatePath(`/table/${tableName}`);
  revalidatePath("/dashboard");
}
