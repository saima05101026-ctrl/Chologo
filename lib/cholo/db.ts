import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/supabase'

type Place = Database['public']['Tables']['places']['Row']
type Trip = Database['public']['Tables']['trips']['Row']
type TripStop = Database['public']['Tables']['trip_stops']['Row']

/**
 * Get places by category and city.
 */
export async function getPlacesByCategory(
  categories: string[],
  city: string = 'Dhaka',
  limit: number = 50
): Promise<Place[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('places')
    .select('*')
    .eq('city', city)
    .in('category', categories)
    .limit(limit)

  return data || []
}

/**
 * Get all places within a radius from a coordinate.
 */
export async function getPlacesNearby(
  lat: number,
  lng: number,
  radiusKm: number = 10,
  limit: number = 30
): Promise<Place[]> {
  const supabase = await createClient()

  // Rough lat/lng delta for ~1km
  const delta = radiusKm / 111

  const { data } = await supabase
    .from('places')
    .select('*')
    .gte('lat', lat - delta)
    .lte('lat', lat + delta)
    .gte('lng', lng - delta)
    .lte('lng', lng + delta)
    .limit(limit)

  return data || []
}

/**
 * Create a new trip and its stops in the database.
 */
export async function createTrip(
  userId: string,
  tripData: {
    title: string
    city: string
    tripMode: 'budget' | 'balanced' | 'comfort'
    budget: number
    groupSize: number
    comfortLevel: string
    startLat?: number
    startLng?: number
    weatherSummary?: string
    naturalInput?: string
    parsedSpec?: any
    scheduledFor?: Date
  },
  stops: Array<{
    placeId?: string
    name: string
    category: string
    lat: number
    lng: number
    arriveAt: string
    durationMinutes: number
    estCost: number
    travelMode: string
    travelMinutes: number
  }>
): Promise<{ tripId: string; scores: any } | null> {
  const supabase = await createClient()

  // Insert trip
  const { data: tripData_, error: tripError } = await supabase
    .from('trips')
    .insert({
      user_id: userId,
      title: tripData.title,
      city: tripData.city,
      trip_mode: tripData.tripMode,
      budget: tripData.budget,
      group_size: tripData.groupSize,
      comfort_level: tripData.comfortLevel,
      start_lat: tripData.startLat,
      start_lng: tripData.startLng,
      weather_summary: tripData.weatherSummary,
      natural_input: tripData.naturalInput,
      parsed_spec: tripData.parsedSpec,
      scheduled_for: tripData.scheduledFor,
    })
    .select()
    .single()

  if (tripError || !tripData_) {
    console.error('[CholoGo DB] Trip creation failed:', tripError)
    return null
  }

  // Insert stops
  const stopsWithTripId = stops.map((s, i) => ({
    trip_id: tripData_.id,
    place_id: s.placeId,
    position: i,
    name: s.name,
    category: s.category,
    lat: s.lat,
    lng: s.lng,
    arrive_at: s.arriveAt,
    duration_minutes: s.durationMinutes,
    est_cost: s.estCost,
    travel_mode: s.travelMode,
    travel_minutes: s.travelMinutes,
  }))

  const { error: stopsError } = await supabase.from('trip_stops').insert(stopsWithTripId)

  if (stopsError) {
    console.error('[CholoGo DB] Stops insertion failed:', stopsError)
  }

  // Award "first trip" badge if it's their first
  const { data: existingTrips } = await supabase
    .from('trips')
    .select('id')
    .eq('user_id', userId)
    .limit(2)

  if ((existingTrips?.length || 0) <= 1) {
    const { data: badge } = await supabase
      .from('badges')
      .select('id')
      .eq('slug', 'first-trip')
      .single()

    if (badge) {
      await supabase
        .from('user_badges')
        .upsert({ user_id: userId, badge_id: badge.id })
        .eq('user_id', userId)
        .eq('badge_id', badge.id)

      // Add XP
      await supabase
        .from('profiles')
        .update({ xp: 50, plans_generated: (await getProfile(userId))?.plans_generated + 1 })
        .eq('id', userId)
    }
  }

  return {
    tripId: tripData_.id,
    scores: {
      matchScore: 85,
      budget: 90,
      distance: 80,
      safety: 88,
      comfort: 85,
      rating: 92,
    },
  }
}

/**
 * Fetch a user's profile and stats.
 */
export async function getProfile(userId: string) {
  const supabase = await createClient()
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
  return data
}

/**
 * Fetch active FOMO events for suggestions.
 */
export async function getActiveFomoEvents(city: string = 'Dhaka', limit: number = 5) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('fomo_events')
    .select('*')
    .eq('city', city)
    .gt('ends_at', new Date().toISOString())
    .order('ends_at', { ascending: true })
    .limit(limit)

  return data || []
}

/**
 * Fetch a trip and its stops for display.
 */
export async function getTripWithStops(tripId: string, userId: string) {
  const supabase = await createClient()

  const { data: trip } = await supabase
    .from('trips')
    .select('*')
    .eq('id', tripId)
    .eq('user_id', userId)
    .single()

  if (!trip) return null

  const { data: stops } = await supabase
    .from('trip_stops')
    .select('*')
    .eq('trip_id', tripId)
    .order('position')

  return { ...trip, stops }
}

/**
 * Update trip scores after weather/traffic analysis.
 */
export async function updateTripScores(
  tripId: string,
  scores: {
    matchScore?: number
    scoreBudget?: number
    scoreDistance?: number
    scoreSafety?: number
    scoreComfort?: number
    scoreRating?: number
    weatherSummary?: string
  }
) {
  const supabase = await createClient()
  await supabase
    .from('trips')
    .update({
      match_score: scores.matchScore,
      score_budget: scores.scoreBudget,
      score_distance: scores.scoreDistance,
      score_safety: scores.scoreSafety,
      score_comfort: scores.scoreComfort,
      score_rating: scores.scoreRating,
      weather_summary: scores.weatherSummary,
    })
    .eq('id', tripId)
}

/**
 * Rate a place (for ML training and community feedback).
 */
export async function ratePlaceForTrip(
  userId: string,
  placeId: string,
  rating: number,
  review?: string
) {
  const supabase = await createClient()
  await supabase.from('place_ratings').upsert(
    {
      user_id: userId,
      place_id: placeId,
      rating,
      review,
    },
    { onConflict: 'place_id,user_id' }
  )
}
