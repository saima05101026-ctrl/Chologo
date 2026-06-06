import { NextResponse } from 'next/server'
import { updateNullAreas } from '@/lib/cholo/db'

export async function GET() {
  console.log('[Backfill] Starting area backfill for null-area places...')
  const result = await updateNullAreas(300)
  console.log('[Backfill] Complete:', result)
  return NextResponse.json(result)
}
