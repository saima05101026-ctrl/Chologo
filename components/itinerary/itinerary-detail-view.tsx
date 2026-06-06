"use client"

import { useState, useEffect, useCallback } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { LiveInterventions } from "@/components/itinerary/live-interventions"
import dynamic from "next/dynamic"
import type { TripViewModel } from "@/lib/cholo/normalize-trip-view"
import {
  ArrowLeft,
  MapPin,
  Clock,
  Users,
  CheckCircle2,
  Share2,
  ChevronDown,
  ChevronUp,
  Map,
  Sparkles,
  Ticket,
  Shield,
  Footprints,
  Car,
  X,
  Send,
  MessageCircle,
  Wallet,
  Heart,
  Loader2,
  AlertTriangle,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"

const CholoMap = dynamic(() => import("@/components/cholo-map").then((m) => m.CholoMap), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[500px] rounded-2xl border border-border shadow-lg bg-muted flex items-center justify-center text-muted-foreground animate-pulse">
      Loading Map...
    </div>
  ),
})

function categoryColor(cat?: string | null) {
  const c = (cat || "").toLowerCase()
  if (c.includes("food") || c.includes("restaurant") || c.includes("cafe")) return "bg-coral/10 text-coral"
  if (c.includes("heritage") || c.includes("museum") || c.includes("monument")) return "bg-primary/10 text-primary"
  if (c.includes("shop") || c.includes("market") || c.includes("bazar")) return "bg-gold/10 text-gold"
  if (c.includes("park") || c.includes("scenic") || c.includes("nature")) return "bg-teal/10 text-teal"
  return "bg-secondary text-muted-foreground"
}

export type ItineraryDetailViewProps = {
  trip: TripViewModel
  mode: "preview" | "saved"
  onBack?: () => void
  onSave?: () => void
  saveLoading?: boolean
  saveDisabled?: boolean
  saveLabel?: string
  saveStatusMessage?: string | null
  assistantNarrative?: string
  onTripUpdate?: (stops: TripViewModel["stops"]) => void
  fomoEvents?: Array<{
    id: string
    title: string
    description?: string | null
    badge_label?: string | null
    emoji?: string | null
  }>
}

export function ItineraryDetailView({
  trip,
  mode,
  onBack,
  onSave,
  saveLoading = false,
  saveDisabled = false,
  saveLabel = "Save Trip",
  saveStatusMessage,
  assistantNarrative,
  onTripUpdate,
  fomoEvents = [],
}: ItineraryDetailViewProps) {
  const [completedStops, setCompletedStops] = useState<string[]>([])
  const [showAllStops, setShowAllStops] = useState(false)
  const [selectedStop, setSelectedStop] = useState<TripViewModel["stops"][0] | null>(null)
  const [chatMessage, setChatMessage] = useState("")
  const chatKey = `chologo-chat-${trip.id}`
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(chatKey)
      if (saved) try { return JSON.parse(saved) } catch { /* ignore */ }
    }
    return []
  })
  const [isChatOpen, setIsChatOpen] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem(`${chatKey}-open`) === 'true'
    return false
  })
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [liveStops, setLiveStops] = useState<TripViewModel["stops"]>(trip.stops)
  const [showFullMap, setShowFullMap] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [startCoords, setStartCoords] = useState({ lat: trip.start_lat || 23.7631, lng: trip.start_lng || 90.3826 })

  useEffect(() => {
    localStorage.setItem(chatKey, JSON.stringify(chatMessages))
  }, [chatMessages, chatKey])

  useEffect(() => {
    localStorage.setItem(`${chatKey}-open`, String(isChatOpen))
  }, [isChatOpen, chatKey])

  useEffect(() => {
    if (assistantNarrative && chatMessages.length === 0) {
      const initial = [{ role: "assistant" as const, content: assistantNarrative }]
      setChatMessages(initial)
      setIsChatOpen(true)
    }
  }, [assistantNarrative, chatMessages.length])

  useEffect(() => {
    setLiveStops(trip.stops)
  }, [trip.stops])

  const stops = liveStops
  const visibleStops = showAllStops ? stops : stops.slice(0, 3)
  const remainingStops = stops.length - 3
  const progress = stops.length > 0 ? (completedStops.length / stops.length) * 100 : 0

  const totalEstCost = stops.reduce((sum, s) => sum + (s.est_cost ?? 0), 0)
  const totalTravelCost = stops.reduce((sum, s) => {
    return sum + (s.travel_mode === "walking" ? 0 : s.travel_minutes ? Math.round(s.travel_minutes * 0.8) : 0)
  }, 0)

  const toggleComplete = (stopId: string) => {
    setCompletedStops((prev) =>
      prev.includes(stopId) ? prev.filter((id) => id !== stopId) : [...prev, stopId]
    )
  }

  const handleSendMessage = async () => {
    if (!chatMessage.trim() || isChatLoading) return
    const userText = chatMessage.trim()
    setChatMessages((prev) => [...prev, { role: "user", content: userText }])
    setChatMessage("")
    setIsChatLoading(true)

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          trip: {
            title: trip.title,
            budget: trip.budget,
            duration: trip.title ? String(trip.title) : undefined,
            weather_summary: trip.weather_summary,
            start_lat: startCoords.lat,
            start_lng: startCoords.lng,
            stops: liveStops,
          },
          user_lat: userLocation?.lat,
          user_lng: userLocation?.lng,
          history: chatMessages,
        }),
      })
      const result = await response.json()

      // #region agent log
      fetch('http://127.0.0.1:7459/ingest/4df7e039-f870-4e61-9f6b-167d79e47824', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '41e8a6' },
        body: JSON.stringify({
          sessionId: '41e8a6',
          location: 'itinerary-detail-view.tsx:handleSendMessage',
          message: 'assistant client response',
          data: { success: result.success, hasPatch: !!result.itineraryPatch },
          timestamp: Date.now(),
          hypothesisId: 'H5',
          runId: 'fix',
        }),
      }).catch(() => {})
      // #endregion

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Assistant request failed")
      }

      setChatMessages((prev) => [...prev, { role: "assistant", content: result.reply }])

      if (result.itineraryPatch?.stops?.length) {
        const updated = result.itineraryPatch.stops.map((s: TripViewModel["stops"][0], i: number) => ({
          ...s,
          id: s.id ?? `stop-${i}`,
          position: i,
        }))
        setLiveStops(updated)
        onTripUpdate?.(updated)
      }

      if (result.startPatch) {
        setStartCoords({ lat: result.startPatch.lat, lng: result.startPatch.lng })
      }
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Could not reach the assistant"
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Sorry, I couldn't respond right now. ${errMsg}` },
      ])
    } finally {
      setIsChatLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="pt-24 pb-32 lg:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {mode === "preview" && (
            <div className="mb-6 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <Badge variant="secondary" className="mb-1">
                  Preview
                </Badge>
                <p className="text-sm text-muted-foreground">
                  This itinerary is not saved yet. Review the route, then save when you are ready.
                </p>
              </div>
              {onSave && (
                <Button
                  onClick={onSave}
                  disabled={saveLoading || saveDisabled}
                  className="gap-2 rounded-full shrink-0"
                >
                  {saveLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Heart className="h-4 w-4" />
                  )}
                  {saveLabel}
                </Button>
              )}
            </div>
          )}

          {saveStatusMessage && (
            <div className="mb-6 rounded-2xl border border-border/60 bg-secondary/20 p-4 text-sm">
              {saveStatusMessage}
            </div>
          )}

          <LiveInterventions weatherSummary={trip.weather_summary} trafficLevel={trip.traffic_level} />
          <div className="grid lg:grid-cols-[280px_1fr_320px] gap-8">
            <div className="space-y-6">
              <Button variant="ghost" onClick={onBack} className="gap-2 -ml-2">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              {mode === "preview" && onSave && (
                <Button
                  onClick={onSave}
                  disabled={saveLoading || saveDisabled}
                  className="w-full gap-2 rounded-full lg:hidden"
                >
                  {saveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className="h-4 w-4" />}
                  {saveLabel}
                </Button>
              )}

              <div>
                <h1 className="font-display text-2xl font-bold leading-tight">
                  {trip.title || "Your Itinerary"}
                </h1>
                {trip.city && (
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {trip.city}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {stops.length > 0 && (
                  <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1.5 bg-cyan-500/10 text-cyan-600 border-cyan-500/30">
                    <MapPin className="h-3 w-3" />
                    {stops.length} stops
                  </Badge>
                )}
                {trip.budget != null && (
                  <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1.5 bg-coral/10 text-coral border-coral/30">
                    <Wallet className="h-3 w-3" />
                    ৳{trip.budget.toLocaleString()}
                  </Badge>
                )}
                {trip.group_size != null && (
                  <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1.5 bg-primary/10 text-primary border-primary/30">
                    <Users className="h-3 w-3" />
                    {trip.group_size} {trip.group_size === 1 ? "person" : "people"}
                  </Badge>
                )}
              </div>

              <div className="glass-card rounded-xl p-4 border border-border/50">
                <h3 className="text-sm font-medium mb-3">Trip Progress</h3>
                <Progress value={progress} className="h-2 mb-2" />
                <p className="text-xs text-muted-foreground">
                  {completedStops.length} of {stops.length} stops visited
                </p>
              </div>

              <div className="glass-card rounded-xl p-4 border border-border/50">
                <h3 className="text-sm font-medium mb-3">Safety Status</h3>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-medium text-green-600">All Clear</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  <Shield className="h-3 w-3 inline mr-1" />
                  Route verified safe
                </p>
              </div>

              {fomoEvents && fomoEvents.length > 0 && (
                <div className="glass-card rounded-xl p-4 border border-gold/30 bg-gradient-to-b from-gold/5 to-background">
                  <h3 className="text-sm font-medium mb-3 flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-gold" />
                    Events Near You
                  </h3>
                  <div className="space-y-3">
                    {fomoEvents.slice(0, 3).map((evt) => (
                      <div key={evt.id} className="text-xs">
                        <div className="flex items-start gap-2">
                          <span className="text-base">{evt.emoji || '🎉'}</span>
                          <div className="min-w-0">
                            <p className="font-medium leading-snug">{evt.title}</p>
                            {evt.description && (
                              <p className="text-muted-foreground mt-0.5 line-clamp-2">{evt.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {stops.length > 0 && (
                <div id="trip-map" className="rounded-2xl overflow-hidden border border-border shadow-sm">
                  <CholoMap
                    stops={visibleStops.map((s, idx) => ({
                      lat: s.lat,
                      lng: s.lng,
                      name: s.name,
                      order: idx + 1,
                      category: s.category ?? undefined,
                      est_cost: s.est_cost,
                    }))}
                    startLat={startCoords.lat}
                    startLng={startCoords.lng}
                    trafficLevel={trip.traffic_level as "light" | "moderate" | "heavy" | undefined}
                    onUserLocation={(lat, lng) => setUserLocation({ lat, lng })}
                  />
                </div>
              )}

              {stops.length > 0 ? (
                <div className="relative pl-12">
                  {visibleStops.map((stop, index) => {
                    const stopId = stop.id
                    const isCompleted = completedStops.includes(stopId)
                    const isFirst = index === 0

                    return (
                      <div key={`${stopId}-${index}`} className="relative pb-16 last:pb-0">
                        {index < visibleStops.length - 1 && (
                          <div
                            className="absolute w-0.5 border-l-2 border-dashed border-cyan-400/50"
                            style={{ left: "15px", top: "40px", height: "calc(100% - 24px)" }}
                          />
                        )}

                        {!isFirst && stop.travel_mode && (
                          <div className="absolute left-12 -top-6 z-10 flex items-center gap-1">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-xs gap-1 rounded-full shadow-sm bg-card border",
                                stop.travel_mode === "walking"
                                  ? "bg-teal/10 text-teal border-teal/30"
                                  : "bg-coral/10 text-coral border-coral/30"
                              )}
                            >
                              {stop.travel_mode === "walking" ? (
                                <Footprints className="h-3 w-3" />
                              ) : (
                                <Car className="h-3 w-3" />
                              )}
                              {stop.travel_mode.charAt(0).toUpperCase() + stop.travel_mode.slice(1)}
                              {stop.travel_minutes ? ` • ${stop.travel_minutes} min` : ""}
                            </Badge>
                            {stop.traffic_level && stop.traffic_level !== "light" && (
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-[10px] gap-1 rounded-full shadow-sm border px-2",
                                  stop.traffic_level === "severe" || stop.traffic_level === "heavy"
                                    ? "bg-coral/10 text-coral border-coral/30"
                                    : "bg-gold/10 text-gold border-gold/30"
                                )}
                              >
                                <AlertTriangle className="h-2.5 w-2.5" />
                                {stop.traffic_reason || stop.traffic_level}
                              </Badge>
                            )}
                          </div>
                        )}

                        <div className="flex items-start gap-4">
                          <button
                            type="button"
                            onClick={() => toggleComplete(stopId)}
                            className={cn(
                              "relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all flex-shrink-0",
                              isCompleted
                                ? "bg-cyan-500 text-white"
                                : "bg-cyan-500/20 text-cyan-600 border-2 border-cyan-500"
                            )}
                          >
                            {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
                          </button>

                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedStop(stop)}
                            onKeyDown={(e) => e.key === "Enter" && setSelectedStop(stop)}
                            className={cn(
                              "flex-1 glass-card rounded-xl p-4 border transition-all cursor-pointer",
                              isCompleted
                                ? "border-cyan-500/30 bg-cyan-500/5 opacity-70"
                                : "border-border/50 hover:border-primary/30 hover:shadow-md"
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3
                                    className={cn(
                                      "font-semibold",
                                      isCompleted && "line-through text-muted-foreground"
                                    )}
                                  >
                                    {stop.name}
                                  </h3>
                                  {isFirst && (
                                    <Badge className="bg-cyan-500 text-white text-xs px-2 py-0">
                                      Start
                                    </Badge>
                                  )}
                                </div>
                                {stop.arrive_at && (
                                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                                    <Clock className="h-3 w-3" />
                                    {stop.arrive_at}
                                  </p>
                                )}
                                {(stop.est_cost ?? 0) > 0 && (
                                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Ticket className="h-3 w-3" />
                                    Est. ৳{stop.est_cost}
                                  </p>
                                )}
                              </div>
                              {stop.category && (
                                <Badge
                                  variant="secondary"
                                  className={cn("text-xs flex-shrink-0", categoryColor(stop.category))}
                                >
                                  {stop.category}
                                </Badge>
                              )}
                            </div>
                            {stop.duration_minutes && (
                              <p className="mt-2 text-xs text-muted-foreground">
                                ~{stop.duration_minutes} min visit
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {!showAllStops && remainingStops > 0 && (
                    <div className="relative pt-4">
                      <button
                        type="button"
                        onClick={() => setShowAllStops(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 text-cyan-600 hover:bg-cyan-500/20 transition-colors text-sm font-medium"
                      >
                        See {remainingStops} more stop{remainingStops > 1 ? "s" : ""}
                        <ChevronDown className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-border/50 p-8 text-center">
                  <Sparkles className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                  <p className="text-muted-foreground">No stops found for this itinerary.</p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="glass-card rounded-xl p-5 border border-border/50">
                <h3 className="font-semibold mb-1">Budget Breakdown</h3>
                <p className="text-xs text-muted-foreground mb-5">Estimated spend per person</p>

                {totalEstCost + totalTravelCost > 0 ? (
                  <>
                    <div className="relative w-40 h-40 mx-auto mb-6">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="8" className="text-secondary" />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#20B2AA"
                          strokeWidth="8"
                          strokeDasharray={`${(totalEstCost / (totalEstCost + totalTravelCost)) * 238.76} 238.76`}
                          strokeLinecap="round"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#FF6B6B"
                          strokeWidth="8"
                          strokeDasharray={`${(totalTravelCost / (totalEstCost + totalTravelCost)) * 238.76} 238.76`}
                          strokeDashoffset={`-${(totalEstCost / (totalEstCost + totalTravelCost)) * 238.76}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-lg font-bold">৳{(totalEstCost + totalTravelCost).toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">total est.</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Activities & Entry</span>
                        <span className="text-sm font-medium">৳{totalEstCost}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Transport (est.)</span>
                        <span className="text-sm font-medium">৳{totalTravelCost}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No cost data available.</p>
                )}
              </div>

              {stops.length > 0 && (
                <div className="glass-card rounded-xl p-5 border border-border/50">
                  <h3 className="font-semibold mb-4">Transport Modes</h3>
                  <div className="space-y-3">
                    {Array.from(new Set(stops.map((s) => s.travel_mode).filter(Boolean))).map((modeKey) => {
                      const modeStops = stops.filter((s) => s.travel_mode === modeKey)
                      const modeIcon =
                        modeKey === "walking" ? "🚶" : modeKey === "rickshaw" ? "🛺" : modeKey === "cng" ? "🛵" : modeKey === "metro" ? "🚇" : "🚗"
                      return (
                        <div key={modeKey} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{modeIcon}</span>
                            <span className="text-sm capitalize">{modeKey}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {modeStops.length} leg{modeStops.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              <Button variant="outline" className="w-full gap-2">
                <Share2 className="h-4 w-4" />
                Share Itinerary
              </Button>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className={cn(
          "fixed right-6 w-14 h-14 rounded-full bg-primary text-white shadow-xl flex items-center justify-center hover:bg-primary/90 transition-all hover:scale-105 z-50",
          isChatOpen ? "bottom-80" : "bottom-28"
        )}
        onClick={() => setShowFullMap(true)}
      >
        <Map className="h-6 w-6" />
      </button>

      <div className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border z-40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="w-full py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              <span className="font-medium text-sm">AI Trip Assistant</span>
            </div>
            {isChatOpen ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
          </button>

          {isChatOpen && (
            <div className="pb-4">
              <div className="max-h-48 overflow-y-auto mb-3 space-y-2">
                {chatMessages.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Ask me anything about your trip!
                  </p>
                ) : (
                  chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "text-sm p-3 rounded-xl max-w-[85%]",
                        msg.role === "user" ? "bg-primary text-primary-foreground ml-auto" : "bg-secondary"
                      )}
                    >
                      {msg.content}
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Ask about your trip..."
                  className="flex-1 px-4 py-3 rounded-full border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <Button
                  size="icon"
                  onClick={handleSendMessage}
                  disabled={!chatMessage.trim() || isChatLoading}
                  className="rounded-full"
                >
                  {isChatLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedStop && (
        <div
          className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedStop(null)}
        >
          <div
            className="relative w-full max-w-lg bg-card rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-12 bg-gradient-to-r from-primary/20 to-primary/5 flex items-center px-6">
              <button
                type="button"
                onClick={() => setSelectedStop(null)}
                className="absolute top-2 right-4 w-8 h-8 rounded-full bg-card/80 flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
              {selectedStop.category && (
                <Badge className={cn("text-xs", categoryColor(selectedStop.category))}>
                  {selectedStop.category}
                </Badge>
              )}
            </div>
            <div className="p-6">
              <h2 className="font-display text-2xl font-bold mb-2">{selectedStop.name}</h2>
              <Button
                className="w-full gap-2 mt-4"
                onClick={() => {
                  toggleComplete(selectedStop.id)
                  setSelectedStop(null)
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                Toggle visited
              </Button>
            </div>
          </div>
        </div>
      )}

      {showFullMap && (
        <div className="fixed inset-0 z-50 bg-background flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="font-display font-bold text-lg">Trip Map</h2>
            <button
              type="button"
              onClick={() => setShowFullMap(false)}
              className="p-2 rounded-xl hover:bg-muted transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 min-h-0">
            <CholoMap
              stops={visibleStops.map((s, idx) => ({
                lat: s.lat,
                lng: s.lng,
                name: s.name,
                order: idx + 1,
                category: s.category ?? undefined,
                est_cost: s.est_cost,
              }))}
              startLat={startCoords.lat}
              startLng={startCoords.lng}
              trafficLevel={trip.traffic_level as "light" | "moderate" | "heavy" | undefined}
              className="w-full h-full"
            />
          </div>
        </div>
      )}
    </main>
  )
}
