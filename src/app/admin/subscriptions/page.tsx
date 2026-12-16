import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AdminLoading from "../loading";

async function SubscriptionsContent() {
  await connection();
  const supabase = await createClient();
  const { data: subscriptions } = await supabase
    .from("gym_subscriptions")
    .select("id, gym_id, plan_name, status, start_date, end_date, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Subscriptions</h2>
        <p className="text-sm text-muted-foreground">
          SaaS subscription records for registered gyms.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active &amp; Historical Subscriptions</CardTitle>
          <CardDescription>
            Live records from `gym_subscriptions`.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!subscriptions || subscriptions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <p className="text-sm font-medium">No subscriptions yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Subscription records will appear here once gyms subscribe.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="pb-3 font-medium">Plan</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Start Date</th>
                    <th className="pb-3 font-medium">End Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {subscriptions.map((sub) => (
                    <tr key={sub.id}>
                      <td className="py-3 font-medium">{sub.plan_name}</td>
                      <td className="py-3 capitalize">{sub.status}</td>
                      <td className="py-3 text-muted-foreground">
                        {sub.start_date}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {sub.end_date ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminSubscriptionsPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <SubscriptionsContent />
    </Suspense>
  );
}
