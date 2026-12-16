-- GymSphere Initial Multi-Tenant Schema & RLS Policies
-- Migration: 0001_initial_schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. WEBSITE TEMPLATES (Managed by Super Admin)
-- ============================================================================
CREATE TABLE public.website_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  tier TEXT NOT NULL CHECK (tier IN ('standard', 'premium')) DEFAULT 'standard',
  preview_image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 2. GYMS (Tenants)
-- ============================================================================
CREATE TABLE public.gyms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  custom_domain TEXT UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'suspended')) DEFAULT 'active',
  subscription_tier TEXT NOT NULL CHECK (subscription_tier IN ('standard', 'premium')) DEFAULT 'standard',
  template_id UUID REFERENCES public.website_templates(id) ON DELETE SET NULL,
  logo_url TEXT,
  theme_config JSONB NOT NULL DEFAULT '{"primaryColor": "#2563eb", "accentColor": "#0f172a"}'::jsonb,
  contact_email TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_gyms_slug ON public.gyms(slug);
CREATE INDEX idx_gyms_custom_domain ON public.gyms(custom_domain) WHERE custom_domain IS NOT NULL;

-- ============================================================================
-- 3. PROFILES (1:1 with auth.users)
-- ============================================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  is_super_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 4. GYM STAFF / OWNER RBAC MAPPING
-- ============================================================================
CREATE TABLE public.gym_memberships_staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'staff')) DEFAULT 'staff',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (gym_id, user_id)
);

CREATE INDEX idx_gym_staff_user_gym ON public.gym_memberships_staff(user_id, gym_id) WHERE is_active = true;

-- ============================================================================
-- 5. MEMBERSHIP PLANS
-- ============================================================================
CREATE TABLE public.membership_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_membership_plans_gym ON public.membership_plans(gym_id);

-- ============================================================================
-- 6. MEMBERS
-- ============================================================================
CREATE TABLE public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_plan_id UUID REFERENCES public.membership_plans(id) ON DELETE SET NULL,
  membership_start_date DATE,
  membership_end_date DATE,
  status TEXT NOT NULL CHECK (status IN ('active', 'expired', 'archived')) DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_members_gym ON public.members(gym_id);
CREATE INDEX idx_members_gym_status ON public.members(gym_id, status);

-- ============================================================================
-- 7. PAYMENTS
-- ============================================================================
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES public.membership_plans(id) ON DELETE SET NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  status TEXT NOT NULL CHECK (status IN ('paid', 'pending', 'overdue')) DEFAULT 'pending',
  payment_method TEXT CHECK (payment_method IN ('cash', 'upi', 'card', 'razorpay')),
  paid_at TIMESTAMPTZ,
  due_date DATE,
  external_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_gym ON public.payments(gym_id);
CREATE INDEX idx_payments_member ON public.payments(member_id);

-- ============================================================================
-- 8. ATTENDANCE
-- ============================================================================
CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  check_in_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_attendance_gym_date ON public.attendance(gym_id, check_in_at DESC);

-- ============================================================================
-- 9. ENQUIRIES (Public Website Leads)
-- ============================================================================
CREATE TABLE public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  message TEXT,
  source TEXT NOT NULL CHECK (source IN ('contact_form', 'plan_registration')) DEFAULT 'contact_form',
  status TEXT NOT NULL CHECK (status IN ('new', 'contacted', 'converted', 'closed')) DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_enquiries_gym ON public.enquiries(gym_id);

-- ============================================================================
-- 10. GYM CONTENT (Trainers, Facilities, Gallery, About)
-- ============================================================================
CREATE TABLE public.gym_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  section TEXT NOT NULL CHECK (section IN ('about', 'facility', 'trainer', 'gallery')),
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_gym_content_gym_section ON public.gym_content(gym_id, section);

-- ============================================================================
-- 11. SAAS SUBSCRIPTIONS (Super Admin Billing)
-- ============================================================================
CREATE TABLE public.saas_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  plan_name TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')) DEFAULT 'monthly',
  status TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'cancelled')) DEFAULT 'active',
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_saas_subscriptions_gym ON public.saas_subscriptions(gym_id);

-- ============================================================================
-- SECURITY HELPER FUNCTIONS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_super_admin = true
  );
$$;

CREATE OR REPLACE FUNCTION public.auth_has_gym_access(target_gym_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.gym_memberships_staff
    WHERE gym_id = target_gym_id
      AND user_id = auth.uid()
      AND is_active = true
  );
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.website_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_memberships_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saas_subscriptions ENABLE ROW LEVEL SECURITY;

-- Website Templates: public read active, super admin full access
CREATE POLICY "Public can view active templates" ON public.website_templates
  FOR SELECT USING (is_active = true OR public.is_super_admin());
CREATE POLICY "Super admins manage templates" ON public.website_templates
  FOR ALL USING (public.is_super_admin());

-- Gyms: only gym staff and super admins can read underlying gyms table
CREATE POLICY "Gym staff and super admins can view gyms" ON public.gyms
  FOR SELECT USING (public.auth_has_gym_access(id) OR public.is_super_admin());
CREATE POLICY "Gym staff can update own gym" ON public.gyms
  FOR UPDATE USING (public.auth_has_gym_access(id) OR public.is_super_admin());
CREATE POLICY "Super admins manage gyms" ON public.gyms
  FOR ALL USING (public.is_super_admin());

-- Restricted public view for white-label gym websites (runs as view owner to bypass underlying RLS safely)
CREATE OR REPLACE VIEW public.public_gyms AS
SELECT
  id,
  name,
  slug,
  logo_url,
  theme_config,
  contact_email,
  phone,
  address,
  template_id
FROM public.gyms
WHERE status = 'active';

REVOKE ALL ON public.public_gyms FROM PUBLIC;
GRANT SELECT ON public.public_gyms TO anon, authenticated;

-- Profiles: users read own profile and update only safe columns; super admins have full access
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE
  USING (id = auth.uid() OR public.is_super_admin())
  WITH CHECK (id = auth.uid() OR public.is_super_admin());

REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name, phone) ON public.profiles TO authenticated;

-- Gym Staff: staff can view own gym's staff, super admin & owners manage
CREATE POLICY "Gym staff isolation" ON public.gym_memberships_staff
  FOR ALL USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());

-- Membership Plans: public read active plans for active gyms, staff manage own gym
CREATE POLICY "Public read active plans" ON public.membership_plans
  FOR SELECT USING (
    (is_active = true AND EXISTS (SELECT 1 FROM public.gyms g WHERE g.id = gym_id AND g.status = 'active'))
    OR public.auth_has_gym_access(gym_id)
    OR public.is_super_admin()
  );
CREATE POLICY "Gym staff manage plans" ON public.membership_plans
  FOR ALL USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());

-- Members, Payments, Attendance: strict tenant isolation
CREATE POLICY "Gym staff manage members" ON public.members
  FOR ALL USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());

CREATE POLICY "Gym staff manage payments" ON public.payments
  FOR ALL USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());

CREATE POLICY "Gym staff manage attendance" ON public.attendance
  FOR ALL USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());

-- Enquiries: public can INSERT for active gyms, only gym staff/super admin can SELECT/UPDATE/DELETE
CREATE POLICY "Public can submit enquiries" ON public.enquiries
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.gyms g WHERE g.id = gym_id AND g.status = 'active')
  );
CREATE POLICY "Gym staff manage enquiries" ON public.enquiries
  FOR SELECT USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());
CREATE POLICY "Gym staff update enquiries" ON public.enquiries
  FOR UPDATE USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());
CREATE POLICY "Gym staff delete enquiries" ON public.enquiries
  FOR DELETE USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());

-- Gym Content: public read published content for active gyms, staff manage own gym
CREATE POLICY "Public read published gym content" ON public.gym_content
  FOR SELECT USING (
    (is_published = true AND EXISTS (SELECT 1 FROM public.gyms g WHERE g.id = gym_id AND g.status = 'active'))
    OR public.auth_has_gym_access(gym_id)
    OR public.is_super_admin()
  );
CREATE POLICY "Gym staff manage content" ON public.gym_content
  FOR ALL USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());

-- SaaS Subscriptions: gym staff can view own subscription, super admin manages all
CREATE POLICY "Gym staff view own subscription" ON public.saas_subscriptions
  FOR SELECT USING (public.auth_has_gym_access(gym_id) OR public.is_super_admin());
CREATE POLICY "Super admins manage subscriptions" ON public.saas_subscriptions
  FOR ALL USING (public.is_super_admin());
