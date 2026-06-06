"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Search,
  Filter,
  MapPin,
  Clock,
  Star,
  Heart,
  Utensils,
  Coffee,
  Camera,
  ShoppingBag,
  Music,
  ChevronDown,
  Grid,
  List,
  Loader2,
  Castle,
  Palette,
  Mountain,
  Store,
} from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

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

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  food: Utensils,
  cafe: Coffee,
  heritage: Castle,
  art: Palette,
  shopping: ShoppingBag,
  park: Mountain,
  nightlife: Music,
  adventure: Mountain,
  culture: Camera,
  market: Store,
  viewpoint: Camera,
}

const CATEGORY_LABELS: Record<string, string> = {
  food: "Food & Dining",
  cafe: "Cafes",
  heritage: "Heritage",
  art: "Art",
  shopping: "Shopping",
  park: "Parks",
  nightlife: "Nightlife",
  adventure: "Adventure",
  culture: "Culture",
  market: "Markets",
  viewpoint: "Viewpoints",
}

const CATEGORY_IMAGES: Record<string, string> = {
  food: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=400&fit=crop",
  cafe: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop",
  heritage: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&h=400&fit=crop",
  art: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600&h=400&fit=crop",
  shopping: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=600&h=400&fit=crop",
  park: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&h=400&fit=crop",
  nightlife: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&h=400&fit=crop",
  adventure: "https://images.unsplash.com/photo-1530866495560-507c9fa7cd06?w=600&h=400&fit=crop",
  culture: "https://images.unsplash.com/photo-1499159058454-75067059248a?w=600&h=400&fit=crop",
  market: "https://images.unsplash.com/photo-1590736969955-71cc94901144?w=600&h=400&fit=crop",
  viewpoint: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&h=400&fit=crop",
}

function isOpenNow(openHour: number, closeHour: number): boolean {
  const now = new Date()
  const hour = now.getHours()
  if (closeHour <= openHour) {
    return hour >= openHour || hour < closeHour
  }
  return hour >= openHour && hour < closeHour
}

function priceLabel(min: number, max: number): string {
  if (max === 0) return "Free"
  const avg = (min + max) / 2
  if (avg < 200) return "$"
  if (avg < 500) return "$$"
  if (avg < 1000) return "$$$"
  return "$$$$"
}

function ExploreContent() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get("category") || ""
  const initialQuery = searchParams.get("q") || ""

  const [places, setPlaces] = useState<Place[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [activeCategory, setActiveCategory] = useState(initialCategory || "all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [likedSpots, setLikedSpots] = useState<string[]>([])

  useEffect(() => {
    const supabase = createClient()
    setLoading(true)
    supabase
      .from("places")
      .select("*")
      .order("avg_rating", { ascending: false })
      .limit(100)
      .then(({ data, error }) => {
        if (!error && data) {
          setPlaces(data as Place[])
        }
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    const cat = searchParams.get("category")
    const query = searchParams.get("q")
    if (cat) setActiveCategory(cat)
    if (query) setSearchQuery(query)
  }, [searchParams])

  const toggleLike = (id: string) => {
    setLikedSpots((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const categories = [
    { id: "all", label: "All", icon: Grid },
    ...Array.from(new Set(places.map((p) => p.category))).map((cat) => ({
      id: cat,
      label: CATEGORY_LABELS[cat] || cat,
      icon: CATEGORY_ICONS[cat] || Grid,
    })),
  ]

  const filteredSpots = places.filter((spot) => {
    const matchesCategory = activeCategory === "all" || spot.category === activeCategory
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      !q ||
      spot.name.toLowerCase().includes(q) ||
      (spot.area?.toLowerCase() || "").includes(q) ||
      (spot.description?.toLowerCase() || "").includes(q) ||
      spot.category.includes(q)
    return matchesCategory && matchesSearch
  })

  if (loading) {
    return (
      <div className="pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading spots...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-24 pb-16 lg:pt-32 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Page Header */}
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-3">
            Explore <span className="text-primary">Dhaka</span>
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Discover {places.length} curated spots in the city - from legendary food joints to hidden gems
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search spots, areas, or cuisines..."
              className="pl-12 h-12 rounded-full border-border/50 bg-card"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-12 gap-2 rounded-full">
              <Filter className="h-4 w-4" />
              Filters
              <ChevronDown className="h-4 w-4" />
            </Button>
            <div className="flex border border-border rounded-full p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-2 rounded-full transition-colors",
                  viewMode === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-2 rounded-full transition-colors",
                  viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full border transition-all whitespace-nowrap",
                  activeCategory === cat.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border hover:border-primary/30 bg-card"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{cat.label}</span>
              </button>
            )
          })}
        </div>

        {/* Results Count */}
        <p className="text-sm text-muted-foreground mb-6">
          {searchQuery ? (
            <>Showing {filteredSpots.length} results for &quot;{searchQuery}&quot;</>
          ) : (
            <>Showing {filteredSpots.length} spots</>
          )}
        </p>

        {/* No Results */}
        {filteredSpots.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No spots found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or browse different categories
            </p>
            <Button onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}>
              Clear Filters
            </Button>
          </div>
        )}

        {/* Spots Grid */}
        <div className={cn(
          "grid gap-6",
          viewMode === "grid" ? "sm:grid-cols-2 lg:grid-cols-4" : "grid-cols-1"
        )}>
          {filteredSpots.map((spot) => {
            const open = isOpenNow(spot.open_hour, spot.close_hour)
            const image = CATEGORY_IMAGES[spot.category] || CATEGORY_IMAGES.food
            const tags: string[] = []
            if (spot.local_favorite) tags.push("Local Favorite")
            if ((spot.hidden_gem_score ?? 0) > 20) tags.push("Hidden Gem")
            if (spot.popularity_score && spot.popularity_score > 80) tags.push("Popular")
            if (spot.ac_available) tags.push("AC")

            return (
              <Link
                key={spot.id}
                href={`/explore/${spot.id}`}
                className={cn(
                  "group relative bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
                  viewMode === "list" && "flex"
                )}
              >
                {/* Image */}
                <div className={cn(
                  "relative overflow-hidden",
                  viewMode === "grid" ? "aspect-[4/3]" : "w-48 h-32 flex-shrink-0"
                )}>
                  <img
                    src={image}
                    alt={spot.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />

                  {/* Like Button */}
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      toggleLike(spot.id)
                    }}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors"
                  >
                    <Heart className={cn(
                      "h-4 w-4",
                      likedSpots.includes(spot.id) && "fill-coral text-coral"
                    )} />
                  </button>

                  {/* Open Status */}
                  <Badge className={cn(
                    "absolute bottom-3 left-3 text-xs border-0",
                    open ? "bg-green-500/90 text-white" : "bg-muted/90"
                  )}>
                    {open ? "Open Now" : `Opens ${spot.open_hour}:00`}
                  </Badge>
                </div>

                {/* Content */}
                <div className={cn("p-4", viewMode === "list" && "flex-1")}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-1">
                      {spot.name}
                    </h3>
                    <span className="text-sm text-muted-foreground">{priceLabel(spot.cost_min, spot.cost_max)}</span>
                  </div>

                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {spot.description || `${CATEGORY_LABELS[spot.category] || spot.category} in ${spot.area || "Dhaka"}`}
                  </p>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {spot.area || "Dhaka"}
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-gold text-gold" />
                      {spot.avg_rating.toFixed(1)} ({spot.rating_count})
                    </div>
                  </div>

                  {/* Tags */}
                  {tags.length > 0 && (
                    <div className="flex gap-1.5 mt-3">
                      {tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 text-xs rounded-full bg-secondary">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Hover Accent */}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary to-coral opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function ExploreLoading() {
  return (
    <div className="pt-24 pb-16 lg:pt-32 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading spots...</p>
        </div>
      </div>
    </div>
  )
}

export default function ExplorePage() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <Suspense fallback={<ExploreLoading />}>
        <ExploreContent />
      </Suspense>
      <Footer />
    </main>
  )
}
