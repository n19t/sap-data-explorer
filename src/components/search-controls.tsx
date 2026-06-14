"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MODULES = [
  { value: "all", label: "All modules" },
  { value: "SD", label: "SD" },
  { value: "MM", label: "MM" },
  { value: "FI", label: "FI" },
];

export function SearchControls({
  defaultQuery,
  defaultModule,
}: {
  defaultQuery: string;
  defaultModule: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(defaultQuery);
  const [module, setModule] = useState(defaultModule);

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value && value !== "all") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Input
        type="search"
        placeholder="Search table name, description, or field..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          updateParams({ q: e.target.value });
        }}
        className="sm:max-w-md"
      />
      <Select
        value={module}
        onValueChange={(value) => {
          setModule(value as string);
          updateParams({ module: value as string });
        }}
      >
        <SelectTrigger className="sm:w-40">
          <SelectValue placeholder="All modules" />
        </SelectTrigger>
        <SelectContent>
          {MODULES.map((mod) => (
            <SelectItem key={mod.value} value={mod.value}>
              {mod.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
