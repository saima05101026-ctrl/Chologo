-- trips: add missing DELETE policy
CREATE POLICY trips_delete_own
  ON trips FOR DELETE
  USING (auth.uid() = user_id);

-- trip_stops: RLS was enabled with no policies
CREATE POLICY trip_stops_select_own
  ON trip_stops FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_stops.trip_id
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY trip_stops_insert_own
  ON trip_stops FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_stops.trip_id
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY trip_stops_update_own
  ON trip_stops FOR UPDATE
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

CREATE POLICY trip_stops_delete_own
  ON trip_stops FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_stops.trip_id
      AND trips.user_id = auth.uid()
    )
  );

-- cascade delete stops when trip is removed
ALTER TABLE trip_stops
  DROP CONSTRAINT IF EXISTS trip_stops_trip_id_fkey;

ALTER TABLE trip_stops
  ADD CONSTRAINT trip_stops_trip_id_fkey
  FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE;

-- one-time cleanup for orphan trips (no stops)
DELETE FROM trips t
WHERE NOT EXISTS (SELECT 1 FROM trip_stops ts WHERE ts.trip_id = t.id);
