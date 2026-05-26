// CholoGo Multi-Criteria Scoring Engine
// Implements the deterministic scoring formula:
//   match = 100 * (w1*B + w2*D + w3*S + w4*C + w5*R)
// where each subscore is in [0,1].

import type {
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
    // Reward staying under budget but not by being too cheap
    return clamp01(0.7 + 0.3 * (avg / perStopBudget))
  }
  // Penalty for going over
  const overshoot = (avg - perStopBudget) / perStopBudget
  return clamp01(1 - overshoot)
}

// Distance subscore — closer = better, decays after 5km
function distanceScore(
  place: DBPlace,
  start: { lat: number; lng: number }
) {
  const km = haversineKm(start, { lat: place.lat, lng: place.lng })
  // 0 km → 1.0, 5 km → 0.5, 15 km → 0.0
  return clamp01(1 - km / 15)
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

export interface ScoreContext {
  start: { lat: number; lng: number }
  perStopBudget: number
  weather: WeatherSnapshot
  hourOfDay: number
  comfortPref: "low" | "mixed" | "high"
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
  const match =
    weights.w_budget * b +
    weights.w_distance * d +
    weights.w_safety * s +
    weights.w_comfort * c +
    weights.w_rating * r
  return {
    match: Math.round(match * 100),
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
  return places.filter((p) => cats.includes(p.category))
}
