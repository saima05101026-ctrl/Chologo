"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { ItineraryDetailView } from "@/components/itinerary/itinerary-detail-view"
import { useAuth } from "@/contexts/auth-context"
import { buildSavePayload } from "@/lib/cholo/build-save-payload"
import { normalizeTripForView } from "@/lib/cholo/normalize-trip-view"
import {
  getPreviewTrip,
  updatePlanSavedTrip,
  updatePreviewStops,
  clearPreviewSelection,
  type StoredPlan,
  type TripOption,
} from "@/lib/cholo/preview-storage"
import { saveTripToDatabase } from "@/lib/cholo/save-trip-client"

export default function ItineraryPreviewPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [plan, setPlan] = useState<StoredPlan | null>(null)
  const [option, setOption] = useState<TripOption | null>(null)
  const [optionId, setOptionId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [saveStatus, setSaveStatus] = useState<string | null>(null)

  useEffect(() => {
    const preview = getPreviewTrip()
    if (!preview) {
      setReady(true)
      return
    }

    if (preview.plan.guest) {
      const selected = preview.option
      localStorage.setItem("guest_trip", JSON.stringify(selected))
      router.replace("/itinerary/guest")
      return
    }

    setPlan(preview.plan)
    setOption(preview.option)
    setOptionId(preview.optionId)
    setReady(true)
  }, [router])

  const handleSaveTrip = useCallback(async () => {
    if (!plan || !option || !optionId) return

    if (!isAuthenticated) {
      router.push("/login")
      return
    }

    setSaveLoading(true)
    setSaveStatus(null)

    try {
      const payload = buildSavePayload(plan, option)
      const result = await saveTripToDatabase(payload)

      if (!result.success) {
        if (result.tripId && result.code === "ROLLBACK_FAILED") {
          setSaveStatus(
            "Trip was saved without stops. Open your profile to delete it and try saving again."
          )
        } else {
          setSaveStatus(result.error)
        }
        return
      }

      updatePlanSavedTrip(optionId, result.tripId)
      clearPreviewSelection()

      router.replace(`/itinerary/${result.tripId}`)
    } catch (error) {
      console.error("[Preview] Save trip error:", error)
      setSaveStatus("Unable to save trip right now. Please try again.")
    } finally {
      setSaveLoading(false)
    }
  }, [plan, option, optionId, isAuthenticated, router])

  if (!ready || authLoading) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-16 flex items-center justify-center">
          <p className="text-muted-foreground animate-pulse">Loading preview...</p>
        </div>
      </main>
    )
  }

  if (!plan || !option) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-16 flex flex-col items-center justify-center gap-4 px-4">
          <p className="text-muted-foreground text-center">
            No itinerary preview found. Choose an option from your results first.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => router.push("/results")}>
              Back to Results
            </Button>
            <Button onClick={() => router.push("/plan")}>Plan a New Trip</Button>
          </div>
        </div>
      </main>
    )
  }

  const tripView = normalizeTripForView(option)

  return (
    <ItineraryDetailView
      trip={tripView}
      mode="preview"
      onBack={() => router.push("/results")}
      onSave={handleSaveTrip}
      saveLoading={saveLoading}
      saveLabel="Save Trip"
      saveStatusMessage={saveStatus}
      assistantNarrative={plan?.assistantNarrative as string | undefined}
      fomoEvents={plan?.fomoEvents as any[] | undefined}
      onTripUpdate={(stops) => {
        if (optionId) {
          updatePreviewStops(optionId, stops)
          setOption((prev) => (prev ? { ...prev, stops } : prev))
        }
      }}
    />
  )
}
