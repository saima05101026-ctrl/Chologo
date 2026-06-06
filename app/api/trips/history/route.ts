import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/trips/history
 * Fetch the user's saved trips from Supabase.
 * Only authenticated users can access their own history.
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('[TripsAPI] Auth error:', userError)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch user's saved trips ordered by creation date (newest first)
    const { data: trips, error } = await supabase
      .from('trips')
      .select(
        `
        id,
        title,
        city,
        trip_mode,
        budget,
        group_size,
        comfort_level,
        weather_summary,
        natural_input,
        parsed_spec,
        status,
        created_at,
        updated_at,
        trip_stops (
          id,
          position,
          name,
          category,
          lat,
          lng,
          arrive_at,
          duration_minutes,
          est_cost,
          travel_mode,
          travel_minutes
        )
      `
      )
      .eq('user_id', user.id)
      .eq('status', 'saved')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[TripsAPI] Failed to fetch trips:', error)
      return NextResponse.json(
        { error: `Failed to fetch trips: ${error.message}` },
        { status: 500 }
      )
    }

    console.log('[TripsAPI] Fetched trip history for user:', user.id, 'Count:', trips?.length || 0)
    return NextResponse.json({
      success: true,
      trips: trips || [],
      count: trips?.length || 0,
    })
  } catch (err) {
    console.error('[TripsAPI] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
