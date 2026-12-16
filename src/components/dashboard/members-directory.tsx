"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, Plus, Search, UserPlus, X } from "lucide-react";
import { createMemberAction } from "@/app/actions/members";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface MemberListItem {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  joining_date: string;
  membership_end_date: string | null;
  status: "active" | "expired" | "archived";
}

const PAGE_SIZE = 10;

export function MembersDirectory({
  slug,
  members,
  todayIso,
}: {
  slug: string;
  members: MemberListItem[];
  todayIso: string;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "expired" | "archived"
  >("all");
  const [sortBy, setSortBy] = useState<
    "joining_date" | "full_name" | "membership_end_date"
  >("joining_date");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = members
    .filter((m) => {
      const matchesStatus =
        statusFilter === "all" || m.status === statusFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        m.full_name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        (m.email ?? "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "full_name") {
        return a.full_name.localeCompare(b.full_name);
      }
      if (sortBy === "membership_end_date") {
        return (a.membership_end_date ?? "9999").localeCompare(
          b.membership_end_date ?? "9999"
        );
      }
      return b.joining_date.localeCompare(a.joining_date);
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleCreate = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const res = await createMemberAction(slug, formData);
      if (!res.success) {
        setError(res.error ?? "Failed to add member.");
        return;
      }
      setModalOpen(false);
    });
  };

  const getBadgeStyle = (status: string) => {
    if (status === "active") return "bg-emerald-500/10 text-emerald-500";
    if (status === "expired") return "bg-amber-500/10 text-amber-500";
    return "bg-muted text-muted-foreground";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Members</h2>
          <p className="text-sm text-muted-foreground">
            Manage your gym&apos;s member directory and profiles.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Member
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Member Directory</CardTitle>
              <CardDescription>
                {filtered.length} of {members.length} members
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search name, phone, email..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-56"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(
                    e.target.value as "all" | "active" | "expired" | "archived"
                  );
                  setPage(1);
                }}
                className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="archived">Inactive / Archived</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "joining_date"
                      | "full_name"
                      | "membership_end_date"
                  )
                }
                className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              >
                <option value="joining_date">Sort: Joining Date</option>
                <option value="full_name">Sort: Name</option>
                <option value="membership_end_date">Sort: Expiry Date</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {paginated.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <UserPlus className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">No members found</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add your first member or adjust your search and filters.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="pb-3 font-medium">Member</th>
                      <th className="pb-3 font-medium">Phone</th>
                      <th className="pb-3 font-medium">Joined</th>
                      <th className="pb-3 font-medium">Expiry</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium text-right">Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {paginated.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3">
                          <div className="font-medium">{m.full_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {m.email || "—"}
                          </div>
                        </td>
                        <td className="py-3 text-muted-foreground">{m.phone}</td>
                        <td className="py-3 text-muted-foreground">
                          {m.joining_date}
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {m.membership_end_date ?? "No plan"}
                        </td>
                        <td className="py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getBadgeStyle(
                              m.status
                            )}`}
                          >
                            {m.status === "archived" ? "Inactive" : m.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <Link href={`/dashboard/${slug}/members/${m.id}`}>
                            <Button variant="outline" size="sm">
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {paginated.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg border border-border p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{m.full_name}</p>
                        <p className="text-xs text-muted-foreground">{m.phone}</p>
                      </div>
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${getBadgeStyle(
                          m.status
                        )}`}
                      >
                        {m.status === "archived" ? "Inactive" : m.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                      <span>Joined: {m.joining_date}</span>
                      <Link href={`/dashboard/${slug}/members/${m.id}`}>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                  <span>
                    Page {safePage} of {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Add Member</CardTitle>
                <CardDescription>
                  Register a new member in your gym.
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
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    name="fullName"
                    placeholder="Aarav Patel"
                    required
                  />
                  <Input
                    label="Phone Number"
                    name="phone"
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Email (Optional)"
                    name="email"
                    type="email"
                    placeholder="aarav@example.com"
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-foreground">
                      Gender (Optional)
                    </label>
                    <select
                      name="gender"
                      defaultValue=""
                      className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Joining Date"
                    name="joiningDate"
                    type="date"
                    defaultValue={todayIso}
                    required
                  />
                  <Input
                    label="Date of Birth (Optional)"
                    name="dateOfBirth"
                    type="date"
                  />
                </div>
                <Input
                  label="Emergency Contact (Optional)"
                  name="emergencyContact"
                  placeholder="Name & phone"
                />
                <Input
                  label="Address (Optional)"
                  name="address"
                  placeholder="Street, City"
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-foreground">
                    Notes (Optional)
                  </label>
                  <textarea
                    name="notes"
                    rows={2}
                    placeholder="Fitness goals, medical notes..."
                    className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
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
                        Saving...
                      </>
                    ) : (
                      "Add Member"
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
