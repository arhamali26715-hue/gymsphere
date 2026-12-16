import { requireSuperAdmin } from "@/lib/auth/admin";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function AdminSettingsPage() {
  const admin = await requireSuperAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Super Admin account and security configuration.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Authenticated Admin</CardTitle>
          <CardDescription>
            Verified against `platform_admins` via server-side RLS.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div>
            <span className="text-muted-foreground">Email: </span>
            <span className="font-medium">{admin.email}</span>
          </div>
          <div>
            <span className="text-muted-foreground">User ID: </span>
            <span className="font-mono text-xs">{admin.userId}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
