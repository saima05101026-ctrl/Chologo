import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { parseNaturalLanguage } from '@/lib/cholo/nlp'
import { getWeather, identifyRainySites, isHeavyRain } from '@/lib/cholo/weather'
import { pickTravelMode, estimateTravel, trafficForHour, dhakaCurrentHour } from '@/lib/cholo/traffic'
import { getRouteLegs } from '@/lib/cholo/maps'
import {
  scorePlace,
  WEIGHTS,
  budgetAllocation,
  optimizeRoute,
  haversineKm,
  aggregateScores,
  filterByCategories,
  type ScoredPlace,
} from '@/lib/cholo/scoring'
import type { DBPlace, PlaceCategory, ScoreFactors, TripMode, TravelMode } from '@/lib/cholo/types'
import { z } from 'zod'
import { generateObject } from 'ai'
import { openRouterModel, OPENROUTER_MODEL } from '@/lib/cholo/ai-config'
import {
  getProfile,
  getActiveFomoEvents,
} from '@/lib/cholo/db'
import { getRelevantFomoEvents } from '@/lib/cholo/fomo-ingestion'
import { discoverCandidatePlaces } from '@/lib/cholo/place-providers'
import { FALLBACK_DHAKA_PLACES } from '@/lib/cholo/fallback-places'

const DHAKA_AREAS = [
  'Dhanmondi', 'Gulshan', 'Banani', 'Uttara', 'Mirpur', 'Mohammadpur',
  'Old Dhaka', 'Lalbagh', 'Wari', 'Farmgate', 'Tejgaon', 'Bashundhara',
  'Baridhara', 'Motijheel', 'Shahbagh', 'Ramna', 'Hatirjheel', 'Badda',
]

const DHAKA_AREA_COORDS: Record<string, { lat: number; lng: number }> = {
  Dhanmondi: { lat: 23.7465, lng: 90.3762 },
  Gulshan: { lat: 23.7925, lng: 90.4078 },
  Banani: { lat: 23.7935, lng: 90.4048 },
  Uttara: { lat: 23.8755, lng: 90.3985 },
  Mirpur: { lat: 23.8223, lng: 90.3654 },
  Mohammadpur: { lat: 23.7655, lng: 90.3585 },
  'Old Dhaka': { lat: 23.7104, lng: 90.4074 },
  Lalbagh: { lat: 23.719, lng: 90.3882 },
  Wari: { lat: 23.7245, lng: 90.4185 },
  Farmgate: { lat: 23.7588, lng: 90.3901 },
  Tejgaon: { lat: 23.7662, lng: 90.4028 },
  Bashundhara: { lat: 23.8135, lng: 90.4285 },
  Baridhara: { lat: 23.8045, lng: 90.4155 },
  Motijheel: { lat: 23.7305, lng: 90.4255 },
  Shahbagh: { lat: 23.738, lng: 90.3925 },
  Ramna: { lat: 23.7335, lng: 90.4015 },
  Hatirjheel: { lat: 23.7698, lng: 90.4251 },
  Badda: { lat: 23.7805, lng: 90.4255 },
}

function mapWizardCategories(categories: string[] | undefined): string[] {
  if (!categories?.length) return ['food', 'culture']
  return categories.map((c) => (c === 'nature' ? 'park' : c))
}

function normalizePlaceCategories(categories: string[] | undefined): PlaceCategory[] {
  const allowed = new Set<PlaceCategory>([
    'food', 'heritage', 'cafe', 'art', 'shopping', 'park',
    'nightlife', 'adventure', 'culture', 'market', 'viewpoint',
  ])
  const normalized = (categories ?? [])
    .map((category) => (category === 'nature' ? 'park' : category))
    .filter((category): category is PlaceCategory => allowed.has(category as PlaceCategory))
  return normalized.length > 0 ? normalized : ['food', 'culture']
}

function resolveAreaCoords(location: string | undefined, city: string): { lat: number; lng: number } | null {
  const query = (location || city).trim()
  if (!query) return null
  for (const area of DHAKA_AREAS) {
    if (query.toLowerCase().includes(area.toLowerCase())) {
      return DHAKA_AREA_COORDS[area] ?? null
    }
  }
  return null
}

const OUTDOOR_CATEGORIES = new Set(['park', 'viewpoint', 'adventure', 'nature'])

type PipelineError = {
  success: false
  code: 'PARSE_FAILED' | 'DISCOVERY_FAILED' | 'NO_PLACES' | 'PIPELINE_ERROR'
  error: string
  stage: string
}

function errorResponse(payload: PipelineError, status: number) {
  return NextResponse.json(payload, { status })
}

function mapComfort(level: string | undefined): 'low' | 'mixed' | 'high' {
  const normalized = (level || 'mixed').toLowerCase()
  if (normalized === 'budget' || normalized === 'standard' || normalized === 'low') return 'low'
  if (normalized === 'comfort' || normalized === 'luxury' || normalized === 'premium' || normalized === 'high') return 'high'
  return 'mixed'
}

function extractParsedLocation(naturalInput: string | undefined, city: string): string {
  if (!naturalInput?.trim()) return city
  for (const area of DHAKA_AREAS) {
    if (naturalInput.toLowerCase().includes(area.toLowerCase())) return area
  }
  const inMatch = naturalInput.match(/\b(?:in|near|around|at)\s+([A-Za-z\s]+?)(?:\s+for|\s+with|,|\.|$)/i)
  if (inMatch?.[1]?.trim()) return inMatch[1].trim()
  return naturalInput.trim().slice(0, 60) || city
}

function normalizeAiSpot(
  spot: {
    id: string
    name: string
    category: string
    lat: number
    lng: number
    cost_min: number
    cost_max?: number
    indoor?: boolean
    avg_rating?: number
    description?: string
  },
  city: string,
  area: string
): DBPlace {
  const costMin = spot.cost_min ?? 0
  return {
    id: spot.id,
    name: spot.name,
    category: spot.category as PlaceCategory,
    city,
    area,
    address: null,
    lat: spot.lat,
    lng: spot.lng,
    description: spot.description ?? null,
    cover_image: null,
    cost_min: costMin,
    cost_max: spot.cost_max ?? Math.round(costMin * 1.5),
    avg_rating: spot.avg_rating ?? 4.0,
    rating_count: 10,
    indoor: spot.indoor ?? false,
    ac_available: spot.indoor ?? false,
    open_hour: 9,
    close_hour: 22,
    safety_score: 75,
  }
}

function applyRainSubstitutions(
  places: DBPlace[],
  rainyAlternatives: DBPlace[]
): DBPlace[] {
  if (rainyAlternatives.length === 0) return places

  const usedIds = new Set<string>()
  let altIdx = 0

  const pickReplacement = (original: DBPlace): DBPlace | null => {
    const sameCategory = rainyAlternatives.find(
      (a) => a.category === original.category && !usedIds.has(a.id)
    )
    if (sameCategory) {
      usedIds.add(sameCategory.id)
      return sameCategory
    }
    while (altIdx < rainyAlternatives.length) {
      const alt = rainyAlternatives[altIdx++]
      if (!usedIds.has(alt.id)) {
        usedIds.add(alt.id)
        return alt
      }
    }
    return null
  }

  return places.map((place) => {
    const isOutdoor =
      !place.indoor &&
      (OUTDOOR_CATEGORIES.has(place.category) || place.category === 'park')
    if (!isOutdoor) return place
    return pickReplacement(place) ?? place
  })
}

type ScoredPlaceRow = DBPlace & {
  matchScore: number
  scoreBudget: number
  scoreDistance: number
  scoreSafety: number
  scoreComfort: number
  scoreRating: number
}

function scorePlaces(
  places: DBPlace[],
  categories: string[],
  tripMode: TripMode,
  scoreCtx: Parameters<typeof scorePlace>[1]
): ScoredPlaceRow[] {
  return filterByCategories(places, categories as PlaceCategory[])
    .map((place) => {
      const { match, factors } = scorePlace(place, scoreCtx, WEIGHTS[tripMode])
      return {
        ...place,
        matchScore: match,
        scoreBudget: factors.budget,
        scoreDistance: factors.distance,
        scoreSafety: factors.safety,
        scoreComfort: factors.comfort,
        scoreRating: factors.rating,
      }
    })
    .sort((a, b) => b.matchScore - a.matchScore)
}

const AiDiscoverySchema = z.object({
  estimatedCenterLat: z.number(),
  estimatedCenterLng: z.number(),
  spots: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      category: z.enum([
        'food', 'heritage', 'cafe', 'art', 'shopping', 'park',
        'nightlife', 'adventure', 'culture', 'market', 'viewpoint',
      ]),
      lat: z.number(),
      lng: z.number(),
      cost_min: z.number(),
      cost_max: z.number().optional(),
      indoor: z.boolean().optional(),
      avg_rating: z.number().optional(),
      description: z.string().optional(),
    })
  ),
})

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    let userId = '00000000-0000-0000-0000-000000000000'

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) userId = user.id
    } catch {
      console.log('[CholoGo] Running in guest/local dev mode.')
    }

    const body = await req.json()
    const {
      naturalInput,
      budget,
      groupSize,
      comfortLevel,
      tripMode,
      lat,
      lng,
      city = 'Dhaka',
      categories,
      duration,
      timeOfDay,
      location,
    } = body

    const normalizedGroupSize =
      groupSize === 'solo' ? 1
      : groupSize === 'couple' ? 2
      : groupSize === 'small' ? 4
      : groupSize === 'large' ? 6
      : groupSize === 'family' ? 4
      : groupSize === 'friends' ? 4
      : Number(groupSize) || 1

    console.log('[CholoGo] Parsing dynamic request for:', naturalInput)

    let profile = null
    try { profile = await getProfile(userId) } catch { /* guest */ }

    let tripSpec
    if (naturalInput) {
      try {
        tripSpec = await parseNaturalLanguage(naturalInput, {
          userBudget: budget || profile?.monthly_budget,
          preferredMode: tripMode || profile?.preferred_mode,
          groupSize: normalizedGroupSize,
        })
      } catch (parseErr) {
        const message = parseErr instanceof Error ? parseErr.message : 'Failed to parse natural language input'
        return errorResponse(
          { success: false, code: 'PARSE_FAILED', error: message, stage: 'parse' },
          422
        )
      }
    } else {
      tripSpec = {
        budget: budget || 2000,
        groupSize: normalizedGroupSize,
        comfortLevel: comfortLevel || 'mixed',
        categories: mapWizardCategories(categories),
        duration: (duration || '4-6') as '1-2' | '2-4' | '4-6' | '6-8',
        timeOfDay: (timeOfDay || 'any') as 'morning' | 'afternoon' | 'evening' | 'any',
      }
    }

    if (comfortLevel && !naturalInput) {
      tripSpec = { ...tripSpec, comfortLevel: comfortLevel as typeof tripSpec.comfortLevel }
    }

    const parsedLocation = extractParsedLocation(location || naturalInput, city)
    const resolvedTripMode = (tripMode || profile?.preferred_mode || 'balanced') as TripMode
    const comfortPref = mapComfort(tripSpec.comfortLevel || comfortLevel)
    const preferredCategories = normalizePlaceCategories(tripSpec.categories)

    const areaCoords = resolveAreaCoords(location, parsedLocation)
    let centerLat = areaCoords?.lat ?? lat ?? 23.7631
    let centerLng = areaCoords?.lng ?? lng ?? 90.3826

    let allPlaces = await discoverCandidatePlaces({
      city,
      area: parsedLocation,
      categories: preferredCategories,
      center: { lat: centerLat, lng: centerLng },
      radiusKm: 7,
      limit: 120,
    })

    if (parsedLocation) {
      const areaLower = parsedLocation.toLowerCase()
      const inArea = allPlaces.filter((p) => p.area?.toLowerCase().includes(areaLower))
      const outOfArea = allPlaces.filter((p) => !p.area?.toLowerCase().includes(areaLower))
      allPlaces = [...inArea, ...outOfArea]
    }

    if (allPlaces.length === 0) {
      console.log('[CholoGo] No DB places — using bundled Dhaka fallback POIs')
      allPlaces = [...FALLBACK_DHAKA_PLACES]
    }

    if (allPlaces.length === 0) {
      console.log(`[CholoGo] Attempting AI generation for location: "${parsedLocation}"...`)
      try {
        const { object: aiDiscoveredData } = await generateObject({
          model: openRouterModel({ maxTokens: 2048 }),
          schema: AiDiscoverySchema,
          prompt: `Location: "${parsedLocation}" in ${city}, Bangladesh.
Return geographic center AND 8-12 real venues within/near this area only.

PRIORITIZE Hidden Gems over mainstream tourist landmarks:
- Lesser-known cultural spots, local cafes, riverside viewpoints, neighborhood markets
- AVOID defaulting to Banani/Gulshan/Lalbagh unless the user requested them
- Prefer spots locals frequent over TripAdvisor top-10

Each spot must include: id, name, category, lat, lng, cost_min, cost_max, indoor (bool), avg_rating, description.`,
        })

        centerLat = aiDiscoveredData.estimatedCenterLat
        centerLng = aiDiscoveredData.estimatedCenterLng
        allPlaces = aiDiscoveredData.spots.map((s) =>
          normalizeAiSpot(s, city, parsedLocation)
        )
        console.log(`[CholoGo] AI generation successful for ${parsedLocation}`)
      } catch (aiError) {
        const message = aiError instanceof Error ? aiError.message : 'AI place discovery failed'
        console.warn('[CholoGo] Gemini discovery failed:', message)
        return errorResponse(
          { success: false, code: 'DISCOVERY_FAILED', error: message, stage: 'discovery' },
          503
        )
      }
    }

    if (allPlaces.length === 0) {
      return errorResponse(
        { success: false, code: 'NO_PLACES', error: 'No places found for this location', stage: 'discovery' },
        503
      )
    }

    const hoursAvailable = parseInt(tripSpec.duration.split('-')[1], 10) || 6
    const startHour = tripSpec.timeOfDay === 'evening' ? 16
      : tripSpec.timeOfDay === 'afternoon' ? 12
      : tripSpec.timeOfDay === 'morning' ? 9
      : dhakaCurrentHour()
    const weather = await getWeather(centerLat, centerLng)
    const weatherWet = isHeavyRain(weather, startHour, hoursAvailable)

    if (weatherWet) {
      const rainyAlternatives = identifyRainySites(allPlaces)
      allPlaces = applyRainSubstitutions(allPlaces, rainyAlternatives)
    }

    const allocation = budgetAllocation(tripSpec.budget, tripSpec.duration, tripSpec.groupSize)
    const budgetPerStopValue = allocation.perStop

    const scoreCtx = {
      start: { lat: centerLat, lng: centerLng },
      perStopBudget: budgetPerStopValue,
      weather,
      hourOfDay: startHour,
      comfortPref,
      requestedArea: parsedLocation,
    }

    const scoredPlaces = scorePlaces(
      allPlaces,
      preferredCategories,
      resolvedTripMode,
      scoreCtx
    )

    const planMeta = {
      duration: `${tripSpec.duration} hours`,
      budget: tripSpec.budget,
      groupSize: tripSpec.groupSize,
      start_lat: centerLat,
      start_lng: centerLng,
      weather_summary: `${weather.temperature_c}°C, ${weather.precipitation_probability}% rain`,
    }

    const scoreByVariant: Record<TripMode, ScoredPlaceRow[]> = {
      balanced: scoredPlaces,
      budget: [...scoredPlaces].sort(
        (a, b) => (a.cost_min || 0) - (b.cost_min || 0) || b.matchScore - a.matchScore
      ),
      comfort: [...scoredPlaces].sort((a, b) => {
        const aComfort = (a.avg_rating || 0) + (a.indoor ? 2 : 0) + (a.ac_available ? 1 : 0)
        const bComfort = (b.avg_rating || 0) + (b.indoor ? 2 : 0) + (b.ac_available ? 1 : 0)
        return bComfort - aComfort || b.matchScore - a.matchScore
      }),
    }

    // ── FOMO events (fetched before buildOption so optimizer can use area data) ──
    let fomoEvents: unknown[] = []
    try {
      const dbEvents = await getActiveFomoEvents(city, 4, parsedLocation)
      fomoEvents = dbEvents.length > 0 ? dbEvents : getRelevantFomoEvents(parsedLocation, tripSpec.categories?.join(','), 4)
    } catch {
      fomoEvents = getRelevantFomoEvents(parsedLocation, tripSpec.categories?.join(','), 4)
    }
    const fomoAreas = new Set<string>()
    for (const evt of fomoEvents as any[]) {
      if (evt.area) fomoAreas.add((evt.area as string).toLowerCase())
    }

    const buildOption = async (variant: TripMode, idx: number) => {
      const variantPlaces = scoreByVariant[variant].slice(0, 35)
      const maxCategoryShare = variant === 'budget' ? 0.5 : variant === 'comfort' ? 0.4 : 0.35
      const routed = optimizeRoute(variantPlaces as ScoredPlace[], {
        startLat: centerLat,
        startLng: centerLng,
        hoursAvailable,
        budgetPerStop: budgetPerStopValue,
        maxCategoryShare,
        fomoAreas,
      })

      const rotatedStops: ScoredPlaceRow[] = variant === 'comfort'
        ? [...(routed.stops as ScoredPlaceRow[]).slice(2), ...(routed.stops as ScoredPlaceRow[]).slice(0, 2)]
        : (routed.stops as ScoredPlaceRow[])

      const budgetPriority = WEIGHTS[variant].w_budget
      let cumulativeMinutes = 0
      let prevPoint = { lat: centerLat, lng: centerLng }

      const firstStopCover = rotatedStops[0]?.cover_image
      const variantFallback: Record<string, string> = {
        budget: 'https://images.unsplash.com/photo-1514996937319-344454492b37?w=600&h=400&fit=crop',
        comfort: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600&h=400&fit=crop',
      }
      const coverImage = firstStopCover || variantFallback[variant] || 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=600&h=400&fit=crop'

      const waypoints = [{ lat: centerLat, lng: centerLng }, ...rotatedStops.map((s) => ({ lat: s.lat, lng: s.lng }))]
      const drivingLegs = await getRouteLegs(waypoints, 'driving')

      const stopsWithTraffic = []
      for (let stopIndex = 0; stopIndex < rotatedStops.length; stopIndex += 1) {
        const stop = rotatedStops[stopIndex]
        const km = haversineKm(prevPoint, { lat: stop.lat, lng: stop.lng })
        const legHour = startHour + cumulativeMinutes / 60
        const mode: TravelMode = pickTravelMode(km, comfortPref, budgetPriority, weatherWet)
        const traffic = trafficForHour(Math.floor(legHour) % 24)

        let travelMinutes: number
        let travelDistance: number
        let travelSource: 'openrouteservice' | 'heuristic'

        if (drivingLegs && mode !== 'walking' && mode !== 'rickshaw' && mode !== 'metro') {
          const leg = drivingLegs[stopIndex]
          if (leg) {
            travelMinutes = Math.max(1, Math.round(leg.duration * traffic.multiplier))
            travelDistance = Math.round(leg.distance / 1000 * 100) / 100
            travelSource = 'openrouteservice'
          } else {
            const heur = estimateTravel(km, mode, Math.floor(legHour) % 24)
            travelMinutes = heur.minutes
            travelDistance = km
            travelSource = 'heuristic'
          }
        } else {
          const heur = estimateTravel(km, mode, Math.floor(legHour) % 24)
          travelMinutes = heur.minutes
          travelDistance = km
          travelSource = 'heuristic'
        }

        cumulativeMinutes += travelMinutes + 60
        prevPoint = { lat: stop.lat, lng: stop.lng }

        const arriveHour = startHour + Math.floor((stopIndex * hoursAvailable) / Math.max(rotatedStops.length, 1))
        const travelCost = mode === 'walking' ? 0 : Math.round(30 + 25 * km)

        stopsWithTraffic.push({
          ...stop,
          arrive_at: `${arriveHour}:00`,
          duration_minutes: 60,
          est_cost: stop.cost_min || 0,
          travel_mode: mode,
          travel_minutes: travelMinutes,
          transport: {
            mode,
            label: `${mode} • ${travelMinutes} min`,
            duration: travelMinutes,
            distanceKm: travelDistance,
            cost: travelCost,
            trafficLevel: traffic.level,
            trafficReason: traffic.reason,
            source: travelSource,
          },
        })
      }

      return {
        ...routed,
        id: `trip_${Date.now()}_${idx}`,
        title:
          variant === 'balanced'
            ? `✨ ${parsedLocation} Explorer`
            : variant === 'budget'
            ? `Budget-Friendly ${parsedLocation}`
            : `Comfort First ${parsedLocation}`,
        description:
          variant === 'balanced'
            ? 'A balanced itinerary optimized across budget, distance, and comfort.'
            : variant === 'budget'
            ? 'Lower-cost local spots chosen to keep your day light on budget.'
            : 'A more relaxed route with comfort and premium transitions prioritized.',
        variant,
        cover_image: coverImage,
        ...planMeta,
        stops: stopsWithTraffic,
      }
    }

    const tripOptions = await Promise.all([
      buildOption('balanced', 1),
      buildOption('budget', 2),
      buildOption('comfort', 3),
    ])

    const factorRows: ScoreFactors[] = scoredPlaces.map((p) => ({
      budget: p.scoreBudget,
      distance: p.scoreDistance,
      safety: p.scoreSafety,
      comfort: p.scoreComfort,
      rating: p.scoreRating,
    }))
    const aggregatedScores = aggregateScores(factorRows)

    const isGuest = userId === '00000000-0000-0000-0000-000000000000'

    const stopCount = tripOptions[0].stops.length
    const catCounts: Record<string, number> = {}
    for (const s of tripOptions[0].stops) {
      const cat = (s as any).category || 'exploration'
      catCounts[cat] = (catCounts[cat] || 0) + 1
    }
    const dominantCat = Object.entries(catCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || 'exploration'
    const assistantNarrative = `Discover ${tripOptions[0].title || 'Dhaka'} with ${stopCount} hand-picked stops matching your preferences. From ${dominantCat} to local experiences, this route balances budget, comfort, and adventure for an unforgettable day out.`

    console.log('[CholoGo] Returning generated itinerary (preview only, not saved)')

    return NextResponse.json({
      success: true,
      tripId: tripOptions[0].id,
      trip: tripOptions[0],
      tripOptions,
      guest: isGuest,
      scores: aggregatedScores,
      weather,
      fomoEvents,
      assistantNarrative,
      parsedLocation,
    })
  } catch (error) {
    console.error('[CholoGo] Fatal Breakdown in Core Generation Pipeline:', error)
    const message = error instanceof Error ? error.message : 'Failed to compute a dynamic trip'
    return errorResponse(
      { success: false, code: 'PIPELINE_ERROR', error: message, stage: 'pipeline' },
      500
    )
  }
}
