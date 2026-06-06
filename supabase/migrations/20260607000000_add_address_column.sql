-- Add address column to places table for human-readable street addresses
ALTER TABLE places
  ADD COLUMN IF NOT EXISTS address TEXT;

CREATE INDEX IF NOT EXISTS places_address_idx ON places (address);
