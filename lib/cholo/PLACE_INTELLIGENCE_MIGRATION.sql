-- CholoGo v2 place intelligence columns.
-- Run once in Supabase SQL editor before relying on curated hidden-gem scoring.

ALTER TABLE places
ADD COLUMN IF NOT EXISTS popularity_score INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS hidden_gem_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS local_favorite BOOLEAN DEFAULT false;

CREATE INDEX IF NOT EXISTS places_hidden_gem_score_idx
  ON places (hidden_gem_score DESC);

CREATE INDEX IF NOT EXISTS places_popularity_score_idx
  ON places (popularity_score ASC);
