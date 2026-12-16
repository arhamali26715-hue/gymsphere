"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { updateMemberAction } from "@/app/actions/members";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface MemberDetailFormProps {
  slug: string;
  member: {
    id: string;
    full_name: string;
    phone: string;
    email: string | null;
    gender: string | null;
    date_of_birth: string | null;
    joining_date: string;
    emergency_contact: string | null;
    address: string | null;
    notes: string | null;
    status: string;
  };
}

export function MemberDetailForm({ slug, member }: MemberDetailFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await updateMemberAction(slug, member.id, formData);
      if (!res.success) {
        setError(res.error ?? "Failed to update member.");
        return;
      }
      setSaved(true);
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Member Profile</CardTitle>
        <CardDescription>
          Update personal details, status, and notes.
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
            <span>Member updated successfully.</span>
          </div>
        )}

        <form action={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              name="fullName"
              defaultValue={member.full_name}
              required
            />
            <Input
              label="Phone Number"
              name="phone"
              defaultValue={member.phone}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Email"
              name="email"
              type="email"
              defaultValue={member.email ?? ""}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Account Status
              </label>
              <select
                name="status"
                defaultValue={member.status}
                className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground"
              >
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="archived">Inactive / Archived</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Gender
              </label>
              <select
                name="gender"
                defaultValue={member.gender ?? ""}
                className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground"
              >
                <option value="">Not specified</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <Input
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              defaultValue={member.date_of_birth ?? ""}
            />
            <Input
              label="Joining Date"
              name="joiningDate"
              type="date"
              defaultValue={member.joining_date}
              required
            />
          </div>
          <Input
            label="Emergency Contact"
            name="emergencyContact"
            defaultValue={member.emergency_contact ?? ""}
          />
          <Input
            label="Address"
            name="address"
            defaultValue={member.address ?? ""}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Notes</label>
            <textarea
              name="notes"
              rows={3}
              defaultValue={member.notes ?? ""}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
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
        </form>
      </CardContent>
    </Card>
  );
}
