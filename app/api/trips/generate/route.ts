import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { parseNaturalLanguage } from '@/lib/cholo/nlp'
import { getWeather, identifyRainySites } from '@/lib/cholo/weather'
import { calculateTraffic } from '@/lib/cholo/traffic'
import { scoreTrip, optimizeRoute } from '@/lib/cholo/scoring'
import {
  getPlacesByCategory,
  getPlacesNearby,
  createTrip,
  getProfile,
  getActiveFomoEvents,
} from '@/lib/cholo/db'

/**
 * POST /api/trips/generate
 * Main trip generation endpoint.
 * Receives user input → NLP parse → Places search → Scoring → Route optimization → DB save
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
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
    } = body

    console.log('[v0] Trip generation started:', { naturalInput, budget, tripMode })

    // 1. Parse natural language input
    const profile = await getProfile(user.id)
    const tripSpec = naturalInput
      ? await parseNaturalLanguage(naturalInput, {
          userBudget: budget || profile?.monthly_budget,
          preferredMode: tripMode || profile?.preferred_mode,
          groupSize: groupSize || 1,
        })
      : {
          budget: budget || 2000,
          groupSize: groupSize || 1,
          comfortLevel: comfortLevel || 'mixed',
          categories: ['food', 'heritage'],
          duration: '4-6',
          timeOfDay: 'any',
        }

    // 2. Get weather and identify indoor alternatives
    const weather = await getWeather(lat || 23.7631, lng || 90.3826)
    const rainyPlaces = weather.precipProb > 40 ? await identifyRainySites(city) : []

    // 3. Fetch candidate places
    const places = await getPlacesByCategory(tripSpec.categories, city)
    const nearbyPlaces = await getPlacesNearby(lat || 23.7631, lng || 90.3826, 8, 40)

    // 4. Merge and filter
    const allPlaces = [...new Map([...places, ...nearbyPlaces].map((p) => [p.id, p])).values()]

    // 5. Calculate traffic & score each place
    const traffic = await calculateTraffic(
      { lat: lat || 23.7631, lng: lng || 90.3826 },
      allPlaces.slice(0, 15)
    )

    const scoredPlaces = allPlaces.map((place) => ({
      ...place,
      ...scoreTrip(place, {
        tripMode: tripMode as 'budget' | 'balanced' | 'comfort',
        weather,
        userBudget: tripSpec.budget,
        groupSize: tripSpec.groupSize,
        rainyReplacements: rainyPlaces,
      }),
    }))

    // 6. Optimize route
    const routedTrip = optimizeRoute(scoredPlaces.slice(0, 10), {
      startLat: lat || 23.7631,
      startLng: lng || 90.3826,
      hoursAvailable: parseInt(tripSpec.duration.split('-')[1]),
      budgetPerStop: tripSpec.budget / (tripSpec.duration === '1-2' ? 2 : 5),
    })

    // 7. Check FOMO events to inject
    const fomoEvents = await getActiveFomoEvents(city, 2)

    // 8. Save to database
    const result = await createTrip(
      user.id,
      {
        title: `${tripMode === 'budget' ? '💰' : tripMode === 'comfort' ? '✨' : '⚡'} ${city} Adventure`,
        city,
        tripMode: tripMode as 'budget' | 'balanced' | 'comfort',
        budget: tripSpec.budget,
        groupSize: tripSpec.groupSize,
        comfortLevel: tripSpec.comfortLevel,
        startLat: lat || 23.7631,
        startLng: lng || 90.3826,
        weatherSummary: `${weather.temp}°C, ${weather.precipProb}% rain, ${weather.windSpeed} km/h`,
        naturalInput,
        parsedSpec: tripSpec,
        scheduledFor: new Date(),
      },
      routedTrip.stops.map((stop, idx) => ({
        placeId: stop.id,
        name: stop.name,
        category: stop.category,
        lat: stop.lat,
        lng: stop.lng,
        arriveAt: `${9 + Math.floor((idx * hoursAvailable) / routedTrip.stops.length)}:00`,
        durationMinutes: 60,
        estCost: stop.cost_min || 0,
        travelMode: traffic.get(idx)?.mode || 'walking',
        travelMinutes: traffic.get(idx)?.duration || 15,
      }))
    )

    console.log('[v0] Trip generated:', result?.tripId)

    return NextResponse.json({
      success: true,
      tripId: result?.tripId,
      scores: result?.scores,
      weather,
      fomoEvents,
    })
  } catch (error) {
    console.error('[v0] Trip generation error:', error)
    return NextResponse.json(
      { error: 'Trip generation failed' },
      { status: 500 }
    )
  }
}

declare const hoursAvailable: number
