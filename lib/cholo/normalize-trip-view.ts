export type TripStopView = {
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
  position?: number
  traffic_level?: string
  traffic_reason?: string
}

export type TripViewModel = {
  id?: string
  title?: string
  city?: string
  budget?: number
  group_size?: number
  start_lat?: number
  start_lng?: number
  weather_summary?: string
  traffic_level?: string
  stops: TripStopView[]
}

function formatArriveAt(value: unknown): string | undefined {
  if (value == null) return undefined
  if (typeof value === 'string') {
    if (/^\d{1,2}:\d{2}/.test(value)) return value
    try {
      return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return value
    }
  }
  return String(value)
}

function normalizeStop(stop: any, index: number): TripStopView {
  const travelMode =
    stop.travel_mode ||
    stop.transport?.mode ||
    'walking'
    const travelMinutes = stop.travel_minutes ?? 
    (Number(String(stop.transport?.duration ?? '').replace(/\D/g, '')) || 0);

  const trafficLevel = stop.traffic_level ||
    stop.transport?.trafficLevel ||
    stop.notes?.match(/traffic:\s*(\w+)/i)?.[1] ||
    'light'
  const trafficReason = stop.traffic_reason ||
    stop.transport?.trafficReason ||
    stop.notes?.match(/reason:\s*(.+)/i)?.[1] ||
    ''

  return {
    id: stop.id ?? `stop-${index}`,
    name: stop.name ?? 'Stop',
    category: stop.category ?? stop.type ?? null,
    lat: stop.lat ?? 23.7631,
    lng: stop.lng ?? 90.3826,
    arrive_at: formatArriveAt(stop.arrive_at ?? stop.arriveAt),
    duration_minutes: stop.duration_minutes ?? 60,
    est_cost: stop.est_cost ?? stop.estCost ?? stop.cost_min ?? 0,
    travel_mode: travelMode,
    travel_minutes: travelMinutes,
    position: stop.position ?? index,
    traffic_level: trafficLevel,
    traffic_reason: trafficReason,
  }
}

/** Normalize preview options or Supabase trip rows into a single view shape. */
export function normalizeTripForView(raw: any): TripViewModel {
  const rawStops = raw.stops ?? raw.trip_stops ?? []
  const stops = [...rawStops]
    .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))
    .map(normalizeStop)

  const levels = stops.map((s) => s.traffic_level).filter(Boolean) as string[]
  const severity = ["severe", "heavy", "moderate", "light"]
  const worst = severity.find((l) => levels.includes(l)) || "light"

  return {
    id: raw.id,
    title: raw.title,
    city: raw.city ?? raw.location,
    budget: raw.budget,
    group_size: raw.group_size ?? raw.groupSize,
    start_lat: raw.start_lat ?? raw.startLat,
    start_lng: raw.start_lng ?? raw.startLng,
    weather_summary: raw.weather_summary ?? raw.weatherSummary,
    traffic_level: worst,
    stops,
  }
}
