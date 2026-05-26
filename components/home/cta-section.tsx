"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Sparkles, ArrowRight, Trophy, MapPin, Users } from "lucide-react"

export function CTASection() {
  return (
    <section className="relative py-6 lg:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-indigo-dark to-primary">
        {/* Pattern Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
        
        {/* Gradient Orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-coral/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal/20 rounded-full blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <h2 className="font-display text-xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-primary-foreground text-balance">
              Ready to Discover the
              <br />
              <span className="text-coral-light">Real Dhaka?</span>
            </h2>
            <p className="hidden lg:block mt-3 lg:mt-6 text-sm lg:text-lg text-primary-foreground/80 max-w-xl mx-auto lg:mx-0 text-pretty">
              Join thousands of explorers who have transformed how they experience the city. 
              Your next adventure is just a click away.
            </p>

            <div className="mt-4 lg:mt-8 flex flex-row gap-2 lg:gap-3 justify-center lg:justify-start">
              <Button 
                size="default" 
                className="gap-1.5 lg:gap-2 rounded-full px-4 lg:px-8 h-10 lg:h-14 text-xs lg:text-base bg-card text-foreground hover:bg-card/90 shadow-xl hover:scale-[1.02] transition-all"
                asChild
              >
                <Link href="/plan">
                  <Sparkles className="h-3.5 w-3.5 lg:h-5 lg:w-5" />
                  Start Free
                  <ArrowRight className="h-3.5 w-3.5 lg:h-5 lg:w-5" />
                </Link>
              </Button>
              <Button 
                size="default" 
                variant="outline" 
                className="gap-1.5 lg:gap-2 rounded-full px-4 lg:px-8 h-10 lg:h-14 text-xs lg:text-base border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 transition-all"
                asChild
              >
                <Link href="/explore">
                  <span className="hidden sm:inline">Browse Experiences</span>
                  <span className="sm:hidden">Explore</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Content - Stats Cards */}
          <div className="grid grid-cols-2 gap-2 lg:gap-6">
            <div className="glass-card rounded-lg lg:rounded-2xl p-2.5 lg:p-6 bg-card/10 backdrop-blur-xl border-primary-foreground/10">
              <div className="w-7 h-7 lg:w-12 lg:h-12 rounded-md lg:rounded-xl bg-coral/20 flex items-center justify-center mb-1.5 lg:mb-4">
                <Trophy className="h-3.5 w-3.5 lg:h-6 lg:w-6 text-coral-light" />
              </div>
              <h3 className="font-display text-lg lg:text-3xl font-bold text-primary-foreground">50K+</h3>
              <p className="text-[10px] lg:text-sm text-primary-foreground/70">Adventures</p>
            </div>

            <div className="glass-card rounded-lg lg:rounded-2xl p-2.5 lg:p-6 bg-card/10 backdrop-blur-xl border-primary-foreground/10 translate-y-1 lg:translate-y-4">
              <div className="w-7 h-7 lg:w-12 lg:h-12 rounded-md lg:rounded-xl bg-teal/20 flex items-center justify-center mb-1.5 lg:mb-4">
                <MapPin className="h-3.5 w-3.5 lg:h-6 lg:w-6 text-teal-light" />
              </div>
              <h3 className="font-display text-lg lg:text-3xl font-bold text-primary-foreground">500+</h3>
              <p className="text-[10px] lg:text-sm text-primary-foreground/70">Locations</p>
            </div>

            <div className="glass-card rounded-lg lg:rounded-2xl p-2.5 lg:p-6 bg-card/10 backdrop-blur-xl border-primary-foreground/10">
              <div className="w-7 h-7 lg:w-12 lg:h-12 rounded-md lg:rounded-xl bg-gold/20 flex items-center justify-center mb-1.5 lg:mb-4">
                <Users className="h-3.5 w-3.5 lg:h-6 lg:w-6 text-gold" />
              </div>
              <h3 className="font-display text-lg lg:text-3xl font-bold text-primary-foreground">25K+</h3>
              <p className="text-[10px] lg:text-sm text-primary-foreground/70">Explorers</p>
            </div>

            <div className="glass-card rounded-lg lg:rounded-2xl p-2.5 lg:p-6 bg-card/10 backdrop-blur-xl border-primary-foreground/10 -translate-y-1 lg:translate-y-0">
              <div className="w-7 h-7 lg:w-12 lg:h-12 rounded-md lg:rounded-xl bg-primary-foreground/20 flex items-center justify-center mb-1.5 lg:mb-4">
                <Sparkles className="h-3.5 w-3.5 lg:h-6 lg:w-6 text-primary-foreground" />
              </div>
              <h3 className="font-display text-lg lg:text-3xl font-bold text-primary-foreground">4.9</h3>
              <p className="text-[10px] lg:text-sm text-primary-foreground/70">Rating</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
