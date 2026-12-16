import { Suspense } from "react";
import { requireGymAccess } from "@/lib/auth/gym";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

async function WorkspaceContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await requireGymAccess(slug);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 sm:p-10">
      <div>
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Gym Workspace
        </span>
        <h1 className="text-2xl font-bold tracking-tight">{session.gymName}</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as <span className="capitalize font-medium">{session.role}</span> · Tenant slug:{" "}
          <code className="text-xs">{session.gymSlug}</code>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Workspace Foundation Ready</CardTitle>
          <CardDescription>
            Server-side tenant verification and PostgreSQL RLS isolation are active for this gym.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Member management, plans, payments, and attendance modules will be added in Phase 4.
        </CardContent>
      </Card>
    </div>
  );
}

export default function GymDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading workspace...</div>}>
      <WorkspaceContent params={params} />
    </Suspense>
  );
}
