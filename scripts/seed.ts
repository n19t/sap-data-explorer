import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });
import type { Database } from "../src/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment",
  );
}

const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

type SeedField = {
  field_name: string;
  description: string;
  data_type: string;
  length: number;
};

type SeedTable = {
  table_name: string;
  description: string;
  module: string;
  fields: SeedField[];
};

const tables: SeedTable[] = [
  {
    table_name: "VBAK",
    description: "Sales Document Header",
    module: "SD",
    fields: [
      { field_name: "VBELN", description: "Sales Document", data_type: "char", length: 10 },
      { field_name: "ERDAT", description: "Created on date", data_type: "dats", length: 8 },
      { field_name: "ERNAM", description: "Created by", data_type: "char", length: 12 },
      { field_name: "KUNNR", description: "Sold-to party", data_type: "char", length: 10 },
      { field_name: "VKORG", description: "Sales organization", data_type: "char", length: 4 },
      { field_name: "VTWEG", description: "Distribution channel", data_type: "char", length: 2 },
      { field_name: "AUART", description: "Sales document type", data_type: "char", length: 4 },
      { field_name: "NETWR", description: "Net value", data_type: "curr", length: 15 },
    ],
  },
  {
    table_name: "VBAP",
    description: "Sales Document Item",
    module: "SD",
    fields: [
      { field_name: "VBELN", description: "Sales Document", data_type: "char", length: 10 },
      { field_name: "POSNR", description: "Item number", data_type: "numc", length: 6 },
      { field_name: "MATNR", description: "Material number", data_type: "char", length: 18 },
      { field_name: "ARKTX", description: "Short text", data_type: "char", length: 40 },
      { field_name: "KWMENG", description: "Order quantity", data_type: "quan", length: 15 },
      { field_name: "NETWR", description: "Net value", data_type: "curr", length: 15 },
      { field_name: "WERKS", description: "Plant", data_type: "char", length: 4 },
    ],
  },
  {
    table_name: "MARA",
    description: "General Material Data",
    module: "MM",
    fields: [
      { field_name: "MATNR", description: "Material number", data_type: "char", length: 18 },
      { field_name: "MTART", description: "Material type", data_type: "char", length: 4 },
      { field_name: "MATKL", description: "Material group", data_type: "char", length: 9 },
      { field_name: "MEINS", description: "Base unit of measure", data_type: "unit", length: 3 },
      { field_name: "BRGEW", description: "Gross weight", data_type: "quan", length: 13 },
      { field_name: "NTGEW", description: "Net weight", data_type: "quan", length: 13 },
      { field_name: "ERSDA", description: "Created on", data_type: "dats", length: 8 },
    ],
  },
  {
    table_name: "KNA1",
    description: "Customer Master General Data",
    module: "SD",
    fields: [
      { field_name: "KUNNR", description: "Customer number", data_type: "char", length: 10 },
      { field_name: "NAME1", description: "Name 1", data_type: "char", length: 35 },
      { field_name: "LAND1", description: "Country", data_type: "char", length: 3 },
      { field_name: "ORT01", description: "City", data_type: "char", length: 35 },
      { field_name: "PSTLZ", description: "Postal code", data_type: "char", length: 10 },
      { field_name: "STRAS", description: "Street", data_type: "char", length: 35 },
      { field_name: "TELF1", description: "Telephone", data_type: "char", length: 16 },
    ],
  },
  {
    table_name: "BKPF",
    description: "Accounting Document Header",
    module: "FI",
    fields: [
      { field_name: "BUKRS", description: "Company code", data_type: "char", length: 4 },
      { field_name: "BELNR", description: "Document number", data_type: "char", length: 10 },
      { field_name: "GJAHR", description: "Fiscal year", data_type: "numc", length: 4 },
      { field_name: "BLDAT", description: "Document date", data_type: "dats", length: 8 },
      { field_name: "BUDAT", description: "Posting date", data_type: "dats", length: 8 },
      { field_name: "BLART", description: "Document type", data_type: "char", length: 2 },
      { field_name: "WAERS", description: "Currency", data_type: "cuky", length: 5 },
    ],
  },
];

const relationships: {
  source: string;
  target: string;
  source_field: string;
  target_field: string;
  description: string;
}[] = [
  {
    source: "VBAK",
    target: "VBAP",
    source_field: "VBELN",
    target_field: "VBELN",
    description: "Header to item",
  },
  {
    source: "VBAK",
    target: "KNA1",
    source_field: "KUNNR",
    target_field: "KUNNR",
    description: "Sold-to party reference",
  },
  {
    source: "VBAP",
    target: "MARA",
    source_field: "MATNR",
    target_field: "MATNR",
    description: "Item to material master",
  },
];

async function main() {
  const tableIds = new Map<string, string>();

  for (const table of tables) {
    const { data, error } = await supabase
      .from("sap_tables")
      .upsert(
        {
          table_name: table.table_name,
          description: table.description,
          module: table.module,
        },
        { onConflict: "table_name" },
      )
      .select("id")
      .single();

    if (error) throw error;
    tableIds.set(table.table_name, data.id);
    console.log(`Upserted table ${table.table_name} (${data.id})`);
  }

  const allTableIds = Array.from(tableIds.values());

  const { error: deleteFieldsError } = await supabase
    .from("sap_fields")
    .delete()
    .in("table_id", allTableIds);
  if (deleteFieldsError) throw deleteFieldsError;

  for (const table of tables) {
    const tableId = tableIds.get(table.table_name)!;
    const { error } = await supabase.from("sap_fields").insert(
      table.fields.map((field) => ({
        table_id: tableId,
        field_name: field.field_name,
        description: field.description,
        data_type: field.data_type,
        length: field.length,
      })),
    );
    if (error) throw error;
    console.log(`Inserted ${table.fields.length} fields for ${table.table_name}`);
  }

  const { error: deleteRelError } = await supabase
    .from("table_relationships")
    .delete()
    .in("source_table_id", allTableIds);
  if (deleteRelError) throw deleteRelError;

  const { error: relError } = await supabase.from("table_relationships").insert(
    relationships.map((rel) => ({
      source_table_id: tableIds.get(rel.source)!,
      target_table_id: tableIds.get(rel.target)!,
      source_field: rel.source_field,
      target_field: rel.target_field,
      description: rel.description,
    })),
  );
  if (relError) throw relError;
  console.log(`Inserted ${relationships.length} relationships`);

  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
