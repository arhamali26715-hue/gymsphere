import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { GymsManager, type GymListItem } from "@/components/admin/gyms-manager";
import AdminLoading from "../loading";

async function GymsContent() {
  await connection();
  const supabase = await createClient();

  const { data: gyms } = await supabase
    .from("gyms")
    .select(
      `
      id,
      name,
      slug,
      status,
      subscription_tier,
      contact_email,
      phone,
      created_at,
      gym_memberships_staff (
        role,
        profiles ( full_name, email )
      ),
      gym_subscriptions ( status )
    `
    )
    .order("created_at", { ascending: false });

  const items: GymListItem[] = (gyms ?? []).map((g) => {
    const staffList = Array.isArray(g.gym_memberships_staff)
      ? g.gym_memberships_staff
      : [];
    const owner = staffList.find((s) => s.role === "owner");
    const ownerProfile = owner?.profiles as
      | { full_name?: string | null; email?: string | null }
      | null
      | undefined;

    const subs = Array.isArray(g.gym_subscriptions) ? g.gym_subscriptions : [];
    const latestSub = subs[0] as { status?: string } | undefined;

    return {
      id: g.id,
      name: g.name,
      slug: g.slug,
      status: g.status,
      subscription_tier: g.subscription_tier,
      contact_email: g.contact_email,
      phone: g.phone,
      created_at: g.created_at,
      ownerName: ownerProfile?.full_name ?? null,
      ownerEmail: ownerProfile?.email ?? null,
      subscriptionStatus: latestSub?.status ?? null,
    };
  });

  return <GymsManager gyms={items} />;
}

export default function AdminGymsPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <GymsContent />
    </Suspense>
  );
}
