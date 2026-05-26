"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ScoreBreakdown, type ScoreFactors } from "@/components/results/score-breakdown"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Sparkles, 
  ArrowRight, 
  MapPin,
  Clock,
  Star,
  RefreshCw,
  Heart,
  Share2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Thermometer,
  Check,
  Navigation,
  Wallet,
  Users,
  Zap
} from "lucide-react"
import { cn } from "@/lib/utils"

// Mock curated results data
const curatedOptions: Array<{
  id: number
  title: string
  description: string
  duration: string
  budget: string
  rating: number
  reviews: number
  matchScore: number
  image: string
  tags: { label: string; icon: typeof Droplets; type: string }[]
  stops: { name: string; type: string; time: string; duration: string }[]
  scores: ScoreFactors
  fomo?: { label: string; expires: string }
}> = [
  {
    id: 1,
    title: "Old Dhaka Heritage & Food Trail",
    description: "A perfect blend of history and flavors. Walk through centuries-old streets, taste legendary biryani, and discover hidden architectural gems.",
    duration: "5-6 hours",
    budget: "৳1,200",
    rating: 4.9,
    reviews: 245,
    matchScore: 98,
    image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&h=400&fit=crop",
    tags: [
      { label: "Rain-Safe", icon: Droplets, type: "weather" },
      { label: "Budget Match", icon: Wallet, type: "budget" },
      { label: "Top Rated", icon: Star, type: "rating" },
    ],
    stops: [
      { name: "Ahsan Manzil", type: "Heritage", time: "10:00 AM", duration: "1.5h" },
      { name: "Haji Biryani", type: "Food", time: "12:00 PM", duration: "1h" },
      { name: "Star Mosque", type: "Heritage", time: "1:30 PM", duration: "45m" },
      { name: "Shankhari Bazaar", type: "Culture", time: "2:30 PM", duration: "1h" },
      { name: "Al Razzaque", type: "Food", time: "4:00 PM", duration: "45m" },
    ],
    scores: { budget: 96, distance: 88, safety: 94, comfort: 78, rating: 98 },
    fomo: { label: "Puran Dhaka Food Festival inside this route", expires: "Tonight only" },
  },
  {
    id: 2,
    title: "Gulshan Cafe Crawl & Art Scene",
    description: "Modern Dhaka at its finest. Specialty coffee, contemporary art galleries, and Instagram-worthy spots in the diplomatic zone.",
    duration: "4-5 hours",
    budget: "৳1,800",
    rating: 4.7,
    reviews: 156,
    matchScore: 92,
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop",
    tags: [
      { label: "AC Cooled", icon: Thermometer, type: "weather" },
      { label: "WiFi Available", icon: Check, type: "amenity" },
      { label: "Photo Spots", icon: Star, type: "feature" },
    ],
    stops: [
      { name: "North End Coffee", type: "Cafe", time: "10:00 AM", duration: "1h" },
      { name: "Bengal Gallery", type: "Art", time: "11:30 AM", duration: "1h" },
      { name: "Holey Artisan", type: "Lunch", time: "1:00 PM", duration: "1.5h" },
      { name: "Dhaka Art Center", type: "Art", time: "3:00 PM", duration: "1h" },
      { name: "The Daily Star Centre", type: "Shopping", time: "4:30 PM", duration: "1h" },
    ],
    scores: { budget: 72, distance: 92, safety: 96, comfort: 95, rating: 88 },
  },
  {
    id: 3,
    title: "Budget Street Food Safari",
    description: "Taste the authentic flavors of Dhaka without breaking the bank. From fuchka to jilapi, experience street food heaven.",
    duration: "3-4 hours",
    budget: "৳500",
    rating: 4.8,
    reviews: 312,
    matchScore: 88,
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=400&fit=crop",
    tags: [
      { label: "Super Saver", icon: Wallet, type: "budget" },
      { label: "Local Favorite", icon: Heart, type: "feature" },
      { label: "Walking Tour", icon: Navigation, type: "transport" },
    ],
    stops: [
      { name: "Dhaka University TSC", type: "Start", time: "4:00 PM", duration: "30m" },
      { name: "Madhur Canteen", type: "Snacks", time: "4:45 PM", duration: "30m" },
      { name: "New Market Area", type: "Street Food", time: "5:30 PM", duration: "1h" },
      { name: "Dhanmondi Lake", type: "Walk", time: "7:00 PM", duration: "45m" },
      { name: "Star Kabab", type: "Dinner", time: "8:00 PM", duration: "1h" },
    ],
    scores: { budget: 99, distance: 80, safety: 82, comfort: 65, rating: 90 },
  },
]

const modeLabels: Record<string, string> = {
  budget: "Budget Savior Mode",
  balanced: "Balanced Mode",
  comfort: "Max Comfort Mode",
}

// Weather banner data
const weatherData = {
  condition: "Partly Cloudy",
  temp: "32°C",
  humidity: "75%",
  advisory: "Warm afternoon expected. We've prioritized AC venues and included hydration breaks.",
}

export default function ResultsPage() {
  const router = useRouter()
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [expandedCard, setExpandedCard] = useState<number | null>(1)
  const [likedOptions, setLikedOptions] = useState<number[]>([])
  const [tripMode, setTripMode] = useState<string>("balanced")

  useEffect(() => {
    try {
      const raw = localStorage.getItem("chologo-last-plan")
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed?.tripMode) setTripMode(parsed.tripMode)
      }
    } catch {}
  }, [])

  const toggleLike = (id: number) => {
    setLikedOptions((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const handleSelectItinerary = (id: number) => {
    setSelectedOption(id)
    router.push(`/itinerary/${id}`)
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Weather Advisory Banner */}
          <div className="mb-8 p-4 rounded-2xl bg-gradient-to-r from-teal/10 to-primary/10 border border-teal/20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-teal/20 flex items-center justify-center">
                  <Thermometer className="h-6 w-6 text-teal" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-semibold">{weatherData.condition}</span>
                    <Badge variant="secondary" className="text-xs">{weatherData.temp}</Badge>
                    <Badge variant="secondary" className="text-xs">Humidity: {weatherData.humidity}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{weatherData.advisory}</p>
                </div>
              </div>
              <Badge className="bg-teal/20 text-teal border-0 gap-1">
                <Sparkles className="h-3 w-3" />
                Weather-Optimized
              </Badge>
            </div>
          </div>

          {/* Mode Banner */}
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

          {/* Page Header */}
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

          {/* Curated Options Grid */}
          <div className="space-y-6">
            {curatedOptions.map((option, index) => (
              <div
                key={option.id}
                className={cn(
                  "glass-card rounded-2xl overflow-hidden border transition-all duration-300",
                  expandedCard === option.id 
                    ? "border-primary shadow-xl shadow-primary/10" 
                    : "border-border/50 hover:border-primary/30"
                )}
              >
                {/* Card Header */}
                <div className="flex flex-col lg:flex-row">
                  {/* Image */}
                  <div className="relative lg:w-72 h-48 lg:h-auto flex-shrink-0">
                    <img
                      src={option.image}
                      alt={option.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent lg:bg-gradient-to-r" />
                    
                    {/* Match Score */}
                    <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-card/90 backdrop-blur-sm flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-sm font-semibold">{option.matchScore}% Match</span>
                    </div>

                    {/* Rank Badge */}
                    <div className="absolute bottom-4 left-4 lg:bottom-auto lg:top-4 lg:left-auto lg:right-4">
                      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-lg">
                        #{index + 1}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-display text-xl font-bold mb-2">{option.title}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{option.description}</p>

                        {/* Smart Tags */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {option.fomo && (
                            <Badge className="gap-1.5 text-xs bg-gold/20 text-foreground border-gold/40 animate-pulse">
                              <Zap className="h-3 w-3" />
                              {option.fomo.label} · {option.fomo.expires}
                            </Badge>
                          )}
                          {option.tags.map((tag) => (
                            <Badge
                              key={tag.label}
                              variant="secondary"
                              className={cn(
                                "gap-1.5 text-xs",
                                tag.type === "weather" && "bg-teal/10 text-teal border-teal/20",
                                tag.type === "budget" && "bg-gold/10 text-gold border-gold/20",
                                tag.type === "rating" && "bg-coral/10 text-coral border-coral/20",
                                tag.type === "feature" && "bg-primary/10 text-primary border-primary/20",
                                tag.type === "amenity" && "bg-green-500/10 text-green-600 border-green-500/20",
                                tag.type === "transport" && "bg-indigo-500/10 text-indigo-600 border-indigo-500/20"
                              )}
                            >
                              <tag.icon className="h-3 w-3" />
                              {tag.label}
                            </Badge>
                          ))}
                        </div>

                        {/* Meta Info */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4" />
                            {option.duration}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Wallet className="h-4 w-4" />
                            {option.budget}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Star className="h-4 w-4 fill-gold text-gold" />
                            {option.rating} ({option.reviews} reviews)
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex sm:flex-col gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => toggleLike(option.id)}
                        >
                          <Heart className={cn("h-4 w-4", likedOptions.includes(option.id) && "fill-coral text-coral")} />
                        </Button>
                        <Button size="icon" variant="outline" className="rounded-full">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable Stops Preview */}
                <div className="border-t border-border">
                  <button
                    onClick={() => setExpandedCard(expandedCard === option.id ? null : option.id)}
                    className="w-full px-6 py-3 flex items-center justify-between hover:bg-secondary/50 transition-colors"
                  >
                    <span className="text-sm font-medium">
                      {option.stops.length} stops in this itinerary
                    </span>
                    {expandedCard === option.id ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </button>

                  {expandedCard === option.id && (
                    <div className="px-6 pb-6 animate-in slide-in-from-top-2 duration-200">
                      {/* Multi-criteria Score Breakdown */}
                      <div className="mb-6">
                        <ScoreBreakdown scores={option.scores} mode={modeLabels[tripMode]} />
                      </div>

                      {/* Mini Timeline */}
                      <div className="relative pl-8 space-y-4">
                        {option.stops.map((stop, stopIndex) => (
                          <div key={stop.name} className="relative">
                            {/* Timeline Line */}
                            {stopIndex < option.stops.length - 1 && (
                              <div className="absolute left-[-20px] top-8 w-0.5 h-full bg-border" />
                            )}
                            {/* Timeline Dot */}
                            <div className={cn(
                              "absolute left-[-24px] top-1 w-3 h-3 rounded-full border-2",
                              stopIndex === 0 ? "bg-primary border-primary" : "bg-background border-primary"
                            )} />
                            
                            <div className="flex items-start justify-between">
                              <div>
                                <span className="text-xs text-muted-foreground">{stop.time}</span>
                                <h4 className="font-medium">{stop.name}</h4>
                                <Badge variant="secondary" className="text-xs mt-1">{stop.type}</Badge>
                              </div>
                              <span className="text-xs text-muted-foreground">{stop.duration}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Select Button */}
                      <div className="mt-6 flex gap-3">
                        <Button
                          onClick={() => handleSelectItinerary(option.id)}
                          className="flex-1 gap-2 rounded-full"
                        >
                          Select This Itinerary
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" className="gap-2 rounded-full">
                          <RefreshCw className="h-4 w-4" />
                          Get Similar
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Regenerate Section */}
          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Not quite what you&apos;re looking for?
            </p>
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
