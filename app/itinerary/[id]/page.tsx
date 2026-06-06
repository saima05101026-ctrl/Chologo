"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { ItineraryDetailView } from "@/components/itinerary/itinerary-detail-view"
import { createClient } from "@/lib/supabase/client"
import { normalizeTripForView } from "@/lib/cholo/normalize-trip-view"
import { loadLastPlan, resolveOptionFromPlan } from "@/lib/cholo/preview-storage"

const UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/

export default function ItineraryPage() {
  const params = useParams()
  const router = useRouter()
  const tripId = params.id as string
  const [trip, setTrip] = useState<ReturnType<typeof normalizeTripForView> | null>(null)
  const [loading, setLoading] = useState(true)
  const [fomoEvents, setFomoEvents] = useState<any[]>([])

  useEffect(() => {
    if (tripId === "preview") {
      router.replace("/itinerary/preview")
      return
    }

    const fetchTrip = async () => {
      try {
        const plan = loadLastPlan()
        if (plan && !UUID_REGEX.test(tripId)) {
          const foundOption = resolveOptionFromPlan(plan, tripId)
          if (foundOption) {
            setTrip(normalizeTripForView(foundOption))
            setLoading(false)
            return
          }
          if (plan.tripId === tripId && plan.trip) {
            setTrip(normalizeTripForView(plan.trip))
            setLoading(false)
            return
          }
        }

        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          router.push("/login")
          return
        }

        const { data: tripData } = await supabase
          .from("trips")
          .select(`*, trip_stops (*)`)
          .eq("id", tripId)
          .eq("user_id", user.id)
          .single()

        if (tripData) {
          const tripCity = tripData.city || 'Dhaka'
          const { data: fomoData } = await supabase
            .from('fomo_events')
            .select('id, title, description, badge_label, emoji')
            .eq('city', tripCity)
            .gt('ends_at', new Date().toISOString())
            .order('ends_at', { ascending: true })
            .limit(3)
          if (fomoData) setFomoEvents(fomoData)

          setTrip(
            normalizeTripForView({
              ...tripData,
              stops: (tripData.trip_stops || []).sort(
                (a: { position: number }, b: { position: number }) => a.position - b.position
              ),
            })
          )
        }
      } catch (err) {
        console.error("[Itinerary] Trip fetch error:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchTrip()
  }, [tripId, router])

  if (loading) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-16 flex items-center justify-center">
          <p className="text-muted-foreground animate-pulse">Loading your itinerary...</p>
        </div>
      </main>
    )
  }

  if (!trip) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-16 flex flex-col items-center justify-center gap-4">
          <p className="text-muted-foreground">Itinerary not found.</p>
          <Button onClick={() => router.push("/plan")}>Plan a New Trip</Button>
        </div>
      </main>
    )
  }

  return (
    <ItineraryDetailView trip={trip} mode="saved" onBack={() => router.back()} fomoEvents={fomoEvents} />
  )
}
