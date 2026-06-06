"use client"

import { useState, useMemo } from "react"
import { Badge } from "@/components/ui/badge"
import { CloudRain, AlertTriangle, X, Sparkles, Clock, Thermometer, Car } from "lucide-react"
import type { WeatherSnapshot } from "@/lib/cholo/types"

type LiveInterventionsProps = {
  weatherSummary?: string | null
  weather?: WeatherSnapshot | null
  trafficLevel?: string | null
}

export function LiveInterventions({ weatherSummary, weather, trafficLevel }: LiveInterventionsProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const dismiss = (id: string) => setDismissed((prev) => new Set(prev).add(id))

  const dhakaTime = useMemo(() =>
    new Date().toLocaleTimeString("en-BD", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", hour12: true }),
  [])

  const weatherAlert = useMemo(() => {
    if (weather?.condition === "rain" || weather?.condition === "thunderstorm") {
      return {
        id: "weather-rain",
        icon: CloudRain,
        title: "Rain Expected — Plan B Ready",
        badge: "Auto-optimized",
        badgeClass: "bg-teal/20 text-teal",
        message: `${weather.summary} We've prioritized indoor and covered stops for your comfort. (Dhaka: ${dhakaTime})`,
      }
    }
    if (weatherSummary?.toLowerCase().includes("rain") || weatherSummary?.toLowerCase().includes("thunder")) {
      return {
        id: "weather-rain",
        icon: CloudRain,
        title: "Rain Expected",
        badge: "Weather-aware routing",
        badgeClass: "bg-teal/20 text-teal",
        message: `Your itinerary accounts for the forecast: ${weatherSummary}. (Dhaka: ${dhakaTime})`,
      }
    }
    if (weather || weatherSummary) {
      return {
        id: "weather-clear",
        icon: Thermometer,
        title: weather ? `${weather.condition === "clear" ? "Clear Skies" : "Fair Weather"}` : "Current Conditions",
        badge: "Weather-aware routing",
        badgeClass: "bg-teal/20 text-teal",
        message: `${weather ? weather.summary : `Forecast: ${weatherSummary}`} (Dhaka: ${dhakaTime})`,
      }
    }
    return null
  }, [weather, weatherSummary, dhakaTime])

  const trafficAlert = useMemo(() => {
    if (!trafficLevel || trafficLevel === "clear" || trafficLevel === "light") return null
    const isHigh = trafficLevel === "severe" || trafficLevel === "heavy"
    return {
      id: "traffic",
      icon: Car,
      title: isHigh ? `Heavy Traffic Expected` : `Moderate Traffic`,
      badge: isHigh ? "Allow extra time" : "Typical city conditions",
      badgeClass: isHigh ? "bg-coral/20 text-coral" : "bg-gold/20 text-gold",
      cardClass: isHigh
        ? "border-coral/30 from-coral/10 via-coral/5 to-background"
        : "border-gold/30 from-gold/10 via-gold/5 to-background",
      iconClass: isHigh ? "bg-coral/20 text-coral" : "bg-gold/20 text-gold",
      message: isHigh
        ? `Expected ${trafficLevel} traffic during your trip. Your route accounts for delays.`
        : `Expected ${trafficLevel} traffic — your plan is adjusted accordingly.`,
    }
  }, [trafficLevel])

  const visible = useMemo(() => {
    const ids: { id: string; type: string }[] = []
    if (weatherAlert && !dismissed.has(weatherAlert.id)) ids.push({ id: weatherAlert.id, type: "weather" })
    if (trafficAlert && !dismissed.has(trafficAlert.id)) ids.push({ id: trafficAlert.id, type: "traffic" })
    return ids
  }, [weatherAlert, trafficAlert, dismissed])

  if (visible.length === 0) return null

  return (
    <div className="space-y-3 mb-6">
      {visible.map((item) => {
        if (item.type === "traffic" && trafficAlert) {
          const Icon = trafficAlert.icon
          return (
            <div
              key={item.id}
              className={`relative overflow-hidden rounded-2xl border bg-gradient-to-r p-4 lg:p-5 ${trafficAlert.cardClass}`}
            >
              <button
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss alert"
                className="absolute top-3 right-3 w-7 h-7 rounded-full hover:bg-foreground/10 flex items-center justify-center transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-start gap-3 pr-8">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${trafficAlert.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h4 className="font-semibold text-sm">{trafficAlert.title}</h4>
                    <Badge className={`${trafficAlert.badgeClass} border-0 text-[10px] gap-1`}>
                      <Sparkles className="h-2.5 w-2.5" />
                      {trafficAlert.badge}
                    </Badge>
                  </div>
                  <p className="text-xs lg:text-sm text-muted-foreground">
                    {trafficAlert.message}
                  </p>
                </div>
              </div>
            </div>
          )
        }
        if (item.type === "weather" && weatherAlert) {
          const Icon = weatherAlert.icon
          return (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-2xl border border-teal/30 bg-gradient-to-r from-teal/10 via-teal/5 to-background p-4 lg:p-5"
            >
              <button
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss alert"
                className="absolute top-3 right-3 w-7 h-7 rounded-full hover:bg-foreground/10 flex items-center justify-center transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-start gap-3 pr-8">
                <div className="w-10 h-10 rounded-xl bg-teal/20 text-teal flex items-center justify-center flex-shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h4 className="font-semibold text-sm">{weatherAlert.title}</h4>
                    <Badge className={`${weatherAlert.badgeClass} border-0 text-[10px] gap-1`}>
                      <Sparkles className="h-2.5 w-2.5" />
                      {weatherAlert.badge}
                    </Badge>
                  </div>
                  <p className="text-xs lg:text-sm text-muted-foreground">
                    {weatherAlert.message}
                  </p>
                </div>
              </div>
            </div>
          )
        }
        return null
      })}
    </div>
  )
}
