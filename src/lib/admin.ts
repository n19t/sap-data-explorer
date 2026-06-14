import { createClient } from "@/lib/supabase/server";

/**
 * Returns the current user if their email matches ADMIN_EMAIL, otherwise null.
 */
export async function getAdminUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminEmail = process.env.ADMIN_EMAIL;
  if (!user || !adminEmail || user.email !== adminEmail) {
    return null;
  }

  return user;
}
