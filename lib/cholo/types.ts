// Shared CholoGo types

export type TripMode = "budget" | "balanced" | "comfort"

export type PlaceCategory =
  | "food"
  | "heritage"
  | "cafe"
  | "art"
  | "shopping"
  | "park"
  | "nightlife"
  | "adventure"
  | "culture"
  | "market"
  | "viewpoint"

export type TravelMode =
  | "walking"
  | "rickshaw"
  | "cng"
  | "ride"
  | "metro"
  | "bus"
  | "car"

export type CostLevel = 1 | 2 | 3 | 4

export interface DBPlace {
  id: string
  name: string
  category: PlaceCategory
  city: string
  area: string | null
  address: string | null
  lat: number
  lng: number
  description: string | null
  cover_image: string | null
  cost_min: number
  cost_max: number
  cost_level?: CostLevel | null
  avg_rating: number
  rating_count: number
  indoor: boolean
  ac_available: boolean
  open_hour: number
  close_hour: number
  safety_score: number
  popularity_score?: number | null
  hidden_gem_score?: number | null
  local_favorite?: boolean | null
  source?: "supabase" | "osm" | "ai" | "fallback"
}

export interface ScoreFactors {
  budget: number
  distance: number
  safety: number
  comfort: number
  rating: number
}

export interface ScoreWeights {
  w_budget: number
  w_distance: number
  w_safety: number
  w_comfort: number
  w_rating: number
}

export interface Stop {
  place_id: string | null
  name: string
  category: string
  lat: number
  lng: number
  arrive_at: string
  duration_minutes: number
  est_cost: number
  travel_mode: TravelMode
  travel_minutes: number
  notes?: string | null
}

export interface PlanInput {
  trip_mode: TripMode
  budget: number
  comfort_level: "low" | "mixed" | "high"
  group_size: number
  start_lat: number
  start_lng: number
  start_time?: string // "10:00"
  preferred_categories: PlaceCategory[]
  natural_input?: string
  city?: string
}

export interface ItineraryOption {
  id: string
  title: string
  description: string
  duration_minutes: number
  total_budget: number
  match_score: number
  scores: ScoreFactors
  weights: ScoreWeights
  stops: Stop[]
  weather_summary: string
  fomo?: { id: string; label: string; expires: string; emoji: string }
  cover_image: string | null
}

export interface WeatherSnapshot {
  temperature_c: number
  apparent_c: number
  precipitation_mm: number
  precipitation_probability: number
  is_day: boolean
  condition: "clear" | "cloudy" | "rain" | "thunderstorm" | "fog" | "snow"
  summary: string
  next_3h_rain_probability: number
  hourly: Array<{
    time: string
    temp_c: number
    precip_mm: number
    precip_prob: number
  }>
}

export interface TrafficStatus {
  level: "clear" | "moderate" | "heavy" | "severe"
  multiplier: number
  reason: string
}

export interface SearchQuery {
  city: string
  area?: string | null
  categories: PlaceCategory[]
  center: { lat: number; lng: number }
  radiusKm?: number
  limit?: number
}

export interface PlaceProvider {
  searchPlaces(query: SearchQuery): Promise<DBPlace[]>
}

export interface BudgetAllocation {
  food: number
  transport: number
  activities: number
  emergency: number
  perStop: number
}

export interface TravelEstimate {
  distance: number
  duration: number
  route?: unknown
  cost: number
  traffic: TrafficStatus
  source: "openrouteservice" | "heuristic"
}
