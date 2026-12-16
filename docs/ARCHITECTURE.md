# GymSphere Architecture Documentation

## Overview
GymSphere is a multi-tenant, white-label Gym Management and Website SaaS platform built with Next.js (App Router), TypeScript, Tailwind CSS, and Supabase (PostgreSQL, Auth, Storage, RLS).

## Multi-Tenancy Model
- **Tenant Identifier**: Every tenant is a row in `public.gyms` with a unique `id` (`gym_id`) and `slug`.
- **Database Isolation**: All tenant-scoped tables (`members`, `membership_plans`, `payments`, `attendance`, `enquiries`, `gym_content`, `gym_memberships_staff`, `saas_subscriptions`) include `gym_id` and enforce Row Level Security (RLS) via `public.auth_has_gym_access(gym_id)` and `public.is_super_admin()`.
- **Routing**:
  - `src/middleware.ts` refreshes Supabase auth sessions and rewrites `<slug>.<app-domain>` requests to `/site/<slug>`.
  - `/admin` serves the Super Admin Panel.
  - `/dashboard` serves the Gym Owner & Staff Dashboard.
  - `/site/[slug]` serves the public white-label gym website.

## Security Rules
- `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only (`src/lib/supabase/admin.ts`) and never exposed to the browser.
- Frontend authorization is never trusted alone; all reads/writes are enforced by PostgreSQL RLS and server-side validation.

## Implementation Status
- **Phase 1 (Foundation & Security)**: Completed — Next.js + Tailwind + TypeScript initialized, Supabase SSR/Admin clients configured, multi-tenant middleware added, and initial PostgreSQL schema + RLS migration (`supabase/migrations/0001_initial_schema.sql`) created.
- **Phase 2 (Auth & Super Admin Panel)**: Pending.
- **Phase 3 (Gym Owner Dashboard)**: Pending.
- **Phase 4 (Public White-Label Websites)**: Pending.
- **Phase 5 (Analytics, Polish & Razorpay)**: Pending.
