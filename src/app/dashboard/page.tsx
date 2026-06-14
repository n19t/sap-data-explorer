import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ModuleBadge } from "@/components/module-badge";
import { Card, CardHeader, CardDescription } from "@/components/ui/card";
import { RemoveBookmarkButton } from "./remove-bookmark-button";

type BookmarkRow = {
  id: string;
  table_id: string;
  sap_tables: {
    table_name: string;
    description: string | null;
    module: string | null;
  } | null;
};

type NoteRow = {
  id: string;
  note_text: string;
  updated_at: string;
  table_id: string | null;
  sap_tables: { table_name: string } | null;
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("id, table_id, sap_tables(table_name, description, module)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .returns<BookmarkRow[]>();

  const { data: notes } = await supabase
    .from("user_notes")
    .select("id, note_text, updated_at, table_id, sap_tables(table_name)")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(10)
    .returns<NoteRow[]>();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Bookmarked Tables</h2>
        {bookmarks && bookmarks.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((bookmark) => {
              const table = bookmark.sap_tables;
              if (!table) return null;
              return (
                <Card key={bookmark.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/table/${table.table_name}`}
                        className="font-mono text-base font-bold underline"
                      >
                        {table.table_name}
                      </Link>
                      <div className="flex items-center gap-1">
                        <ModuleBadge module={table.module} />
                        <RemoveBookmarkButton bookmarkId={bookmark.id} />
                      </div>
                    </div>
                    <CardDescription>{table.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No bookmarked tables yet. Browse{" "}
            <Link href="/" className="underline">
              tables
            </Link>{" "}
            and bookmark the ones you use often.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Recent Notes</h2>
        {notes && notes.length > 0 ? (
          <div className="flex flex-col gap-2">
            {notes.map((note) => (
              <Card key={note.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    {note.sap_tables && (
                      <Link
                        href={`/table/${note.sap_tables.table_name}`}
                        className="font-mono text-sm font-semibold underline"
                      >
                        {note.sap_tables.table_name}
                      </Link>
                    )}
                    <span className="text-xs text-muted-foreground">
                      Updated {new Date(note.updated_at).toLocaleString()}
                    </span>
                  </div>
                  <CardDescription className="whitespace-pre-wrap text-foreground">
                    {note.note_text}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No notes yet.</p>
        )}
      </section>
    </div>
  );
}
