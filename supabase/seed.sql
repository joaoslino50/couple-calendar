-- ============================================================
-- Supabase User Seed: João & Rita
-- ============================================================
-- OPTION A (Recommended): Supabase Dashboard
-- -------------------------------------------------------
-- 1. Go to: Authentication → Users → "Add user" → "Create new user"
-- 2. Create:
--      Email:    joao@example.com
--      Password: (choose a strong password)
--      ✅ Auto confirm user
-- 3. Repeat for:
--      Email:    rita@example.com
--      Password: (choose a strong password)
--      ✅ Auto confirm user
-- -------------------------------------------------------

-- OPTION B: SQL Editor (Supabase Dashboard → SQL Editor)
-- Uses the auth.users table directly via the internal admin helpers.
-- Replace the placeholder passwords with real bcrypt hashes, or use
-- Option A which handles hashing automatically.
--
-- Run the following in your Supabase SQL editor:

SELECT auth.uid(); -- sanity check that auth schema is accessible

-- Insert João
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  role,
  aud
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'joao@example.com',
  crypt('REPLACE_WITH_JOAO_PASSWORD', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"João"}',
  'authenticated',
  'authenticated'
) ON CONFLICT (email) DO NOTHING;

-- Insert Rita
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  role,
  aud
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'rita@example.com',
  crypt('REPLACE_WITH_RITA_PASSWORD', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"Rita"}',
  'authenticated',
  'authenticated'
) ON CONFLICT (email) DO NOTHING;

-- ============================================================
-- Theme mapping (for reference — handled automatically by the app)
-- ============================================================
-- joao@example.com  →  theme-blue  (💙)
-- rita@example.com  →  theme-pink  (🩷)
-- ============================================================
