import { Loader } from '@googlemaps/js-api-loader'

/**
 * Google Maps Service
 * Handles Places API, Directions API (routing + traffic), Distance Matrix
 * Lazy-loads the Maps SDK on first use.
 */

let mapsLoader: Loader | null = null
let mapsInstance: typeof google.maps | null = null

function getLoader() {
  if (!mapsLoader) {
    mapsLoader = new Loader({
      apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
      version: 'weekly',
      libraries: ['places', 'geometry'],
    })
  }
  return mapsLoader
}

export async function getMapsAPI() {
  if (mapsInstance) return mapsInstance
  mapsInstance = await getLoader().load()
  return mapsInstance
}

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

/**
 * Search for places using Google Places API.
 * Used to augment or validate database places.
 */
export async function searchPlaces(
  query: string,
  location: { lat: number; lng: number },
  radius: number = 5000
): Promise<MapsPlace[]> {
  try {
    const maps = await getMapsAPI()
    const service = new maps.places.PlacesService(document.createElement('div'))

    return new Promise((resolve, reject) => {
      service.nearbySearch(
        {
          location: new maps.LatLng(location.lat, location.lng),
          radius,
          keyword: query,
          type: 'point_of_interest',
        },
        (results, status) => {
          if (status === maps.places.PlacesServiceStatus.OK && results) {
            resolve(
              results.map((place) => ({
                id: place.place_id || Math.random().toString(),
                name: place.name || '',
                lat: place.geometry?.location?.lat() || 0,
                lng: place.geometry?.location?.lng() || 0,
                rating: place.rating || 0,
                reviews: place.user_ratings_total || 0,
                types: place.types || [],
                formattedAddress: place.formatted_address || '',
                photoUrl: place.photos?.[0]?.getUrl({ maxWidth: 400 }),
              }))
            )
          } else {
            reject(new Error(`Places search failed: ${status}`))
          }
        }
      )
    })
  } catch (err) {
    console.error('[CholoGo] Places search error:', err)
    return []
  }
}

export interface DirectionsResult {
  duration: number // minutes
  distance: number // meters
  polyline: string
  steps: Array<{
    instruction: string
    distance: number
    duration: number
  }>
  trafficLevel?: 'light' | 'moderate' | 'heavy'
}

/**
 * Get directions between two points with live traffic.
 * Used to calculate travel time and detect congestion for interventions.
 */
export async function getDirections(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  travelMode: 'DRIVING' | 'TRANSIT' | 'WALKING' = 'DRIVING'
): Promise<DirectionsResult | null> {
  try {
    const maps = await getMapsAPI()
    const service = new maps.DirectionsService()

    return new Promise((resolve) => {
      service.route(
        {
          origin: new maps.LatLng(from.lat, from.lng),
          destination: new maps.LatLng(to.lat, to.lng),
          travelMode: maps.TravelMode[travelMode],
          drivingOptions:
            travelMode === 'DRIVING'
              ? {
                  departureTime: new Date(),
                  trafficModel: 'pessimistic',
                }
              : undefined,
        },
        (result, status) => {
          if (status === maps.DirectionsStatus.OK && result?.routes[0]) {
            const leg = result.routes[0].legs[0]
            const trafficLevel =
              leg.duration_in_traffic && leg.duration_in_traffic.value
                ? leg.duration_in_traffic.value > leg.duration.value * 1.3
                  ? 'heavy'
                  : leg.duration_in_traffic.value > leg.duration.value * 1.1
                    ? 'moderate'
                    : 'light'
                : 'light'

            resolve({
              duration: Math.ceil(leg.duration.value / 60),
              distance: leg.distance.value,
              polyline: result.routes[0].overview_polyline.points,
              steps: (leg.steps || []).map((step) => ({
                instruction: step.instructions.replace(/<[^>]*>/g, ''), // strip HTML
                distance: step.distance.value,
                duration: Math.ceil(step.duration.value / 60),
              })),
              trafficLevel,
            })
          } else {
            console.warn(`[CholoGo] Directions failed: ${status}`)
            resolve(null)
          }
        }
      )
    })
  } catch (err) {
    console.error('[CholoGo] Directions error:', err)
    return null
  }
}

/**
 * Distance Matrix: calculate travel times to multiple destinations.
 * Used for route optimization.
 */
export async function getDistanceMatrix(
  from: { lat: number; lng: number },
  destinations: Array<{ lat: number; lng: number }>,
  travelMode: 'driving' | 'transit' | 'walking' = 'driving'
): Promise<Map<number, { distance: number; duration: number }> | null> {
  try {
    const maps = await getMapsAPI()
    const service = new maps.DistanceMatrixService()

    return new Promise((resolve) => {
      service.getDistanceMatrix(
        {
          origins: [new maps.LatLng(from.lat, from.lng)],
          destinations: destinations.map((d) => new maps.LatLng(d.lat, d.lng)),
          travelMode: maps.TravelMode[travelMode.toUpperCase()],
          trafficModel: 'pessimistic',
          departureTime: new Date(),
        },
        (response, status) => {
          if (status === maps.DistanceMatrixStatus.OK && response) {
            const result = new Map()
            response.rows[0].elements.forEach((element, idx) => {
              if (element.status === maps.DistanceMatrixElementStatus.OK) {
                result.set(idx, {
                  distance: element.distance.value,
                  duration: Math.ceil(element.duration.value / 60),
                })
              }
            })
            resolve(result)
          } else {
            resolve(null)
          }
        }
      )
    })
  } catch (err) {
    console.error('[CholoGo] Distance Matrix error:', err)
    return null
  }
}
