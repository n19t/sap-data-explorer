import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const MODULE_STYLES: Record<string, string> = {
  SD: "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-400",
  MM: "border-green-500/30 bg-green-500/15 text-green-700 dark:text-green-400",
  FI: "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400",
};

export function ModuleBadge({ module }: { module: string | null }) {
  if (!module) return null;

  return (
    <Badge
      variant="outline"
      className={cn(MODULE_STYLES[module] ?? "")}
    >
      {module}
    </Badge>
  );
}
