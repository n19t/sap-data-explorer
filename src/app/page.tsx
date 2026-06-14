import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SearchControls } from "@/components/search-controls";
import { ModuleBadge } from "@/components/module-badge";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { SapTable } from "@/types/database";

function escapeLike(value: string) {
  return value.replace(/[%_\\]/g, (char) => `\\${char}`);
}

async function searchTables(query: string, module: string): Promise<SapTable[]> {
  const supabase = await createClient();

  let request = supabase.from("sap_tables").select("*");

  if (module !== "all") {
    request = request.eq("module", module);
  }

  if (query.trim()) {
    const pattern = `%${escapeLike(query.trim())}%`;

    const { data: fieldMatches, error: fieldError } = await supabase
      .from("sap_fields")
      .select("table_id")
      .ilike("field_name", pattern);

    if (fieldError) throw fieldError;

    const fieldTableIds = Array.from(
      new Set((fieldMatches ?? []).map((f) => f.table_id)),
    );

    const orConditions = [
      `table_name.ilike.${pattern}`,
      `description.ilike.${pattern}`,
    ];
    if (fieldTableIds.length > 0) {
      orConditions.push(`id.in.(${fieldTableIds.join(",")})`);
    }

    request = request.or(orConditions.join(","));
  }

  const { data, error } = await request.order("table_name");
  if (error) throw error;
  return data ?? [];
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; module?: string }>;
}) {
  const { q = "", module = "all" } = await searchParams;
  const tables = await searchTables(q, module);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">SAP Data Explorer</h1>
        <p className="text-muted-foreground">
          Search SAP tables, fields, and domains across SD, MM, and FI modules.
        </p>
      </div>

      <SearchControls defaultQuery={q} defaultModule={module} />

      {tables.length === 0 ? (
        <p className="text-muted-foreground">No tables found.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => (
            <Link key={table.id} href={`/table/${table.table_name}`}>
              <Card className="h-full transition-colors hover:bg-muted/50">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="font-mono text-base font-bold">
                      {table.table_name}
                    </CardTitle>
                    <ModuleBadge module={table.module} />
                  </div>
                  <CardDescription>{table.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
