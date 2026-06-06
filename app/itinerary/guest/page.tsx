"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  MapPin,
  Clock,
  Wallet,
  Users,
  Navigation,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react"

export default function GuestItineraryPage() {
  const router = useRouter()
  const [trip, setTrip] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('chologo-last-plan') || localStorage.getItem('guest_trip')
      if (raw) {
        const saved = JSON.parse(raw)
        setTrip(saved?.trip ?? saved)
      } else {
        setError('No guest trip found. Please generate a trip first.')
      }
    } catch (err) {
      setError('Failed to load guest trip data.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !trip) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <Card className="max-w-md w-full p-6 border-destructive/50 bg-destructive/5">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <h2 className="font-semibold text-destructive mb-1">Oops!</h2>
                <p className="text-sm text-foreground/70">{error || 'Trip not found'}</p>
              </div>
            </div>
            <Button onClick={() => router.push('/plan')} className="mt-4 w-full">
              Generate a New Trip
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">
            <Badge variant="outline" className="mb-3">Guest Preview</Badge>
            <h1 className="text-3xl font-bold mb-2">
              {trip.title || 'Your Generated Itinerary'}
            </h1>
            <p className="text-foreground/70 mb-6">
              This is a guest preview of your trip. Sign up to save and customize your itinerary.
            </p>
            <Button 
              onClick={() => router.push('/signup')}
              size="lg"
              className="gap-2"
            >
              Sign Up to Save This Trip
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Trip Info Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="p-4">
              <div className="flex items-start gap-3">
                <Wallet className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm text-foreground/70">Total Budget</p>
                  <p className="text-lg font-semibold">৳{trip.budget?.toLocaleString() || 'N/A'}</p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm text-foreground/70">Duration</p>
                  <p className="text-lg font-semibold">{trip.duration || '4-6 hours'}</p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm text-foreground/70">Group Size</p>
                  <p className="text-lg font-semibold">{trip.groupSize || '1'} people</p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm text-foreground/70">Stops</p>
                  <p className="text-lg font-semibold">{trip.stops?.length || 0} places</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Stops List */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Your Itinerary</h2>
            <div className="space-y-3">
              {trip.stops && trip.stops.length > 0 ? (
                trip.stops.map((stop: any, idx: number) => (
                  <Card key={idx} className="p-4 hover:bg-accent/50 transition-colors">
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-semibold text-sm">
                          {idx + 1}
                        </div>
                        {idx < trip.stops.length - 1 && (
                          <div className="w-1 h-8 bg-primary/20 mt-1" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{stop.name}</h3>
                        <div className="flex flex-wrap gap-3 mt-2 text-sm text-foreground/70">
                          {stop.category && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {stop.category}
                            </span>
                          )}
                          {stop.arrive_at && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {stop.arrive_at}
                            </span>
                          )}
                          {stop.duration_minutes && (
                            <span className="flex items-center gap-1">
                              <Navigation className="h-4 w-4" />
                              {stop.duration_minutes} mins
                            </span>
                          )}
                          {stop.est_cost !== undefined && (
                            <span className="flex items-center gap-1">
                              <Wallet className="h-4 w-4" />
                              ৳{stop.est_cost}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-8 text-center text-foreground/70">
                  No stops in this itinerary
                </Card>
              )}
            </div>
          </div>

          {/* CTA Section */}
          <Card className="p-6 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <h3 className="font-semibold text-lg mb-2">Ready to explore Dhaka?</h3>
            <p className="text-foreground/70 mb-4">
              Sign up now to save your trips, get personalized recommendations, and earn badges!
            </p>
            <div className="flex gap-3">
              <Button onClick={() => router.push('/signup')} className="flex-1">
                Create Account
              </Button>
              <Button 
                variant="outline"
                onClick={() => router.push('/plan')}
                className="flex-1"
              >
                Generate Another Trip
              </Button>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}
