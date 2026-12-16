import { Suspense } from "react";
import { requireGymAccess } from "@/lib/auth/gym";
import { createClient } from "@/lib/supabase/server";
import { GymSettingsForm } from "@/components/dashboard/gym-settings-form";
import DashboardLoading from "../loading";

async function SettingsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await requireGymAccess(slug);
  const supabase = await createClient();

  const { data: gym } = await supabase
    .from("gyms")
    .select(
      "name, logo_url, contact_email, phone, address, status, subscription_tier"
    )
    .eq("id", session.gymId)
    .single();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Manage your gym profile and view account details.
        </p>
      </div>

      <GymSettingsForm
        slug={session.gymSlug}
        initialValues={{
          name: gym?.name ?? session.gymName,
          logoUrl: gym?.logo_url ?? "",
          contactEmail: gym?.contact_email ?? "",
          phone: gym?.phone ?? "",
          address: gym?.address ?? "",
          status: gym?.status ?? "active",
          subscriptionTier: gym?.subscription_tier ?? "standard",
        }}
      />
    </div>
  );
}

export default function GymSettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <SettingsContent params={params} />
    </Suspense>
  );
}

