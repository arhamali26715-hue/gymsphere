import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Building2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

async function DashboardResolver() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: memberships } = await supabase
    .from("gym_memberships_staff")
    .select("role, gyms ( id, name, slug, status )")
    .eq("user_id", user.id)
    .eq("is_active", true);

  const activeGyms = (memberships ?? [])
    .map((m) => {
      const raw = Array.isArray(m.gyms) ? m.gyms[0] : m.gyms;
      const gym = raw as { id: string; name: string; slug: string; status: string } | null | undefined;
      return gym && gym.status === "active" ? { ...gym, role: m.role } : null;
    })
    .filter((g): g is { id: string; name: string; slug: string; status: string; role: string } => g !== null);

  if (activeGyms.length === 1) {
    redirect(`/dashboard/${activeGyms[0].slug}`);
  }

  return (
    <div className="mx-auto max-w-3xl p-6 sm:p-10">
      <h1 className="text-2xl font-bold tracking-tight">Your Gym Workspaces</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Select an active gym workspace to continue.
      </p>

      {activeGyms.length === 0 ? (
        <Card className="mt-6">
          <CardContent className="p-8 text-center">
            <p className="text-sm font-medium">No active gym workspaces found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Contact your GymSphere administrator if your gym is inactive or not yet assigned.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {activeGyms.map((gym) => (
            <Link key={gym.id} href={`/dashboard/${gym.slug}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <CardTitle>{gym.name}</CardTitle>
                  <CardDescription className="capitalize">
                    Role: {gym.role}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading workspaces...</div>}>
      <DashboardResolver />
    </Suspense>
  );
}
