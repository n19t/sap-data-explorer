"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ActionResult = { success?: string; error?: string };

export function CsvUploadForm({
  id,
  title,
  description,
  columns,
  action,
}: {
  id: string;
  title: string;
  description: string;
  columns: string;
  action: (formData: FormData) => Promise<ActionResult>;
}) {
  const [result, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(async (_prev, formData) => action(formData), null);

  return (
    <form action={formAction} className="flex flex-col gap-2 rounded-lg border p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
      <p className="font-mono text-xs text-muted-foreground">{columns}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Input id={id} name="file" type="file" accept=".csv" required className="max-w-xs" />
        <Button type="submit" disabled={isPending}>
          {isPending ? "Uploading..." : "Upload"}
        </Button>
      </div>
      {result?.success && (
        <p className="text-sm text-green-600 dark:text-green-400">{result.success}</p>
      )}
      {result?.error && <p className="text-sm text-destructive">{result.error}</p>}
    </form>
  );
}
