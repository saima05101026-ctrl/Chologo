#!/usr/bin/env npx tsx
/**
 * Backfill street addresses for all places in the DB via Nominatim reverse geocode.
 *
 * Prerequisites:
 *   1. Run the SQL migration to add the `address` column first (Supabase SQL editor)
 *   2. This script skips places that already have an address
 *   3. Rate-limited to 1 req/sec (Nominatim TOS)
 *
 * Usage:
 *   npx tsx scripts/backfill-addresses.ts
 */

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_SERVICE_KEY) {
  console.error('Add SUPABASE_SERVICE_ROLE_KEY to .env.local')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

let delay = 0
async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  delay += 1100
  const start = Date.now()
  await new Promise((r) => setTimeout(r, delay - (Date.now() - start)))
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`
    const response = await fetch(url, { headers: { 'User-Agent': 'CholoGo/1.0' } })
    if (!response.ok) return null
    const data = await response.json()
    if (data?.display_name) {
      const parts = data.display_name.split(', ')
      return parts.slice(0, Math.min(parts.length - 1, 4)).join(', ')
    }
    return null
  } catch {
    return null
  }
}

async function main() {
  console.log('Fetching places without addresses...')

  const { data: places, error } = await supabase
    .from('places')
    .select('id, name, lat, lng, address')
    .is('address', null)
    .not('lat', 'is', null)
    .not('lng', 'is', null)

  if (error) {
    console.error('Failed to fetch places:', error.message)
    process.exit(1)
  }

  if (!places || places.length === 0) {
    console.log('All places already have addresses!')
    return
  }

  console.log(`Geocoding ${places.length} places...`)
  let updated = 0
  let failed = 0

  for (const place of places) {
    const address = await reverseGeocode(place.lat!, place.lng!)
    if (address) {
      const { error: updateError } = await supabase
        .from('places')
        .update({ address })
        .eq('id', place.id)

      if (updateError) {
        console.error(`  FAIL ${place.name}: ${updateError.message}`)
        failed++
      } else {
        console.log(`  OK   ${place.name} → ${address}`)
        updated++
      }
    } else {
      console.warn(`  SKIP ${place.name} (no address found)`)
      failed++
    }
  }

  console.log(`\nDone! ${updated} updated, ${failed} failed/skipped`)
}

main().catch(console.error)
