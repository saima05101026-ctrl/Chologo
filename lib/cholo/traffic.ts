// Traffic estimation for Dhaka.
// Falls back to time-of-day heuristics; will use Google Directions traffic
// when GOOGLE_MAPS_API_KEY is configured (called from the directions route).

import type { TrafficStatus, TravelEstimate, TravelMode } from "./types"
import { haversineKm } from "./scoring"

export function dhakaCurrentHour(): number {
  return Number(
    new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Dhaka',
      hour: 'numeric',
      hour12: false,
    })
  )
}

export function trafficForHour(hour: number = dhakaCurrentHour()): TrafficStatus {
  // Dhaka peak windows: 8-11am, 4-9pm. Friday partial, but we keep it simple.
  if (hour >= 8 && hour <= 11) {
    return {
      level: "heavy",
      multiplier: 1.7,
      reason: "Morning office rush — Tejgaon corridor congested",
    }
  }
  if (hour >= 16 && hour <= 21) {
    return {
      level: "severe",
      multiplier: 2.1,
      reason: "Evening peak — major arterials gridlocked",
    }
  }
  if (hour >= 12 && hour <= 15) {
    return {
      level: "moderate",
      multiplier: 1.3,
      reason: "Mid-day moderate flow",
    }
  }
  return { level: "clear", multiplier: 1.0, reason: "Off-peak — clear roads" }
}

// Average urban speeds (km/h) by mode
const BASE_SPEED: Record<TravelMode, number> = {
  walking: 4.5,
  rickshaw: 9,
  cng: 20,
  ride: 22,
  metro: 35,
  bus: 16,
  car: 22,
}

// Per-km cost in BDT (rough Dhaka rates 2025)
const PER_KM_COST: Record<TravelMode, number> = {
  walking: 0,
  rickshaw: 25,
  cng: 35,
  ride: 45,
  metro: 8,
  bus: 5,
  car: 50,
}
// Base/flag-down cost
const BASE_COST: Record<TravelMode, number> = {
  walking: 0,
  rickshaw: 30,
  cng: 50,
  ride: 60,
  metro: 20,
  bus: 10,
  car: 80,
}

export function estimateTravel(km: number, mode: TravelMode, hour: number) {
  const traffic = trafficForHour(hour)
  // Metro & walking are immune to street traffic
  const trafficMultiplier =
    mode === "metro" || mode === "walking" ? 1 : traffic.multiplier
  const speed = BASE_SPEED[mode] / trafficMultiplier
  const minutes = Math.max(1, Math.round((km / speed) * 60))
  const cost = Math.round(BASE_COST[mode] + PER_KM_COST[mode] * km)
  return { minutes, cost, traffic }
}

function profileForMode(mode: TravelMode): string {
  if (mode === "walking") return "foot-walking"
  if (mode === "metro" || mode === "bus") return "driving-car"
  return "driving-car"
}

export async function getTravelTime(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
  mode: TravelMode,
  hour: number
): Promise<TravelEstimate> {
  const distanceKm = haversineKm(origin, destination)
  const fallback = () => {
    const estimate = estimateTravel(distanceKm, mode, hour)
    return {
      distance: Number(distanceKm.toFixed(2)),
      duration: estimate.minutes,
      cost: estimate.cost,
      traffic: estimate.traffic,
      source: "heuristic" as const,
    }
  }

  const apiKey = process.env.OPENROUTESERVICE_API_KEY
  if (!apiKey) return fallback()

  try {
    const profile = profileForMode(mode)
    const res = await fetch(`https://api.openrouteservice.org/v2/directions/${profile}/geojson`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiKey,
      },
      body: JSON.stringify({
        coordinates: [
          [origin.lng, origin.lat],
          [destination.lng, destination.lat],
        ],
      }),
      next: { revalidate: 60 * 30 },
    })

    if (!res.ok) return fallback()

    const data = await res.json()
    const summary = data.features?.[0]?.properties?.summary
    const distance = typeof summary?.distance === "number" ? summary.distance / 1000 : distanceKm
    const duration = typeof summary?.duration === "number" ? Math.max(1, Math.round(summary.duration / 60)) : fallback().duration
    const traffic = trafficForHour(hour)
    const cost = Math.round(BASE_COST[mode] + PER_KM_COST[mode] * distance)

    return {
      distance: Number(distance.toFixed(2)),
      duration,
      route: data,
      cost,
      traffic,
      source: "openrouteservice",
    }
  } catch {
    return fallback()
  }
}

export function pickTravelMode(
  km: number,
  comfortPref: "low" | "mixed" | "high",
  budgetPriority: number, // 0..1
  weatherWet: boolean
): TravelMode {
  if (km <= 0.7) return "walking"
  if (km <= 2 && !weatherWet && comfortPref !== "high") return "rickshaw"
  // High comfort or rain → ride
  if (comfortPref === "high" || weatherWet) return "ride"
  // Budget priority → CNG
  if (budgetPriority > 0.5) return km > 6 ? "cng" : "rickshaw"
  return "cng"
}

export async function calculateTraffic(
  origin: { lat: number; lng: number },
  destinations: any[]
) {
  // Placeholder logic returning generic traffic times
  const trafficMap = new Map<number, { mode: string; duration: number }>()
  destinations.forEach((dest, idx) => {
    trafficMap.set(idx, { mode: "ride", duration: 20 })
  })
  return trafficMap
}
