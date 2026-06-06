import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(req.url)
    const area = searchParams.get('area')
    const limit = Number(searchParams.get('limit') ?? 50)

    let dbQuery = supabase.from('places').select('*').eq('city', 'Dhaka')

    if (area) {
      dbQuery = dbQuery.ilike('area', `%${area}%`)
    }

    dbQuery = dbQuery.order('avg_rating', { ascending: false }).limit(limit)

    const { data: places, error } = await dbQuery

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      count: places?.length ?? 0,
      areas: [...new Set(places?.map(p => p.area).filter(Boolean) ?? [])],
      places: places?.map(p => ({ name: p.name, area: p.area, category: p.category, rating: p.avg_rating })) ?? [],
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}