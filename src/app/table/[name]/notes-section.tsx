"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addNote } from "./actions";
import { NoteItem } from "./note-item";
import type { UserNote } from "@/types/database";

export function NotesSection({
  tableId,
  tableName,
  notes,
}: {
  tableId: string;
  tableName: string;
  notes: UserNote[];
}) {
  const formRef = useRef<HTMLFormElement>(null);

  async function handleAdd(formData: FormData) {
    const noteText = formData.get("note_text") as string;
    await addNote(tableId, tableName, noteText);
    formRef.current?.reset();
  }

  return (
    <div className="flex flex-col gap-4">
      <form ref={formRef} action={handleAdd} className="flex flex-col gap-2">
        <Textarea
          name="note_text"
          placeholder="Add a note about this table..."
          required
          rows={3}
        />
        <Button type="submit" className="self-start">
          Add note
        </Button>
      </form>

      {notes.length > 0 && (
        <div className="flex flex-col gap-2">
          {notes.map((note) => (
            <NoteItem key={note.id} note={note} tableName={tableName} />
          ))}
        </div>
      )}
    </div>
  );
}
