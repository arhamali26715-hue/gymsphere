"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { updateGymSettingsAction } from "@/app/actions/gym-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface GymSettingsFormProps {
  slug: string;
  initialValues: {
    name: string;
    logoUrl: string;
    contactEmail: string;
    phone: string;
    address: string;
    status: string;
    subscriptionTier: string;
  };
}

export function GymSettingsForm({
  slug,
  initialValues,
}: GymSettingsFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await updateGymSettingsAction(slug, formData);
      if (!res.success) {
        setError(res.error ?? "Failed to save settings.");
        return;
      }
      setSaved(true);
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gym Profile</CardTitle>
          <CardDescription>
            Update your gym&apos;s public contact and branding details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
              {error}
            </div>
          )}
          {saved && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-500">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Gym settings updated successfully.</span>
            </div>
          )}

          <form action={handleSubmit} className="space-y-4">
            <Input
              label="Gym Name"
              name="name"
              defaultValue={initialValues.name}
              required
            />
            <Input
              label="Logo URL"
              name="logoUrl"
              type="url"
              placeholder="https://..."
              defaultValue={initialValues.logoUrl}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Contact Email"
                name="contactEmail"
                type="email"
                defaultValue={initialValues.contactEmail}
              />
              <Input
                label="Phone"
                name="phone"
                defaultValue={initialValues.phone}
              />
            </div>
            <Input
              label="Address"
              name="address"
              defaultValue={initialValues.address}
            />
            <div className="pt-2">
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account &amp; Plan (Read-Only)</CardTitle>
          <CardDescription>
            Managed by GymSphere Platform Administration.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Tenant Slug</p>
            <p className="mt-1 font-mono text-xs">{slug}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Account Status</p>
            <p className="mt-1 capitalize font-medium">{initialValues.status}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Subscription Tier</p>
            <p className="mt-1 capitalize font-medium">
              {initialValues.subscriptionTier}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

