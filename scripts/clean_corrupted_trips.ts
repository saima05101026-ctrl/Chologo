import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function clean() {
  console.log('Fetching all trips...')
  const { data: allTrips, error: tripsError } = await supabase
    .from('trips')
    .select('id')

  if (tripsError) {
    console.error('Error fetching trips:', tripsError)
    return
  }

  console.log('Fetching all trip_stops...')
  const { data: allStops, error: stopsError } = await supabase
    .from('trip_stops')
    .select('trip_id')

  if (stopsError) {
    console.error('Error fetching trip stops:', stopsError)
    return
  }

  // Count stops per trip
  const stopCounts: Record<string, number> = {}
  for (const stop of allStops || []) {
    stopCounts[stop.trip_id] = (stopCounts[stop.trip_id] || 0) + 1
  }

  // Find corrupted trips (0 stops)
  const corruptedTripIds = (allTrips || [])
    .filter((trip) => !stopCounts[trip.id] || stopCounts[trip.id] === 0)
    .map((trip) => trip.id)

  if (corruptedTripIds.length === 0) {
    console.log('No corrupted trips found.')
    return
  }

  console.log(`Found ${corruptedTripIds.length} corrupted trips. Deleting...`)
  
  const { error: deleteError } = await supabase
    .from('trips')
    .delete()
    .in('id', corruptedTripIds)

  if (deleteError) {
    console.error('Error deleting trips:', deleteError)
  } else {
    console.log('Successfully deleted corrupted trips.')
  }
}

clean()
