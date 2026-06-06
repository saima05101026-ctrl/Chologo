import type { DBPlace, PlaceCategory, TravelMode } from './types'
import { haversineKm } from './scoring'
import { getTravelTime, pickTravelMode, dhakaCurrentHour } from './traffic'

export interface StopData {
  id: string
  name: string
  category?: string | null
  lat: number
  lng: number
  arrive_at?: string
  duration_minutes?: number
  est_cost?: number
  travel_mode?: string
  travel_minutes?: number
}

export interface ActionAdd {
  type: 'add_stop'
  name: string
  category?: string
  lat?: number
  lng?: number
}

export interface ActionRemove {
  type: 'remove_stop'
  stopId: string
}

export interface ActionReplace {
  type: 'replace_stop'
  oldStopId: string
  name: string
  category?: string
  lat?: number
  lng?: number
}

export interface ActionReorder {
  type: 'reorder_stops'
  stopIds: string[]
}

export type ToolAction = ActionAdd | ActionRemove | ActionReplace | ActionReorder | { type: 'none' }

function enrichFromPlaces(stop: { name: string; category?: string; lat?: number; lng?: number }, availablePlaces: DBPlace[]) {
  const match = availablePlaces.find(
    (p) => p.name.toLowerCase() === stop.name.toLowerCase()
  ) || availablePlaces.find(
    (p) => stop.name.toLowerCase().includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(stop.name.toLowerCase())
  )
  if (!match) return stop
  return {
    name: stop.name,
    category: stop.category || match.category,
    lat: stop.lat || match.lat,
    lng: stop.lng || match.lng,
  }
}

function scoreCandidate(place: DBPlace, input: { name: string; category?: string }): number {
  let score = place.avg_rating * 2
  score += (place.hidden_gem_score ?? 0) * 0.5
  score += place.cost_max > 0 ? Math.max(0, 1 - ((place.cost_min + place.cost_max) / 2) / 2000) * 3 : 1.5
  const nameScore = place.name.toLowerCase().includes(input.name.toLowerCase()) ? 5 : 0
  const catScore = input.category && place.category === input.category ? 4 : 0
  return score + nameScore + catScore
}

function makeStop(input: { name: string; category?: string; lat?: number; lng?: number; est_cost?: number; duration_minutes?: number }, availablePlaces: DBPlace[]): StopData {
  // Score all candidates by relevance, pick the best match
  const candidates = availablePlaces.filter(p =>
    p.name.toLowerCase().includes(input.name.toLowerCase()) ||
    (input.category && p.category === input.category)
  )

  let bestPlace: DBPlace | null = null
  if (candidates.length > 0) {
    const scored = candidates.map(p => ({ place: p, score: scoreCandidate(p, input) }))
    scored.sort((a, b) => b.score - a.score)
    bestPlace = scored[0].place
  } else {
    // Fallback: try enrichFromPlaces for name-only match
    const enriched = enrichFromPlaces(input, availablePlaces) as { name: string; category: string; lat: number; lng: number }
    bestPlace = availablePlaces.find(p => p.name.toLowerCase() === enriched.name.toLowerCase()) ?? null
  }

  if (bestPlace) {
    return {
      id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: bestPlace.name,
      category: bestPlace.category,
      lat: bestPlace.lat,
      lng: bestPlace.lng,
      est_cost: input.est_cost ?? Math.round((bestPlace.cost_min + bestPlace.cost_max) / 2),
      duration_minutes: input.duration_minutes ?? 60,
    }
  }

  // Absolute fallback: use input as-is
  const enriched = enrichFromPlaces(input, availablePlaces) as { name: string; category: string; lat: number; lng: number }
  return {
    id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: enriched.name,
    category: enriched.category,
    lat: enriched.lat,
    lng: enriched.lng,
    est_cost: input.est_cost ?? 0,
    duration_minutes: input.duration_minutes ?? 60,
  }
}

export function applyAction(
  currentStops: StopData[],
  action: ToolAction,
  availablePlaces: DBPlace[]
): StopData[] {
  switch (action.type) {
    case 'add_stop': {
      const newStop = makeStop(action, availablePlaces)
      return [...currentStops, newStop]
    }
    case 'remove_stop': {
      return currentStops.filter((s) => s.id !== action.stopId)
    }
    case 'replace_stop': {
      const newStop = makeStop(action, availablePlaces)
      return currentStops.map((s) => s.id === action.oldStopId ? { ...newStop, id: s.id } : s)
    }
    case 'reorder_stops': {
      const stopMap = new Map(currentStops.map((s) => [s.id, s]))
      const ordered = action.stopIds.map((id) => stopMap.get(id)).filter(Boolean) as StopData[]
      const missing = currentStops.filter((s) => !action.stopIds.includes(s.id))
      return [...ordered, ...missing]
    }
    default:
      return currentStops
  }
}

export async function recalculateRoute(
  stops: StopData[],
  startLat?: number,
  startLng?: number
): Promise<StopData[]> {
  if (stops.length === 0) return stops

  const prevPoints = [
    { lat: startLat ?? stops[0].lat, lng: startLng ?? stops[0].lng },
    ...stops.slice(0, -1).map((s) => ({ lat: s.lat, lng: s.lng })),
  ]

  const travelResults = await Promise.all(
    stops.map((stop, i) => {
      const km = haversineKm(prevPoints[i], { lat: stop.lat, lng: stop.lng })
      const mode: TravelMode = (stop.travel_mode as TravelMode) || pickTravelMode(km, 'mixed', 0.2, false)
      return getTravelTime(prevPoints[i], { lat: stop.lat, lng: stop.lng }, mode, dhakaCurrentHour())
    })
  )

  return stops.map((stop, i) => ({
    ...stop,
    arrive_at: travelResults[i].duration > 0
      ? `${dhakaCurrentHour()}:${String(new Date().getMinutes()).padStart(2, '0')}`
      : undefined,
    travel_mode: travelResults[i].duration > 0 ? (stop.travel_mode || pickTravelMode(haversineKm(prevPoints[i], { lat: stop.lat, lng: stop.lng }), 'mixed', 0.2, false)) : undefined,
    travel_minutes: travelResults[i].duration,
  }))
}
