#!/usr/bin/env npx tsx
/**
 * import-places-from-osm.ts
 *
 * One-time OSM import script for Dhaka places.
 * Queries Overpass API for all 11 categories within Dhaka bounding box,
 * dedupes against existing places in Supabase, and inserts new ones.
 *
 * Usage:
 *   npx tsx scripts/import-places-from-osm.ts
 */

import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'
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

const CATEGORIES = ['food', 'cafe', 'heritage', 'art', 'shopping', 'park', 'nightlife', 'adventure', 'culture', 'market', 'viewpoint'] as const

type PlaceCategory = typeof CATEGORIES[number]

const BBOX = { minLat: 23.70, maxLat: 23.90, minLng: 90.35, maxLng: 90.45 }

const DHAKA_AREAS = [
  'Dhanmondi', 'Gulshan', 'Banani', 'Uttara', 'Mirpur', 'Mohammadpur',
  'Old Dhaka', 'Lalbagh', 'Wari', 'Farmgate', 'Tejgaon', 'Bashundhara',
  'Baridhara', 'Motijheel', 'Shahbagh', 'Ramna', 'Hatirjheel', 'Badda',
  'Azimpur', 'Sher-e-Bangla Nagor', 'Panthapath', 'Khilgaon', 'Shyamoli',
]

const AREA_KEYWORDS: { name: string; keywords: string[] }[] = [
  { name: 'Dhanmondi', keywords: ['dhanmondi', 'satmosjid road', 'road 2 dhanmondi', 'road 3 dhanmondi', 'road 4 dhanmondi', 'road 5 dhanmondi', 'road 6 dhanmondi', 'road 7 dhanmondi', 'road 8 dhanmondi', 'road 9 dhanmondi', 'road 10 dhanmondi', 'road 11 dhanmondi', 'road 12 dhanmondi', 'road 15 dhanmondi', 'road 16 dhanmondi'] },
  { name: 'Gulshan', keywords: ['gulshan', 'gulshan 1', 'gulshan 2', 'gulshan north', 'gulshan south', 'gulshan avenue', 'pink city'] },
  { name: 'Banani', keywords: ['banani', 'road 1 banani', 'road 2 banani', 'road 3 banani', 'road 4 banani', 'road 5 banani', 'road 6 banani', 'road 7 banani', 'road 8 banani', 'road 9 banani', 'road 10 banani', 'road 11 banani', 'road 12 banani', 'road 13 banani', 'road 14 banani', 'road 15 banani'] },
  { name: 'Uttara', keywords: ['uttara', 'uttara sector', 'uttara model town', 'uttara east', 'uttara west'] },
  { name: 'Mirpur', keywords: ['mirpur', 'mirpur 1', 'mirpur 2', 'mirpur 6', 'mirpur 7', 'mirpur 10', 'mirpur 11', 'mirpur 12', 'russell square', 'shewrapara', 'kalshi', 'kazi para'] },
  { name: 'Mohammadpur', keywords: ['mohammadpur', 'mohammadia housing', 'adabar', 'shamoli', 'lalmatia'] },
  { name: 'Old Dhaka', keywords: ['old dhaka', 'puran dhaka', 'chawk bazar', 'sadarghat', 'shankhari', 'tanti bazar', 'bangla bazar', 'patuatuli', 'nawabpur road', 'fulbaria'] },
  { name: 'Lalbagh', keywords: ['lalbagh', 'lalbag'] },
  { name: 'Wari', keywords: ['wari', 'wari street'] },
  { name: 'Farmgate', keywords: ['farmgate', 'farm gate', 'kawran bazar', 'kawranbazar', 'tejkunipara', 'bijoy shoroni'] },
  { name: 'Tejgaon', keywords: ['tejgaon', 'tejgaon industrial', 'tejgaon link road'] },
  { name: 'Bashundhara', keywords: ['bashundhara', 'bashundhara r/a', 'jamuna future park'] },
  { name: 'Baridhara', keywords: ['baridhara', 'baridhara diplomatic', 'baridhara dohs'] },
  { name: 'Motijheel', keywords: ['motijheel', 'motijheel commercial', 'dilkusha', 'paltan', 'kamalapur'] },
  { name: 'Shahbagh', keywords: ['shahbagh', 'shahbag', 'ramna', 'suhrawardi', 'kazi nazrul islam avenue'] },
  { name: 'Ramna', keywords: ['ramna', 'ramna park'] },
  { name: 'Hatirjheel', keywords: ['hatirjheel', 'hatirjheel lake'] },
  { name: 'Badda', keywords: ['badda', 'badda link road', 'merul badda'] },
  { name: 'Khilgaon', keywords: ['khilgaon', 'khilgaon chowrasta'] },
  { name: 'Azimpur', keywords: ['azimpur', 'azimpur colony'] },
  { name: 'Sher-e-Bangla Nagor', keywords: ['sher-e-bangla nagor', 'sher e bangla', 'agargaon', 'parliament dhaka'] },
  { name: 'Panthapath', keywords: ['panthapath', 'panthapath signal', 'kolpona', 'green road'] },
]

const CATEGORY_TAG_MAP: { category: PlaceCategory; tags: string[] }[] = [
  { category: 'food', tags: ['amenity=restaurant', 'amenity=fast_food', 'amenity=food_court'] },
  { category: 'cafe', tags: ['amenity=cafe'] },
  { category: 'heritage', tags: ['historic', 'tourism=museum', 'building=cathedral', 'building=church', 'building=temple', 'building=mosque', 'building=shrine'] },
  { category: 'art', tags: ['tourism=gallery', 'amenity=arts_centre'] },
  { category: 'shopping', tags: ['shop=mall'] },
  { category: 'park', tags: ['leisure=park', 'leisure=garden'] },
  { category: 'nightlife', tags: ['amenity=bar', 'amenity=pub', 'amenity=nightclub'] },
  { category: 'adventure', tags: ['leisure=water_park', 'tourism=theme_park', 'tourism=zoo', 'tourism=aquarium'] },
  { category: 'culture', tags: ['amenity=theatre', 'amenity=cinema', 'tourism=museum'] },
  { category: 'market', tags: ['amenity=marketplace', 'shop=supermarket'] },
  { category: 'viewpoint', tags: ['tourism=viewpoint', 'natural=water'] },
]

function classifyCategory(tags: Record<string, string>): PlaceCategory | null {
  if (tags.amenity === 'cafe') return 'cafe'
  if (['restaurant', 'fast_food', 'food_court'].includes(tags.amenity || '')) return 'food'
  if (['bar', 'pub', 'nightclub'].includes(tags.amenity || '')) return 'nightlife'
  if (tags.amenity === 'marketplace') return 'market'
  if (['theatre', 'cinema', 'arts_centre'].includes(tags.amenity || '')) return 'culture'
  if (tags.tourism === 'gallery') return 'art'
  if (tags.tourism === 'museum' || tags.historic) return 'heritage'
  if (tags.tourism === 'viewpoint') return 'viewpoint'
  if (tags.tourism === 'theme_park' || tags.tourism === 'zoo' || tags.tourism === 'aquarium') return 'adventure'
  if (['park', 'garden'].includes(tags.leisure || '')) return 'park'
  if (tags.leisure === 'water_park') return 'adventure'
  if (tags.shop === 'mall') return 'shopping'
  if (tags.shop === 'supermarket') return 'market'
  if (tags.natural === 'water') return 'viewpoint'
  return null
}

const AREA_COORDS: Record<string, { lat: number; lng: number }> = {
  'Dhanmondi': { lat: 23.7465, lng: 90.3762 },
  'Gulshan': { lat: 23.7925, lng: 90.4078 },
  'Banani': { lat: 23.7935, lng: 90.4048 },
  'Uttara': { lat: 23.8755, lng: 90.3985 },
  'Mirpur': { lat: 23.8223, lng: 90.3654 },
  'Mohammadpur': { lat: 23.7655, lng: 90.3585 },
  'Old Dhaka': { lat: 23.7104, lng: 90.4074 },
  'Lalbagh': { lat: 23.7190, lng: 90.3882 },
  'Wari': { lat: 23.7245, lng: 90.4185 },
  'Farmgate': { lat: 23.7588, lng: 90.3901 },
  'Tejgaon': { lat: 23.7662, lng: 90.4028 },
  'Bashundhara': { lat: 23.8135, lng: 90.4285 },
  'Baridhara': { lat: 23.8045, lng: 90.4155 },
  'Motijheel': { lat: 23.7305, lng: 90.4255 },
  'Shahbagh': { lat: 23.7380, lng: 90.3925 },
  'Ramna': { lat: 23.7335, lng: 90.4015 },
  'Hatirjheel': { lat: 23.7698, lng: 90.4251 },
  'Badda': { lat: 23.7805, lng: 90.4255 },
  'Azimpur': { lat: 23.7335, lng: 90.3888 },
  'Khilgaon': { lat: 23.7545, lng: 90.4355 },
}

function resolveArea(name: string, tags: Record<string, string>, lat: number, lng: number): string | null {
  // Try address tags first
  const suburb = (tags['addr:suburb'] || '').toLowerCase()
  const district = (tags['addr:district'] || '').toLowerCase()
  const city = (tags['addr:city'] || '').toLowerCase()
  const addrFull = `${name} ${suburb} ${district} ${city}`.toLowerCase()

  for (const entry of AREA_KEYWORDS) {
    for (const kw of entry.keywords) {
      if (addrFull.includes(kw)) return entry.name
    }
  }

  // Try matching area name in the place name
  const nameLower = name.toLowerCase()
  for (const [areaName, areaCoords] of Object.entries(AREA_COORDS)) {
    if (nameLower.includes(areaName.toLowerCase()) || areaName.toLowerCase().includes(nameLower.split(' ').slice(-1)[0])) {
      return areaName
    }
  }

  // Fallback: nearest area by coordinate distance
  let nearest: string | null = null
  let nearestDist = Infinity
  for (const [areaName, areaCoords] of Object.entries(AREA_COORDS)) {
    const d = Math.sqrt((lat - areaCoords.lat) ** 2 + (lng - areaCoords.lng) ** 2)
    if (d < nearestDist) { nearestDist = d; nearest = areaName }
  }
  if (nearestDist < 0.025) return nearest

  return null
}

function deriveMetadata(tags: Record<string, string>) {
  const hasWebsite = tags.website ? 15 : 0
  const hasPhone = tags.phone ? 10 : 0
  const hasHours = tags.opening_hours ? 10 : 0
  const hasWikidata = tags.wikidata ? 20 : 0
  const hasWikipedia = tags.wikipedia ? 15 : 0

  const popularity_score = Math.min(100, 25 + hasWebsite + hasPhone + hasHours + hasWikidata + hasWikipedia)

  const nameLower = (tags.name || '').toLowerCase()
  const chainIndicators = ['pizza hut', 'kfc', 'burger king', 'mcdonald', 'subway', 'domino', 'starbucks', 'north end', 'coffee world', 'mr baker']
  const isChain = chainIndicators.some(k => nameLower.includes(k))

  const hasQualityInfo = hasWebsite + hasPhone + hasHours
  const hidden_gem_score = isChain
    ? Math.max(0, 25 - hasQualityInfo)
    : Math.min(100, 55 + (hasQualityInfo > 20 ? -20 : 10) + (hasWikidata ? -15 : 0))

  const local_favorite = hidden_gem_score >= 60 || (!isChain && hasQualityInfo > 10 && popularity_score < 70)

  return { popularity_score, hidden_gem_score, local_favorite }
}

type OsmElement = {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

async function fetchDhakaPlaces(): Promise<OsmElement[]> {
  const bboxStr = `${BBOX.minLat},${BBOX.minLng},${BBOX.maxLat},${BBOX.maxLng}`
  const clauses = CATEGORY_TAG_MAP.flatMap(entry => entry.tags.map(tag => {
    const eqIdx = tag.indexOf('=')
    if (eqIdx === -1) {
      return `node[${tag}](bbox:${bboxStr});way[${tag}](bbox:${bboxStr});`
    }
    const key = tag.slice(0, eqIdx)
    const val = tag.slice(eqIdx + 1)
    return `node[${key}=${val}](bbox:${bboxStr});way[${key}=${val}](bbox:${bboxStr});relation[${key}=${val}](bbox:${bboxStr});`
  })).join('\n')

  const query = `[out:json][timeout:120][maxsize:536870912];(\n${clauses}\n);out center tags 5000;`

  console.log('Fetching places from Overpass API...')
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain', 'User-Agent': 'CholoGo/1.0' },
    body: query,
  })

  if (!res.ok) throw new Error(`Overpass returned ${res.status}`)
  const data = await res.json() as { elements?: OsmElement[] }
  console.log(`Received ${data.elements?.length || 0} raw elements`)
  return data.elements || []
}

const CAT_DEFAULTS: Record<string, { cost_min: number; cost_max: number; indoor: boolean; ac_available: boolean; open_hour: number; close_hour: number; safety_score: number }> = {
  food:       { cost_min: 200, cost_max: 700, indoor: true,  ac_available: true,  open_hour: 11, close_hour: 23, safety_score: 82 },
  cafe:       { cost_min: 150, cost_max: 500, indoor: true,  ac_available: true,  open_hour: 8,  close_hour: 23, safety_score: 86 },
  heritage:   { cost_min: 30,  cost_max: 200, indoor: false, ac_available: false, open_hour: 9,  close_hour: 17, safety_score: 82 },
  art:        { cost_min: 50,  cost_max: 250, indoor: true,  ac_available: true,  open_hour: 10, close_hour: 19, safety_score: 86 },
  shopping:   { cost_min: 100, cost_max: 2000, indoor: true, ac_available: true,  open_hour: 10, close_hour: 21, safety_score: 84 },
  park:       { cost_min: 0,   cost_max: 50,  indoor: false, ac_available: false, open_hour: 6,  close_hour: 20, safety_score: 86 },
  nightlife:  { cost_min: 400, cost_max: 2000, indoor: true, ac_available: true,  open_hour: 17, close_hour: 2,  safety_score: 82 },
  adventure:  { cost_min: 200, cost_max: 1000, indoor: false, ac_available: false, open_hour: 8,  close_hour: 18, safety_score: 84 },
  culture:    { cost_min: 50,  cost_max: 200, indoor: true,  ac_available: true,  open_hour: 9,  close_hour: 19, safety_score: 84 },
  market:     { cost_min: 50,  cost_max: 800, indoor: false, ac_available: false, open_hour: 8,  close_hour: 21, safety_score: 80 },
  viewpoint:  { cost_min: 0,   cost_max: 100, indoor: false, ac_available: false, open_hour: 6,  close_hour: 19, safety_score: 78 },
}

const CAT_COVERS: Record<string, string> = {
  food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop',
  cafe: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop',
  heritage: 'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=400&h=300&fit=crop',
  art: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=300&fit=crop',
  shopping: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&h=300&fit=crop',
  park: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=300&fit=crop',
  nightlife: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=300&fit=crop',
  adventure: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop',
  culture: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=300&fit=crop',
  market: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400&h=300&fit=crop',
  viewpoint: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
}

const GENERIC_KEYWORDS = [
  'beauty parlor', 'beauty parlour',
  'gym', 'fitness', 'workout',
  'community centre', 'community center',
  'library', 'pathagar',
  'playground', 'play ground', 'khelar math', 'khelun ground',
  'swimming pool',
  'convention center', 'convention centre',
  'canter',
]

function hasGenericName(name: string): boolean {
  const lower = name.toLowerCase().replace(/[^a-z0-9\s]/g, '')
  for (const keyword of GENERIC_KEYWORDS) {
    if (lower.includes(keyword)) return true
  }
  return false
}

function normalizePlace(element: OsmElement): Record<string, unknown> | null {
  const tags = element.tags || {}
  const name = tags.name?.trim()
  if (!name) return null
  if (hasGenericName(name)) return null

  const lat = element.lat ?? element.center?.lat ?? null
  const lng = element.lon ?? element.center?.lon ?? null
  if (lat === null || lng === null) return null

  if (lat < BBOX.minLat || lat > BBOX.maxLat || lng < BBOX.minLng || lng > BBOX.maxLng) return null

  const category = classifyCategory(tags)
  if (!category) return null

  const area = resolveArea(name, tags, lat, lng)
  const meta = deriveMetadata(tags)
  const d = CAT_DEFAULTS[category]

  const descParts = [tags.description, tags.cuisine ? `${tags.cuisine} cuisine` : ''].filter(Boolean)
  const description = descParts.length > 0 ? descParts.join(' — ') : `${category} spot in Dhaka`

  const houseNum = tags['addr:housenumber'] || tags['addr:house_number'] || tags['contact:housenumber'] || ''
  const street = tags['addr:street'] || tags['addr:road'] || tags['contact:street'] || ''
  const suburb = tags['addr:suburb'] || tags['addr:district'] || ''
  const addrParts = [houseNum, street, suburb].filter(Boolean)
  const displayParts: string[] = []
  if (addrParts.length > 0) displayParts.push(addrParts.join(' '))
  if (area) displayParts.push(area)
  displayParts.push('Dhaka')
  const address = displayParts.join(', ')

  return {
    id: crypto.randomUUID(),
    name: name.slice(0, 200),
    category,
    city: 'Dhaka',
    area,
    address,
    lat: Math.round(lat * 10000) / 10000,
    lng: Math.round(lng * 10000) / 10000,
    description: description.slice(0, 500),
    cover_image: tags.image || CAT_COVERS[category] || null,
    cost_min: d.cost_min,
    cost_max: d.cost_max,
    avg_rating: 4.0,
    rating_count: 5,
    indoor: d.indoor || tags.indoor === 'yes',
    ac_available: d.ac_available,
    open_hour: d.open_hour,
    close_hour: d.close_hour,
    safety_score: d.safety_score,
    popularity_score: meta.popularity_score,
    hidden_gem_score: meta.hidden_gem_score,
    local_favorite: meta.local_favorite,
  }
}

async function main() {
  console.log('=== CholoGo OSM Place Import ===\n')

  const raw = await fetchDhakaPlaces()
  console.log(`Processing ${raw.length} elements...`)

  const seenCoords = new Set<string>()
  const normalized: Record<string, unknown>[] = []

  for (const el of raw) {
    const p = normalizePlace(el)
    if (!p) continue
    const ck = `${p.lat},${p.lng}`
    if (seenCoords.has(ck)) continue
    seenCoords.add(ck)
    normalized.push(p)
  }

  console.log(`Normalized to ${normalized.length} unique places`)

  const catCounts: Record<string, number> = {}
  const areaCounts: Record<string, number> = {}
  for (const p of normalized) {
    const c = p.category as string
    catCounts[c] = (catCounts[c] || 0) + 1
    const a = (p.area as string) || 'Unknown'
    areaCounts[a] = (areaCounts[a] || 0) + 1
  }

  console.log('\n--- Category Breakdown ---')
  for (const c of CATEGORIES) console.log(`  ${c}: ${catCounts[c] || 0}`)
  console.log('\n--- Area Coverage ---')
  for (const a of [...DHAKA_AREAS].sort()) console.log(`  ${a}: ${areaCounts[a] || 0}`)
  console.log(`  (unresolved): ${areaCounts['Unknown'] || 0}`)

  console.log('\nLoading existing places for dedup...')
  const { data: existing } = await supabase
    .from('places')
    .select('lat, lng, name')
    .limit(10000)

  const existingCoords = new Set<string>()
  const existingNames = new Set<string>()
  if (existing) {
    for (const p of existing) {
      existingCoords.add(`${Math.round(p.lat * 100) / 100},${Math.round(p.lng * 100) / 100}`)
      existingNames.add(p.name.toLowerCase().replace(/[^a-z0-9]/g, ''))
    }
  }
  console.log(`Found ${existingCoords.size} existing`)

  const newPlaces = normalized.filter(p => {
    const ck = `${Math.round((p.lat as number) * 100) / 100},${Math.round((p.lng as number) * 100) / 100}`
    if (existingCoords.has(ck)) return false
    const nk = (p.name as string).toLowerCase().replace(/[^a-z0-9]/g, '')
    if (existingNames.has(nk)) return false
    return true
  })

  console.log(`\n${newPlaces.length} NEW places to insert`)

  if (newPlaces.length === 0) { console.log('Nothing to import.'); return }

  const BATCH_SIZE = 50
  let inserted = 0, errors = 0

  for (let i = 0; i < newPlaces.length; i += BATCH_SIZE) {
    const batch = newPlaces.slice(i, i + BATCH_SIZE)
    const { error } = await supabase.from('places').insert(batch)
    if (error) {
      console.error(`Batch ${Math.floor(i / BATCH_SIZE) + 1} failed: ${error.message}`)
      errors += batch.length
    } else {
      inserted += batch.length
      console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(newPlaces.length / BATCH_SIZE)}: ${batch.length} inserted`)
    }
    if (i + BATCH_SIZE < newPlaces.length) await new Promise(r => setTimeout(r, 500))
  }

  const { count: finalCount } = await supabase.from('places').select('id', { count: 'exact', head: true })
  console.log(`\n=== Import Complete ===`)
  console.log(`Received: ${raw.length}`)
  console.log(`Normalized: ${normalized.length}`)
  console.log(`Inserted: ${inserted}`)
  console.log(`Errors: ${errors}`)
  console.log(`Total places in DB now: ${finalCount ?? '?'}`)
}

main().catch(console.error)
