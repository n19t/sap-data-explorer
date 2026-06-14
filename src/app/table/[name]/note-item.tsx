"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { deleteNote, updateNote } from "./actions";
import type { UserNote } from "@/types/database";

export function NoteItem({ note, tableName }: { note: UserNote; tableName: string }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(note.note_text ?? "");

  async function handleSave() {
    await updateNote(note.id, tableName, text);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-2 rounded-lg border p-3">
        <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} />
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSave}>
            Save
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setText(note.note_text ?? "");
              setEditing(false);
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border p-3">
      <p className="whitespace-pre-wrap text-sm">{note.note_text}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Updated {new Date(note.updated_at).toLocaleString()}
        </span>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => deleteNote(note.id, tableName)}
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}
