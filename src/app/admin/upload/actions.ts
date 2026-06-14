"use server";

import Papa from "papaparse";
import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type ActionResult = { success?: string; error?: string };

type SapFieldInsert = Database["public"]["Tables"]["sap_fields"]["Insert"];

const VALID_MODULES = ["SD", "MM", "FI"];

export async function uploadTablesCsv(formData: FormData): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return { error: "Unauthorized" };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please select a CSV file" };
  }

  const text = await file.text();
  const { data, errors } = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
  });

  if (errors.length > 0) {
    return { error: `CSV parse error: ${errors[0].message}` };
  }

  const rows = data
    .filter((row) => row.table_name?.trim())
    .map((row) => ({
      table_name: row.table_name.trim().toUpperCase(),
      description: row.description?.trim() || null,
      module: row.module?.trim().toUpperCase() || null,
    }));

  if (rows.length === 0) {
    return { error: "No valid rows found (table_name column is required)" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("sap_tables")
    .upsert(rows, { onConflict: "table_name" });

  if (error) return { error: error.message };

  revalidatePath("/admin/upload");
  revalidatePath("/");

  return { success: `Imported/updated ${rows.length} table(s).` };
}

export async function uploadFieldsCsv(formData: FormData): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return { error: "Unauthorized" };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please select a CSV file" };
  }

  const text = await file.text();
  const { data, errors } = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
  });

  if (errors.length > 0) {
    return { error: `CSV parse error: ${errors[0].message}` };
  }

  const admin = createAdminClient();

  const tableNames = [
    ...new Set(
      data
        .map((row) => row.table_name?.trim().toUpperCase())
        .filter((name): name is string => Boolean(name)),
    ),
  ];

  const { data: tables, error: tablesError } = await admin
    .from("sap_tables")
    .select("id, table_name")
    .in("table_name", tableNames);

  if (tablesError) return { error: tablesError.message };

  const tableIdByName = new Map(tables?.map((t) => [t.table_name, t.id]));

  const rowsByTableId = new Map<string, SapFieldInsert[]>();
  const unknownTables = new Set<string>();

  for (const row of data) {
    const tableName = row.table_name?.trim().toUpperCase();
    const fieldName = row.field_name?.trim();
    if (!tableName || !fieldName) continue;

    const tableId = tableIdByName.get(tableName);
    if (!tableId) {
      unknownTables.add(tableName);
      continue;
    }

    const length = row.length?.trim();

    const field: SapFieldInsert = {
      table_id: tableId,
      field_name: fieldName,
      data_element: row.data_element?.trim() || null,
      domain: row.domain?.trim() || null,
      data_type: row.data_type?.trim() || null,
      length: length ? Number(length) : null,
      description: row.description?.trim() || null,
    };

    const existing = rowsByTableId.get(tableId) ?? [];
    existing.push(field);
    rowsByTableId.set(tableId, existing);
  }

  if (rowsByTableId.size === 0) {
    return {
      error:
        unknownTables.size > 0
          ? `No matching tables found for: ${[...unknownTables].join(", ")}`
          : "No valid rows found (table_name and field_name columns are required)",
    };
  }

  // Replace existing fields for each table mentioned in the CSV, so re-uploads
  // don't create duplicates.
  let inserted = 0;
  for (const [tableId, rows] of rowsByTableId) {
    const { error: deleteError } = await admin
      .from("sap_fields")
      .delete()
      .eq("table_id", tableId);
    if (deleteError) return { error: deleteError.message };

    const { error: insertError } = await admin.from("sap_fields").insert(rows);
    if (insertError) return { error: insertError.message };

    inserted += rows.length;
  }

  revalidatePath("/admin/upload");
  revalidatePath("/table/[name]", "page");

  let message = `Imported ${inserted} field(s) for ${rowsByTableId.size} table(s).`;
  if (unknownTables.size > 0) {
    message += ` Skipped unknown tables: ${[...unknownTables].join(", ")}.`;
  }

  return { success: message };
}

export async function upsertTable(formData: FormData): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return { error: "Unauthorized" };

  const id = (formData.get("id") as string | null) || undefined;
  const tableName = (formData.get("table_name") as string)?.trim().toUpperCase();
  const description = (formData.get("description") as string)?.trim() || null;
  const moduleRaw = (formData.get("module") as string)?.trim().toUpperCase();
  const sapModule = VALID_MODULES.includes(moduleRaw) ? moduleRaw : null;

  if (!tableName) return { error: "Table name is required" };

  const admin = createAdminClient();

  if (id) {
    const { error } = await admin
      .from("sap_tables")
      .update({ table_name: tableName, description, module: sapModule })
      .eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await admin
      .from("sap_tables")
      .insert({ table_name: tableName, description, module: sapModule });
    if (error) return { error: error.message };
  }

  revalidatePath("/admin/upload");
  revalidatePath("/");
  revalidatePath(`/table/${tableName}`);

  return { success: "Table saved." };
}

export async function upsertField(formData: FormData): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return { error: "Unauthorized" };

  const id = (formData.get("id") as string | null) || undefined;
  const tableId = formData.get("table_id") as string;
  const fieldName = (formData.get("field_name") as string)?.trim();
  const dataElement = (formData.get("data_element") as string)?.trim() || null;
  const domain = (formData.get("domain") as string)?.trim() || null;
  const dataType = (formData.get("data_type") as string)?.trim() || null;
  const lengthRaw = (formData.get("length") as string)?.trim();
  const length = lengthRaw ? Number(lengthRaw) : null;
  const description = (formData.get("description") as string)?.trim() || null;

  if (!tableId) return { error: "table_id is required" };
  if (!fieldName) return { error: "Field name is required" };

  const admin = createAdminClient();

  const payload = {
    table_id: tableId,
    field_name: fieldName,
    data_element: dataElement,
    domain,
    data_type: dataType,
    length,
    description,
  };

  if (id) {
    const { error } = await admin.from("sap_fields").update(payload).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await admin.from("sap_fields").insert(payload);
    if (error) return { error: error.message };
  }

  revalidatePath("/admin/upload");
  revalidatePath("/table/[name]", "page");

  return { success: "Field saved." };
}
