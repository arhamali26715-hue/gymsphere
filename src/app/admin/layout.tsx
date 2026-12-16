import { Suspense } from "react";
import { requireSuperAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/admin-shell";
import AdminLoading from "./loading";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const admin = await requireSuperAdmin();

  return (
    <AdminShell adminEmail={admin.email} adminName={admin.fullName}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="p-8"><AdminLoading /></div>}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
