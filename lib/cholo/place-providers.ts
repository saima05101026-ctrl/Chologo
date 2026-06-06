import { FALLBACK_DHAKA_PLACES, getPlacesForArea } from "./fallback-places"
import { getPlacesByCategoryAndNearby } from "./db"
import type { CostLevel, DBPlace, PlaceCategory, PlaceProvider, SearchQuery } from "./types"

const OSM_CATEGORY_QUERIES: Record<PlaceCategory, string[]> = {
  food: ['["amenity"~"restaurant|fast_food|food_court"]'],
  cafe: ['["amenity"="cafe"]'],
  heritage: ['["historic"]', '["tourism"="museum"]'],
  art: ['["tourism"="gallery"]', '["amenity"="arts_centre"]'],
  shopping: ['["shop"="mall"]'],
  park: ['["leisure"="park"]', '["leisure"="garden"]'],
  nightlife: ['["amenity"~"bar|pub|nightclub"]'],
  adventure: ['["tourism"="attraction"]', '["tourism"="theme_park"]', '["tourism"="zoo"]'],
  culture: ['["amenity"~"theatre|cinema|arts_centre"]', '["tourism"="museum"]'],
  market: ['["amenity"="marketplace"]', '["shop"="supermarket"]'],
  viewpoint: ['["tourism"="viewpoint"]', '["natural"="water"]'],
}

const CATEGORY_DEFAULTS: Record<PlaceCategory, Pick<DBPlace, "cost_min" | "cost_max" | "indoor" | "ac_available" | "open_hour" | "close_hour">> = {
  food: { cost_min: 250, cost_max: 900, indoor: true, ac_available: true, open_hour: 11, close_hour: 23 },
  cafe: { cost_min: 180, cost_max: 650, indoor: true, ac_available: true, open_hour: 8, close_hour: 23 },
  heritage: { cost_min: 50, cost_max: 250, indoor: false, ac_available: false, open_hour: 9, close_hour: 18 },
  art: { cost_min: 80, cost_max: 300, indoor: true, ac_available: true, open_hour: 10, close_hour: 19 },
  shopping: { cost_min: 100, cost_max: 2000, indoor: true, ac_available: false, open_hour: 10, close_hour: 21 },
  park: { cost_min: 0, cost_max: 100, indoor: false, ac_available: false, open_hour: 6, close_hour: 20 },
  nightlife: { cost_min: 500, cost_max: 2200, indoor: true, ac_available: true, open_hour: 17, close_hour: 1 },
  adventure: { cost_min: 200, cost_max: 1200, indoor: false, ac_available: false, open_hour: 8, close_hour: 18 },
  culture: { cost_min: 80, cost_max: 350, indoor: true, ac_available: true, open_hour: 9, close_hour: 19 },
  market: { cost_min: 50, cost_max: 900, indoor: false, ac_available: false, open_hour: 8, close_hour: 21 },
  viewpoint: { cost_min: 0, cost_max: 200, indoor: false, ac_available: false, open_hour: 6, close_hour: 19 },
}

const CATEGORY_COST_LEVELS: Record<PlaceCategory, Record<CostLevel, { min: number; max: number }>> = {
  food: { 1: { min: 50, max: 200 }, 2: { min: 200, max: 500 }, 3: { min: 500, max: 1200 }, 4: { min: 1200, max: 3000 } },
  cafe: { 1: { min: 30, max: 150 }, 2: { min: 150, max: 400 }, 3: { min: 400, max: 800 }, 4: { min: 800, max: 2000 } },
  heritage: { 1: { min: 0, max: 50 }, 2: { min: 50, max: 150 }, 3: { min: 150, max: 400 }, 4: { min: 400, max: 1000 } },
  art: { 1: { min: 0, max: 50 }, 2: { min: 50, max: 150 }, 3: { min: 150, max: 400 }, 4: { min: 400, max: 1000 } },
  shopping: { 1: { min: 0, max: 100 }, 2: { min: 100, max: 500 }, 3: { min: 500, max: 2000 }, 4: { min: 2000, max: 10000 } },
  park: { 1: { min: 0, max: 0 }, 2: { min: 0, max: 50 }, 3: { min: 50, max: 150 }, 4: { min: 150, max: 500 } },
  nightlife: { 1: { min: 100, max: 300 }, 2: { min: 300, max: 700 }, 3: { min: 700, max: 1500 }, 4: { min: 1500, max: 5000 } },
  adventure: { 1: { min: 50, max: 200 }, 2: { min: 200, max: 500 }, 3: { min: 500, max: 1200 }, 4: { min: 1200, max: 3000 } },
  culture: { 1: { min: 0, max: 50 }, 2: { min: 50, max: 200 }, 3: { min: 200, max: 500 }, 4: { min: 500, max: 1500 } },
  market: { 1: { min: 0, max: 50 }, 2: { min: 50, max: 200 }, 3: { min: 200, max: 600 }, 4: { min: 600, max: 2000 } },
  viewpoint: { 1: { min: 0, max: 0 }, 2: { min: 0, max: 50 }, 3: { min: 50, max: 200 }, 4: { min: 200, max: 500 } },
}

export function inferCostLevel(costMin: number, costMax: number, category: PlaceCategory): CostLevel {
  const avg = (costMin + costMax) / 2
  const levels = CATEGORY_COST_LEVELS[category]
  if (!levels) return 2
  for (const level of [4, 3, 2, 1] as CostLevel[]) {
    const range = levels[level]
    if (avg >= range.min && avg <= range.max) return level
  }
  return 2
}

type OsmElement = {
  id: number
  type: string
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

function osmCategory(tags: Record<string, string> | undefined, fallback: PlaceCategory): PlaceCategory {
  if (!tags) return fallback
  if (tags.amenity === "cafe") return "cafe"
  if (["restaurant", "fast_food", "food_court"].includes(tags.amenity || "")) return "food"
  if (["bar", "pub", "nightclub"].includes(tags.amenity || "")) return "nightlife"
  if (tags.amenity === "marketplace") return "market"
  if (["theatre", "cinema", "arts_centre"].includes(tags.amenity || "")) return "culture"
  if (tags.tourism === "gallery") return "art"
  if (tags.tourism === "museum" || tags.historic) return "heritage"
  if (tags.tourism === "viewpoint") return "viewpoint"
  if (tags.leisure === "park" || tags.leisure === "garden") return "park"
  if (tags.shop) return tags.shop === "mall" ? "shopping" : "market"
  return fallback
}

function normalizeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

function dedupePlaces(places: DBPlace[]) {
  const seen = new Map<string, DBPlace>()
  for (const place of places) {
    const coordKey = `${place.lat.toFixed(3)},${place.lng.toFixed(3)}`
    const key = `${normalizeName(place.name)}:${coordKey}`
    const existing = seen.get(key)
    if (!existing || (place.hidden_gem_score ?? 0) > (existing.hidden_gem_score ?? 0)) {
      seen.set(key, place)
    }
  }
  return [...seen.values()]
}

const AREA_CENTERS: Record<string, { lat: number; lng: number }> = {
  Dhanmondi: { lat: 23.7465, lng: 90.3762 },
  Gulshan: { lat: 23.7925, lng: 90.4078 },
  Banani: { lat: 23.7935, lng: 90.4048 },
  Uttara: { lat: 23.8755, lng: 90.3985 },
  Mirpur: { lat: 23.8223, lng: 90.3654 },
  Mohammadpur: { lat: 23.7655, lng: 90.3585 },
  'Old Dhaka': { lat: 23.7104, lng: 90.4074 },
  Lalbagh: { lat: 23.7190, lng: 90.3882 },
  Wari: { lat: 23.7245, lng: 90.4185 },
  Farmgate: { lat: 23.7588, lng: 90.3901 },
  Tejgaon: { lat: 23.7662, lng: 90.4028 },
  Bashundhara: { lat: 23.8135, lng: 90.4285 },
  Baridhara: { lat: 23.8045, lng: 90.4155 },
  Motijheel: { lat: 23.7305, lng: 90.4255 },
  Shahbagh: { lat: 23.7380, lng: 90.3925 },
  Ramna: { lat: 23.7335, lng: 90.4015 },
  Hatirjheel: { lat: 23.7698, lng: 90.4251 },
  Badda: { lat: 23.7805, lng: 90.4255 },
  Khilgaon: { lat: 23.7545, lng: 90.4355 },
  Azimpur: { lat: 23.7335, lng: 90.3888 },
  'Panthapath': { lat: 23.7520, lng: 90.3905 },
  'Shyamoli': { lat: 23.7729, lng: 90.3649 },
  'Malibagh': { lat: 23.7440, lng: 90.4030 },
  'Rampura': { lat: 23.7640, lng: 90.4288 },
  'Moghbazar': { lat: 23.7520, lng: 90.4080 },
  'Kakrail': { lat: 23.7395, lng: 90.3968 },
  'Kawran Bazar': { lat: 23.7533, lng: 90.3908 },
  'Bijoy Sarani': { lat: 23.7632, lng: 90.3870 },
  'Elephant Road': { lat: 23.7415, lng: 90.3910 },
  'New Market': { lat: 23.7350, lng: 90.3850 },
  'Paltan': { lat: 23.7315, lng: 90.4110 },
  'Segunbagicha': { lat: 23.7358, lng: 90.4005 },
  'Nakhalpara': { lat: 23.7725, lng: 90.3800 },
  'Monipuripara': { lat: 23.7680, lng: 90.3750 },
  'Shewrapara': { lat: 23.7890, lng: 90.3650 },
  'Kallyanpur': { lat: 23.7895, lng: 90.3450 },
  'Pallabi': { lat: 23.8180, lng: 90.3650 },
  'Rupnagar': { lat: 23.8080, lng: 90.3550 },
  'Cantonment': { lat: 23.8150, lng: 90.3950 },
}

function resolveOsmArea(tags: Record<string, string> | undefined, lat: number, lng: number): string | null {
  const suburb = tags?.['addr:suburb'] || tags?.['addr:district'] || ''
  if (suburb) {
    for (const [name] of Object.entries(AREA_CENTERS)) {
      if (suburb.toLowerCase().includes(name.toLowerCase())) return name
    }
  }
  let nearest: string | null = null
  let nearestDist = Infinity
  for (const [name, center] of Object.entries(AREA_CENTERS)) {
    const d = Math.sqrt((lat - center.lat) ** 2 + (lng - center.lng) ** 2)
    if (d < nearestDist) { nearestDist = d; nearest = name }
  }
  if (nearestDist < 0.015) return nearest
  return null
}

const GENERIC_NAME_KEYWORDS = [
  'beauty parlor', 'beauty parlour',
  'gym', 'fitness', 'workout',
  'community centre', 'community center',
  'pathagar', 'library',
  'playground', 'play ground', 'khelar math', 'khelun ground',
  'swimming pool',
  'convention center', 'convention centre',
  'canter',
]

function isTripWorthy(name: string): boolean {
  const lower = name.toLowerCase().replace(/[^a-z0-9\s]/g, '')
  for (const kw of GENERIC_NAME_KEYWORDS) {
    if (lower.includes(kw)) return false
  }
  return true
}

function enrichPlace(place: DBPlace): DBPlace | null {
  if (!isTripWorthy(place.name)) return null

  const ratingCount = place.rating_count ?? 0
  const inferredPopularity = place.popularity_score ?? Math.min(100, Math.round(ratingCount / 8))
  const isLocalFav = place.local_favorite ?? (inferredPopularity < 40 && place.avg_rating >= 4.0)
  const hiddenGemScore =
    place.hidden_gem_score ??
    Math.max(0, Math.min(100, 65 - inferredPopularity + (isLocalFav ? 15 : 0)))

  return {
    ...place,
    popularity_score: inferredPopularity,
    hidden_gem_score: hiddenGemScore,
    local_favorite: isLocalFav,
  }
}

export class SupabasePlaceProvider implements PlaceProvider {
  async searchPlaces(query: SearchQuery): Promise<DBPlace[]> {
    const nearbyRadius = query.area ? Math.min(query.radiusKm ?? 8, 5) : (query.radiusKm ?? 8)
    const places = await getPlacesByCategoryAndNearby(
      query.categories,
      query.center.lat,
      query.center.lng,
      nearbyRadius,
      query.city,
      query.limit ?? 80,
      query.area,
    )

    return (places as unknown as DBPlace[])
      .map((place) => enrichPlace({ ...place, source: "supabase" }))
      .filter((p): p is DBPlace => p !== null)
  }
}

export class OSMPlaceProvider implements PlaceProvider {
  async searchPlaces(query: SearchQuery): Promise<DBPlace[]> {
    const radiusMeters = Math.round((query.radiusKm ?? 8) * 1000)
    const clauses = query.categories
      .flatMap((category) => OSM_CATEGORY_QUERIES[category].map((tagQuery) => ({ category, tagQuery })))
      .slice(0, 30)

    if (clauses.length === 0) return []

    const body = `
      [out:json][timeout:20];
      (
        ${clauses.map(({ tagQuery }) => `node${tagQuery}(around:${radiusMeters},${query.center.lat},${query.center.lng});way${tagQuery}(around:${radiusMeters},${query.center.lat},${query.center.lng});relation${tagQuery}(around:${radiusMeters},${query.center.lat},${query.center.lng});`).join("\n")}
      );
      out center tags ${query.limit ?? 200};
    `

    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body,
    })

    if (!res.ok) throw new Error(`overpass ${res.status}`)
    const data = (await res.json()) as { elements?: OsmElement[] }
    const fallbackCategory = query.categories[0] ?? "culture"

    return (data.elements ?? [])
      .map((element): DBPlace | null => {
        const lat = element.lat ?? element.center?.lat
        const lng = element.lon ?? element.center?.lon
        const name = element.tags?.name?.trim()
        if (!lat || !lng || !name) return null

        const category = osmCategory(element.tags, fallbackCategory)
        const defaults = CATEGORY_DEFAULTS[category]

          const addrParts = [
            element.tags?.['addr:housenumber'] || element.tags?.['addr:house_number'],
            element.tags?.['addr:street'] || element.tags?.['addr:road'],
            element.tags?.['addr:suburb'],
            element.tags?.['addr:district'],
          ].filter(Boolean)
          const osmArea = resolveOsmArea(element.tags, lat, lng)
          return enrichPlace({
            id: `osm-${element.type}-${element.id}`,
            name,
            category,
            city: query.city,
            area: osmArea,
            address: addrParts.length > 0 ? addrParts.join(', ') : null,
          lat,
          lng,
          description: element.tags?.cuisine || element.tags?.historic || element.tags?.tourism || null,
          cover_image: null,
          avg_rating: 4.1,
          rating_count: 12,
          safety_score: defaults.indoor ? 84 : 76,
          popularity_score: 25,
          hidden_gem_score: 68,
          local_favorite: true,
          source: "osm",
          ...defaults,
        })
      })
      .filter((place): place is DBPlace => Boolean(place))
      .slice(0, query.limit ?? 120)
  }
}

export async function discoverCandidatePlaces(query: SearchQuery): Promise<DBPlace[]> {
  const providers: PlaceProvider[] = [new SupabasePlaceProvider(), new OSMPlaceProvider()]
  const settled = await Promise.allSettled(providers.map((provider) => provider.searchPlaces(query)))
  const discovered = settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []))

  const candidates = (dedupePlaces(discovered).slice(0, query.limit ?? 200)
    .filter((p): p is DBPlace => p !== null)
    .map((p) => fixPlaceCosts(p))
    .filter((p): p is DBPlace => p !== null)) as DBPlace[]
  if (candidates.length > 0) return candidates

  const areaPlaces = getPlacesForArea(query.area ?? query.city)
  const fallback = areaPlaces ?? FALLBACK_DHAKA_PLACES
  return fallback
    .map((place) => enrichPlace({ ...place, source: "fallback" }))
    .filter((p): p is DBPlace => p !== null)
    .map((p) => fixPlaceCosts(p))
    .filter((p): p is DBPlace => p !== null)
}

function fixPlaceCosts(place: DBPlace): DBPlace | null {
  // Remove places with no cost data at all
  if (place.cost_min === 0 && place.cost_max === 0) return null

  // Fix places where cost_min is zero but cost_max exists — apply category default min
  if (place.cost_min === 0 && place.cost_max > 0) {
    const defaults = CATEGORY_DEFAULTS[place.category as PlaceCategory]
    return { ...place, cost_min: defaults?.cost_min ?? 50, cost_max: Math.max(place.cost_max, defaults?.cost_min ?? 50) }
  }

  // Fix inverted costs
  if (place.cost_min > place.cost_max) {
    const avg = Math.round((place.cost_min + place.cost_max) / 2)
    return { ...place, cost_min: avg, cost_max: Math.max(avg, place.cost_max) }
  }

  return place
}
