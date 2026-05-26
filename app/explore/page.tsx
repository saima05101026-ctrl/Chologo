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
  Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

const categories = [
  { id: "all", label: "All", icon: Grid },
  { id: "food", label: "Food & Dining", icon: Utensils },
  { id: "cafe", label: "Cafes", icon: Coffee },
  { id: "heritage", label: "Heritage", icon: Camera },
  { id: "shopping", label: "Shopping", icon: ShoppingBag },
  { id: "nightlife", label: "Nightlife", icon: Music },
]

const spots = [
  {
    id: 1,
    name: "Haji Biryani",
    category: "food",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=400&fit=crop",
    rating: 4.9,
    reviews: 1247,
    price: "$$",
    area: "Old Dhaka",
    description: "Legendary kacchi biryani since 1939",
    tags: ["Must Visit", "Local Favorite"],
    openNow: true,
  },
  {
    id: 2,
    name: "North End Coffee Roasters",
    category: "cafe",
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop",
    rating: 4.7,
    reviews: 324,
    price: "$$$",
    area: "Gulshan",
    description: "Premium specialty coffee and artisan pastries",
    tags: ["WiFi", "Work-Friendly"],
    openNow: true,
  },
  {
    id: 3,
    name: "Ahsan Manzil",
    category: "heritage",
    image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&h=400&fit=crop",
    rating: 4.8,
    reviews: 856,
    price: "$",
    area: "Old Dhaka",
    description: "The iconic Pink Palace - a must-see heritage site",
    tags: ["Photography", "History"],
    openNow: true,
  },
  {
    id: 4,
    name: "New Market",
    category: "shopping",
    image: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=600&h=400&fit=crop",
    rating: 4.3,
    reviews: 2145,
    price: "$$",
    area: "Dhanmondi",
    description: "Dhaka's most famous shopping destination",
    tags: ["Bargain", "Variety"],
    openNow: true,
  },
  {
    id: 5,
    name: "Star Mosque",
    category: "heritage",
    image: "https://images.unsplash.com/photo-1545378358-7e1d5c1b7d1e?w=600&h=400&fit=crop",
    rating: 4.7,
    reviews: 567,
    price: "Free",
    area: "Old Dhaka",
    description: "Beautiful mosque with unique star decorations",
    tags: ["Architecture", "Peaceful"],
    openNow: true,
  },
  {
    id: 6,
    name: "Holey Artisan Bakery",
    category: "cafe",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop",
    rating: 4.6,
    reviews: 423,
    price: "$$$",
    area: "Gulshan",
    description: "Upscale dining with international cuisine",
    tags: ["Fine Dining", "Brunch"],
    openNow: false,
  },
  {
    id: 7,
    name: "Shankhari Bazaar",
    category: "shopping",
    image: "https://images.unsplash.com/photo-1590736969955-71cc94901144?w=600&h=400&fit=crop",
    rating: 4.5,
    reviews: 234,
    price: "$$",
    area: "Old Dhaka",
    description: "400-year-old Hindu artisan neighborhood",
    tags: ["Crafts", "Culture"],
    openNow: true,
  },
  {
    id: 8,
    name: "Al Razzaque",
    category: "food",
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=400&fit=crop",
    rating: 4.6,
    reviews: 892,
    price: "$",
    area: "Old Dhaka",
    description: "Famous for traditional Dhakai sweets",
    tags: ["Sweets", "Local"],
    openNow: true,
  },
  {
    id: 9,
    name: "Lalbagh Fort",
    category: "heritage",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&h=400&fit=crop",
    rating: 4.8,
    reviews: 1023,
    price: "$",
    area: "Old Dhaka",
    description: "17th-century Mughal fort complex with beautiful gardens",
    tags: ["History", "Architecture"],
    openNow: true,
  },
  {
    id: 10,
    name: "Sadarghat Terminal",
    category: "heritage",
    image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&h=400&fit=crop",
    rating: 4.5,
    reviews: 678,
    price: "Free",
    area: "Old Dhaka",
    description: "Historic river port - watch the bustling boat activity",
    tags: ["Scenic", "Photography"],
    openNow: true,
  },
]

// Component that uses useSearchParams - wrapped in Suspense
function ExploreContent() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") || ""
  
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [activeCategory, setActiveCategory] = useState("all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [likedSpots, setLikedSpots] = useState<number[]>([])

  // Update search when URL params change
  useEffect(() => {
    const query = searchParams.get("q")
    if (query) {
      setSearchQuery(query)
    }
  }, [searchParams])

  const toggleLike = (id: number) => {
    setLikedSpots((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const filteredSpots = spots.filter((spot) => {
    const matchesCategory = activeCategory === "all" || spot.category === activeCategory
    const matchesSearch = spot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         spot.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         spot.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         spot.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  return (
    <div className="pt-24 pb-16 lg:pt-32 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Page Header */}
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-3">
            Explore <span className="text-primary">Dhaka</span>
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Discover the best spots in the city - from legendary food joints to hidden gems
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
          {categories.map((cat) => (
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
              <cat.icon className="h-4 w-4" />
              <span className="text-sm font-medium">{cat.label}</span>
            </button>
          ))}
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
          {filteredSpots.map((spot) => (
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
                  src={spot.image}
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
                  spot.openNow ? "bg-green-500/90 text-white" : "bg-muted/90"
                )}>
                  {spot.openNow ? "Open Now" : "Closed"}
                </Badge>
              </div>

              {/* Content */}
              <div className={cn("p-4", viewMode === "list" && "flex-1")}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-1">
                    {spot.name}
                  </h3>
                  <span className="text-sm text-muted-foreground">{spot.price}</span>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {spot.description}
                </p>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {spot.area}
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-gold text-gold" />
                    {spot.rating} ({spot.reviews})
                  </div>
                </div>

                {/* Tags */}
                <div className="flex gap-1.5 mt-3">
                  {spot.tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 text-xs rounded-full bg-secondary">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Hover Accent */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary to-coral opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>

        {/* Load More */}
        {filteredSpots.length > 0 && (
          <div className="mt-12 text-center">
            <Button variant="outline" className="rounded-full px-8">
              Load More Spots
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// Loading fallback for Suspense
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
