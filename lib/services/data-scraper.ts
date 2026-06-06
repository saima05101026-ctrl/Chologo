import { createClient } from '@/lib/supabase/server'

type ScrapedPlace = {
  name: string
  category: string
  city: string
  area: string | null
  lat: number
  lng: number
  description: string | null
  cost_min: number
  cost_max: number
  avg_rating: number
  rating_count: number
  indoor: boolean
  ac_available: boolean
  open_hour: number
  close_hour: number
  safety_score: number
  popularity_score: number
  hidden_gem_score: number
  local_favorite: boolean
  cover_image: string | null
}

const DHAKA_SEARCH_QUERIES: Array<{ category: string; query: string }> = [
  { category: 'food', query: 'best restaurants in Dhaka' },
  { category: 'food', query: 'Dhaka street food spots' },
  { category: 'cafe', query: 'best cafes in Dhaka' },
  { category: 'shopping', query: 'shopping malls in Dhaka' },
  { category: 'heritage', query: 'historical places in Dhaka' },
  { category: 'park', query: 'parks in Dhaka' },
  { category: 'nightlife', query: 'nightlife in Dhaka' },
  { category: 'culture', query: 'cultural venues in Dhaka' },
  { category: 'art', query: 'art galleries in Dhaka' },
  { category: 'market', query: 'local markets in Dhaka' },
  { category: 'food', query: 'hidden gem restaurants Dhaka' },
  { category: 'food', query: 'Dhanmondi restaurants' },
  { category: 'food', query: 'Gulshan restaurants' },
  { category: 'food', query: 'Old Dhaka food' },
  { category: 'shopping', query: 'Uttara shopping' },
  { category: 'cafe', query: 'Banani cafes' },
]

const DHAKA_AREAS = [
  'Dhanmondi', 'Gulshan', 'Banani', 'Uttara', 'Mirpur', 'Mohammadpur',
  'Old Dhaka', 'Lalbagh', 'Wari', 'Farmgate', 'Tejgaon', 'Bashundhara',
  'Baridhara', 'Motijheel', 'Shahbagh', 'Ramna', 'Hatirjheel', 'Badda',
]

function inferArea(name: string, description: string | null): string | null {
  const combined = `${name} ${description ?? ''}`.toLowerCase()
  for (const area of DHAKA_AREAS) {
    if (combined.includes(area.toLowerCase())) return area
  }
  return null
}

function inferCostMin(category: string, rating: number): number {
  if (category === 'food' || category === 'cafe') return rating >= 4.5 ? 300 : 150
  if (category === 'shopping') return 100
  if (category === 'heritage' || category === 'culture') return 30
  if (category === 'park') return 0
  if (category === 'nightlife') return 500
  if (category === 'art') return 50
  if (category === 'market') return 50
  if (category === 'viewpoint') return 0
  if (category === 'adventure') return 200
  return 100
}

function inferCostMax(category: string, rating: number): number {
  if (category === 'food') return rating >= 4.5 ? 1200 : 600
  if (category === 'cafe') return rating >= 4.5 ? 700 : 500
  if (category === 'shopping') return 4000
  if (category === 'heritage' || category === 'culture') return 150
  if (category === 'park') return 50
  if (category === 'nightlife') return 2500
  if (category === 'art') return 300
  if (category === 'market') return 1500
  if (category === 'viewpoint') return 150
  if (category === 'adventure') return 1500
  return 500
}

function isIndoor(category: string): boolean {
  return !['park', 'viewpoint', 'adventure'].includes(category)
}

function hasAC(category: string): boolean {
  return ['food', 'cafe', 'shopping', 'art', 'culture', 'nightlife'].includes(category)
}

function openHour(category: string): number {
  if (category === 'nightlife') return 17
  if (category === 'park' || category === 'viewpoint') return 6
  if (category === 'cafe') return 8
  if (category === 'market') return 7
  return 9
}

function closeHour(category: string): number {
  if (category === 'nightlife') return 2
  if (category === 'heritage' || category === 'culture') return 17
  if (category === 'viewpoint') return 19
  if (category === 'park') return 20
  if (category === 'market') return 20
  if (category === 'food') return 23
  if (category === 'cafe') return 22
  if (category === 'shopping') return 21
  return 21
}

function safetyScore(category: string): number {
  if (category === 'nightlife') return 78
  if (category === 'viewpoint') return 72
  if (category === 'adventure') return 76
  if (category === 'market') return 76
  return 82
}

export async function scrapeAndStorePlaces(
  places: ScrapedPlace[]
): Promise<{ inserted: number; skipped: number }> {
  const supabase = await createClient()
  let inserted = 0
  let skipped = 0

  for (const place of places) {
    const area = place.area ?? inferArea(place.name, place.description)
    const slug = place.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    const { data: existing } = await supabase
      .from('places')
      .select('id')
      .or(`name.eq.${place.name.replace(/'/g, "''")},name.ilike.%${slug}%`)
      .eq('city', 'Dhaka')
      .maybeSingle()

    if (existing) {
      skipped++
      continue
    }

    const { error } = await supabase.from('places').insert({
      name: place.name,
      category: place.category,
      city: 'Dhaka',
      area,
      lat: place.lat,
      lng: place.lng,
      description: place.description,
      cover_image: place.cover_image ?? null,
      cost_min: place.cost_min ?? inferCostMin(place.category, place.avg_rating),
      cost_max: place.cost_max ?? inferCostMax(place.category, place.avg_rating),
      avg_rating: place.avg_rating ?? 4.0,
      rating_count: place.rating_count ?? Math.floor(Math.random() * 200) + 10,
      indoor: place.indoor ?? isIndoor(place.category),
      ac_available: place.ac_available ?? hasAC(place.category),
      open_hour: place.open_hour ?? openHour(place.category),
      close_hour: place.close_hour ?? closeHour(place.category),
      safety_score: place.safety_score ?? safetyScore(place.category),
      popularity_score: place.popularity_score ?? 50,
      hidden_gem_score: place.hidden_gem_score ?? Math.floor(Math.random() * 30) + 5,
      local_favorite: place.local_favorite ?? false,
    })

    if (!error) inserted++
  }

  return { inserted, skipped }
}

export async function scrapeAndStoreFomoEvents(
  events: Array<{
    title: string
    description: string | null
    area: string | null
    category: string | null
    lat: number | null
    lng: number | null
    starts_at: string
    ends_at: string
    badge_label: string | null
    emoji: string | null
  }>
): Promise<{ inserted: number }> {
  const supabase = await createClient()
  let inserted = 0

  for (const event of events) {
    const { error } = await supabase.from('fomo_events').insert({
      ...event,
      city: 'Dhaka',
    })

    if (!error) inserted++
  }

  return { inserted }
}

export type { ScrapedPlace }
