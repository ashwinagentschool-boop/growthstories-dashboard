-- ============================================================
--  Growthstories Leads — Schema v3 (no-auth dashboard)
--  Run this in Supabase SQL Editor.
--  Allows the dashboard's anon key to read leads/profiles
--  and update lead status + comments.
-- ============================================================

-- Drop the "authenticated only" policies (we don't use auth)
DROP POLICY IF EXISTS "auth read leads"      ON leads;
DROP POLICY IF EXISTS "auth update leads"    ON leads;
DROP POLICY IF EXISTS "auth read batches"    ON hourly_batches;
DROP POLICY IF EXISTS "auth read profiles"   ON user_profiles;

-- Open access for anon (the dashboard)
CREATE POLICY "anon read leads"     ON leads          FOR SELECT TO anon USING (true);
CREATE POLICY "anon update leads"   ON leads          FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon read batches"   ON hourly_batches FOR SELECT TO anon USING (true);
CREATE POLICY "anon read profiles"  ON user_profiles  FOR SELECT TO anon USING (true);

-- ⚠ Trade-off you should know about:
-- Anyone who finds the dashboard URL can READ all leads and UPDATE status/comments.
-- The service_role key (which inserts new leads) is NOT exposed in the frontend.
-- For an internal-team tool with an obscure Vercel URL, this is acceptable.
-- If you ever want real login, run the auth migration and we add it back.
