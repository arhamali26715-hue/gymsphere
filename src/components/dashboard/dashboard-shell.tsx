"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarCheck,
  CreditCard,
  Dumbbell,
  Globe,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { signOutAction } from "@/app/actions/auth";

interface DashboardShellProps {
  gymName: string;
  gymSlug: string;
  logoUrl: string | null;
  userName: string | null;
  userEmail: string;
  role: string;
  children: React.ReactNode;
}

export function DashboardShell({
  gymName,
  gymSlug,
  logoUrl,
  userName,
  userEmail,
  role,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const base = `/dashboard/${gymSlug}`;

  const navItems = [
    { href: base, label: "Overview", icon: LayoutDashboard, enabled: true },
    { href: `${base}/members`, label: "Members", icon: Users, enabled: true },
    { href: `${base}/plans`, label: "Membership Plans", icon: Layers, enabled: false, badge: "Soon" },
    { href: `${base}/payments`, label: "Payments", icon: CreditCard, enabled: false, badge: "Phase 6" },
    { href: `${base}/attendance`, label: "Attendance", icon: CalendarCheck, enabled: false, badge: "Phase 6" },
    { href: `${base}/website`, label: "Website Management", icon: Globe, enabled: false, badge: "Soon" },
    { href: `${base}/reports`, label: "Reports", icon: BarChart3, enabled: false, badge: "Soon" },
    { href: `${base}/settings`, label: "Settings", icon: Settings, enabled: true },
  ];

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={gymName}
              className="h-8 w-8 rounded-lg object-cover border border-border"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Dumbbell className="h-4 w-4" />
            </span>
          )}
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-bold leading-none">
              {gymName}
            </span>
            <span className="mt-0.5 truncate text-[11px] capitalize text-muted-foreground">
              {role} Workspace
            </span>
          </div>
        </div>

        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === base
                ? pathname === base
                : pathname.startsWith(item.href);

            if (!item.enabled) {
              return (
                <div
                  key={item.label}
                  aria-disabled="true"
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground/60 cursor-not-allowed"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {item.badge}
                    </span>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border p-3">
        <div className="mb-2 px-3 py-1.5">
          <p className="truncate text-xs font-medium text-foreground">
            {userName || "Gym Owner"}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {userEmail}
          </p>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-border bg-card">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="text-sm font-semibold text-foreground sm:text-base">
              {gymName}
            </h1>
          </div>
          <ThemeToggle />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

