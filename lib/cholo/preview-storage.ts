export const PREVIEW_KEYS = {
  lastPlan: 'chologo-last-plan',
  selectedOptionId: 'chologo-selected-option-id',
  /** @deprecated use selectedOptionId */
  legacySelectedItinerary: 'chologo-selected-itinerary',
} as const

export type StoredPlan = {
  tripOptions?: TripOption[]
  trip?: TripOption
  guest?: boolean
  savedTrips?: Record<string, string>
  location?: string
  tripMode?: string
  budget?: number
  groupSize?: string | number
  comfortLevel?: string
  weather?: { summary?: string }
  naturalInput?: string
  parsedSpec?: unknown
  assistantNarrative?: string
  [key: string]: unknown
}

export type TripOption = {
  id: string
  title?: string
  city?: string
  variant?: string
  budget?: number
  groupSize?: number
  comfortLevel?: string
  start_lat?: number
  start_lng?: number
  weather_summary?: string
  stops?: unknown[]
  [key: string]: unknown
}

function readPlan(): StoredPlan | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(PREVIEW_KEYS.lastPlan)
    if (!raw) return null
    return JSON.parse(raw) as StoredPlan
  } catch {
    return null
  }
}

function writePlan(plan: StoredPlan) {
  localStorage.setItem(PREVIEW_KEYS.lastPlan, JSON.stringify(plan))
}

export function setPreviewSelection(plan: StoredPlan, optionId: string) {
  writePlan(plan)
  localStorage.setItem(PREVIEW_KEYS.selectedOptionId, optionId)
  localStorage.removeItem(PREVIEW_KEYS.legacySelectedItinerary)
}

export function getSelectedOptionId(): string | null {
  if (typeof window === 'undefined') return null
  return (
    localStorage.getItem(PREVIEW_KEYS.selectedOptionId) ||
    localStorage.getItem(PREVIEW_KEYS.legacySelectedItinerary)
  )
}

export function resolveOptionFromPlan(plan: StoredPlan, optionId: string): TripOption | null {
  const options = plan.tripOptions ?? (plan.trip ? [plan.trip] : [])
  return options.find((o) => o.id === optionId) ?? null
}

export function getPreviewTrip(): { plan: StoredPlan; option: TripOption; optionId: string } | null {
  const plan = readPlan()
  const optionId = getSelectedOptionId()
  if (!plan || !optionId) return null
  const option = resolveOptionFromPlan(plan, optionId)
  if (!option) return null
  return { plan, option, optionId }
}

export function updatePlanSavedTrip(optionId: string, tripId: string) {
  const plan = readPlan()
  if (!plan) return
  const savedTrips = { ...(plan.savedTrips ?? {}), [optionId]: tripId }
  writePlan({ ...plan, savedTrips })
}

export function updatePreviewStops(optionId: string, stops: unknown[]) {
  const plan = readPlan()
  if (!plan) return
  const options = plan.tripOptions ?? (plan.trip ? [plan.trip] : [])
  const updatedOptions = options.map((opt) =>
    opt.id === optionId ? { ...opt, stops } : opt
  )
  const updatedTrip =
    plan.trip?.id === optionId ? { ...plan.trip, stops } : plan.trip
  writePlan({ ...plan, tripOptions: updatedOptions, trip: updatedTrip })
}

export function clearPreviewSelection() {
  localStorage.removeItem(PREVIEW_KEYS.selectedOptionId)
  localStorage.removeItem(PREVIEW_KEYS.legacySelectedItinerary)
}

export function loadLastPlan(): StoredPlan | null {
  return readPlan()
}
