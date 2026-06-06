import type { StoredPlan, TripOption } from '@/lib/cholo/preview-storage'

export type SaveTripPayload = {
  title: string
  city: string
  tripMode: string
  budget: number
  groupSize: number
  comfortLevel: string
  startLat: number
  startLng: number
  weatherSummary: string
  naturalInput: string
  parsedSpec: unknown
  scores?: {
    matchScore?: number
    budget?: number
    distance?: number
    safety?: number
    comfort?: number
    rating?: number
  }
  stops: Array<{
    placeId?: string
    name: string
    category: string
    lat: number
    lng: number
    arriveAt: string
    durationMinutes: number
    estCost: number
    travelMode: string
    travelMinutes: number
    notes?: string
  }>
}

export function buildSavePayload(plan: StoredPlan, option: TripOption): SaveTripPayload {
  const stops = (option.stops || []).map((stop: any, idx: number) => {
    const trafficLevel = stop.transport?.trafficLevel || stop.traffic_level || ''
    const trafficReason = stop.transport?.trafficReason || stop.traffic_reason || ''
    const notes = trafficLevel
      ? `traffic: ${trafficLevel} | reason: ${trafficReason}`
      : ''

    return {
      placeId: stop.placeId || stop.id,
      name: stop.name,
      category: stop.category,
      lat: stop.lat,
      lng: stop.lng,
      arriveAt: stop.arrive_at || stop.arriveAt || `${9 + idx}:00`,
      durationMinutes: stop.duration_minutes ?? stop.durationMinutes ?? 60,
      estCost: stop.est_cost ?? stop.cost_min ?? 0,
      travelMode: stop.transport?.mode || stop.travel_mode || 'walking',
      travelMinutes:
        stop.travel_minutes ??
        (Number(String(stop.transport?.duration ?? '').replace(/\D/g, '')) || 0),
      notes,
    }
  })

  const opt = option as any
  const s = (opt.scores || opt.factors || {}) as Record<string, number | undefined>
  const hasScores = Object.values(s).some((v) => v != null)
  const scores = hasScores
    ? {
        matchScore: opt.match_score ?? s.match ?? undefined,
        budget: s.budget ?? opt.factors?.budget ?? undefined,
        distance: s.distance ?? opt.factors?.distance ?? undefined,
        safety: s.safety ?? opt.factors?.safety ?? undefined,
        comfort: s.comfort ?? opt.factors?.comfort ?? undefined,
        rating: s.rating ?? opt.factors?.rating ?? undefined,
      }
    : undefined

  return {
    title: option.title || (plan.trip as TripOption)?.title || 'Generated Trip',
    city: plan.location || option.city || 'Dhaka',
    tripMode: option.variant || plan.tripMode || 'balanced',
    budget: option.budget ?? plan.budget ?? 2000,
    groupSize: plan.groupSize
      ? plan.groupSize === 'solo'
        ? 1
        : plan.groupSize === 'couple'
          ? 2
          : Number(plan.groupSize) || 1
      : 1,
    comfortLevel: plan.comfortLevel || option.comfortLevel || 'standard',
    startLat: option.start_lat ?? (plan.trip as TripOption)?.start_lat ?? 23.7631,
    startLng: option.start_lng ?? (plan.trip as TripOption)?.start_lng ?? 90.3826,
    weatherSummary: plan.weather?.summary || option.weather_summary || '',
    naturalInput: (plan.naturalInput as string) || '',
    parsedSpec: plan.parsedSpec ?? null,
    scores: Object.values(scores ?? {}).some((v) => v != null) ? scores : undefined,
    stops,
  }
}
