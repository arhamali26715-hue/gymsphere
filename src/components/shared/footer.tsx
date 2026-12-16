import { Dumbbell } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Dumbbell className="h-4 w-4" />
          </span>
          <span>GymSphere</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Multi-tenant Gym Management &amp; White-Label Website SaaS.
        </p>
        <p className="text-xs text-muted-foreground">
          &copy; 2026 GymSphere. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
