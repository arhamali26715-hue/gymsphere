"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus, Search, X } from "lucide-react";
import { createGymAction, toggleGymStatusAction } from "@/app/actions/gyms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface GymListItem {
  id: string;
  name: string;
  slug: string;
  status: string;
  subscription_tier: string;
  contact_email: string | null;
  phone: string | null;
  created_at: string;
  ownerName: string | null;
  ownerEmail: string | null;
  subscriptionStatus: string | null;
}

export function GymsManager({ gyms }: { gyms: GymListItem[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched) {
      setSlug(
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  };

  const filtered = gyms.filter((g) => {
    const matchesStatus =
      statusFilter === "all" || g.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      g.name.toLowerCase().includes(q) ||
      g.slug.toLowerCase().includes(q) ||
      (g.ownerEmail ?? "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleCreate = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const res = await createGymAction(formData);
      if (!res.success) {
        setError(res.error ?? "Failed to create gym.");
        return;
      }
      setName("");
      setSlug("");
      setSlugTouched(false);
      setModalOpen(false);
    });
  };

  const handleToggleStatus = (gymId: string, currentStatus: string) => {
    const next = currentStatus === "active" ? "inactive" : "active";
    startTransition(async () => {
      await toggleGymStatusAction(gymId, next);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">All Gyms</h2>
          <p className="text-sm text-muted-foreground">
            Onboard, activate, and manage tenant gyms on GymSphere.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add New Gym
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Gym Directory</CardTitle>
              <CardDescription>
                {filtered.length} of {gyms.length} registered gyms
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search gyms or owners..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-56"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | "active" | "inactive")
                }
                className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <p className="text-sm font-medium">No gyms match your filter</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Click &ldquo;Add New Gym&rdquo; to onboard your first tenant gym.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="pb-3 font-medium">Gym</th>
                    <th className="pb-3 font-medium">Owner</th>
                    <th className="pb-3 font-medium">Plan</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((gym) => (
                    <tr key={gym.id}>
                      <td className="py-3">
                        <div className="font-medium">{gym.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {gym.slug}.gymsphere.in
                        </div>
                      </td>
                      <td className="py-3">
                        <div>{gym.ownerName || "—"}</div>
                        <div className="text-xs text-muted-foreground">
                          {gym.ownerEmail || gym.contact_email || "—"}
                        </div>
                      </td>
                      <td className="py-3 capitalize">
                        <div>{gym.subscription_tier}</div>
                        <div className="text-xs text-muted-foreground">
                          {gym.subscriptionStatus || "active"}
                        </div>
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            gym.status === "active"
                              ? "bg-emerald-500/10 text-emerald-500"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {gym.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleToggleStatus(gym.id, gym.status)}
                        >
                          {gym.status === "active" ? "Deactivate" : "Activate"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Add New Gym</CardTitle>
                <CardDescription>
                  Create a tenant gym and provision its owner account directly (no invitation email sent).
                </CardDescription>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
                  {error}
                </div>
              )}
              <form action={handleCreate} className="space-y-4">
                <Input
                  label="Gym Name"
                  name="name"
                  placeholder="IronHouse Fitness"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  required
                />
                <Input
                  label="Unique URL Slug"
                  name="slug"
                  placeholder="ironhouse"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  required
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Owner Full Name"
                    name="ownerFullName"
                    placeholder="Rahul Sharma"
                    required
                  />
                  <Input
                    label="Owner Email"
                    name="ownerEmail"
                    type="email"
                    placeholder="owner@ironhouse.in"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Contact Phone"
                    name="phone"
                    placeholder="+91 98765 43210"
                    required
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-foreground">
                      Subscription Plan
                    </label>
                    <select
                      name="planName"
                      defaultValue="Standard"
                      className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <option value="Standard">Standard</option>
                      <option value="Premium">Premium</option>
                    </select>
                  </div>
                </div>
                <Input
                  label="Gym Address (Optional)"
                  name="address"
                  placeholder="123 MG Road, Bengaluru"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setModalOpen(false)}
                    disabled={isPending}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Gym & Owner Account"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
