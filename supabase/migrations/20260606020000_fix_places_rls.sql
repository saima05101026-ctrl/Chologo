-- Fix RLS for places table - allow public read access
-- The places table should be readable by everyone (anon key) for trip generation

-- Enable RLS if not already
ALTER TABLE places ENABLE ROW LEVEL SECURITY;

-- Allow public read access to places
CREATE POLICY places_public_read
  ON places FOR SELECT
  USING (true);

-- Allow authenticated users to insert (for future admin features)
CREATE POLICY places_auth_insert
  ON places FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to update (for future admin features)
CREATE POLICY places_auth_update
  ON places FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');