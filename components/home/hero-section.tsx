"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Sparkles, 
  ArrowRight, 
  MapPin, 
  Clock, 
  Wallet,
  Star,
  Users,
  Route,
  Play,
  Search
} from "lucide-react"

const stats = [
  { value: "50K+", label: "Happy Explorers", icon: Users },
  { value: "500+", label: "Local Spots", icon: MapPin },
  { value: "4.9", label: "User Rating", icon: Star },
  { value: "1000+", label: "Routes Created", icon: Route },
]

const floatingCards = [
  { icon: "🍜", label: "Street Food", position: "top-20 left-10 lg:left-20" },
  { icon: "🏛️", label: "Heritage", position: "top-40 right-10 lg:right-24" },
  { icon: "☕", label: "Cafes", position: "bottom-32 left-16 lg:left-32" },
  { icon: "🛍️", label: "Shopping", position: "bottom-20 right-20 lg:right-40" },
]

const searchPlaceholders = [
  "Kothay jabo? 🤔",
  "Cholooo! 🚀",
  "Street food spots nearby...",
  "Best cafes in Gulshan...",
  "Old Dhaka heritage walk...",
  "Budget-friendly date ideas...",
  "Family outing under ৳1000...",
  "কোথায় যাবো আজকে?",
]

export function HeroSection() {
  const router = useRouter()
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true)
      setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % searchPlaceholders.length)
        setIsAnimating(false)
      }, 300)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery)}`)
    } else {
      router.push("/explore")
    }
  }

  return (
    <section className="relative min-h-[auto] lg:min-h-screen overflow-hidden bg-gradient-to-br from-background via-background to-secondary/30">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Orbs */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-coral/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
        <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-teal/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(67,56,202,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(67,56,202,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-6 lg:pt-40 lg:pb-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <Badge 
              variant="secondary" 
              className="mb-3 lg:mb-6 px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm font-medium rounded-full border-primary/20 bg-primary/5 text-primary inline-flex items-center gap-2"
            >
              <Sparkles className="h-3 w-3 lg:h-4 lg:w-4" />
              AI-Powered Local Experiences
            </Badge>

            {/* Headline */}
            <h1 className="font-display text-2xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-balance">
              Discover Dhaka
              <br />
              <span className="relative">
                <span className="text-primary">Your Way</span>
                <svg className="absolute -bottom-1 lg:-bottom-2 left-0 w-full h-2 lg:h-3 text-coral/60" viewBox="0 0 200 12" preserveAspectRatio="none">
                  <path d="M0,8 Q50,0 100,8 T200,8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                </svg>
              </span>
            </h1>

            {/* Subtitle - Hidden on very small mobile, shorter on mobile */}
            <p className="hidden sm:block mt-4 lg:mt-6 text-base sm:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 text-pretty">
              Skip the generic tours. We craft personalized itineraries for local hangouts, 
              street food runs, and authentic city vibes based on your budget and mood.
            </p>
            <p className="sm:hidden mt-2 text-sm text-muted-foreground text-pretty">
              AI-crafted itineraries for local hangouts and authentic city vibes.
            </p>

            {/* Quick Input Preview */}
            <div className="mt-4 lg:mt-8 flex flex-row gap-2 sm:gap-3 justify-center lg:justify-start">
              <Button 
                size="default" 
                className="gap-1.5 lg:gap-2 rounded-full px-4 lg:px-8 h-10 lg:h-14 text-xs lg:text-base shadow-xl shadow-primary/20 hover:shadow-primary/30 hover:scale-[1.02] transition-all"
                asChild
              >
                <Link href="/plan">
                  <Sparkles className="h-4 w-4 lg:h-5 lg:w-5" />
                  Plan My Day
                  <ArrowRight className="h-4 w-4 lg:h-5 lg:w-5" />
                </Link>
              </Button>
              <Button 
                size="default" 
                variant="outline" 
                className="gap-1.5 lg:gap-2 rounded-full px-4 lg:px-8 h-10 lg:h-14 text-xs lg:text-base hover:bg-secondary transition-all"
                onClick={() => setIsVideoPlaying(true)}
              >
                <Play className="h-3.5 w-3.5 lg:h-5 lg:w-5" />
                <span className="hidden sm:inline">Watch Demo</span>
                <span className="sm:hidden">Demo</span>
              </Button>
            </div>

            {/* Quick Tags - Hidden on mobile for compact view */}
            <div className="hidden sm:flex mt-6 lg:mt-8 flex-wrap gap-3 justify-center lg:justify-start">
              {[
                { icon: MapPin, label: "Local Spots" },
                { icon: Clock, label: "Time-Optimized" },
                { icon: Wallet, label: "Budget-Friendly" },
              ].map((tag) => (
                <div 
                  key={tag.label}
                  className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border/50 shadow-sm"
                >
                  <tag.icon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{tag.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Content - Visual */}
          <div className="relative lg:h-[600px] hidden lg:block">
            {/* Main Card/Visual */}
            <div className="relative z-10">
              {/* City Illustration Card */}
              <div className="relative w-full aspect-square max-w-md mx-auto">
                {/* Glowing Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-coral/10 to-teal/10 rounded-3xl blur-2xl" />
                
                {/* Main Visual Container */}
                <div className="relative glass-card rounded-3xl p-6 h-full flex flex-col items-center justify-center">
                  {/* Animated City Skyline */}
                  <div className="relative w-full h-48 mb-6">
                    <svg viewBox="0 0 400 200" className="w-full h-full">
                      {/* Sky gradient */}
                      <defs>
                        <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="oklch(0.45 0.18 270 / 0.2)" />
                          <stop offset="100%" stopColor="oklch(0.65 0.2 45 / 0.1)" />
                        </linearGradient>
                      </defs>
                      <rect width="400" height="200" fill="url(#skyGradient)" rx="16" />
                      
                      {/* Buildings */}
                      <g className="animate-pulse-slow">
                        <rect x="20" y="100" width="40" height="100" fill="oklch(0.35 0.15 270)" rx="4" />
                        <rect x="70" y="70" width="35" height="130" fill="oklch(0.45 0.18 270)" rx="4" />
                        <rect x="115" y="90" width="50" height="110" fill="oklch(0.4 0.16 270)" rx="4" />
                        <rect x="175" y="50" width="45" height="150" fill="oklch(0.35 0.15 270)" rx="4" />
                        <rect x="230" y="80" width="40" height="120" fill="oklch(0.45 0.18 270)" rx="4" />
                        <rect x="280" y="60" width="55" height="140" fill="oklch(0.4 0.16 270)" rx="4" />
                        <rect x="345" y="95" width="35" height="105" fill="oklch(0.35 0.15 270)" rx="4" />
                      </g>
                      
                      {/* Windows (dots of light) */}
                      <g fill="oklch(0.95 0.05 85 / 0.8)">
                        <circle cx="35" cy="120" r="3" />
                        <circle cx="45" cy="140" r="3" />
                        <circle cx="85" cy="100" r="3" />
                        <circle cx="85" cy="130" r="3" />
                        <circle cx="135" cy="110" r="3" />
                        <circle cx="145" cy="140" r="3" />
                        <circle cx="195" cy="80" r="3" />
                        <circle cx="195" cy="120" r="3" />
                        <circle cx="195" cy="160" r="3" />
                        <circle cx="250" cy="110" r="3" />
                        <circle cx="250" cy="150" r="3" />
                        <circle cx="305" cy="90" r="3" />
                        <circle cx="305" cy="130" r="3" />
                        <circle cx="320" cy="160" r="3" />
                        <circle cx="360" cy="120" r="3" />
                      </g>
                      
                      {/* Rickshaw */}
                      <g transform="translate(50, 170)" className="animate-float">
                        <circle cx="8" cy="15" r="6" fill="oklch(0.65 0.2 45)" />
                        <circle cx="28" cy="15" r="6" fill="oklch(0.65 0.2 45)" />
                        <rect x="5" y="0" width="25" height="15" fill="oklch(0.55 0.12 180)" rx="3" />
                      </g>
                    </svg>
                  </div>

                  {/* Sample Itinerary Preview */}
                  <div className="w-full space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-lg">🍜</div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">Old Dhaka Food Tour</p>
                        <p className="text-xs text-muted-foreground">Starts at 10:00 AM</p>
                      </div>
                      <Badge variant="secondary" className="bg-teal/10 text-teal-light">৳500</Badge>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-coral/10 flex items-center justify-center text-lg">🏛️</div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">Ahsan Manzil Visit</p>
                        <p className="text-xs text-muted-foreground">2:00 PM - 4:00 PM</p>
                      </div>
                      <Badge variant="secondary" className="bg-teal/10 text-teal-light">৳200</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Cards */}
            {floatingCards.map((card, index) => (
              <div
                key={card.label}
                className={`absolute ${card.position} z-20 animate-float`}
                style={{ animationDelay: `${index * 0.5}s` }}
              >
                <div className="glass-card rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg">
                  <span className="text-2xl">{card.icon}</span>
                  <span className="text-sm font-semibold">{card.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Search Bar - Above Stats */}
        <div className="mt-4 lg:mt-20">
          <form onSubmit={handleSearch} className="mx-auto max-w-2xl">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary via-coral to-teal rounded-2xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity" />
              <div className="relative flex items-center bg-card rounded-xl border border-border/50 shadow-xl overflow-hidden">
                <div className="pl-3 lg:pl-5">
                  <Search className="h-4 w-4 lg:h-5 lg:w-5 text-muted-foreground" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholders[placeholderIndex]}
                  className={`flex-1 px-3 lg:px-4 py-3 lg:py-5 bg-transparent border-0 focus:outline-none focus:ring-0 text-sm lg:text-base placeholder:text-muted-foreground/70 transition-opacity duration-300 ${isAnimating ? "opacity-0" : "opacity-100"}`}
                />
                <Button 
                  type="submit"
                  size="sm"
                  className="m-1.5 lg:m-2 rounded-lg px-3 lg:px-6 gap-1.5 lg:gap-2 bg-primary hover:bg-primary/90"
                >
                  <Search className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                  <span className="hidden sm:inline">Explore</span>
                </Button>
              </div>
            </div>
            <p className="hidden sm:block text-center text-xs text-muted-foreground mt-3">
              Try: &quot;street food under 500 taka&quot; or &quot;date night in Gulshan&quot;
            </p>
          </form>
        </div>

        {/* Stats Bar */}
        <div className="mt-4 lg:mt-12">
          <div className="glass-card rounded-xl lg:rounded-2xl p-3 lg:p-8">
            <div className="grid grid-cols-4 gap-2 lg:gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-1 lg:gap-3 mb-0.5 lg:mb-2">
                    <div className="w-6 h-6 lg:w-10 lg:h-10 rounded-lg lg:rounded-xl bg-primary/10 flex items-center justify-center">
                      <stat.icon className="h-3 w-3 lg:h-5 lg:w-5 text-primary" />
                    </div>
                    <span className="font-display text-sm lg:text-3xl font-bold text-foreground">
                      {stat.value}
                    </span>
                  </div>
                  <p className="text-[10px] lg:text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {isVideoPlaying && (
        <div 
          className="fixed inset-0 z-50 bg-foreground/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsVideoPlaying(false)}
        >
          <div className="relative w-full max-w-4xl aspect-video bg-card rounded-2xl overflow-hidden shadow-2xl">
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-muted-foreground">Demo video coming soon...</p>
            </div>
            <button 
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-foreground/10 flex items-center justify-center hover:bg-foreground/20 transition-colors"
              onClick={() => setIsVideoPlaying(false)}
            >
              <span className="sr-only">Close</span>
              ✕
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
