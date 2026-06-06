// CholoGo Multi-Criteria Scoring Engine
// Implements the deterministic scoring formula:
//   match = 100 * (w1*B + w2*D + w3*S + w4*C + w5*R)
// where each subscore is in [0,1].

import type {
  BudgetAllocation,
  CostLevel,
  DBPlace,
  PlaceCategory,
  ScoreFactors,
  ScoreWeights,
  TripMode,
  WeatherSnapshot,
} from "./types"

export const WEIGHTS: Record<TripMode, ScoreWeights> = {
  budget: {
    w_budget: 0.45,
    w_distance: 0.15,
    w_safety: 0.15,
    w_comfort: 0.05,
    w_rating: 0.2,
  },
  balanced: {
    w_budget: 0.2,
    w_distance: 0.2,
    w_safety: 0.2,
    w_comfort: 0.2,
    w_rating: 0.2,
  },
  comfort: {
    w_budget: 0.1,
    w_distance: 0.25,
    w_safety: 0.2,
    w_comfort: 0.3,
    w_rating: 0.15,
  },
}

// Haversine — kilometers between two lat/lng points
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)
  return 2 * R * Math.asin(Math.sqrt(x))
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

// Budget subscore — how well a place fits user's per-stop budget allocation
function budgetScore(place: DBPlace, perStopBudget: number) {
  const avg = (place.cost_min + place.cost_max) / 2
  if (perStopBudget <= 0) return 0.5
  if (avg <= perStopBudget) {
    // Under budget → full score. No penalty for being cheap.
    return 1
  }
  // Penalty for going over — linear decay to 0 at 3x over budget
  const overshoot = (avg - perStopBudget) / perStopBudget
  return clamp01(1 - overshoot * 0.5)
}

// Distance subscore — closer = better, decays after 3km
function distanceScore(
  place: DBPlace,
  start: { lat: number; lng: number }
) {
  const km = haversineKm(start, { lat: place.lat, lng: place.lng })
  // 0 km → 1.0, 3 km → 0.5, 8 km → 0.0
  return clamp01(1 - km / 8)
}

// Safety subscore — derived from place + weather + time
function safetyScore(
  place: DBPlace,
  weather: WeatherSnapshot,
  hourOfDay: number
) {
  let s = place.safety_score / 100
  // Penalize late hours for outdoor places
  if (hourOfDay >= 21 || hourOfDay < 6) {
    s -= place.indoor ? 0.05 : 0.2
  }
  // Penalize unsafe weather for outdoor
  if (!place.indoor && weather.precipitation_probability > 50) s -= 0.15
  if (!place.indoor && weather.condition === "thunderstorm") s -= 0.25
  return clamp01(s)
}

// Comfort subscore — AC, indoor, weather mismatch, walking distance
function comfortScore(
  place: DBPlace,
  weather: WeatherSnapshot,
  comfortPref: "low" | "mixed" | "high"
) {
  let c = 0.5
  if (place.ac_available) c += 0.2
  if (place.indoor) c += 0.15
  // Boost indoor in heat/rain
  if (weather.temperature_c > 32 || weather.precipitation_probability > 50) {
    if (place.indoor) c += 0.15
    else c -= 0.15
  }
  // User's comfort preference scales the impact
  const pref = comfortPref === "high" ? 1 : comfortPref === "mixed" ? 0.7 : 0.4
  return clamp01(0.3 + (c - 0.3) * pref + 0.2)
}

// Rating subscore — Bayesian-adjusted to penalize low review counts
function ratingScore(place: DBPlace) {
  const C = 4.0 // global mean
  const m = 50 // minimum reviews to "trust"
  const v = place.rating_count
  const R = Number(place.avg_rating)
  const adjusted = (v / (v + m)) * R + (m / (v + m)) * C
  return clamp01((adjusted - 2.5) / 2.5) // map 2.5..5 → 0..1
}

function hiddenGemAdjustment(place: DBPlace): number {
  const hiddenGem = (place.hidden_gem_score ?? 0) / 100
  const popularity = (place.popularity_score ?? Math.min(100, (place.rating_count ?? 0) / 8)) / 100
  const localFavorite = place.local_favorite ? 0.15 : 0
  const lowReviewHighRating = place.rating_count < 20 && place.avg_rating >= 4.3 ? 0.1 : 0
  const raw = hiddenGem * 0.8 + localFavorite + lowReviewHighRating - popularity * 0.06
  return Math.max(-0.1, Math.min(0.35, raw))
}

export interface ScoreContext {
  start: { lat: number; lng: number }
  perStopBudget: number
  weather: WeatherSnapshot
  hourOfDay: number
  comfortPref: "low" | "mixed" | "high"
  requestedArea?: string | null
}

export function scorePlace(
  place: DBPlace,
  ctx: ScoreContext,
  weights: ScoreWeights
): { match: number; factors: ScoreFactors } {
  const b = budgetScore(place, ctx.perStopBudget)
  const d = distanceScore(place, ctx.start)
  const s = safetyScore(place, ctx.weather, ctx.hourOfDay)
  const c = comfortScore(place, ctx.weather, ctx.comfortPref)
  const r = ratingScore(place)
  const areaBonus = ctx.requestedArea && place.area && place.area.toLowerCase().includes(ctx.requestedArea.toLowerCase()) ? 0.25 : 0
  const match =
    weights.w_budget * b +
    weights.w_distance * d +
    weights.w_safety * s +
    weights.w_comfort * c +
    weights.w_rating * r +
    hiddenGemAdjustment(place) +
    areaBonus
  return {
    match: Math.round(clamp01(match) * 100),
    factors: {
      budget: Math.round(b * 100),
      distance: Math.round(d * 100),
      safety: Math.round(s * 100),
      comfort: Math.round(c * 100),
      rating: Math.round(r * 100),
    },
  }
}

// Aggregate scores across multiple stops -> itinerary score
export function aggregateScores(scores: ScoreFactors[]): ScoreFactors {
  if (scores.length === 0)
    return { budget: 0, distance: 0, safety: 0, comfort: 0, rating: 0 }
  const sum = scores.reduce(
    (acc, s) => ({
      budget: acc.budget + s.budget,
      distance: acc.distance + s.distance,
      safety: acc.safety + s.safety,
      comfort: acc.comfort + s.comfort,
      rating: acc.rating + s.rating,
    }),
    { budget: 0, distance: 0, safety: 0, comfort: 0, rating: 0 }
  )
  return {
    budget: Math.round(sum.budget / scores.length),
    distance: Math.round(sum.distance / scores.length),
    safety: Math.round(sum.safety / scores.length),
    comfort: Math.round(sum.comfort / scores.length),
    rating: Math.round(sum.rating / scores.length),
  }
}

export function aggregateMatch(
  factors: ScoreFactors,
  weights: ScoreWeights
): number {
  return Math.round(
    weights.w_budget * factors.budget +
      weights.w_distance * factors.distance +
      weights.w_safety * factors.safety +
      weights.w_comfort * factors.comfort +
      weights.w_rating * factors.rating
  )
}

// Filter places by category preference (simple includes match, with fallback)
export function filterByCategories(
  places: DBPlace[],
  cats: PlaceCategory[]
): DBPlace[] {
  if (!cats || cats.length === 0) return places
  const filtered = places.filter((p) => cats.includes(p.category))
  return filtered.length > 0 ? filtered : places
}

export function perStopBudget(
  totalBudget: number,
  duration: string,
  groupSize = 1
): number {
  return budgetAllocation(totalBudget, duration, groupSize).perStop
}

export function stopCountRange(duration: string): { min: number; max: number } {
  const ranges: Record<string, { min: number; max: number }> = {
    "1-2": { min: 3, max: 4 },
    "2-4": { min: 4, max: 6 },
    "4-6": { min: 5, max: 8 },
    "6-8": { min: 7, max: 10 },
  }
  return ranges[duration] ?? ranges["4-6"]
}

export function budgetAllocation(
  totalBudget: number,
  duration: string,
  groupSize = 1
): BudgetAllocation {
  const stopRange = stopCountRange(duration)
  const plannedStops = Math.max(stopRange.min, Math.round((stopRange.min + stopRange.max) / 2))
  const safeGroupSize = Math.max(groupSize, 1)
  const food = totalBudget * 0.35
  const transport = totalBudget * 0.25
  const activities = totalBudget * 0.25
  const emergency = totalBudget * 0.15

  return {
    food: Math.round(food),
    transport: Math.round(transport),
    activities: Math.round(activities),
    emergency: Math.round(emergency),
    perStop: Math.round((totalBudget * 0.6 / plannedStops) / safeGroupSize),
  }
}

const COST_LEVEL_TO_BUDGET_FACTOR: Record<CostLevel, number> = {
  1: 0.5,
  2: 1,
  3: 2,
  4: 4,
}

function fitsBudget(place: DBPlace, budgetPerStop: number): boolean {
  const avg = (place.cost_min + place.cost_max) / 2
  if (place.cost_level) {
    const factor = COST_LEVEL_TO_BUDGET_FACTOR[place.cost_level]
    return avg <= budgetPerStop * factor
  }
  return avg <= budgetPerStop * 2.0
}

export type ScoredPlace = DBPlace & { matchScore?: number }

const DEFAULT_MAX_CATEGORY_SHARE = 0.4

export function optimizeRoute(
  places: ScoredPlace[],
  options: {
    startLat: number
    startLng: number
    hoursAvailable: number
    budgetPerStop: number
    maxCategoryShare?: number
    fomoAreas?: Set<string>
  }
) {
  const { startLat, startLng, hoursAvailable, budgetPerStop, maxCategoryShare = DEFAULT_MAX_CATEGORY_SHARE, fomoAreas } = options
  const durationKey =
    hoursAvailable <= 2 ? "1-2" :
    hoursAvailable <= 4 ? "2-4" :
    hoursAvailable <= 6 ? "4-6" :
    "6-8"
  const { min: minStops, max: ruleMaxStops } = stopCountRange(durationKey)
  const stopDurationMin = hoursAvailable >= 6 ? 40 : 50
  const maxTravel = hoursAvailable >= 6 ? 20 : 15
  const maxStops = Math.min(ruleMaxStops, Math.max(minStops, Math.floor((hoursAvailable * 60) / (stopDurationMin + 10))))

  const remaining = [...places]
  const stops: ScoredPlace[] = []
  let current = { lat: startLat, lng: startLng }
  let minutesUsed = 0
  const selectedCategories = new Map<string, number>()

  while (
    remaining.length > 0 &&
    stops.length < maxStops &&
    (minutesUsed < hoursAvailable * 60 || stops.length < minStops)
  ) {
    const candidates = remaining.filter((p) => fitsBudget(p, budgetPerStop))
    const pool = candidates.length > 0 ? candidates : remaining

    const lastCategory = stops.length > 0 ? stops[stops.length - 1].category : null

    const scored = pool.map((p) => {
      const baseScore = p.matchScore ?? 0
      const dist = haversineKm(current, { lat: p.lat, lng: p.lng })
      const distScore =
        dist < 0.3 ? -15 :
        dist < 1 ? 3 + (dist / 1) * 5 :
        dist < 2 ? 8 + ((dist - 1) / 1) * 4 :
        dist < 3 ? 12 - ((dist - 2) / 1) * 12 :
        dist < 4 ? 0 - ((dist - 3) / 1) * 10 :
        dist < 5 ? -10 - ((dist - 4) / 1) * 10 :
        -30
      const catCount = selectedCategories.get(p.category) ?? 0
      const maxForCat = Math.max(1, Math.floor(maxStops * maxCategoryShare))
      const diversityPenalty = catCount >= maxForCat ? -999 : catCount >= 1 ? -5 : 5
      const repeatPenalty = lastCategory && p.category === lastCategory ? -15 : 0
      const gemBonus = (p.hidden_gem_score ?? 0) * 0.4
      const popBonus = (p.popularity_score ?? 50) > 70 ? 3 : 0
      const fomoBonus = fomoAreas?.has((p.area ?? '').toLowerCase()) ? 8 : 0

      return {
        place: p,
        score: baseScore + distScore + diversityPenalty + repeatPenalty + gemBonus + popBonus + fomoBonus,
      }
    })

    const sortedByDiversity = [...scored].sort((a, b) => {
      const aOver = selectedCategories.get(a.place.category) ?? 0
      const bOver = selectedCategories.get(b.place.category) ?? 0
      if (aOver !== bOver) return aOver - bOver
      return b.score - a.score
    })

    const next = sortedByDiversity[0]?.place
    if (!next) break

    const idx = remaining.indexOf(next)
    if (idx === -1) break

    remaining.splice(idx, 1)
    selectedCategories.set(next.category, (selectedCategories.get(next.category) ?? 0) + 1)

    const travelMin = Math.max(
      5,
      Math.min(maxTravel, Math.round((haversineKm(current, { lat: next.lat, lng: next.lng }) / 15) * 60))
    )
    minutesUsed += stopDurationMin + travelMin
    stops.push(next)
    current = { lat: next.lat, lng: next.lng }
  }

  return { stops }
}
