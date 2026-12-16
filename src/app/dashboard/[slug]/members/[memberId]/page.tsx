import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireGymAccess } from "@/lib/auth/gym";
import { createClient } from "@/lib/supabase/server";
import { MemberDetailForm } from "@/components/dashboard/member-detail-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function MemberDetailContent({
  params,
}: {
  params: Promise<{ slug: string; memberId: string }>;
}) {
  const { slug, memberId } = await params;
  const session = await requireGymAccess(slug);
  const supabase = await createClient();

  const [{ data: member }, { data: payments }] = await Promise.all([
    supabase
      .from("members")
      .select(
        "id, full_name, phone, email, gender, date_of_birth, joining_date, emergency_contact, address, notes, status, membership_start_date, membership_end_date"
      )
      .eq("id", memberId)
      .eq("gym_id", session.gymId)
      .maybeSingle(),
    supabase
      .from("payments")
      .select("id, amount_cents, status, payment_method, paid_at, created_at")
      .eq("member_id", memberId)
      .eq("gym_id", session.gymId)
      .order("created_at", { ascending: false }),
  ]);

  if (!member) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/dashboard/${slug}/members`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Members
        </Link>
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight">{member.full_name}</h2>
        <p className="text-sm text-muted-foreground">
          Joined {member.joining_date} · {member.phone}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MemberDetailForm slug={slug} member={member} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Membership Validity</CardTitle>
              <CardDescription>
                Plan assignment will be enabled in the next phase.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Start Date</span>
                <span>{member.membership_start_date ?? "Not assigned"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expiry Date</span>
                <span>{member.membership_end_date ?? "Not assigned"}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>
                Recorded payments for this member.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!payments || payments.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No payment records found.
                </p>
              ) : (
                <div className="space-y-2 text-sm">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0"
                    >
                      <span className="font-medium">
                        ${((p.amount_cents ?? 0) / 100).toFixed(2)}
                      </span>
                      <span className="capitalize text-xs text-muted-foreground">
                        {p.status} · {new Date(p.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function MemberDetailPage({
  params,
}: {
  params: Promise<{ slug: string; memberId: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Loading member...</div>}>
      <MemberDetailContent params={params} />
    </Suspense>
  );
}
