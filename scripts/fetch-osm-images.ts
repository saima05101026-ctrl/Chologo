#!/usr/bin/env npx tsx

import { createClient } from '@supabase/supabase-js'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_SERVICE_KEY) {
  console.error('Add SUPABASE_SERVICE_ROLE_KEY to .env.local')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

const BBOX = { minLat: 23.70, maxLat: 23.90, minLng: 90.35, maxLng: 90.45 }

type OsmElement = {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

async function fetchAllPlaces() {
  const all: { id: string; name: string; lat: number; lng: number; cover_image: string | null; category: string; area: string | null }[] = []
  let from = 0
  while (true) {
    const { data, error } = await supabase
      .from('places')
      .select('id, name, lat, lng, cover_image, category, area')
      .range(from, from + 999)
    if (error) { console.error('DB error:', error.message); return null }
    if (!data?.length) break
    all.push(...data)
    if (data.length < 1000) break
    from += 1000
    process.stdout.write(`\rLoaded ${all.length} places...`)
  }
  console.log(`\nLoaded ${all.length} total places`)
  return all
}

async function fetchOsmWithWikidata(): Promise<Map<string, { name: string; wikidata: string; lat: number; lng: number; tags: Record<string, string> }>> {
  const bboxStr = `${BBOX.minLat},${BBOX.minLng},${BBOX.maxLat},${BBOX.maxLng}`
  const overpassQuery = `[out:json][timeout:180];(\nnode["wikidata"](bbox:${bboxStr});\nway["wikidata"](bbox:${bboxStr});\nrelation["wikidata"](bbox:${bboxStr});\n);out center tags 10000;`

  console.log('Fetching OSM elements with wikidata tags...')
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain', 'User-Agent': 'CholoGo/1.0' },
    body: overpassQuery,
  })
  if (!res.ok) throw new Error(`Overpass returned ${res.status}`)
  const data = await res.json() as { elements?: OsmElement[] }
  console.log(`Received ${data.elements?.length || 0} elements`)

  const byWikidata = new Map<string, { name: string; wikidata: string; lat: number; lng: number; tags: Record<string, string> }>()
  for (const el of data.elements || []) {
    const tags = el.tags || {}
    const wid = tags.wikidata
    const name = tags.name?.trim()
    if (!wid || !name) continue
    const lat = el.lat ?? el.center?.lat ?? null
    const lng = el.lon ?? el.center?.lon ?? null
    if (lat === null || lng === null) continue
    if (!byWikidata.has(wid)) {
      byWikidata.set(wid, { name, wikidata: wid, lat, lng, tags })
    }
  }
  console.log(`Mapped ${byWikidata.size} unique wikidata elements`)
  return byWikidata
}

async function wikidataImageUrl(wikidataId: string): Promise<string | null> {
  const url = `https://www.wikidata.org/wiki/Special:EntityData/${wikidataId}.json`
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json() as any
    const entity = data.entities?.[wikidataId]
    if (!entity) return null

    const claims = entity.claims || {}
    const imageClaim = claims.P18?.[0]?.mainsnak?.datavalue?.value
    if (imageClaim) {
      const filename = imageClaim.replace(/^File:/i, '')
      return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=600`
    }

    const commonsCat = claims.P373?.[0]?.mainsnak?.datavalue?.value
    if (commonsCat) {
      return await commonsFirstImage(commonsCat)
    }

    return null
  } catch {
    return null
  }
}

async function commonsFirstImage(category: string): Promise<string | null> {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:${encodeURIComponent(category)}&cmlimit=10&cmtype=file&format=json&origin=*`
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json() as any
    for (const m of data.query?.categorymembers || []) {
      if (/\.(jpg|jpeg|png|gif|webp)$/i.test(m.title)) {
        const filename = m.title.replace(/^(File|Image):/i, '')
        return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=600`
      }
    }
    return null
  } catch {
    return null
  }
}

/// Try Wikimedia Commons search by place name (for famous landmarks)
async function commonsSearchByName(name: string): Promise<string | null> {
  const searchTerms = [name, `Dhaka ${name}`, name.replace(/,.*$/, '')].map(s => s.trim()).filter(Boolean)
  const seen = new Set<string>()

  for (const term of searchTerms) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(term)}&srnamespace=6&srlimit=5&format=json&origin=*`
    try {
      const res = await fetch(url)
      if (!res.ok) continue
      const data = await res.json() as any
      for (const result of data.query?.search || []) {
        const title = result.title
        if (seen.has(title)) continue
        seen.add(title)
        // prefer photos (not logos, maps, icons)
        if (/\.(jpg|jpeg|png)$/i.test(title)) {
          const filename = title.replace(/^(File|Image):/i, '')
          return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=600`
        }
      }
    } catch { /* skip */ }
  }
  return null
}

function getFallbackName(place: { name: string; category: string; area: string | null }): string {
  // Remove extra descriptors to get the core name
  return place.name
    .replace(/\s*\(.*?\)/g, '')
    .replace(/\s*[-–—].*$/, '')
    .trim()
}

function nameMatchBonus(osmName: string, dbName: string): number {
  const a = osmName.toLowerCase().replace(/[^a-z0-9]/g, '')
  const b = dbName.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (a === b) return 1.0
  if (a.includes(b) || b.includes(a)) return 0.8
  // Check word overlap
  const aWords = new Set(a.split(/[^a-z0-9]+/).filter(Boolean))
  const bWords = new Set(b.split(/[^a-z0-9]+/).filter(Boolean))
  let common = 0
  for (const w of aWords) if (bWords.has(w)) common++
  const maxWords = Math.max(aWords.size, bWords.size)
  if (maxWords === 0) return 0
  return common / maxWords
}

async function main() {
  console.log('=== Fetch Real Images for Existing Places ===\n')

  const places = await fetchAllPlaces()
  if (!places) return

  const osmWikidata = await fetchOsmWithWikidata()

  // Build name->wikidata map for fuzzy matching
  const osmByName = new Map<string, { name: string; wikidata: string; lat: number; lng: number }>()
  for (const [wid, entry] of osmWikidata) {
    const key = entry.name.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (!osmByName.has(key) || entry.name.length > osmByName.get(key)!.name.length) {
      osmByName.set(key, entry)
    }
  }

  let osmMatches = 0
  let commonsMatches = 0
  let skipped = 0
  let notFound = 0

  const IMAGE_CATEGORIES = new Set(['heritage', 'culture', 'park', 'viewpoint', 'art', 'adventure'])

  for (let i = 0; i < places.length; i++) {
    const place = places[i]

    // Skip categories that never have Wikimedia photos (restaurants, cafes, shops, etc.)
    if (!IMAGE_CATEGORIES.has(place.category)) {
      skipped++
      continue
    }

    // Skip if already has a non-fallback image
    if (place.cover_image && !place.cover_image.includes('unsplash.com')) {
      skipped++
      continue
    }

    process.stdout.write(`\r[${i + 1}/${places.length}] ${place.name.slice(0, 40).padEnd(40)} `)

    let imgUrl: string | null = null
    let matchMethod = ''

    // Strategy 1: Match by close coordinate proximity + strong name match
    // Tight window (0.002° ~200m) to avoid giving wrong landmark photos to nearby shops.
    for (const [wid, entry] of osmWikidata) {
      const latDiff = Math.abs(place.lat - entry.lat)
      const lngDiff = Math.abs(place.lng - entry.lng)
      if (latDiff > 0.002 || lngDiff > 0.002) continue
      const score = nameMatchBonus(entry.name, place.name)
      if (score >= 0.85) {
        imgUrl = await wikidataImageUrl(wid)
        if (imgUrl) { matchMethod = 'osm-coord'; break }
      }
    }

    // Strategy 2: Exact name match (no coordinate check — for well-known landmarks)
    if (!imgUrl) {
      let bestScore = 0
      let bestWid = ''
      for (const [key, entry] of osmByName) {
        const score = nameMatchBonus(entry.name, place.name)
        if (score > bestScore) { bestScore = score; bestWid = entry.wikidata }
      }
      // Only accept near-exact name matches, and only for heritage/culture categories
      if (bestScore >= 0.9 && ['heritage', 'culture', 'park', 'viewpoint', 'art'].includes(place.category)) {
        imgUrl = await wikidataImageUrl(bestWid)
        if (imgUrl) matchMethod = 'osm-name'
      }
    }

    // Strategy 3: Wikimedia Commons search by place name (heritage/culture only)
    if (!imgUrl && (place.category === 'heritage' || place.category === 'culture' || place.category === 'viewpoint' || place.category === 'park')) {
      const name = getFallbackName(place)
      if (name.length > 3) {
        imgUrl = await commonsSearchByName(name)
        if (imgUrl) matchMethod = 'commons'
      }
    }

    if (imgUrl) {
      const { error } = await supabase
        .from('places')
        .update({ cover_image: imgUrl })
        .eq('id', place.id)
      if (!error) {
        if (matchMethod === 'commons') commonsMatches++
        else osmMatches++
        console.log(` OK (${matchMethod})`)
      } else {
        console.log(` DB error: ${error.message}`)
        notFound++
      }
    } else {
      notFound++
    }

    // Rate limit: 3 req/s for Wikidata, ~5/s for Commons
    await new Promise(r => setTimeout(r, 350))
  }

  console.log(`\n\n=== Complete ===`)
  console.log(`Matched via OSM wikidata: ${osmMatches}`)
  console.log(`Matched via Commons search: ${commonsMatches}`)
  console.log(`Skipped (already have image): ${skipped}`)
  console.log(`No image found: ${notFound}`)
}

main().catch(console.error)
