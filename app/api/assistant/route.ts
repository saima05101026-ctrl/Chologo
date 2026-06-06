import { NextRequest, NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { z } from 'zod'
import { openRouterModel } from '@/lib/cholo/ai-config'
import { getWeather } from '@/lib/cholo/weather'
import { discoverCandidatePlaces } from '@/lib/cholo/place-providers'
import { applyAction, recalculateRoute, type StopData } from '@/lib/cholo/assistant-tools'
import type { DBPlace, PlaceCategory } from '@/lib/cholo/types'

const StopSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string().optional().nullable(),
  lat: z.number(),
  lng: z.number(),
  arrive_at: z.string().optional(),
  duration_minutes: z.number().optional(),
  est_cost: z.number().optional(),
  travel_mode: z.string().optional(),
  travel_minutes: z.number().optional(),
})

const RequestSchema = z.object({
  message: z.string().min(1),
  trip: z.object({
    title: z.string().optional(),
    budget: z.number().optional(),
    duration: z.string().optional(),
    weather_summary: z.string().optional(),
    start_lat: z.number().optional(),
    start_lng: z.number().optional(),
    stops: z.array(StopSchema),
  }),
  user_lat: z.number().optional(),
  user_lng: z.number().optional(),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() }))
    .optional(),
})

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  food: ['food', 'restaurant', 'biryani', 'kacchi', 'kebab', 'cuisine', 'dine', 'eat'],
  cafe: ['cafe', 'coffee', 'tea', 'bakery', 'pastry'],
  heritage: ['heritage', 'museum', 'fort', 'historical', 'monument'],
  art: ['art', 'gallery', 'exhibition'],
  shopping: ['shopping', 'mall', 'store', 'boutique'],
  park: ['park', 'garden', 'lake', 'nature'],
  nightlife: ['nightlife', 'bar', 'pub', 'club', 'lounge'],
  adventure: ['adventure', 'sport', 'gym', 'climbing', 'amusement'],
  culture: ['culture', 'theatre', 'cinema', 'library', 'temple', 'mosque'],
  market: ['market', 'bazaar', 'bazar', 'supermarket'],
  viewpoint: ['viewpoint', 'view', 'rooftop', 'river', 'panorama'],
}

const DHAKA_AREAS = [
  'Dhanmondi', 'Gulshan', 'Banani', 'Uttara', 'Mirpur', 'Mohammadpur',
  'Old Dhaka', 'Lalbagh', 'Wari', 'Farmgate', 'Tejgaon', 'Bashundhara',
  'Baridhara', 'Motijheel', 'Shahbagh', 'Ramna', 'Hatirjheel', 'Badda',
  'Azimpur', 'Khilgaon', 'Panthapath', 'Shyamoli',
]

function detectCategories(text: string): string[] {
  const lower = text.toLowerCase()
  const found = new Set<string>()
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) { found.add(cat); break }
    }
  }
  return [...found]
}

function detectArea(text: string): string | null {
  const lower = text.toLowerCase()
  for (const area of DHAKA_AREAS) {
    if (lower.includes(area.toLowerCase())) return area
  }
  return null
}

const ActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('none') }),
  z.object({
    type: z.literal('add_stop'),
    name: z.string().describe('Name of the place to add'),
    category: z.string().optional().describe('Category of the place (food, cafe, park, etc.)'),
    lat: z.number().optional().describe('Latitude (omit if unknown — server will look up)'),
    lng: z.number().optional().describe('Longitude (omit if unknown — server will look up)'),
  }),
  z.object({
    type: z.literal('remove_stop'),
    stopId: z.string().describe('ID of the stop to remove (from the CURRENT ITINERARY list)'),
  }),
  z.object({
    type: z.literal('replace_stop'),
    oldStopId: z.string().describe('ID of the stop to replace (from the CURRENT ITINERARY list)'),
    name: z.string().describe('Name of the new place'),
    category: z.string().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
  }),
  z.object({
    type: z.literal('reorder_stops'),
    stopIds: z.array(z.string()).describe('New order of stop IDs (must include all current stop IDs)'),
  }),
  z.object({
    type: z.literal('set_start'),
    lat: z.number().describe('Latitude for the new start point'),
    lng: z.number().describe('Longitude for the new start point'),
  }),
])

const StartPatchSchema = z.object({
  lat: z.number(),
  lng: z.number(),
})

const ResponseSchema = z.object({
  reply: z.string(),
  action: ActionSchema,
  startPatch: StartPatchSchema.optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = RequestSchema.parse(await req.json())
    const { message, trip, history = [] } = body

    const categories = detectCategories(message) as PlaceCategory[]
    const requestedArea = detectArea(message)
    const center = trip.start_lat && trip.start_lng
      ? { lat: trip.start_lat, lng: trip.start_lng }
      : trip.stops[0]
        ? { lat: trip.stops[0].lat, lng: trip.stops[0].lng }
        : { lat: 23.7631, lng: 90.3826 }
    const relevantPlaces = await discoverCandidatePlaces({
      city: 'Dhaka',
      categories: categories.length > 0 ? categories : ['food', 'culture', 'park'],
      center,
      area: requestedArea,
      limit: 40,
    })

    const stopsList = trip.stops
      .map((s, i) => {
        const match = (relevantPlaces as DBPlace[]).find(
          (p) => p.name.toLowerCase() === s.name.toLowerCase()
        )
        const loc = match?.area ? ` — ${match.area}` : match?.address ? ` — ${match.address}` : ''
        return `${i + 1}. [${s.id}] ${s.name} (${s.category ?? 'stop'}, ~৳${s.est_cost ?? 0})${loc}`
      })
      .join('\n')

    let weather = null
    const anyStop = trip.stops[0]
    if (anyStop?.lat && anyStop?.lng) {
      try { weather = await getWeather(anyStop.lat, anyStop.lng) } catch { }
    }

    const historyText = history.slice(-6).map((m) => `${m.role}: ${m.content}`).join('\n')

    const userLat = body.user_lat
    const userLng = body.user_lng

    const { object } = await generateObject({
      model: openRouterModel({ maxTokens: 2048 }),
      schema: ResponseSchema,
      system: `You are CholoGo's AI travel assistant for Dhaka. You can modify the itinerary using actions.

TRIP: "${trip.title ?? 'Custom trip'}"
BUDGET: ৳${trip.budget ?? 'unknown'}
${trip.duration ? `DURATION: ${trip.duration} hours` : ''}
${trip.budget && trip.stops.length > 0 ? `REMAINING BUDGET: ৳${Math.max(0, (trip.budget ?? 0) - trip.stops.reduce((sum, s) => sum + (s.est_cost ?? 0), 0))} (of ৳${trip.budget})` : ''}
${requestedArea ? `AREA FOCUS: ${requestedArea} — prioritize places in this area` : ''}
${userLat && userLng ? `USER LOCATION: (${userLat}, ${userLng}) — user's current location on map` : ''}

CURRENT ITINERARY (with stop IDs):
${stopsList || '(no stops yet)'}

AVAILABLE PLACES (use these when ADDING or REPLACING):
${(relevantPlaces as DBPlace[]).map((p, i) =>
  `${i + 1}. ${p.name} — ${p.area || p.address || '?'} — ${p.category} — ৳${p.cost_min}~${p.cost_max} — ★${p.avg_rating}${p.description ? ` — ${p.description}` : ''}`
).join('\n')}

${weather ? `WEATHER: ${weather.temperature_c}°C, ${weather.condition}, ${weather.precipitation_probability || 0}% rain` : ''}
${trip.weather_summary ? `WEATHER SUMMARY: ${trip.weather_summary}` : ''}

HISTORY (last 6):
${historyText || '(none)'}

=== RULES ===
- Reply directly. No greetings, no introductions. Just the answer.
- To modify the itinerary, set action to one of: add_stop, remove_stop, replace_stop, reorder_stops, set_start.
- When ADDING a stop, pick from AVAILABLE PLACES. Provide the name. Server looks up coordinates.
- When REMOVING a stop, use the stop's [id] from the CURRENT ITINERARY list as stopId.
- When REPLACING, give the oldStopId from the CURRENT ITINERARY list and the name of the new place from AVAILABLE PLACES.
- When REORDERING, list all stop IDs in the new order — must include every stop ID.
- When SETTING START, provide lat/lng coordinates (e.g. user's current location from USER LOCATION above). The route will restart from this new point.
- If only answering a question (no itinerary change), set action to "none".
- Keep reply under 3 paragraphs. Be conversational but factual.`,
      prompt: `User: "${message}"`,
    })

    let itineraryPatch = undefined
    let startPatch = undefined
    const currentStops = trip.stops as StopData[]

    if (object.action.type === 'set_start') {
      startPatch = { lat: object.action.lat, lng: object.action.lng }
    } else if (object.action.type !== 'none') {
      const updated = applyAction(currentStops, object.action, relevantPlaces as DBPlace[])
      if (updated.length > 0 && !(updated.length === currentStops.length && updated.every((s, i) => s.id === currentStops[i].id))) {
        const recalculated = await recalculateRoute(updated, trip.start_lat, trip.start_lng)
        itineraryPatch = { stops: recalculated }
      }
    }

    return NextResponse.json({
      success: true,
      reply: object.reply,
      itineraryPatch,
      startPatch,
    })
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Assistant request failed'
    console.error('[CholoGo] Assistant error:', errMsg)
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 })
  }
}
