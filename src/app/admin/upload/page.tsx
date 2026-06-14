import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { ModuleBadge } from "@/components/module-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { uploadTablesCsv, uploadFieldsCsv } from "./actions";
import { CsvUploadForm } from "./csv-upload-form";
import { TableFormDialog } from "./table-form-dialog";
import { FieldFormDialog } from "./field-form-dialog";
import { TableSelect } from "./table-select";
import type { SapField } from "@/types/database";

export default async function AdminUploadPage({
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
}) {
  const user = await getAdminUser();
  if (!user) redirect("/");

  const { table: selectedTableName } = await searchParams;

  const admin = createAdminClient();

  const { data: tables } = await admin
    .from("sap_tables")
    .select("*")
    .order("table_name");

  const selectedTable = selectedTableName
    ? tables?.find((t) => t.table_name === selectedTableName)
    : undefined;

  let fields: SapField[] = [];
  if (selectedTable) {
    const { data: fieldsData } = await admin
      .from("sap_fields")
      .select("*")
      .eq("table_id", selectedTable.id)
      .order("field_name");
    fields = fieldsData ?? [];
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Admin — Upload &amp; Manage Data</h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Bulk import via CSV</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <CsvUploadForm
            id="tables-csv"
            title="Tables CSV"
            description="Insert or update tables (matched by table_name)."
            columns="Columns: table_name, description, module"
            action={uploadTablesCsv}
          />
          <CsvUploadForm
            id="fields-csv"
            title="Fields CSV"
            description="Replaces all fields for each table_name found in the file."
            columns="Columns: table_name, field_name, data_element, domain, data_type, length, description"
            action={uploadFieldsCsv}
          />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Tables</h2>
          <TableFormDialog trigger={<Button size="sm">Add table</Button>} />
        </div>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Table</TableHead>
                <TableHead>Module</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(tables ?? []).map((table) => (
                <TableRow key={table.id}>
                  <TableCell className="font-mono font-medium">
                    {table.table_name}
                  </TableCell>
                  <TableCell>
                    <ModuleBadge module={table.module} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {table.description}
                  </TableCell>
                  <TableCell>
                    <TableFormDialog
                      table={table}
                      trigger={
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Fields</h2>
          <div className="flex items-center gap-2">
            <TableSelect tables={tables ?? []} value={selectedTable?.table_name} />
            {selectedTable && (
              <FieldFormDialog
                tableId={selectedTable.id}
                trigger={<Button size="sm">Add field</Button>}
              />
            )}
          </div>
        </div>

        {selectedTable ? (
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
                  <TableHead className="w-24" />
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
                    <TableCell className="text-muted-foreground">
                      {field.description}
                    </TableCell>
                    <TableCell>
                      <FieldFormDialog
                        tableId={selectedTable.id}
                        field={field}
                        trigger={
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {(fields ?? []).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No fields yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Select a table above to manage its fields.
          </p>
        )}
      </section>
    </div>
  );
}
