"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  MapPin, 
  Users, 
  Calendar, 
  Clock, 
  Utensils, 
  Building2, 
  TreePine,
  Camera,
  Bus,
  Sun,
  CloudRain,
  Thermometer,
  ArrowRight
} from "lucide-react"
import Link from "next/link"

const dhakaFacts = [
  { icon: Users, label: "Population", value: "22+ Million", description: "One of the most densely populated cities" },
  { icon: Building2, label: "Area", value: "306 km²", description: "Spanning both sides of Buriganga" },
  { icon: Calendar, label: "Founded", value: "1608", description: "As Mughal capital of Bengal" },
  { icon: Clock, label: "Time Zone", value: "GMT+6", description: "Bangladesh Standard Time" },
]

const areas = [
  {
    name: "Old Dhaka",
    nameLocal: "পুরান ঢাকা",
    description: "Historic heart with Mughal architecture, street food, and vibrant bazaars",
    highlights: ["Ahsan Manzil", "Lalbagh Fort", "Star Mosque", "Haji Biryani"],
    image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&h=400&fit=crop",
    vibe: "Heritage & Food",
  },
  {
    name: "Gulshan & Banani",
    nameLocal: "গুলশান ও বনানী",
    description: "Upscale diplomatic zone with trendy cafes, malls, and fine dining",
    highlights: ["Jamuna Future Park", "Police Plaza", "Floating Market"],
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop",
    vibe: "Modern & Trendy",
  },
  {
    name: "Dhanmondi",
    nameLocal: "ধানমন্ডি",
    description: "Cultural hub with lakes, galleries, cafes, and the iconic Rabindra Sarobar",
    highlights: ["Dhanmondi Lake", "Bangladesh National Museum", "Art Galleries"],
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=400&fit=crop",
    vibe: "Art & Culture",
  },
  {
    name: "Uttara",
    nameLocal: "উত্তরা",
    description: "Planned satellite town near airport with parks and family attractions",
    highlights: ["Uttara Sector Parks", "Airport Access", "Family Dining"],
    image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&h=400&fit=crop",
    vibe: "Family-Friendly",
  },
]

const transportModes = [
  { icon: "🛺", name: "Rickshaw", description: "Iconic three-wheeled cycle rickshaws, perfect for short distances", cost: "৳20-100" },
  { icon: "🛵", name: "CNG", description: "Auto-rickshaws running on compressed natural gas", cost: "৳50-200" },
  { icon: "🚇", name: "Metro Rail", description: "New MRT Line 6 connecting Uttara to Motijheel", cost: "৳20-100" },
  { icon: "🚌", name: "Bus", description: "Extensive bus network covering the entire city", cost: "৳10-50" },
  { icon: "📱", name: "Ride Apps", description: "Uber, Pathao, and other app-based rides available", cost: "৳100-500" },
  { icon: "⛴️", name: "River Ferry", description: "Scenic boat rides across Buriganga river", cost: "৳5-20" },
]

const seasons = [
  { name: "Winter", months: "Nov - Feb", icon: Sun, temp: "15-25°C", description: "Best time to visit! Cool, dry, and perfect for exploring" },
  { name: "Summer", months: "Mar - May", icon: Thermometer, temp: "30-40°C", description: "Hot and humid, carry water and plan indoor activities" },
  { name: "Monsoon", months: "Jun - Oct", icon: CloudRain, temp: "25-35°C", description: "Heavy rains, flooding possible, but lush green scenery" },
]

const mustTryFood = [
  { name: "Kacchi Biryani", place: "Haji Biryani", price: "৳250-350" },
  { name: "Fuchka", place: "Street vendors", price: "৳20-40" },
  { name: "Jhal Muri", place: "Everywhere", price: "৳20-30" },
  { name: "Doi (Curd)", place: "Al Razzaque", price: "৳50-100" },
  { name: "Paratha & Bhaji", place: "Star Hotel", price: "৳100-150" },
  { name: "Rooftop BBQ", place: "Gulshan cafes", price: "৳500-1000" },
]

export default function AboutDhakaPage() {
  return (
    <main className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-coral/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="secondary" className="mb-6 px-4 py-2">
              <MapPin className="h-4 w-4 mr-2" />
              Discover the City
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Welcome to <span className="text-primary">Dhaka</span>
              <span className="block text-2xl sm:text-3xl mt-2 text-muted-foreground font-normal">ঢাকায় স্বাগতম</span>
            </h1>
            <p className="text-lg text-muted-foreground text-pretty">
              A city of contrasts where ancient history meets modern chaos, 
              where street food rivals fine dining, and where every corner 
              tells a story. Let us be your guide to this incredible metropolis.
            </p>
          </div>

          {/* Quick Facts */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
            {dhakaFacts.map((fact) => (
              <div key={fact.label} className="glass-card rounded-xl p-4 text-center border border-border/50">
                <fact.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="font-display text-2xl font-bold">{fact.value}</p>
                <p className="text-sm text-muted-foreground">{fact.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Areas Section */}
      <section className="py-16 lg:py-24 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Explore <span className="text-primary">Neighborhoods</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Each area of Dhaka has its own unique character and attractions
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {areas.map((area) => (
              <div key={area.name} className="group glass-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={area.image} 
                    alt={area.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <Badge className="mb-2 bg-primary/90">{area.vibe}</Badge>
                    <h3 className="font-display text-xl font-bold text-white">{area.name}</h3>
                    <p className="text-white/70 text-sm">{area.nameLocal}</p>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-sm text-muted-foreground mb-3">{area.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {area.highlights.map((h) => (
                      <span key={h} className="px-2 py-1 text-xs rounded-full bg-secondary">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transport Section */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Bus className="h-10 w-10 mx-auto mb-4 text-primary" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Getting <span className="text-primary">Around</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Dhaka offers diverse transport options - from iconic rickshaws to the new metro
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {transportModes.map((mode) => (
              <div key={mode.name} className="glass-card rounded-xl p-5 border border-border/50">
                <div className="flex items-start gap-4">
                  <span className="text-3xl">{mode.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold">{mode.name}</h3>
                      <Badge variant="secondary" className="text-xs">{mode.cost}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{mode.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Weather Section */}
      <section className="py-16 lg:py-24 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Best Time to <span className="text-primary">Visit</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {seasons.map((season) => (
              <div 
                key={season.name} 
                className={`glass-card rounded-xl p-6 border transition-all ${
                  season.name === "Winter" 
                    ? "border-primary/50 bg-primary/5" 
                    : "border-border/50"
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    season.name === "Winter" ? "bg-primary/20" : "bg-secondary"
                  }`}>
                    <season.icon className={`h-6 w-6 ${season.name === "Winter" ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{season.name}</h3>
                    <p className="text-sm text-muted-foreground">{season.months}</p>
                  </div>
                </div>
                <p className="text-2xl font-display font-bold mb-2">{season.temp}</p>
                <p className="text-sm text-muted-foreground">{season.description}</p>
                {season.name === "Winter" && (
                  <Badge className="mt-3 bg-primary/10 text-primary border-primary/20">
                    Recommended
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Food Section */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Utensils className="h-10 w-10 mx-auto mb-4 text-coral" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Must-Try <span className="text-coral">Food</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Dhaka is a foodie paradise - here are the essentials you cannot miss
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mustTryFood.map((food) => (
              <div key={food.name} className="glass-card rounded-xl p-4 border border-border/50 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{food.name}</h3>
                  <p className="text-sm text-muted-foreground">{food.place}</p>
                </div>
                <Badge variant="outline" className="bg-coral/10 text-coral border-coral/30">
                  {food.price}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-primary/10 via-coral/5 to-teal/10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            Ready to Explore Dhaka?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Let our AI create a personalized itinerary based on your interests, 
            budget, and available time. No more generic tours!
          </p>
          <Button size="lg" className="rounded-full px-8 gap-2" asChild>
            <Link href="/plan">
              Plan My Dhaka Day
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  )
}
