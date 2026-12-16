-- GymSphere Phase 2: Authentication & Super Admin Foundation
-- Migration: 0002_phase2_super_admin.sql

-- 1. Ensure profiles has a role column
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user'
  CHECK (role IN ('super_admin', 'gym_owner', 'staff', 'user'));

-- 2. Platform Admins table (explicit allowlist; no public self-registration)
CREATE TABLE IF NOT EXISTS public.platform_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_platform_admins_user_id ON public.platform_admins(user_id);

-- 3. Gym Subscriptions table
CREATE TABLE IF NOT EXISTS public.gym_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  plan_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'trial', 'past_due', 'cancelled')) DEFAULT 'active',
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gym_subscriptions_gym_id ON public.gym_subscriptions(gym_id);
CREATE INDEX IF NOT EXISTS idx_gym_subscriptions_status ON public.gym_subscriptions(status);

-- 4. Update is_super_admin() to verify against platform_admins
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.platform_admins
    WHERE user_id = auth.uid()
  );
$$;

-- 5. Row Level Security for Phase 2 tables
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_subscriptions ENABLE ROW LEVEL SECURITY;

-- Only existing platform admins can read platform_admins; no client inserts/updates/deletes
CREATE POLICY "Platform admins can view platform_admins"
  ON public.platform_admins
  FOR SELECT
  USING (public.is_super_admin());

-- Gym subscriptions: super admins manage all; gym staff can view their own
CREATE POLICY "Super admins manage gym_subscriptions"
  ON public.gym_subscriptions
  FOR ALL
  USING (public.is_super_admin());

CREATE POLICY "Gym staff view own gym_subscriptions"
  ON public.gym_subscriptions
  FOR SELECT
  USING (public.auth_has_gym_access(gym_id));
