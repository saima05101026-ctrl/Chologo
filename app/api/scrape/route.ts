import { NextRequest, NextResponse } from 'next/server'
import { scrapeAndStorePlaces, type ScrapedPlace } from '@/lib/services/data-scraper'

const PLACES_API_KEY = process.env.SCRAPE_API_KEY

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get('x-api-key')
    if (PLACES_API_KEY && apiKey !== PLACES_API_KEY) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const places: ScrapedPlace[] = body.places

    if (!places || !Array.isArray(places) || places.length === 0) {
      return NextResponse.json({ error: 'No places provided' }, { status: 400 })
    }

    const result = await scrapeAndStorePlaces(places)

    return NextResponse.json({
      success: true,
      inserted: result.inserted,
      skipped: result.skipped,
    })
  } catch (error) {
    console.error('[CholoGo Scraper] Error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Scrape failed' },
      { status: 500 }
    )
  }
}
