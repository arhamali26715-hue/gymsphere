import { Suspense } from "react";
import { connection } from "next/server";
import { Building2, CheckCircle2, CreditCard, PauseCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AdminLoading from "./loading";

async function OverviewContent() {
  await connection();
  const supabase = await createClient();

  const [
    { count: totalGyms },
    { count: activeGyms },
    { count: inactiveGyms },
    { count: totalSubscriptions },
    { data: recentGyms },
  ] = await Promise.all([
    supabase.from("gyms").select("*", { count: "exact", head: true }),
    supabase
      .from("gyms")
      .select("*", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("gyms")
      .select("*", { count: "exact", head: true })
      .neq("status", "active"),
    supabase
      .from("gym_subscriptions")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("gyms")
      .select("id, name, slug, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const stats = [
    {
      label: "Total Registered Gyms",
      value: totalGyms ?? 0,
      icon: Building2,
    },
    {
      label: "Active Gyms",
      value: activeGyms ?? 0,
      icon: CheckCircle2,
    },
    {
      label: "Inactive Gyms",
      value: inactiveGyms ?? 0,
      icon: PauseCircle,
    },
    {
      label: "Total Subscriptions",
      value: totalSubscriptions ?? 0,
      icon: CreditCard,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
        <p className="text-sm text-muted-foreground">
          Real-time platform metrics from Supabase.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="text-xs font-medium">
                  {stat.label}
                </CardDescription>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Latest gyms registered on the GymSphere platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!recentGyms || recentGyms.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                No gyms registered yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Once gyms are added to the database, they will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="pb-3 font-medium">Gym Name</th>
                    <th className="pb-3 font-medium">Slug</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentGyms.map((gym) => (
                    <tr key={gym.id}>
                      <td className="py-3 font-medium">{gym.name}</td>
                      <td className="py-3 text-muted-foreground">{gym.slug}</td>
                      <td className="py-3">
                        <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium capitalize">
                          {gym.status}
                        </span>
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {new Date(gym.created_at).toLocaleDateString()}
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

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <OverviewContent />
    </Suspense>
  );
}
