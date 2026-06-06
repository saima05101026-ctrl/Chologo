import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { deleteTrip } from '@/lib/cholo/db'

/**
 * GET /api/trips/[id]
 * Fetch a single saved trip with its stops.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: tripId } = await params

    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .eq('user_id', user.id)
      .single()

    if (tripError || !trip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 })
    }

    const { data: stops } = await supabase
      .from('trip_stops')
      .select('*')
      .eq('trip_id', tripId)
      .order('position', { ascending: true })

    return NextResponse.json({ success: true, trip, stops: stops ?? [] })
  } catch (err) {
    console.error('[TripsAPI] Unexpected get error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * DELETE /api/trips/[id]
 * Delete a saved trip and all its stops.
 * Users may only delete their own trips (enforced by userId check + RLS).
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('[TripsAPI] Auth error on delete:', userError)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: tripId } = await params

    if (!tripId) {
      return NextResponse.json(
        { error: 'Missing trip ID' },
        { status: 400 }
      )
    }

    // Verify the trip belongs to this user before deleting
    const { data: existingTrip, error: fetchError } = await supabase
      .from('trips')
      .select('id, user_id')
      .eq('id', tripId)
      .maybeSingle()

    if (fetchError || !existingTrip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 })
    }

    if (existingTrip.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const deleted = await deleteTrip(user.id, tripId)

    if (!deleted) {
      return NextResponse.json(
        { error: 'Failed to delete trip' },
        { status: 500 }
      )
    }

    console.log('[TripsAPI] Trip deleted:', tripId)
    return NextResponse.json({ success: true, tripId })
  } catch (err) {
    console.error('[TripsAPI] Unexpected delete error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
