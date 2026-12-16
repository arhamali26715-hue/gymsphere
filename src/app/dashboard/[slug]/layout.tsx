import { Suspense } from "react";
import { requireGymAccess } from "@/lib/auth/gym";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import DashboardLoading from "./loading";

async function GymGuard({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}) {
  const { slug } = await params;
  const session = await requireGymAccess(slug);

  return (
    <DashboardShell
      gymName={session.gymName}
      gymSlug={session.gymSlug}
      logoUrl={session.logoUrl}
      userName={session.userName}
      userEmail={session.userEmail}
      role={session.role}
    >
      {children}
    </DashboardShell>
  );
}

export default function GymDashboardLayout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="p-8"><DashboardLoading /></div>}>
      <GymGuard params={params}>{children}</GymGuard>
    </Suspense>
  );
}

