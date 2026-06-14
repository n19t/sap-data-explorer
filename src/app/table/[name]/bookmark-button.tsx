import { Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleBookmark } from "./actions";

export function BookmarkButton({
  tableId,
  tableName,
  bookmarked,
}: {
  tableId: string;
  tableName: string;
  bookmarked: boolean;
}) {
  return (
    <form action={toggleBookmark.bind(null, tableId, tableName)}>
      <Button type="submit" variant={bookmarked ? "default" : "outline"}>
        {bookmarked ? (
          <BookmarkCheck className="size-4" />
        ) : (
          <Bookmark className="size-4" />
        )}
        {bookmarked ? "Bookmarked" : "Bookmark"}
      </Button>
    </form>
  );
}
