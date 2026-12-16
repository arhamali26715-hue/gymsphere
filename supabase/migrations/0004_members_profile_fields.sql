-- GymSphere Phase 5: Member Management Profile Fields
-- Migration: 0004_members_profile_fields.sql

ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  ADD COLUMN IF NOT EXISTS date_of_birth DATE,
  ADD COLUMN IF NOT EXISTS emergency_contact TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS notes TEXT;

-- Prevent accidental duplicate phone numbers within the same gym
CREATE UNIQUE INDEX IF NOT EXISTS idx_members_gym_phone
  ON public.members(gym_id, phone);
