import { Suspense } from "react";
import { requireGymAccess } from "@/lib/auth/gym";
import { createClient } from "@/lib/supabase/server";
import {
  MembersDirectory,
  type MemberListItem,
} from "@/components/dashboard/members-directory";

async function MembersContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await requireGymAccess(slug);
  const supabase = await createClient();

  const { data: members } = await supabase
    .from("members")
    .select(
      "id, full_name, phone, email, joining_date, membership_end_date, status"
    )
    .eq("gym_id", session.gymId)
    .order("joining_date", { ascending: false });

  const todayIso = new Date().toISOString().split("T")[0];

  return (
    <MembersDirectory
      slug={session.gymSlug}
      members={(members ?? []) as MemberListItem[]}
      todayIso={todayIso}
    />
  );
}

export default function GymMembersPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Loading members...</div>}>
      <MembersContent params={params} />
    </Suspense>
  );
}
