# GymSphere

GymSphere is a commercial, multi-tenant, white-label Gym Management and Website SaaS platform built with Next.js, TypeScript, Tailwind CSS, and Supabase (PostgreSQL, Auth, Storage, Row Level Security).

## Tech Stack
- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling**: Tailwind CSS v4 (dark & light theme support)
- **Backend / Database**: Supabase (PostgreSQL + RLS + Auth + Storage)
- **Validation**: Zod

## Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in your credentials from **Project Settings → API**:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only; never expose to the client)
   - `NEXT_PUBLIC_APP_DOMAIN` (e.g. `localhost:3000`)

## Database Migrations

Run the SQL migrations in order in the Supabase **SQL Editor** (or via Supabase CLI `supabase db push`):
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_phase2_super_admin.sql`

## Provisioning the First Super Admin

Super Admin accounts cannot be registered publicly. To provision the first Super Admin:

1. In Supabase Dashboard, go to **Authentication → Users → Add User** and create a user with email & password (this automatically creates a row in `public.profiles`).
2. Copy the new user's `id` (UUID).
3. Run the following SQL in the Supabase **SQL Editor**:
   ```sql
   UPDATE public.profiles
   SET role = 'super_admin', is_super_admin = true
   WHERE id = '<USER_UUID>';

   INSERT INTO public.platform_admins (user_id)
   VALUES ('<USER_UUID>');
   ```
4. Sign in at `/login` to access `/admin`.

## Running the Application

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the landing page, or [http://localhost:3000/login](http://localhost:3000/login) for Super Admin login.

## Lint & Build

```bash
npm run lint
npm run build
```
