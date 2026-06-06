/**
 * PHASE 6: Row-Level Security (RLS) Policies for CholoGo
 * 
 * This file documents the required RLS policies to secure the database.
 * Copy and paste each policy into the Supabase SQL editor to apply.
 * 
 * Prerequisites:
 * 1. Enable RLS on each table in Supabase dashboard
 * 2. Drop any existing policies
 * 3. Run all policies in order below
 */

-- ============================================================================
-- PROFILES TABLE
-- ============================================================================
-- Allow users to SELECT their own profile
-- Allow users to UPDATE their own profile
-- Allow authentication system to INSERT new profiles

CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- TRIPS TABLE
-- ============================================================================
-- Users can only SELECT trips they own
-- Users can only INSERT their own trips
-- Users can UPDATE (mark complete) their own trips
-- Users can DELETE their own trips

CREATE POLICY "Users can read own trips"
  ON trips
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create trips"
  ON trips
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trips"
  ON trips
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own trips"
  ON trips
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- TRIP_STOPS TABLE
-- ============================================================================
-- Users can read stops for trips they own (requires JOIN to trips table)
-- Users can insert stops when creating a trip
-- Users can update/delete stops for their own trips

CREATE POLICY "Users can read trip stops for own trips"
  ON trip_stops
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_stops.trip_id
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create trip stops for own trips"
  ON trip_stops
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_stops.trip_id
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update trip stops for own trips"
  ON trip_stops
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_stops.trip_id
      AND trips.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_stops.trip_id
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete trip stops for own trips"
  ON trip_stops
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_stops.trip_id
      AND trips.user_id = auth.uid()
    )
  );

-- ============================================================================
-- BADGES TABLE
-- ============================================================================
-- Everyone can read all badges (needed for display)
-- Only admins can create/update/delete badges

CREATE POLICY "Anyone can read badges"
  ON badges
  FOR SELECT
  USING (true);

-- ============================================================================
-- USER_BADGES TABLE
-- ============================================================================
-- Users can read their own badges
-- Only authenticated users can have badges inserted/updated via trigger

CREATE POLICY "Users can read own badges"
  ON user_badges
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can have badges created via system"
  ON user_badges
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- FOMO EVENTS TABLE
-- ============================================================================
-- Everyone (including unauthenticated users) can read active events.
-- Only admins can create/update/delete.

CREATE POLICY "Anyone can read active fomo events"
  ON fomo_events
  FOR SELECT
  USING (true);

-- ============================================================================
-- SETUP INSTRUCTIONS
-- ============================================================================
-- 1. Enable RLS on the following tables in Supabase dashboard:
--    - profiles
--    - trips
--    - trip_stops
--    - badges
--    - user_badges
--
-- 2. Run all CREATE POLICY statements above
--
-- 3. Verify policies by checking:
--    - Profile page loads correctly (can SELECT own profile)
--    - Trip generation returns success (can INSERT own trip)
--    - Trip history displays (can SELECT own trips with JOINed stops)
--    - POST /api/auth/profile succeeds (UPSERT on own profile)
--
-- 4. Test with multiple accounts to ensure cross-user data isolation
--
-- ============================================================================
-- TESTING CHECKLIST
-- ============================================================================
-- New account signup flow:
--   ✓ Sign up with email
--   ✓ Verify email
--   ✓ Login
--   ✓ Profile auto-created (POST /api/auth/profile succeeds with UPSERT)
--   ✓ Generate itinerary (no auto-save)
--   ✓ Save itinerary (POST /api/trips/save succeeds)
--   ✓ View profile page (real profile, real saved trips)
--   ✓ Logout
--   ✓ Login again
--   ✓ All data persists and is visible
--
-- Cross-user isolation:
--   ✓ User A cannot see User B's trips
--   ✓ User A cannot update User B's profile
--   ✓ User A cannot delete User B's trips
--   ✓ Guest trips in localStorage do NOT appear in authenticated history
--
-- Error cases:
--   ✓ 401 when unauthenticated accessing protected endpoints
--   ✓ Profile UPSERT never fails (idempotent)
--   ✓ Trip save returns exact error if stops validation fails
--
-- ============================================================================
