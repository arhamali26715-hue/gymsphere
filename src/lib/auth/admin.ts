import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export interface SuperAdminSession {
  userId: string;
  email: string;
  fullName: string | null;
}

/**
 * Server-side guard for Super Admin routes and actions.
 * Verifies both an active Supabase session and membership in `platform_admins`.
 * Never trusts frontend role checks alone.
 */
export async function requireSuperAdmin(): Promise<SuperAdminSession> {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("platform_admins")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    console.error(
      "[requireSuperAdmin] platform_admins lookup error:",
      adminError.code,
      adminError.message
    );
    redirect("/login?error=unauthorized");
  }

  if (!adminRecord) {
    redirect("/login?error=unauthorized");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? "",
    fullName: profile?.full_name ?? null,
  };
}
