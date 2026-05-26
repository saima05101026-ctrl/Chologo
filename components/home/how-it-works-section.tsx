"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowRight, MessageSquare, Sparkles, MapPin, Footprints } from "lucide-react"

const steps = [
  {
    number: "01",
    icon: MessageSquare,
    title: "Tell Us Your Vibe",
    description: "Type naturally like you're texting a friend. \"I want street food under ৳500 and somewhere chill to hang out after.\"",
    example: "\"Show me hidden cafes in Dhanmondi with good WiFi\"",
    color: "from-primary to-indigo-light",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "AI Creates Your Day",
    description: "Our AI analyzes 500+ local spots, factors in weather, traffic, and your preferences to build a personalized itinerary.",
    example: "Smart curation tags show why each spot was picked",
    color: "from-coral to-coral-light",
  },
  {
    number: "03",
    icon: MapPin,
    title: "Review & Customize",
    description: "See your day as a beautiful transit map. Swap spots, adjust timing, or ask AI for alternatives. You're in control.",
    example: "Drag and drop to reorder your adventure",
    color: "from-teal to-teal-light",
  },
  {
    number: "04",
    icon: Footprints,
    title: "Explore & Earn",
    description: "Head out with confidence! Check in at spots to earn XP, unlock badges, and climb the explorer leaderboard.",
    example: "Complete trips to unlock \"Dhaka Pioneer\" badge",
    color: "from-gold to-coral",
  },
]

export function HowItWorksSection() {
  return (
    <section className="relative py-6 lg:py-32 bg-gradient-to-b from-secondary/30 to-background overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(67,56,202,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(67,56,202,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-4 lg:mb-20">
          <span className="inline-block px-2 lg:px-4 py-0.5 lg:py-1.5 mb-1 lg:mb-4 text-[10px] lg:text-sm font-medium text-coral bg-coral/10 rounded-full">
            Simple as 1-2-3-4
          </span>
          <h2 className="font-display text-lg sm:text-4xl lg:text-5xl font-bold tracking-tight text-balance">
            How <span className="text-primary">CholoGo</span> Works
          </h2>
          <p className="hidden lg:block mt-2 lg:mt-4 text-sm lg:text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            From idea to adventure in under 2 minutes. No complicated forms, no endless scrolling.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connection Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/20 via-coral/20 to-teal/20" />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
            {steps.map((step, index) => (
              <div key={step.number} className="relative group">
                {/* Step Card */}
                <div className="relative bg-card rounded-lg lg:rounded-2xl p-2.5 lg:p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl h-full">
                  {/* Step Number */}
                  <div className={`absolute -top-2 lg:-top-4 left-2 lg:left-6 w-8 lg:w-12 h-5 lg:h-8 rounded-md lg:rounded-lg bg-gradient-to-r ${step.color} flex items-center justify-center shadow-lg`}>
                    <span className="text-[10px] lg:text-sm font-bold text-primary-foreground">{step.number}</span>
                  </div>

                  {/* Icon */}
                  <div className="mt-3 lg:mt-6 mb-1.5 lg:mb-4">
                    <div className={`w-8 h-8 lg:w-14 lg:h-14 rounded-md lg:rounded-xl bg-gradient-to-br ${step.color} bg-opacity-10 flex items-center justify-center`}>
                      <step.icon className="h-4 w-4 lg:h-7 lg:w-7 text-primary-foreground" />
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="font-display text-xs lg:text-xl font-semibold mb-0.5 lg:mb-3 line-clamp-1">
                    {step.title}
                  </h3>
                  <p className="hidden lg:block text-xs lg:text-sm text-muted-foreground mb-2 lg:mb-4 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Example Badge - Hidden on mobile */}
                  <Badge variant="secondary" className="hidden lg:inline-flex text-xs font-normal bg-secondary/50">
                    {step.example}
                  </Badge>
                </div>

                {/* Arrow (Desktop) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-3 w-6 h-6 rounded-full bg-card border border-border items-center justify-center z-10 -translate-y-1/2">
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-4 lg:mt-16 text-center">
          <Button 
            size="default" 
            className="gap-1.5 lg:gap-2 rounded-full px-4 lg:px-8 h-10 lg:h-14 text-xs lg:text-base shadow-xl shadow-primary/20 hover:shadow-primary/30 hover:scale-[1.02] transition-all"
            asChild
          >
            <Link href="/plan">
              <Sparkles className="h-3.5 w-3.5 lg:h-5 lg:w-5" />
              Start Planning Now
              <ArrowRight className="h-3.5 w-3.5 lg:h-5 lg:w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
