// Traffic estimation for Dhaka.
// Falls back to time-of-day heuristics; will use Google Directions traffic
// when GOOGLE_MAPS_API_KEY is configured (called from the directions route).

import type { TrafficStatus, TravelMode } from "./types"

export function trafficForHour(hour: number): TrafficStatus {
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
