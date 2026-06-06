"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { useAuth } from "@/contexts/auth-context"
import { canUseGuestTrial, incrementGuestTrial, getGuestTrialsUsed, resetGuestTrials } from "@/lib/cholo/guest"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  MapPin,
  Clock,
  Wallet,
  Users,
  Utensils,
  Coffee,
  ShoppingBag,
  Camera,
  Music,
  Trees,
  Sun,
  Moon,
  Sunrise,
  Check,
  Loader2,
  Car,
  Footprints,
  Bus,
  MessageSquare,
  Lock,
  Zap,
  Shield,
  Crown
} from "lucide-react"
import { cn } from "@/lib/utils"

const experienceTypes = [
  { id: "food", icon: Utensils, label: "Food & Dining", color: "bg-coral/10 text-coral border-coral/30" },
  { id: "cafe", icon: Coffee, label: "Cafes & Chill", color: "bg-teal/10 text-teal border-teal/30" },
  { id: "shopping", icon: ShoppingBag, label: "Shopping", color: "bg-gold/10 text-gold border-gold/30" },
  { id: "culture", icon: Camera, label: "Culture & Heritage", color: "bg-primary/10 text-primary border-primary/30" },
  { id: "nightlife", icon: Music, label: "Nightlife", color: "bg-coral/10 text-coral border-coral/30" },
  { id: "nature", icon: Trees, label: "Parks & Nature", color: "bg-teal/10 text-teal border-teal/30" },
]

const timeSlots = [
  { id: "morning", icon: Sunrise, label: "Morning", time: "6 AM - 12 PM" },
  { id: "afternoon", icon: Sun, label: "Afternoon", time: "12 PM - 6 PM" },
  { id: "evening", icon: Moon, label: "Evening", time: "6 PM - 12 AM" },
]

const groupSizes = [
  { id: "solo", label: "Solo", icon: "1" },
  { id: "couple", label: "Couple", icon: "2" },
  { id: "small", label: "Small Group", icon: "3-5" },
  { id: "large", label: "Large Group", icon: "6+" },
]

const comfortLevels = [
  { id: "budget", label: "Budget", description: "Walking, Bus, Metro", icon: Footprints, color: "bg-teal/10 text-teal border-teal/30" },
  { id: "standard", label: "Standard", description: "Rickshaw, CNG, Bus", icon: Bus, color: "bg-primary/10 text-primary border-primary/30" },
  { id: "premium", label: "Premium", description: "CNG, Uber, Pathao", icon: Car, color: "bg-coral/10 text-coral border-coral/30" },
  { id: "luxury", label: "Luxury", description: "Private Car, Uber Premium", icon: Car, color: "bg-gold/10 text-gold border-gold/30" },
]

const tripModes = [
  {
    id: "budget",
    label: "Budget Savior",
    description: "Maximize value — w₁ = 0.45 weighted to budget fit",
    icon: Zap,
    color: "border-coral/40 bg-coral/5 text-coral",
  },
  {
    id: "balanced",
    label: "Balanced",
    description: "Equal weights across all 5 scoring factors",
    icon: Shield,
    color: "border-primary/40 bg-primary/5 text-primary",
  },
  {
    id: "comfort",
    label: "Max Comfort",
    description: "Distance + comfort prioritized — w₂ & w₄ boosted",
    icon: Crown,
    color: "border-gold/40 bg-gold/5 text-gold",
  },
]

function deriveDurationFromTimeSlots(slots: string[]): '1-2' | '2-4' | '4-6' | '6-8' {
  if (slots.length === 0) return '4-6'
  if (slots.length > 1) return '6-8'
  if (slots[0] === 'afternoon') return '4-6'
  if (slots[0] === 'morning' || slots[0] === 'evening') return '2-4'
  return '4-6'
}

const suggestedPrompts = [
  "Street food crawl under 500 taka with local vibes",
  "Chill cafe hopping with good WiFi for remote work",
  "Heritage walk through Old Dhaka with photo spots",
  "Date night ideas in Gulshan area",
  "Family-friendly spots with kids activities",
]

export default function PlanPage() {
  const router = useRouter()
  const { isAuthenticated, canGeneratePlan, incrementPlansGenerated, freePlansRemaining } = useAuth()
  const [step, setStep] = useState(1)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [useNaturalInput, setUseNaturalInput] = useState(false)
  const [showLimitModal, setShowLimitModal] = useState(false)
  
  // Form state
  const [naturalInput, setNaturalInput] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [selectedTime, setSelectedTime] = useState<string[]>([])
  const [budget, setBudget] = useState([1000])
  const [groupSize, setGroupSize] = useState("solo")
  const [comfortLevel, setComfortLevel] = useState("standard")
  const [location, setLocation] = useState("")
  const [tripMode, setTripMode] = useState("balanced")

  // DEVELOPMENT: Auto-reset guest trials on page load for easier testing
  useEffect(() => {
    // Only reset trials automatically when an explicit dev flag is enabled.
    // Prevents accidental resets during normal testing or user navigation.
    if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_ALLOW_UNLIMITED_PLANS === 'true') {
      resetGuestTrials()
      const isAuth = isAuthenticated
      const trialsAfterReset = getGuestTrialsUsed()
      console.log('======= PLAN PAGE MOUNTED (DEV RESET) =======')
      console.log('isAuthenticated:', isAuth)
      console.log('Guest trials after reset:', trialsAfterReset)
      console.log('canUseGuestTrial():', canUseGuestTrial())
      console.log('==================================')
    }
  }, [isAuthenticated])

  // Total steps depends on input method
  const totalSteps = useNaturalInput ? 1 : 4

  const toggleType = (typeId: string) => {
    setSelectedTypes((prev) =>
      prev.includes(typeId)
        ? prev.filter((t) => t !== typeId)
        : [...prev, typeId]
    )
    setUseNaturalInput(false) // User is using card selection
  }

  const toggleTime = (timeId: string) => {
    setSelectedTime((prev) =>
      prev.includes(timeId)
        ? prev.filter((t) => t !== timeId)
        : [...prev, timeId]
    )
  }

  const handleNaturalInputChange = (value: string) => {
    setNaturalInput(value)
    if (value.trim().length > 10) {
      setUseNaturalInput(true)
    }
  }

  const handleGenerate = async () => {
    console.log('======= GENERATE CLICKED =======')
    console.log('isAuthenticated:', isAuthenticated)
    console.log('Guest trials used:', getGuestTrialsUsed())
    console.log('Can use trial?:', canUseGuestTrial())
    
    // Rule 1: If user is authenticated, bypass all trial limits and grant unlimited access
    if (!isAuthenticated) {
      // Rule 2 & 3: If guest, check trial limit
      console.log('[Guest Check] User is NOT authenticated')
      console.log(`[Guest Trial] Used: ${getGuestTrialsUsed()}/2`)
      if (!canUseGuestTrial()) {
        // If guest has used 2+ trials, show login wall
        console.log('[Guest Trial] Limit reached - redirecting to login')
        console.log('==================================')
        router.push('/login')
        return
      }
      console.log('[Guest Trial] Can proceed - under limit')
    } else {
      console.log('[Authenticated] Unlimited access - bypassing trial limits')
    }
    console.log('==================================')
    
    setIsGenerating(true)
    setGenerateError(null)
    try {
      const requestBody = {
        naturalInput: useNaturalInput ? naturalInput : "",
        budget: budget[0],
        groupSize,
        comfortLevel,
        tripMode,
        lat: 23.7631,
        lng: 90.3826,
        city: "Dhaka",
        ...(!useNaturalInput && {
          categories: selectedTypes,
          duration: deriveDurationFromTimeSlots(selectedTime),
          timeOfDay: selectedTime[0] ?? "any",
          location,
        }),
      }

      const response = await fetch('/api/trips/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const result = await response.json()
      if (!response.ok || !result.success) {
        const errMsg = result.error || 'Trip generation failed'
        setGenerateError(errMsg)
        throw new Error(errMsg)
      }

      const { tripId, trip, tripOptions, guest, scores, weather, fomoEvents, assistantNarrative } = result

      const lastPlan = {
        tripId,
        trip,
        tripOptions,
        tripMode,
        budget: budget[0],
        comfortLevel,
        selectedTypes,
        selectedTime,
        groupSize,
        location,
        naturalInput: useNaturalInput ? naturalInput : "",
        scores,
        weather,
        fomoEvents,
        guest,
        assistantNarrative,
        savedTrips: {},
      }

      if (guest) {
        incrementGuestTrial()
      }

      localStorage.setItem("chologo-last-plan", JSON.stringify(lastPlan))

      if (isAuthenticated) {
        incrementPlansGenerated()
      }
      router.push(guest ? '/results' : '/results')
    } catch (error) {
      console.error("[v0] Trip generation error:", error)
      setGenerateError((prev) =>
        prev ?? (error instanceof Error ? error.message : 'Trip generation failed')
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const canProceed = () => {
    if (useNaturalInput) {
      return naturalInput.trim().length > 10
    }
    switch (step) {
      case 1:
        return selectedTypes.length > 0
      case 2:
        return selectedTime.length > 0
      case 3:
        return comfortLevel !== ""
      case 4:
        return true
      default:
        return false
    }
  }

  const handleContinue = () => {
    if (useNaturalInput && naturalInput.trim().length > 10) {
      // Skip all steps and generate directly
      handleGenerate()
    } else if (step < totalSteps) {
      setStep(step + 1)
    } else {
      handleGenerate()
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {/* Free Plans Banner for non-authenticated users */}
          {!isAuthenticated && freePlansRemaining > 0 && (
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-coral/10 border border-primary/20">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm">
                    <span className="font-semibold">{freePlansRemaining} free plan{freePlansRemaining !== 1 ? 's' : ''}</span> remaining
                  </span>
                </div>
                <Link href="/signup" className="text-xs text-primary font-medium hover:underline">
                  Sign up for unlimited plans
                </Link>
              </div>
            </div>
          )}
          {/* Progress Header - Only show if not using natural input */}
          {!useNaturalInput && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-muted-foreground">Step {step} of {totalSteps}</span>
                <Badge variant="secondary" className="gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI-Powered
                </Badge>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-coral transition-all duration-500"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Step Content */}
          <div className="glass-card rounded-3xl p-6 lg:p-10 border border-border/50">
            {/* Step 1: Tell Us What You Want */}
            {step === 1 && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="text-center">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                    Plan Your Perfect Day
                  </h1>
                  <p className="text-muted-foreground">
                    Tell us what you&apos;re looking for in your own words
                  </p>
                </div>

                {/* Natural Language Input */}
                <div className="space-y-3">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    Describe your ideal day
                  </label>
                  <Textarea
                    value={naturalInput}
                    onChange={(e) => handleNaturalInputChange(e.target.value)}
                    placeholder="e.g., I want to explore Old Dhaka street food, visit some heritage spots, and end with a nice rooftop dinner. Budget around 2000 taka."
                    className="min-h-[120px] resize-none rounded-xl border-border/50 focus-visible:ring-primary text-base"
                  />
                  
                  {/* Suggested Prompts */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {suggestedPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => handleNaturalInputChange(prompt)}
                        className="px-3 py-1.5 text-xs rounded-full bg-secondary hover:bg-secondary/80 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>

                  {/* Quick Generate Hint */}
                  {useNaturalInput && (
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 mt-4">
                      <p className="text-sm text-primary flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Great! Click Continue to generate your personalized plan instantly
                      </p>
                    </div>
                  )}
                </div>

                <div className="relative flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <span className="relative px-4 bg-card text-sm text-muted-foreground">
                    or select experience types
                  </span>
                </div>

                {/* Experience Type Selection */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {experienceTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => toggleType(type.id)}
                      className={cn(
                        "relative p-4 rounded-xl border-2 transition-all duration-200 hover:scale-[1.02]",
                        selectedTypes.includes(type.id)
                          ? `${type.color} border-current`
                          : "border-border hover:border-primary/30"
                      )}
                    >
                      {selectedTypes.includes(type.id) && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                      <type.icon className="h-6 w-6 mb-2" />
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Time & Group - Only shown if using card selection */}
            {step === 2 && !useNaturalInput && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="text-center">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                    When & Who?
                  </h1>
                  <p className="text-muted-foreground">
                    Help us optimize your itinerary
                  </p>
                </div>

                {/* Time Slot Selection */}
                <div className="space-y-4">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    When do you want to explore?
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot.id}
                        onClick={() => toggleTime(slot.id)}
                        className={cn(
                          "relative p-4 rounded-xl border-2 transition-all duration-200 text-center",
                          selectedTime.includes(slot.id)
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/30"
                        )}
                      >
                        {selectedTime.includes(slot.id) && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                            <Check className="h-3 w-3" />
                          </div>
                        )}
                        <slot.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                        <span className="block text-sm font-medium">{slot.label}</span>
                        <span className="block text-xs text-muted-foreground">{slot.time}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Group Size */}
                <div className="space-y-4">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    How many people?
                  </label>
                  <div className="grid grid-cols-4 gap-3">
                    {groupSizes.map((size) => (
                      <button
                        key={size.id}
                        onClick={() => setGroupSize(size.id)}
                        className={cn(
                          "p-4 rounded-xl border-2 transition-all duration-200 text-center",
                          groupSize === size.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/30"
                        )}
                      >
                        <span className="block text-lg font-bold text-primary">{size.icon}</span>
                        <span className="block text-xs font-medium mt-1">{size.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Starting Location */}
                <div className="space-y-4">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Starting from? (optional)
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., Dhanmondi, Gulshan, Uttara..."
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Comfort Level */}
            {step === 3 && !useNaturalInput && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="text-center">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                    Comfort Level
                  </h1>
                  <p className="text-muted-foreground">
                    How do you prefer to travel around?
                  </p>
                </div>

                {/* Comfort Level Selection */}
                <div className="space-y-4">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Car className="h-4 w-4 text-primary" />
                    Choose your transport comfort
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    {comfortLevels.map((level) => (
                      <button
                        key={level.id}
                        onClick={() => setComfortLevel(level.id)}
                        className={cn(
                          "relative p-5 rounded-xl border-2 transition-all duration-200 text-left hover:scale-[1.02]",
                          comfortLevel === level.id
                            ? `${level.color} border-current`
                            : "border-border hover:border-primary/30"
                        )}
                      >
                        {comfortLevel === level.id && (
                          <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                            <Check className="h-3 w-3" />
                          </div>
                        )}
                        <level.icon className="h-8 w-8 mb-3" />
                        <span className="block text-base font-semibold">{level.label}</span>
                        <span className="block text-xs text-muted-foreground mt-1">{level.description}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Trip Mode Selection */}
                <div className="space-y-4">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Optimization mode
                  </label>
                  <p className="text-xs text-muted-foreground -mt-2">
                    Tells our scoring engine how to weight budget, distance, safety, comfort, and rating.
                  </p>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {tripModes.map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => setTripMode(mode.id)}
                        className={cn(
                          "relative p-4 rounded-xl border-2 transition-all text-left",
                          tripMode === mode.id
                            ? mode.color + " border-current"
                            : "border-border hover:border-primary/30"
                        )}
                      >
                        {tripMode === mode.id && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                            <Check className="h-3 w-3" />
                          </div>
                        )}
                        <mode.icon className="h-6 w-6 mb-2" />
                        <p className="text-sm font-semibold">{mode.label}</p>
                        <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                          {mode.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Info Box */}
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Pro tip:</span> Higher comfort levels may increase your transport budget, but save time and energy for more exploring!
                  </p>
                </div>
              </div>
            )}

            {/* Step 4: Budget */}
            {step === 4 && !useNaturalInput && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="text-center">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                    Set Your Budget
                  </h1>
                  <p className="text-muted-foreground">
                    We&apos;ll find the best experiences within your range
                  </p>
                </div>

                {/* Budget Slider */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-primary" />
                      Total Budget
                    </label>
                    <div className="text-right">
                      <span className="text-3xl font-display font-bold text-primary">
                        ৳{budget[0].toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground ml-2">per person</span>
                    </div>
                  </div>

                  <Slider
                    value={budget}
                    onValueChange={setBudget}
                    min={200}
                    max={5000}
                    step={100}
                    className="py-4"
                  />

                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>৳200</span>
                    <span>Budget-friendly</span>
                    <span>Premium</span>
                    <span>৳5000</span>
                  </div>
                </div>

                {/* Budget Breakdown Preview */}
                <div className="p-4 rounded-xl bg-secondary/50 space-y-3">
                  <h4 className="text-sm font-medium">Estimated breakdown:</h4>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="w-10 h-10 rounded-full bg-coral/10 text-coral flex items-center justify-center mx-auto mb-1">
                        <Utensils className="h-5 w-5" />
                      </div>
                      <p className="text-xs text-muted-foreground">Food</p>
                      <p className="text-sm font-semibold">৳{Math.round(budget[0] * 0.4)}</p>
                    </div>
                    <div>
                      <div className="w-10 h-10 rounded-full bg-teal/10 text-teal flex items-center justify-center mx-auto mb-1">
                        <Car className="h-5 w-5" />
                      </div>
                      <p className="text-xs text-muted-foreground">Transport</p>
                      <p className="text-sm font-semibold">৳{Math.round(budget[0] * (comfortLevel === "luxury" ? 0.35 : comfortLevel === "premium" ? 0.3 : 0.2))}</p>
                    </div>
                    <div>
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-1">
                        <Camera className="h-5 w-5" />
                      </div>
                      <p className="text-xs text-muted-foreground">Activities</p>
                      <p className="text-sm font-semibold">৳{Math.round(budget[0] * (comfortLevel === "luxury" ? 0.25 : comfortLevel === "premium" ? 0.3 : 0.4))}</p>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="p-4 rounded-xl border border-primary/20 bg-primary/5">
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Your Plan Summary
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Interests:</span>{" "}
                      {selectedTypes.map(t => experienceTypes.find(e => e.id === t)?.label).join(", ")}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Time:</span>{" "}
                      {selectedTime.map(t => timeSlots.find(s => s.id === t)?.label).join(", ")}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Group:</span>{" "}
                      {groupSizes.find(g => g.id === groupSize)?.label}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Comfort:</span>{" "}
                      {comfortLevels.find(c => c.id === comfortLevel)?.label}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Mode:</span>{" "}
                      {tripModes.find(m => m.id === tripMode)?.label}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {generateError && (
              <div className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {generateError}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => {
                  if (step > 1) {
                    setStep(step - 1)
                  } else {
                    router.back()
                  }
                }}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              <Button
                onClick={handleContinue}
                disabled={!canProceed() || isGenerating}
                className="gap-2 min-w-[140px]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : useNaturalInput || step === totalSteps ? (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Plan
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {/* Free Plan Limit Modal */}
      {showLimitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card rounded-2xl p-8 max-w-md w-full shadow-2xl border border-border animate-in zoom-in-95 duration-200">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-coral/10 flex items-center justify-center mx-auto mb-4">
                <Lock className="h-8 w-8 text-coral" />
              </div>
              <h2 className="font-display text-2xl font-bold mb-2">
                Free Plans Used Up
              </h2>
              <p className="text-muted-foreground mb-6">
                You&apos;ve used your 2 free plans. Sign up or log in to generate unlimited AI-powered itineraries!
              </p>

              <div className="space-y-3">
                <Button className="w-full gap-2 h-12 rounded-xl" asChild>
                  <Link href="/signup">
                    <Sparkles className="h-4 w-4" />
                    Sign Up Free
                  </Link>
                </Button>
                <Button variant="outline" className="w-full h-12 rounded-xl" asChild>
                  <Link href="/login">
                    Already have an account? Sign In
                  </Link>
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full"
                  onClick={() => setShowLimitModal(false)}
                >
                  Maybe Later
                </Button>
              </div>

              {/* Benefits */}
              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-xs text-muted-foreground mb-3">What you get with a free account:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {["Unlimited Plans", "Save Itineraries", "Earn XP & Badges", "Share with Friends"].map((benefit) => (
                    <span key={benefit} className="px-2 py-1 text-xs bg-secondary rounded-full">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
