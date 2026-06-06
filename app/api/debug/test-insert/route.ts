import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase.from('places').insert({
      name: 'Test Place',
      category: 'food',
      city: 'Dhaka',
      area: 'Dhanmondi',
      lat: 23.7465,
      lng: 90.3762,
      description: 'Test insert',
      cost_min: 300,
      cost_max: 800,
      avg_rating: 4.3,
      rating_count: 100,
      indoor: false,
      ac_available: true,
      open_hour: 11,
      close_hour: 23,
      safety_score: 82,
      popularity_score: 50,
      hidden_gem_score: 0,
      local_favorite: false,
    }).select()

    if (error) {
      return NextResponse.json({ success: false, error: error.message, code: error.code, details: error.details }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}