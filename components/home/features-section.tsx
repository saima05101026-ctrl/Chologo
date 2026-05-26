"use client"

import { 
  Sparkles, 
  MapPin, 
  Wallet, 
  Clock, 
  Cloud,
  Trophy,
  MessageSquare,
  Route
} from "lucide-react"

const features = [
  {
    icon: Sparkles,
    title: "AI-Powered Planning",
    description: "Just tell us what you want in natural language. Our AI understands your mood, budget, and preferences to craft the perfect day.",
    color: "bg-primary/10 text-primary",
    accent: "border-primary/20",
  },
  {
    icon: MapPin,
    title: "Hidden Gems Discovery",
    description: "Skip the tourist traps. We reveal local favorites, from the best street food stalls to secret rooftop cafes only locals know.",
    color: "bg-coral/10 text-coral",
    accent: "border-coral/20",
  },
  {
    icon: Wallet,
    title: "Smart Budget Tracking",
    description: "Set your budget and watch us work magic. Visual donut charts show exactly where your taka goes across food, transport, and activities.",
    color: "bg-teal/10 text-teal",
    accent: "border-teal/20",
  },
  {
    icon: Route,
    title: "Transit Map Itinerary",
    description: "See your day laid out like a subway map. Navigate between stops with estimated times for rickshaw, CNG, bus, or walking.",
    color: "bg-gold/10 text-gold",
    accent: "border-gold/20",
  },
  {
    icon: Cloud,
    title: "Weather-Smart Suggestions",
    description: "Rainy day? We instantly adapt with indoor alternatives. Scorching heat? Get AC-cooled venue recommendations.",
    color: "bg-primary/10 text-primary",
    accent: "border-primary/20",
  },
  {
    icon: Trophy,
    title: "Adventurer Rewards",
    description: "Earn XP, unlock badges, and climb the explorer ranks. Turn city exploration into an addictive game with real rewards.",
    color: "bg-coral/10 text-coral",
    accent: "border-coral/20",
  },
  {
    icon: MessageSquare,
    title: "AI Travel Companion",
    description: "Got questions mid-trip? Our floating AI assistant answers everything from \"Where\'s the nearest ATM?\" to \"What\'s this dish called?\"",
    color: "bg-teal/10 text-teal",
    accent: "border-teal/20",
  },
  {
    icon: Clock,
    title: "Real-Time Updates",
    description: "Live traffic updates, venue opening hours, and crowd levels help you make smart decisions on the go.",
    color: "bg-gold/10 text-gold",
    accent: "border-gold/20",
  },
]

export function FeaturesSection() {
  return (
    <section className="relative py-6 lg:py-32 bg-background overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-coral/5 rounded-full blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-4 lg:mb-20">
          <span className="inline-block px-2 lg:px-4 py-0.5 lg:py-1.5 mb-1 lg:mb-4 text-[10px] lg:text-sm font-medium text-primary bg-primary/10 rounded-full">
            Why CholoGo?
          </span>
          <h2 className="font-display text-lg sm:text-4xl lg:text-5xl font-bold tracking-tight text-balance">
            Everything You Need for
            <br />
            <span className="text-primary">Effortless Exploration</span>
          </h2>
          <p className="hidden lg:block mt-2 lg:mt-4 text-sm lg:text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            We combine cutting-edge AI with deep local knowledge to create experiences 
            that feel personal, not packaged.
          </p>
        </div>

        {/* Features Grid - Show only 4 on mobile */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
          {features.slice(0, 4).map((feature, index) => (
            <div
              key={feature.title}
              className={`group relative p-2.5 lg:p-6 bg-card rounded-lg lg:rounded-2xl border ${feature.accent} hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 lg:block`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon */}
              <div className={`w-7 h-7 lg:w-12 lg:h-12 rounded-md lg:rounded-xl ${feature.color} flex items-center justify-center mb-1.5 lg:mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="h-3.5 w-3.5 lg:h-6 lg:w-6" />
              </div>

              {/* Content */}
              <h3 className="font-display text-xs lg:text-lg font-semibold mb-0.5 lg:mb-2 group-hover:text-primary transition-colors line-clamp-1">
                {feature.title}
              </h3>
              <p className="hidden lg:block text-xs lg:text-sm text-muted-foreground leading-relaxed line-clamp-3 lg:line-clamp-none">
                {feature.description}
              </p>

              {/* Hover Accent */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary to-coral rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
          {/* Show remaining features only on desktop */}
          {features.slice(4).map((feature, index) => (
            <div
              key={feature.title}
              className={`hidden lg:block group relative p-2.5 lg:p-6 bg-card rounded-lg lg:rounded-2xl border ${feature.accent} hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5`}
              style={{ animationDelay: `${(index + 4) * 100}ms` }}
            >
              {/* Icon */}
              <div className={`w-7 h-7 lg:w-12 lg:h-12 rounded-md lg:rounded-xl ${feature.color} flex items-center justify-center mb-1.5 lg:mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="h-3.5 w-3.5 lg:h-6 lg:w-6" />
              </div>

              {/* Content */}
              <h3 className="font-display text-xs lg:text-lg font-semibold mb-0.5 lg:mb-2 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-xs lg:text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>

              {/* Hover Accent */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary to-coral rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
