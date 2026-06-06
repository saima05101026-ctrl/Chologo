/**
 * OpenStreetMap & OSRM Service
 * Replaces Google Maps for Places API, Directions API (routing), Distance Matrix
 */

export interface MapsPlace {
  id: string
  name: string
  lat: number
  lng: number
  rating: number
  reviews: number
  types: string[]
  formattedAddress: string
  photoUrl?: string
}

// One-at-a-time queue so we never exceed 1 req/sec (Nominatim TOS)
let geocodePromise: Promise<void> = Promise.resolve()
async function rateLimitedFetch(url: string): Promise<Response> {
  geocodePromise = geocodePromise.then(() => new Promise((r) => setTimeout(r, 1100)))
  await geocodePromise
  return fetch(url, { headers: { 'User-Agent': 'CholoGo/1.0' } })
}

export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`
    const response = await rateLimitedFetch(url)
    if (!response.ok) return null
    const data = await response.json()
    if (data?.display_name) return data.display_name
    if (data?.address) {
      const a = data.address
      const parts = [a.road, a.house_number, a.suburb, a.city_district, a.city, a.postcode].filter(Boolean)
      return parts.join(', ') || null
    }
    return null
  } catch {
    return null
  }
}

/**
 * Search for places using Nominatim (OpenStreetMap).
 */
export async function searchPlaces(
  query: string,
  location: { lat: number; lng: number },
  radius: number = 5000
): Promise<MapsPlace[]> {
  try {
    // Nominatim doesn't perfectly support radius without bounding boxes, but we can use viewbox
    // Roughly 1 deg ~ 111km. 5km radius ~ 0.045 deg.
    const delta = radius / 111000
    const viewbox = `${location.lng - delta},${location.lat + delta},${location.lng + delta},${location.lat - delta}`

    const url = new URL('https://nominatim.openstreetmap.org/search')
    url.searchParams.append('q', query)
    url.searchParams.append('format', 'json')
    url.searchParams.append('viewbox', viewbox)
    url.searchParams.append('bounded', '1')
    url.searchParams.append('limit', '20')

    const response = await fetch(url.toString(), {
      headers: {
        'User-Agent': 'CholoGo/1.0',
      },
    })

    if (!response.ok) {
      throw new Error(`Nominatim search failed: ${response.statusText}`)
    }

    const results = await response.json()

    return results.map((place: any) => ({
      id: place.place_id.toString(),
      name: place.name || place.display_name.split(',')[0],
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon),
      rating: 4.0, // Nominatim doesn't provide ratings, returning placeholder
      reviews: 100, // Placeholder
      types: [place.type || place.class],
      formattedAddress: place.display_name,
      photoUrl: undefined, // Nominatim doesn't provide photos
    }))
  } catch (err) {
    console.error('[CholoGo] Places search error:', err)
    return []
  }
}

export interface DirectionsResult {
  duration: number // minutes
  distance: number // meters
  polyline: any
  steps: Array<{
    instruction: string
    distance: number
    duration: number
  }>
  trafficLevel?: 'light' | 'moderate' | 'heavy'
}

const OSRM_PROFILE_MAP: Record<string, string> = {
  DRIVING: 'car',
  driving: 'car',
  TRANSIT: 'car', // OSRM doesn't have transit, fallback to car
  transit: 'car',
  WALKING: 'foot',
  walking: 'foot',
}

/**
 * Get directions between two points.
 * Uses OSRM public API.
 */
export async function getDirections(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  travelMode: 'DRIVING' | 'TRANSIT' | 'WALKING' = 'DRIVING'
): Promise<DirectionsResult | null> {
  try {
    const profile = OSRM_PROFILE_MAP[travelMode] || 'car'
    const coordinates = `${from.lng},${from.lat};${to.lng},${to.lat}`
    const url = `https://router.project-osrm.org/route/v1/${profile}/${coordinates}?overview=full&steps=true&geometries=geojson`

    const response = await fetch(url)
    if (!response.ok) {
      console.warn(`[CholoGo] OSRM Directions failed: ${response.statusText}`)
      return null
    }

    const data = await response.json()
    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      return null
    }

    const route = data.routes[0]
    const leg = route.legs[0]

    return {
      duration: Math.ceil(route.duration / 60), // Convert seconds to minutes
      distance: route.distance, // Keep meters
      polyline: route.geometry, // Polyline string
      steps: (leg.steps || []).map((step: any) => {
        // Construct a basic instruction since OSRM returns maneuver objects
        let instruction = step.maneuver.type
        if (step.maneuver.modifier) instruction += ` ${step.maneuver.modifier}`
        if (step.name) instruction += ` onto ${step.name}`
        
        return {
          instruction,
          distance: step.distance,
          duration: Math.ceil(step.duration / 60),
        }
      }),
      trafficLevel: 'light', // OSRM doesn't provide live traffic
    }
  } catch (err) {
    console.error('[CholoGo] Directions error:', err)
    return null
  }
}

/**
 * Distance Matrix: calculate travel times to multiple destinations.
 * Uses OSRM Table API.
 */
export async function getDistanceMatrix(
  from: { lat: number; lng: number },
  destinations: Array<{ lat: number; lng: number }>,
  travelMode: 'driving' | 'transit' | 'walking' = 'driving'
): Promise<Map<number, { distance: number; duration: number }> | null> {
  try {
    const profile = OSRM_PROFILE_MAP[travelMode] || 'car'
    const destCoords = destinations.map((d) => `${d.lng},${d.lat}`).join(';')
    const coordinates = `${from.lng},${from.lat};${destCoords}`
    
    // OSRM table api url format: {profile}/{coordinates}
    // We specify sources=0 (the first coordinate) and destinations=1..n
    const destIndices = Array.from({ length: destinations.length }, (_, i) => i + 1).join(';')
    const url = `https://router.project-osrm.org/table/v1/${profile}/${coordinates}?sources=0&destinations=${destIndices}&annotations=duration,distance`

    const response = await fetch(url)
    if (!response.ok) {
      console.warn(`[CholoGo] OSRM Table failed: ${response.statusText}`)
      return null
    }

    const data = await response.json()
    if (data.code !== 'Ok') {
      return null
    }

    const result = new Map<number, { distance: number; duration: number }>()
    
    const durations = data.durations?.[0] || []
    const distances = data.distances?.[0] || []

    destinations.forEach((_, idx) => {
      const duration = durations[idx]
      const distance = distances[idx]
      if (duration !== null && distance !== null && duration !== undefined && distance !== undefined) {
        result.set(idx, {
          distance: distance,
          duration: Math.ceil(duration / 60),
        })
      }
    })

    return result
  } catch (err) {
    console.error('[CholoGo] Distance Matrix error:', err)
    return null
  }
}

export interface RouteLeg {
  distance: number
  duration: number
}

/**
 * Route through a sequence of waypoints in one OSRM call.
 * Returns per-leg duration (minutes) and distance (meters).
 */
export async function getRouteLegs(
  waypoints: Array<{ lat: number; lng: number }>,
  profile: 'driving' | 'walking' = 'driving'
): Promise<RouteLeg[] | null> {
  if (waypoints.length < 2) return null
  try {
    const coords = waypoints.map((p) => `${p.lng},${p.lat}`).join(';')
    const url = `https://router.project-osrm.org/route/v1/${profile}/${coords}?overview=false&steps=false&annotations=true`

    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    if (data.code !== 'Ok' || !data.routes?.[0]?.legs) return null

    return data.routes[0].legs.map((leg: { distance: number; duration: number }) => ({
      distance: leg.distance,
      duration: Math.ceil(leg.duration / 60),
    }))
  } catch (err) {
    console.error('[CholoGo] Route legs error:', err)
    return null
  }
}
