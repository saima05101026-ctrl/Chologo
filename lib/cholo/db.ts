import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/supabase'
import { BADGE_DEFINITIONS } from './badge-definitions'

type Place = Database['public']['Tables']['places']['Row']

export type TripScores = {
  matchScore: number
  budget: number
  distance: number
  safety: number
  comfort: number
  rating: number
}

const DEFAULT_TRIP_SCORES: TripScores = {
  matchScore: 85,
  budget: 90,
  distance: 80,
  safety: 88,
  comfort: 85,
  rating: 92,
}

export type CreateTripResult =
  | { ok: true; tripId: string; scores: TripScores; alreadySaved?: boolean }
  | {
      ok: false
      error: string
      code:
        | 'TRIP_INSERT_FAILED'
        | 'STOPS_INSERT_FAILED'
        | 'ROLLBACK_FAILED'
        | 'DEDUP_DELETE_FAILED'
        | 'UNEXPECTED'
      tripId?: string
    }

function supabaseErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message: string }).message)
  }
  return typeof error === 'string' ? error : 'Unknown database error'
}

/**
 * Convert a time string like "9:00" to a valid ISO timestamp for Supabase.
 */
function timeToIsoString(timeStr: string, baseDate?: Date | string | null): string {
  if (!timeStr) return new Date().toISOString()
  
  const match = timeStr.match(/(\d+):(\d+)/)
  if (match) {
    const hours = parseInt(match[1], 10)
    const minutes = parseInt(match[2], 10)
    
    const date = baseDate ? new Date(baseDate) : new Date()
    date.setHours(hours, minutes, 0, 0)
    return date.toISOString()
  }
  
  return new Date().toISOString()
}

/**
 * Combined query: get places matching categories AND within a bounding box.
 */
export async function getPlacesByCategoryAndNearby(
  categories: string[],
  lat: number,
  lng: number,
  radiusKm: number = 8,
  city: string = 'Dhaka',
  limit: number = 80,
  area?: string | null
): Promise<Place[]> {
  const supabase = await createClient()
  const delta = radiusKm / 111

  let query = supabase
    .from('places')
    .select('*')
    .eq('city', city)
    .in('category', categories)
    .gte('lat', lat - delta)
    .lte('lat', lat + delta)
    .gte('lng', lng - delta)
    .lte('lng', lng + delta)

  if (area) {
    query = query.ilike('area', `%${area}%`)
  }

  const { data } = await query.limit(limit)
  return data || []
}

/**
 * Create a new trip and its stops in the database.
 * Only for authenticated users.
 * Returns a discriminated result — check `ok` before using tripId.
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
    scores?: {
      matchScore?: number
      budget?: number
      distance?: number
      safety?: number
      comfort?: number
      rating?: number
    }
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
    notes?: string
  }>
): Promise<CreateTripResult> {
  const supabase = await createClient()

  try {
    // ── Insert trip row ──────────────────────────────────────────────────────
    const scores = tripData.scores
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
        status: 'saved',
        match_score: scores?.matchScore ?? null,
        score_budget: scores?.budget ?? null,
        score_distance: scores?.distance ?? null,
        score_safety: scores?.safety ?? null,
        score_comfort: scores?.comfort ?? null,
        score_rating: scores?.rating ?? null,
      })
      .select()
      .single()

    if (tripError || !tripData_) {
      console.error('[CholoGo DB] Trip INSERT failed:', tripError)
      return {
        ok: false,
        code: 'TRIP_INSERT_FAILED',
        error: supabaseErrorMessage(tripError || 'Trip INSERT returned no data'),
      }
    }

    // ── Insert stops ─────────────────────────────────────────────────────────
    // Check if the placeId is a valid UUID and exists in the places table
    const validUuidPlaceIds = stops
      .map((s) => s.placeId)
      .filter((id): id is string => typeof id === 'string' && /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id))

    let existingPlaceIds = new Set<string>()
    if (validUuidPlaceIds.length > 0) {
      const { data: foundPlaces } = await supabase
        .from('places')
        .select('id')
        .in('id', validUuidPlaceIds)
      
      if (foundPlaces) {
        existingPlaceIds = new Set(foundPlaces.map((p) => p.id))
      }
    }

    // If stops fail, manually delete the trip row so no orphan exists.
    const stopsWithTripId = stops.map((s, i) => {
      const isPlaceIdValid = s.placeId && 
        /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(s.placeId) && 
        existingPlaceIds.has(s.placeId)

      return {
        trip_id: tripData_.id,
        place_id: isPlaceIdValid ? s.placeId : null,
        position: i,
        name: s.name,
        category: s.category,
        lat: s.lat,
        lng: s.lng,
        arrive_at: timeToIsoString(s.arriveAt, tripData.scheduledFor),
        duration_minutes: s.durationMinutes,
        est_cost: s.estCost,
        travel_mode: s.travelMode,
        travel_minutes: s.travelMinutes,
        notes: s.notes || null,
      }
    })

    const { error: stopsError } = await supabase.from('trip_stops').insert(stopsWithTripId)

    if (stopsError) {
      console.error('[CholoGo DB] Stops INSERT failed — rolling back trip row:', stopsError)
      const { error: rollbackError } = await supabase.from('trips').delete().eq('id', tripData_.id)
      if (rollbackError) {
        console.error('[CholoGo DB] Rollback failed — orphan trip may remain:', tripData_.id, rollbackError)
        return {
          ok: false,
          code: 'ROLLBACK_FAILED',
          error: supabaseErrorMessage(rollbackError),
          tripId: tripData_.id,
        }
      }
      return {
        ok: false,
        code: 'STOPS_INSERT_FAILED',
        error: supabaseErrorMessage(stopsError),
      }
    }

    // ── Always increment plans_generated on every successful save ────────────
    // Fetching profile separately so we can increment atomically.
    const profile = await getProfile(userId)
    const { error: counterError } = await supabase
      .from('profiles')
      .update({ plans_generated: (profile?.plans_generated || 0) + 1 })
      .eq('id', userId)

    if (counterError) {
      // Non-fatal: trip is saved, just log the counter failure
      console.error('[CholoGo DB] plans_generated increment failed:', counterError)
    }

    // ── Award "first trip" badge (non-fatal) ─────────────────────────────────
    const { data: existingTrips, error: existingTripsError } = await supabase
      .from('trips')
      .select('id')
      .eq('user_id', userId)
      .limit(2)

    if (!existingTripsError && (existingTrips?.length || 0) <= 1) {
      try {
        const { data: badge, error: badgeError } = await supabase
          .from('badges')
          .select('id')
          .eq('slug', 'first-trip')
          .single()

        if (!badgeError && badge) {
          const { error: badgeInsertError } = await supabase
            .from('user_badges')
            .upsert({ user_id: userId, badge_id: badge.id }, { onConflict: 'user_id,badge_id' })

          if (badgeInsertError) {
            console.error('[CholoGo DB] Badge insert/update failed (non-fatal):', badgeInsertError)
          }

          // Award XP for first trip (additive on top of the counter update above)
          const { error: xpError } = await supabase
            .from('profiles')
            .update({ xp: (profile?.xp || 0) + 50 })
            .eq('id', userId)

          if (xpError) {
            console.error('[CholoGo DB] XP award failed (non-fatal):', xpError)
          }
        }
      } catch (badgeErr) {
        console.error('[CholoGo DB] Badge flow error (non-fatal):', badgeErr)
      }
    }

    console.log('[CholoGo DB] Trip created successfully:', tripData_.id)
    const actualScores: TripScores = {
      matchScore: tripData_.match_score ?? DEFAULT_TRIP_SCORES.matchScore,
      budget: tripData_.score_budget ?? DEFAULT_TRIP_SCORES.budget,
      distance: tripData_.score_distance ?? DEFAULT_TRIP_SCORES.distance,
      safety: tripData_.score_safety ?? DEFAULT_TRIP_SCORES.safety,
      comfort: tripData_.score_comfort ?? DEFAULT_TRIP_SCORES.comfort,
      rating: tripData_.score_rating ?? DEFAULT_TRIP_SCORES.rating,
    }
    return {
      ok: true,
      tripId: tripData_.id,
      scores: actualScores,
    }
  } catch (err) {
    console.error('[CholoGo DB] Unexpected error in createTrip:', err)
    return {
      ok: false,
      code: 'UNEXPECTED',
      error: supabaseErrorMessage(err),
    }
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

export async function ensureProfile(userId: string, displayName?: string) {
  const supabase = await createClient()
  const { data: existing } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle()

  if (existing) {
    return existing
  }

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      display_name: displayName ?? null,
      city: 'Dhaka',
      tier: 'Explorer',
      xp: 0,
      plans_generated: 0,
      trips_completed: 0,
      preferred_mode: 'balanced',
      monthly_budget: 2000,
    })
    .select()
    .single()

  if (error) {
    console.error('[CholoGo DB] ensureProfile failed:', error)
    return null
  }

  return data
}

/**
 * Fetch active FOMO events for suggestions.
 */
export async function getActiveFomoEvents(city: string = 'Dhaka', limit: number = 5, area?: string | null) {
  const supabase = await createClient()
  let query = supabase
    .from('fomo_events')
    .select('*')
    .eq('city', city)
    .gt('ends_at', new Date().toISOString())
    .order('ends_at', { ascending: true })
    .limit(limit)

  if (area?.trim()) {
    const safeArea = area.trim().replace(/[%_,]/g, '')
    query = query.or(`area.is.null,area.ilike.%${safeArea}%`)
  }

  const { data, error } = await query
  if (error) {
    console.error('[CholoGo DB] getActiveFomoEvents failed:', error.message)
    return []
  }
  return data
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
 * Delete a saved trip and its stops.
 */
export async function deleteTrip(userId: string, tripId: string) {
  const supabase = await createClient()

  try {
    // trip_stops.trip_id uses ON DELETE CASCADE
    const { error: tripError } = await supabase
      .from('trips')
      .delete()
      .eq('id', tripId)
      .eq('user_id', userId)

    if (tripError) {
      console.error('[CholoGo DB] Failed to delete trip:', tripError)
      return false
    }

    return true
  } catch (err) {
    console.error('[CholoGo DB] Unexpected error in deleteTrip:', err)
    return false
  }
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

const DHAKA_NOMINATIM_BBOX = '23.67,90.32,23.92,90.47'

export async function updateNullAreas(limit = 50): Promise<{ updated: number; errors: number }> {
  const supabase = await createClient()
  const { data: nullAreaPlaces } = await supabase
    .from('places')
    .select('id, name, lat, lng')
    .is('area', null)
    .limit(limit)

  if (!nullAreaPlaces?.length) return { updated: 0, errors: 0 }

  let updated = 0
  let errors = 0

  for (const place of nullAreaPlaces) {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${place.lat}&lon=${place.lng}&format=json&zoom=13&accept-language=en`
      const res = await fetch(url, {
        headers: { 'User-Agent': 'CholoGo/1.0' },
      })
      if (!res.ok) { errors++; continue }
      const data = await res.json()
      const area = data?.address?.suburb || data?.address?.district || data?.address?.neighbourhood || null
      if (area) {
        await supabase.from('places').update({ area }).eq('id', place.id)
        updated++
      }
      await new Promise((r) => setTimeout(r, 1100)) // Nominatim rate limit
    } catch {
      errors++
    }
  }

  return { updated, errors }
}

export async function seedBadges(): Promise<{ inserted: number; errors: number }> {
  const supabase = await createClient()
  let inserted = 0
  let errors = 0

  for (const badge of BADGE_DEFINITIONS) {
    const { error } = await supabase.from('badges').upsert(
      {
        slug: badge.slug,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        xp_reward: badge.xp_reward,
      },
      { onConflict: 'slug', ignoreDuplicates: false }
    )
    if (error) {
      console.error('[CholoGo DB] Failed to seed badge:', badge.slug, error.message)
      errors++
    } else {
      inserted++
    }
  }

  return { inserted, errors }
}
