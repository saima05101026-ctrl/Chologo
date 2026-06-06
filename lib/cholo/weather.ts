// WeatherAPI.com adapter.
// https://www.weatherapi.com/docs/

import type { DBPlace, WeatherSnapshot } from "./types"

const API_KEY = process.env.WEATHERAPI_KEY

// In-memory weather cache keyed by lat,lng rounded to 2 decimals (roughly ~1km precision)
const weatherCache = new Map<string, { snapshot: WeatherSnapshot; expiresAt: number }>()
const WEATHER_CACHE_TTL = 10 * 60 * 1000 // 10 minutes

function cacheKey(lat: number, lng: number): string {
  return `${lat.toFixed(2)},${lng.toFixed(2)}`
}

// WeatherAPI.com condition codes → our coarse condition
// https://www.weatherapi.com/docs/weather_conditions.json
function mapCondition(code: number): WeatherSnapshot["condition"] {
  if (code === 1000) return "clear"
  if (code === 1003 || code === 1006 || code === 1009) return "cloudy"
  if (code === 1030 || code === 1135 || code === 1147) return "fog"
  if ([1063, 1069, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246].includes(code)) return "rain"
  if ([1066, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1261, 1264].includes(code)) return "snow"
  if ([1087, 1273, 1276, 1279, 1282].includes(code)) return "thunderstorm"
  return "cloudy"
}

const SUMMARIES: Record<WeatherSnapshot["condition"], string> = {
  clear: "Clear skies — perfect for any outdoor stop.",
  cloudy: "Cloudy but dry — comfortable walking weather.",
  rain: "Rain expected — favoring indoor or covered stops.",
  thunderstorm: "Thunderstorms — Plan B engine engaged.",
  fog: "Fog reducing visibility — short hops recommended.",
  snow: "Snow forecast — wrap up warm.",
}

export async function getWeather(
  lat: number,
  lng: number
): Promise<WeatherSnapshot> {
  if (!API_KEY) {
    return {
      temperature_c: 30,
      apparent_c: 33,
      precipitation_mm: 0,
      precipitation_probability: 10,
      is_day: true,
      condition: "cloudy",
      summary: SUMMARIES.cloudy,
      next_3h_rain_probability: 10,
      hourly: [],
    }
  }

  const key = cacheKey(lat, lng)
  const cached = weatherCache.get(key)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.snapshot
  }

  const url =
    `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}` +
    `&q=${lat},${lng}&days=1&aqi=no&alerts=no`

  try {
    const res = await fetch(url, { next: { revalidate: 600 } })
    if (!res.ok) throw new Error("weather api " + res.status)
    const data = await res.json()
    const cur = data.current
    const code = cur.condition?.code ?? 1000
    const condition = mapCondition(code)

    const hours = data.forecast?.forecastday?.[0]?.hour ?? []
    const hourly = hours.slice(0, 12).map((h: any) => ({
      time: h.time ?? "",
      temp_c: h.temp_c ?? 0,
      precip_mm: h.precip_mm ?? 0,
      precip_prob: h.chance_of_rain ?? 0,
    }))

    const next3 = hourly.slice(0, 3)
    const next3Prob = next3.length
      ? Math.max(...next3.map((h: any) => h.precip_prob))
      : 0

    const snapshot = {
      temperature_c: Math.round(cur.temp_c ?? 30),
      apparent_c: Math.round(cur.feelslike_c ?? 32),
      precipitation_mm: cur.precip_mm ?? 0,
      precipitation_probability: next3Prob,
      is_day: cur.is_day === 1,
      condition,
      summary: SUMMARIES[condition],
      next_3h_rain_probability: next3Prob,
      hourly,
    }
    weatherCache.set(key, { snapshot, expiresAt: Date.now() + WEATHER_CACHE_TTL })
    return snapshot
  } catch {
    return {
      temperature_c: 30,
      apparent_c: 33,
      precipitation_mm: 0,
      precipitation_probability: 10,
      is_day: true,
      condition: "cloudy",
      summary: SUMMARIES.cloudy,
      next_3h_rain_probability: 10,
      hourly: [],
    }
  }
}

const INDOOR_CATEGORIES = ["food", "cafe", "shopping", "art", "culture", "heritage"] as const

export function itineraryRainProbability(
  weather: WeatherSnapshot,
  startHour?: number,
  durationHours = 3
): number {
  if (typeof startHour !== "number" || weather.hourly.length === 0) {
    return Math.max(weather.precipitation_probability, weather.next_3h_rain_probability)
  }

  const windowEnd = startHour + durationHours
  const matchingHours = weather.hourly.filter((hour) => {
    const date = new Date(hour.time)
    const hourValue = date.getHours()
    return hourValue >= startHour && hourValue <= windowEnd
  })

  if (matchingHours.length === 0) {
    return Math.max(weather.precipitation_probability, weather.next_3h_rain_probability)
  }

  return Math.max(...matchingHours.map((hour) => hour.precip_prob))
}

export function isHeavyRain(
  weather: WeatherSnapshot,
  startHour?: number,
  durationHours = 3
): boolean {
  const relevantRainProbability = itineraryRainProbability(weather, startHour, durationHours)
  const useCurrentCondition = typeof startHour !== "number" || weather.hourly.length === 0
  return (
    relevantRainProbability > 55 ||
    (useCurrentCondition && (weather.condition === "rain" || weather.condition === "thunderstorm"))
  )
}

export function identifyRainySites(places: DBPlace[]): DBPlace[] {
  return places
    .filter((p) => p.indoor || p.ac_available || INDOOR_CATEGORIES.includes(p.category as (typeof INDOOR_CATEGORIES)[number]))
    .sort((a, b) => (b.avg_rating ?? 0) - (a.avg_rating ?? 0))
}
