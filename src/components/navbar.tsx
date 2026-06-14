import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-semibold">
          SAP Data Explorer
        </Link>
        <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href="/">Home</Link>}
          />
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href="/dashboard">Dashboard</Link>}
          />
          {user?.email === process.env.ADMIN_EMAIL && (
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href="/admin/upload">Admin</Link>}
            />
          )}
          {user ? (
            <form action={signOut}>
              <Button variant="ghost" type="submit">
                Log out
              </Button>
            </form>
          ) : (
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href="/login">Log in</Link>}
            />
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
