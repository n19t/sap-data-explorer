"use client";

import { useRouter, usePathname } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TableSelect({
  tables,
  value,
}: {
  tables: { id: string; table_name: string }[];
  value?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Select
      value={value ?? ""}
      onValueChange={(next) => {
        router.push(`${pathname}?table=${encodeURIComponent(next as string)}`);
      }}
    >
      <SelectTrigger className="w-56">
        <SelectValue placeholder="Select a table..." />
      </SelectTrigger>
      <SelectContent>
        {tables.map((table) => (
          <SelectItem key={table.id} value={table.table_name} className="font-mono">
            {table.table_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
