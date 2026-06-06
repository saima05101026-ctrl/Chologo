import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const area = searchParams.get('area')
    const query = searchParams.get('q')
    const limit = Math.min(Number(searchParams.get('limit') ?? 50), 100)

    let dbQuery = supabase.from('places').select('*').eq('city', 'Dhaka')

    if (category && category !== 'all') {
      dbQuery = dbQuery.eq('category', category)
    }

    if (area) {
      dbQuery = dbQuery.ilike('area', `%${area}%`)
    }

    if (query) {
      dbQuery = dbQuery.or(
        `name.ilike.%${query}%,area.ilike.%${query}%,description.ilike.%${query}%`
      )
    }

    dbQuery = dbQuery.order('avg_rating', { ascending: false }).limit(limit)

    const { data: places, error } = await dbQuery

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      places: places ?? [],
      count: places?.length ?? 0,
    })
  } catch (error) {
    console.error('[CholoGo Places API] Error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to fetch places' },
      { status: 500 }
    )
  }
}
