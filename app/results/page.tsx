"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ScoreBreakdown } from "@/components/results/score-breakdown"
import { setPreviewSelection, loadLastPlan } from "@/lib/cholo/preview-storage"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Sparkles,
  ArrowRight,
  Clock,
  RefreshCw,
  Heart,
  Share2,
  ChevronDown,
  ChevronUp,
  Thermometer,
  Wallet,
  Users,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"

const modeLabels: Record<string, string> = {
  budget: "Budget Savior Mode",
  balanced: "Balanced Mode",
  comfort: "Max Comfort Mode",
}

export default function ResultsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const [plan, setPlan] = useState<any | null>(null)
  const [expandedCard, setExpandedCard] = useState<string | null>(null)
  const [likedOptions, setLikedOptions] = useState<string[]>([])
  const [tripMode, setTripMode] = useState<string>("balanced")

  const loadPlanFromStorage = useCallback(() => {
    const parsed = loadLastPlan()
    if (parsed) {
      setPlan(parsed)
      if (parsed.tripMode) setTripMode(parsed.tripMode as string)
    }
  }, [])

  useEffect(() => {
    loadPlanFromStorage()
    const onVisible = () => {
      if (document.visibilityState === 'visible') loadPlanFromStorage()
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'chologo-last-plan') loadPlanFromStorage()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('storage', onStorage)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('storage', onStorage)
    }
  }, [loadPlanFromStorage])

  useEffect(() => {
    if (pathname === '/results') loadPlanFromStorage()
  }, [pathname, loadPlanFromStorage])

  const savedTripsMap = plan?.savedTrips ?? {}

  const tripOptions = plan?.tripOptions ?? (plan?.trip ? [plan.trip] : [])

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setLikedOptions((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const openPreview = (id: string) => {
    if (!plan) return

    const selectedTrip = tripOptions.find((option: any) => option.id === id) ?? plan.trip
    if (!selectedTrip) return

    if (plan.guest) {
      localStorage.setItem("guest_trip", JSON.stringify(selectedTrip))
      router.push("/itinerary/guest")
      return
    }

    const savedId = savedTripsMap[id]
    if (savedId) {
      router.push(`/itinerary/${savedId}`)
      return
    }

    setPreviewSelection(plan, id)
    router.push("/itinerary/preview")
  }

  const viewSavedTrip = (optionId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const savedId = savedTripsMap[optionId]
    if (savedId) {
      router.push(`/itinerary/${savedId}`)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {plan?.weather && (
            <div className="mb-8 p-4 rounded-2xl bg-gradient-to-r from-teal/10 to-primary/10 border border-teal/20">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-teal/20 flex items-center justify-center">
                    <Thermometer className="h-6 w-6 text-teal" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-semibold">
                        {plan.weather.condition.toUpperCase()}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {plan.weather.temperature_c}°C
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        Rain: {plan.weather.precipitation_probability}%
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {plan.weather.summary}
                    </p>
                  </div>
                </div>
                <Badge className="bg-teal/20 text-teal border-0 gap-1">
                  <Sparkles className="h-3 w-3" />
                  Weather-Optimized
                </Badge>
              </div>
            </div>
          )}

          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-card border border-border/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Scoring engine optimization</p>
                <p className="font-semibold text-sm">{modeLabels[tripMode] || "Balanced Mode"}</p>
              </div>
            </div>
            <div className="text-xs text-muted-foreground">
              Weights:{" "}
              {tripMode === "budget" && <span className="font-mono">w₁=0.45 budget-priority</span>}
              {tripMode === "comfort" && <span className="font-mono">w₂+w₄ boosted distance/comfort</span>}
              {tripMode === "balanced" && <span className="font-mono">w₁..w₅ = 0.20 each</span>}
            </div>
          </div>

          {plan?.fomoEvents?.length > 0 && (
            <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {plan.fomoEvents.slice(0, 3).map((evt: any) => (
                <div
                  key={evt.id}
                  className="rounded-2xl border border-gold/30 bg-gradient-to-r from-gold/5 to-background p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl">{evt.emoji || '🎉'}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className="bg-gold/20 text-foreground border-0 text-[10px] whitespace-nowrap">
                          <Zap className="h-2.5 w-2.5 mr-0.5" />
                          {evt.badge_label || 'Limited'}
                        </Badge>
                      </div>
                      <p className="text-xs font-medium leading-snug">{evt.title}</p>
                      {evt.description && (
                        <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{evt.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mb-10">
            <Badge variant="secondary" className="mb-4 gap-1">
              <Sparkles className="h-3 w-3" />
              AI-Curated For You
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mb-3">
              Your <span className="text-primary">Personalized</span> Options
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              We analyzed 500+ spots and found these perfect matches based on your preferences.
              Each itinerary shows why it was selected for you.
            </p>
          </div>

          <div className="space-y-6">
            {tripOptions.length > 0 ? (
              tripOptions.map((option: any, index: number) => {
                const isSaved = !!savedTripsMap[option.id]

                return (
                  <div
                    key={option.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openPreview(option.id)}
                    onKeyDown={(e) => e.key === "Enter" && openPreview(option.id)}
                    className={cn(
                      "glass-card rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer",
                      expandedCard === option.id
                        ? "border-primary shadow-xl shadow-primary/10"
                        : "border-border/50 hover:border-primary/30"
                    )}
                  >
                    <div className="flex flex-col lg:flex-row">
                      <div className="relative lg:w-72 h-48 lg:h-auto flex-shrink-0">
                        <img
                          src={
                            option.cover_image ||
                            "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop"
                          }
                          alt={option.title || "Generated itinerary"}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent lg:bg-gradient-to-r" />
                        <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-card/90 backdrop-blur-sm flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-sm font-semibold">
                            {plan.scores
                              ? Math.round(
                                  (plan.scores.budget +
                                    plan.scores.distance +
                                    plan.scores.safety +
                                    plan.scores.comfort +
                                    plan.scores.rating) /
                                    5
                                )
                              : 0}
                            % Match
                          </span>
                        </div>
                        <div className="absolute bottom-4 left-4 lg:bottom-auto lg:top-4 lg:left-auto lg:right-4">
                          <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-lg">
                            #{index + 1}
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 p-6">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-display text-xl font-bold mb-2">
                              {option.title || `Personalized itinerary`}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-4">
                              {option.description ||
                                `A custom itinerary generated from your selected preferences.`}
                            </p>

                            <div className="flex flex-wrap gap-2 mb-4">
                              {plan.weather?.summary && (
                                <Badge variant="secondary" className="text-xs">
                                  <Thermometer className="h-3 w-3" />
                                  {plan.weather.summary}
                                </Badge>
                              )}
                              <Badge variant="secondary" className="text-xs">
                                {modeLabels[tripMode] || "Balanced Mode"}
                              </Badge>
                              {isSaved && (
                                <Badge variant="outline" className="text-xs text-primary border-primary/30">
                                  Saved
                                </Badge>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1.5">
                                <Clock className="h-4 w-4" />
                                {option.duration || "4-6 hours"}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Wallet className="h-4 w-4" />
                                ৳
                                {option.budget?.toLocaleString
                                  ? option.budget.toLocaleString()
                                  : option.budget ?? "—"}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Users className="h-4 w-4" />
                                {option.groupSize ?? "1-2"} people
                              </div>
                            </div>
                          </div>

                          <div className="flex sm:flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                            <Button
                              size="icon"
                              variant="outline"
                              className="rounded-full"
                              onClick={(e) => toggleLike(option.id, e)}
                            >
                              <Heart
                                className={cn(
                                  "h-4 w-4",
                                  likedOptions.includes(option.id) && "fill-coral text-coral"
                                )}
                              />
                            </Button>
                            <Button size="icon" variant="outline" className="rounded-full">
                              <Share2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-border" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setExpandedCard(expandedCard === option.id ? null : option.id)}
                        className="w-full px-6 py-3 flex items-center justify-between hover:bg-secondary/50 transition-colors"
                      >
                        <span className="text-sm font-medium">
                          {option.stops?.length ?? 0} stops in this itinerary
                        </span>
                        {expandedCard === option.id ? (
                          <ChevronUp className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-muted-foreground" />
                        )}
                      </button>

                      {expandedCard === option.id && (
                        <div className="px-6 pb-6 animate-in slide-in-from-top-2 duration-200">
                          <div className="mb-6">
                            <ScoreBreakdown
                              scores={
                                plan.scores ?? {
                                  budget: 0,
                                  distance: 0,
                                  safety: 0,
                                  comfort: 0,
                                  rating: 0,
                                }
                              }
                              mode={modeLabels[tripMode]}
                            />
                          </div>

                          <div className="relative pl-8 space-y-4">
                            {(option.stops ?? []).slice(0, 4).map((stop: any, stopIndex: number) => (
                              <div key={`${stop.id || stop.name}-${stopIndex}`} className="relative">
                                {stopIndex < (option.stops?.length ?? 0) - 1 && (
                                  <div className="absolute left-[-20px] top-8 w-0.5 h-full bg-border" />
                                )}
                                <div
                                  className={cn(
                                    "absolute left-[-24px] top-1 w-3 h-3 rounded-full border-2",
                                    stopIndex === 0
                                      ? "bg-primary border-primary"
                                      : "bg-background border-primary"
                                  )}
                                />

                                <div className="flex items-start justify-between">
                                  <div>
                                    <span className="text-xs text-muted-foreground">
                                      {stop.arrive_at || "TBD"}
                                    </span>
                                    <h4 className="font-medium">{stop.name}</h4>
                                    <Badge variant="secondary" className="text-xs mt-1">
                                      {stop.category || stop.type || "Stop"}
                                    </Badge>
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {stop.duration_minutes ? `${stop.duration_minutes} min` : "60 min"}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                            {isSaved ? (
                              <Button
                                onClick={(e) => viewSavedTrip(option.id, e)}
                                className="flex-1 gap-2 rounded-full"
                              >
                                View Saved Trip
                                <ArrowRight className="h-4 w-4" />
                              </Button>
                            ) : (
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openPreview(option.id)
                                }}
                                className="flex-1 gap-2 rounded-full"
                              >
                                View Itinerary
                                <ArrowRight className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              className="gap-2 rounded-full"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <RefreshCw className="h-4 w-4" />
                              Get Similar
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="rounded-2xl border border-border/50 p-8 text-center">
                <p className="text-muted-foreground mb-4">
                  No itinerary data found. Generate a plan to see your personalized results.
                </p>
                <Button onClick={() => router.push("/plan")}>Create a Plan</Button>
              </div>
            )}
          </div>

          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground mb-4">Not quite what you&apos;re looking for?</p>
            <Button variant="outline" className="gap-2 rounded-full">
              <RefreshCw className="h-4 w-4" />
              Generate New Options
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
