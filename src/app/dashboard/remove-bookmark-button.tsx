import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { removeBookmark } from "./actions";

export function RemoveBookmarkButton({ bookmarkId }: { bookmarkId: string }) {
  return (
    <form action={removeBookmark.bind(null, bookmarkId)}>
      <Button type="submit" variant="ghost" size="icon" aria-label="Remove bookmark">
        <X className="size-4" />
      </Button>
    </form>
  );
}
