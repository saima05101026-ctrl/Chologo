import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createTrip } from '@/lib/cholo/db'

/**
 * POST /api/trips/save
 * Save a generated trip to the database.
 * Only authenticated users can save trips.
 * Guests must generate trips but cannot save them permanently.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('[TripsAPI] Auth error:', userError)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      title,
      city,
      tripMode,
      budget,
      groupSize,
      comfortLevel,
      startLat,
      startLng,
      weatherSummary,
      naturalInput,
      parsedSpec,
      scores,
      stops,
    } = body

    if (!title || !city || !tripMode || !stops || !Array.isArray(stops)) {
      return NextResponse.json(
        { error: 'Missing required fields: title, city, tripMode, stops' },
        { status: 400 }
      )
    }

    const result = await createTrip(
      user.id,
      {
        title,
        city,
        tripMode: tripMode as 'budget' | 'balanced' | 'comfort',
        budget,
        groupSize,
        comfortLevel,
        startLat,
        startLng,
        weatherSummary,
        naturalInput,
        parsedSpec,
        scores,
        scheduledFor: new Date(),
      },
      stops.map((stop: any) => ({
        placeId: stop.placeId,
        name: stop.name,
        category: stop.category,
        lat: stop.lat,
        lng: stop.lng,
        arriveAt: stop.arriveAt,
        durationMinutes: stop.durationMinutes,
        estCost: stop.estCost,
        travelMode: stop.travelMode,
        travelMinutes: stop.travelMinutes,
        notes: stop.notes,
      }))
    )

    if (!result.ok) {
      console.error('[TripsAPI] createTrip failed:', result.code, result.error)
      const isDev = process.env.NODE_ENV === 'development'
      return NextResponse.json(
        {
          success: false,
          error: isDev ? result.error : 'Failed to save trip. Please try again.',
          code: result.code,
          ...(result.tripId ? { tripId: result.tripId } : {}),
        },
        { status: result.code === 'ROLLBACK_FAILED' ? 507 : 500 }
      )
    }

    if (result.alreadySaved) {
      console.log('[TripsAPI] Trip already saved, returning existing:', result.tripId)
      return NextResponse.json({
        success: true,
        alreadySaved: true,
        tripId: result.tripId,
        scores: result.scores,
      })
    }

    console.log('[TripsAPI] Trip saved successfully:', result.tripId)
    return NextResponse.json({
      success: true,
      tripId: result.tripId,
      scores: result.scores,
    })
  } catch (err) {
    console.error('[TripsAPI] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
