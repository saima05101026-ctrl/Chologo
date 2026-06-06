"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import {
  MapPin,
  Star,
  Clock,
  Heart,
  Share2,
  ArrowLeft,
  Wallet,
  Thermometer,
  Shield,
  Wifi,
  Wind,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"

const CATEGORY_COLORS: Record<string, string> = {
  food: "bg-coral/10 text-coral border-coral/30",
  cafe: "bg-teal/10 text-teal border-teal/30",
  heritage: "bg-primary/10 text-primary border-primary/30",
  art: "bg-purple-500/10 text-purple-500 border-purple-500/30",
  shopping: "bg-gold/10 text-gold border-gold/30",
  park: "bg-green-500/10 text-green-500 border-green-500/30",
  nightlife: "bg-indigo-500/10 text-indigo-500 border-indigo-500/30",
  adventure: "bg-orange-500/10 text-orange-500 border-orange-500/30",
  culture: "bg-blue-500/10 text-blue-500 border-blue-500/30",
  market: "bg-amber-500/10 text-amber-500 border-amber-500/30",
  viewpoint: "bg-cyan-500/10 text-cyan-500 border-cyan-500/30",
}

const CATEGORY_IMAGES: Record<string, string> = {
  food: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1200&h=600&fit=crop",
  cafe: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200&h=600&fit=crop",
  heritage: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=1200&h=600&fit=crop",
  art: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=1200&h=600&fit=crop",
  shopping: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=1200&h=600&fit=crop",
  park: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=1200&h=600&fit=crop",
  nightlife: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&h=600&fit=crop",
  adventure: "https://images.unsplash.com/photo-1530866495560-507c9fa7cd06?w=1200&h=600&fit=crop",
  culture: "https://images.unsplash.com/photo-1499159058454-75067059248a?w=1200&h=600&fit=crop",
  market: "https://images.unsplash.com/photo-1590736969955-71cc94901144?w=1200&h=600&fit=crop",
  viewpoint: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=1200&h=600&fit=crop",
}

type Place = {
  id: string
  name: string
  category: string
  area: string | null
  lat: number
  lng: number
  description: string | null
  cost_min: number
  cost_max: number
  avg_rating: number
  rating_count: number
  indoor: boolean
  ac_available: boolean
  open_hour: number
  close_hour: number
  safety_score: number
  popularity_score: number | null
  hidden_gem_score: number | null
  local_favorite: boolean | null
}

function isOpenNow(openHour: number, closeHour: number): boolean {
  const now = new Date()
  const hour = now.getHours()
  if (closeHour <= openHour) {
    return hour >= openHour || hour < closeHour
  }
  return hour >= openHour && hour < closeHour
}

function formatHour(h: number): string {
  if (h === 0) return "12 AM"
  if (h < 12) return `${h} AM`
  if (h === 12) return "12 PM"
  return `${h - 12} PM`
}

export default function PlaceDetailPage() {
  const params = useParams()
  const [place, setPlace] = useState<Place | null>(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from("places")
      .select("*")
      .eq("id", params.id)
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setPlace(data as Place)
        }
        setLoading(false)
      })
  }, [params.id])

  if (loading) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 pb-16 lg:pt-32 lg:pb-24 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </main>
    )
  }

  if (!place) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 pb-16 lg:pt-32 lg:pb-24 text-center">
          <h1 className="text-2xl font-bold mb-4">Place not found</h1>
          <Button asChild>
            <Link href="/explore">Back to Explore</Link>
          </Button>
        </div>
        <Footer />
      </main>
    )
  }

  const open = isOpenNow(place.open_hour, place.close_hour)
  const image = CATEGORY_IMAGES[place.category] || CATEGORY_IMAGES.food
  const avgCost = Math.round((place.cost_min + place.cost_max) / 2)
  const isHiddenGem = (place.hidden_gem_score ?? 0) > 20

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className="pt-20 lg:pt-24">
        {/* Back Nav */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>
        </div>

        {/* Hero Image */}
        <div className="relative h-[40vh] lg:h-[50vh]">
          <img
            src={image}
            alt={place.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-12">
            <div className="mx-auto max-w-7xl">
              <Badge className={cn("mb-3 border", CATEGORY_COLORS[place.category] || "bg-secondary")}>
                {place.category}
              </Badge>
              <h1 className="text-3xl lg:text-5xl font-bold text-white mb-2">{place.name}</h1>
              <div className="flex items-center gap-4 text-white/80 text-sm">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {place.area || "Dhaka"}
                </span>
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-gold text-gold" /> {place.avg_rating.toFixed(1)} ({place.rating_count})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 lg:py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-8">
              {place.description && (
                <section>
                  <h2 className="text-xl font-semibold mb-3">About</h2>
                  <p className="text-muted-foreground leading-relaxed">{place.description}</p>
                </section>
              )}

              {/* Map placeholder */}
              <section>
                <h2 className="text-xl font-semibold mb-3">Location</h2>
                <div className="aspect-[2/1] rounded-xl bg-secondary flex items-center justify-center overflow-hidden">
                  <iframe
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${place.lng - 0.01}%2C${place.lat - 0.01}%2C${place.lng + 0.01}%2C${place.lat + 0.01}&layer=mapnik&marker=${place.lat}%2C${place.lng}`}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    title={`${place.name} location`}
                    className="rounded-xl"
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
                </p>
              </section>

              {/* Nearby Places CTA */}
              <section className="bg-card rounded-xl border border-border/50 p-6">
                <h2 className="text-lg font-semibold mb-2">Plan Your Visit</h2>
                <p className="text-muted-foreground mb-4">
                  Add this place to a custom itinerary with nearby attractions
                </p>
                <Button asChild>
                  <Link href={`/plan?lat=${place.lat}&lng=${place.lng}&name=${encodeURIComponent(place.name)}`}>
                    Plan Trip Here
                  </Link>
                </Button>
              </section>
            </div>

            {/* Sidebar Info */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full h-10 w-10"
                  onClick={() => setLiked(!liked)}
                >
                  <Heart className={cn("h-4 w-4", liked && "fill-coral text-coral")} />
                </Button>
                <Button variant="outline" size="icon" className="rounded-full h-10 w-10">
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button className="flex-1 rounded-full" asChild>
                  <Link href={`/plan?lat=${place.lat}&lng=${place.lng}&name=${encodeURIComponent(place.name)}`}>
                    Add to Trip
                  </Link>
                </Button>
              </div>

              {/* Status Card */}
              <div className="bg-card rounded-xl border border-border/50 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge className={cn(open ? "bg-green-500/15 text-green-600" : "bg-muted")}>
                    {open ? "Open Now" : `Opens ${formatHour(place.open_hour)}`}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Hours</span>
                  <span className="text-sm font-medium">
                    {formatHour(place.open_hour)} - {formatHour(place.close_hour)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Average Cost</span>
                  <span className="text-sm font-medium">৳{avgCost.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Rating</span>
                  <span className="text-sm font-medium flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                    {place.avg_rating.toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Amenities */}
              <div className="bg-card rounded-xl border border-border/50 p-5">
                <h3 className="font-semibold mb-3">Amenities</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center",
                      place.indoor ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground/50"
                    )}>
                      <Wind className="h-4 w-4" />
                    </div>
                    <span className={cn("text-sm", !place.indoor && "text-muted-foreground/50")}>
                      Indoor Seating
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center",
                      place.ac_available ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground/50"
                    )}>
                      <Thermometer className="h-4 w-4" />
                    </div>
                    <span className={cn("text-sm", !place.ac_available && "text-muted-foreground/50")}>
                      Air Conditioning
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <Shield className="h-4 w-4" />
                    </div>
                    <span className="text-sm">Safety Score: {place.safety_score}/100</span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {place.local_favorite && (
                  <Badge variant="secondary" className="rounded-full">
                    Local Favorite
                  </Badge>
                )}
                {isHiddenGem && (
                  <Badge variant="secondary" className="rounded-full">
                    Hidden Gem
                  </Badge>
                )}
                {place.indoor && (
                  <Badge variant="outline" className="rounded-full">
                    Indoor
                  </Badge>
                )}
                {place.ac_available && (
                  <Badge variant="outline" className="rounded-full">
                    Aircon
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  )
}
