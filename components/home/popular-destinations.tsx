"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Star, MapPin, Clock, ArrowRight } from "lucide-react"
import Link from "next/link"

const destinations = [
  {
    id: 1,
    name: "Old Dhaka Heritage Walk",
    image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&h=400&fit=crop",
    rating: 4.9,
    reviews: 324,
    duration: "4-5 hours",
    price: "৳800",
    tags: ["Heritage", "Food", "Culture"],
    description: "Explore centuries-old architecture, taste legendary Haji Biryani, and discover hidden gems.",
  },
  {
    id: 2,
    name: "Gulshan Cafe Hopping",
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop",
    rating: 4.7,
    reviews: 186,
    duration: "3-4 hours",
    price: "৳1200",
    tags: ["Cafes", "Instagram", "Chill"],
    description: "Visit the trendiest cafes, perfect for remote work or catching up with friends.",
  },
  {
    id: 3,
    name: "Street Food Safari",
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=400&fit=crop",
    rating: 4.8,
    reviews: 412,
    duration: "3 hours",
    price: "৳500",
    tags: ["Food", "Budget", "Local"],
    description: "From fuchka to jhal muri, taste the authentic flavors of Dhaka street cuisine.",
  },
  {
    id: 4,
    name: "Art & Culture Trail",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=400&fit=crop",
    rating: 4.6,
    reviews: 98,
    duration: "5-6 hours",
    price: "৳600",
    tags: ["Art", "Museums", "Culture"],
    description: "Visit galleries, the Liberation War Museum, and discover Dhaka's creative scene.",
  },
]

export function PopularDestinations() {
  return (
    <section className="relative py-6 lg:py-32 bg-background overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-end justify-between gap-2 lg:gap-4 mb-4 lg:mb-12">
          <div>
            <span className="inline-block px-2 lg:px-4 py-0.5 lg:py-1.5 mb-1 lg:mb-4 text-[10px] lg:text-sm font-medium text-teal bg-teal/10 rounded-full">
              Trending Now
            </span>
            <h2 className="font-display text-lg sm:text-4xl lg:text-5xl font-bold tracking-tight">
              Popular <span className="text-primary">Experiences</span>
            </h2>
            <p className="hidden lg:block mt-2 text-muted-foreground">
              Curated itineraries loved by our community
            </p>
          </div>
          <Button variant="outline" size="sm" className="rounded-full gap-1 lg:gap-2 text-xs lg:text-sm" asChild>
            <Link href="/explore">
              <span className="hidden sm:inline">View All</span>
              <span className="sm:hidden">All</span>
              <ArrowRight className="h-3 w-3 lg:h-4 lg:w-4" />
            </Link>
          </Button>
        </div>

        {/* Destinations Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
          {destinations.map((dest, index) => (
            <Link
              key={dest.id}
              href={`/explore/${dest.id}`}
              className="group relative bg-card rounded-xl lg:rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
                
                {/* Price Badge */}
                <Badge className="absolute top-2 right-2 lg:top-3 lg:right-3 bg-card/90 text-foreground backdrop-blur-sm border-0 text-[10px] lg:text-xs px-1.5 lg:px-2">
                  {dest.price}
                </Badge>

                {/* Rating */}
                <div className="absolute bottom-2 left-2 lg:bottom-3 lg:left-3 flex items-center gap-1 lg:gap-1.5 px-1.5 lg:px-2 py-0.5 lg:py-1 rounded-md lg:rounded-lg bg-card/90 backdrop-blur-sm">
                  <Star className="h-2.5 w-2.5 lg:h-3.5 lg:w-3.5 fill-gold text-gold" />
                  <span className="text-[10px] lg:text-sm font-semibold">{dest.rating}</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-2 lg:p-4">
                <h3 className="font-display font-semibold text-xs lg:text-lg mb-0.5 lg:mb-1 group-hover:text-primary transition-colors line-clamp-1">
                  {dest.name}
                </h3>
                <p className="hidden lg:block text-sm text-muted-foreground mb-3 line-clamp-2">
                  {dest.description}
                </p>

                {/* Meta */}
                <div className="flex items-center justify-between text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5 lg:h-3.5 lg:w-3.5" />
                    <span className="text-[9px] lg:text-xs">{dest.duration}</span>
                  </div>
                  <div className="hidden sm:flex gap-1.5">
                    {dest.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-full bg-secondary text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hover Accent */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary to-coral opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
