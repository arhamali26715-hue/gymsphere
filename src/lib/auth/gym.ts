import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export interface GymWorkspaceSession {
  userId: string;
  userEmail: string;
  userName: string | null;
  gymId: string;
  gymName: string;
  gymSlug: string;
  logoUrl: string | null;
  role: "owner" | "manager" | "staff";
}

/**
 * Server-side guard for gym-specific workspace routes (/dashboard/[slug]).
 * Verifies:
 * 1. Authenticated Supabase session
 * 2. Active gym matching `slug`
 * 3. Active membership in `gym_memberships_staff` for this user and gym
 */
export async function requireGymAccess(
  slug: string
): Promise<GymWorkspaceSession> {
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: gym, error: gymError } = await supabase
    .from("gyms")
    .select("id, name, slug, status, logo_url")
    .eq("slug", slug)
    .maybeSingle();

  if (gymError || !gym || gym.status !== "active") {
    redirect("/dashboard?error=gym_unavailable");
  }

  const { data: membership, error: memberError } = await supabase
    .from("gym_memberships_staff")
    .select("role, is_active")
    .eq("gym_id", gym.id)
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (memberError || !membership) {
    redirect("/dashboard?error=unauthorized");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    userEmail: profile?.email ?? user.email ?? "",
    userName: profile?.full_name ?? null,
    gymId: gym.id,
    gymName: gym.name,
    gymSlug: gym.slug,
    logoUrl: gym.logo_url ?? null,
    role: membership.role as "owner" | "manager" | "staff",
  };
}
