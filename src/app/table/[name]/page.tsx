import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ModuleBadge } from "@/components/module-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BookmarkButton } from "./bookmark-button";
import { NotesSection } from "./notes-section";
import type { UserNote } from "@/types/database";

type RelationshipRow = {
  id: string;
  source_table_id: string;
  target_table_id: string;
  source_field: string | null;
  target_field: string | null;
  description: string | null;
  source: { table_name: string } | null;
  target: { table_name: string } | null;
};

export default async function TableDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const tableName = name.toUpperCase();
  const supabase = await createClient();

  const { data: table } = await supabase
    .from("sap_tables")
    .select("*")
    .eq("table_name", tableName)
    .maybeSingle();

  if (!table) notFound();

  const { data: fields } = await supabase
    .from("sap_fields")
    .select("*")
    .eq("table_id", table.id)
    .order("field_name");

  const { data: relationships } = await supabase
    .from("table_relationships")
    .select(
      "id, source_table_id, target_table_id, source_field, target_field, description, source:sap_tables!table_relationships_source_table_id_fkey(table_name), target:sap_tables!table_relationships_target_table_id_fkey(table_name)",
    )
    .or(`source_table_id.eq.${table.id},target_table_id.eq.${table.id}`)
    .returns<RelationshipRow[]>();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let bookmarked = false;
  let notes: UserNote[] = [];

  if (user) {
    const { data: bookmark } = await supabase
      .from("bookmarks")
      .select("id")
      .eq("user_id", user.id)
      .eq("table_id", table.id)
      .maybeSingle();
    bookmarked = !!bookmark;

    const { data: notesData } = await supabase
      .from("user_notes")
      .select("*")
      .eq("user_id", user.id)
      .eq("table_id", table.id)
      .is("field_id", null)
      .order("updated_at", { ascending: false });
    notes = notesData ?? [];
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-mono text-3xl font-bold">{table.table_name}</h1>
            <ModuleBadge module={table.module} />
          </div>
          <p className="mt-1 text-muted-foreground">{table.description}</p>
        </div>
        {user && (
          <BookmarkButton tableId={table.id} tableName={table.table_name} bookmarked={bookmarked} />
        )}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Fields</h2>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Field</TableHead>
                <TableHead>Data Element</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Data Type</TableHead>
                <TableHead>Length</TableHead>
                <TableHead>Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(fields ?? []).map((field) => (
                <TableRow key={field.id}>
                  <TableCell className="font-mono font-medium">
                    {field.field_name}
                  </TableCell>
                  <TableCell className="font-mono text-muted-foreground">
                    {field.data_element ?? "-"}
                  </TableCell>
                  <TableCell className="font-mono text-muted-foreground">
                    {field.domain ?? "-"}
                  </TableCell>
                  <TableCell className="font-mono">{field.data_type ?? "-"}</TableCell>
                  <TableCell>{field.length ?? "-"}</TableCell>
                  <TableCell>{field.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Related Tables</h2>
        {relationships && relationships.length > 0 ? (
          <div className="flex flex-col gap-2">
            {relationships.map((rel) => {
              const isSource = rel.source_table_id === table.id;
              const otherTableName = isSource
                ? rel.target?.table_name
                : rel.source?.table_name;
              const thisField = isSource ? rel.source_field : rel.target_field;
              const otherField = isSource ? rel.target_field : rel.source_field;

              if (!otherTableName) return null;

              return (
                <div
                  key={rel.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border p-3 text-sm"
                >
                  <Link
                    href={`/table/${otherTableName}`}
                    className="font-mono font-semibold underline"
                  >
                    {otherTableName}
                  </Link>
                  <span className="text-muted-foreground">
                    ({table.table_name}.{thisField} → {otherTableName}.{otherField})
                  </span>
                  {rel.description && (
                    <span className="text-muted-foreground">— {rel.description}</span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No related tables.</p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Notes</h2>
        {user ? (
          <NotesSection tableId={table.id} tableName={table.table_name} notes={notes ?? []} />
        ) : (
          <p className="text-sm text-muted-foreground">
            <Link href="/login" className="underline">
              Log in
            </Link>{" "}
            to add personal notes for this table.
          </p>
        )}
      </section>
    </div>
  );
}
