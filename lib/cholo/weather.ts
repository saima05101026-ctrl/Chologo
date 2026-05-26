// Open-Meteo weather adapter — no API key required.
// https://open-meteo.com/en/docs

import type { WeatherSnapshot } from "./types"

// WMO weather code → our coarse condition
function wmoToCondition(code: number): WeatherSnapshot["condition"] {
  if (code === 0) return "clear"
  if (code <= 3) return "cloudy"
  if (code === 45 || code === 48) return "fog"
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain"
  if (code >= 71 && code <= 77) return "snow"
  if (code >= 95) return "thunderstorm"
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
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,apparent_temperature,is_day,precipitation,weather_code,precipitation_probability` +
    `&hourly=temperature_2m,precipitation,precipitation_probability,weather_code` +
    `&forecast_hours=12&timezone=auto`

  try {
    const res = await fetch(url, { next: { revalidate: 600 } })
    if (!res.ok) throw new Error("weather api " + res.status)
    const data = await res.json()
    const cur = data.current
    const code = cur.weather_code ?? 0
    const condition = wmoToCondition(code)

    const hourly = (data.hourly?.time ?? [])
      .slice(0, 8)
      .map((t: string, i: number) => ({
        time: t,
        temp_c: data.hourly.temperature_2m?.[i] ?? 0,
        precip_mm: data.hourly.precipitation?.[i] ?? 0,
        precip_prob: data.hourly.precipitation_probability?.[i] ?? 0,
      }))

    const next3 = hourly.slice(0, 3)
    const next3Prob = next3.length
      ? Math.max(...next3.map((h: any) => h.precip_prob))
      : 0

    return {
      temperature_c: Math.round(cur.temperature_2m ?? 30),
      apparent_c: Math.round(cur.apparent_temperature ?? 32),
      precipitation_mm: cur.precipitation ?? 0,
      precipitation_probability: cur.precipitation_probability ?? 0,
      is_day: !!cur.is_day,
      condition,
      summary: SUMMARIES[condition],
      next_3h_rain_probability: next3Prob,
      hourly,
    }
  } catch {
    // Fallback so the UI never breaks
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
