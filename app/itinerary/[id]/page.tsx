"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { LiveInterventions } from "@/components/itinerary/live-interventions"
import { CholoMap } from "@/components/cholo-map"
import { createClient } from "@/lib/supabase/client"
import { 
  ArrowLeft,
  MapPin,
  Clock,
  Users,
  CheckCircle2,
  Share2,
  ChevronDown,
  ChevronUp,
  Map,
  Sparkles,
  Ticket,
  Camera,
  Shield,
  Footprints,
  Car,
  X,
  Send,
  MessageCircle
} from "lucide-react"
import { cn } from "@/lib/utils"

// Mock itinerary data
const itineraryData = {
  id: 1,
  title: "Old Dhaka Heritage Trail",
  description: "A curated journey through history, food & culture",
  totalDuration: "5 hours",
  totalBudget: { min: 600, max: 1200 },
  groupSize: "2-4 people",
  stops: [
    {
      id: 1,
      name: "Sadarghat",
      description: "Historic river port & launch terminal",
      longDescription: "Sadarghat is one of the largest river ports in the world. Located on the bank of the Buriganga River, it's a hub of activity with launches, ferries, and boats of all sizes. The chaos and energy here is truly a spectacle. Best time to visit is early morning or at sunset for incredible photo opportunities.",
      type: "Start",
      cost: 0,
      tips: ["Photo spot", "Best at sunrise", "Watch the boats"],
      transport: { mode: "start", cost: 0, label: "" },
      image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=400&h=300&fit=crop"
    },
    {
      id: 2,
      name: "Ahsan Manzil",
      description: "The Pink Palace — Nawab's residence",
      longDescription: "Ahsan Manzil, also known as the Pink Palace, was the residential palace of the Nawab of Dhaka. Built in 1872, this stunning Indo-Saracenic Revival architecture building now serves as a museum. The palace has 23 rooms displaying portraits, furniture, and household articles of the Nawab family.",
      type: "Heritage",
      cost: 20,
      tips: ["Entry ৳20", "Museum inside", "Beautiful gardens"],
      transport: { mode: "rickshaw", cost: 30, label: "Rickshaw • ৳30" },
      image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=400&h=300&fit=crop"
    },
    {
      id: 3,
      name: "Lalbagh Fort",
      description: "17th-century Mughal fort complex",
      longDescription: "Lalbagh Fort is a 17th-century Mughal fort complex that stands on the banks of the Buriganga River. Construction began in 1678 by Mughal Prince Muhammad Azam but was never completed. The fort contains the tomb of Pari Bibi, a mosque, and the Diwan-i-Aam (audience hall).",
      type: "Heritage",
      cost: 50,
      tips: ["Entry ৳50", "Huge complex", "Allow 1-2 hours"],
      transport: { mode: "walking", cost: 0, label: "Walking • Free" },
      image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400&h=300&fit=crop"
    },
    {
      id: 4,
      name: "Star Mosque",
      description: "Beautiful mosque with star motifs",
      longDescription: "The Star Mosque (Tara Masjid) is a 19th-century mosque famous for its beautiful star decorations made with pieces of blue, white, and yellow Japanese porcelain china. The entire exterior and interior are decorated with these stunning star patterns.",
      type: "Heritage",
      cost: 0,
      tips: ["Free entry", "Remove shoes", "Beautiful tiles"],
      transport: { mode: "cng", cost: 50, label: "CNG • ৳50" },
      image: "https://images.unsplash.com/photo-1545378358-7e1d5c1b7d1e?w=400&h=300&fit=crop"
    },
    {
      id: 5,
      name: "Haji Biryani",
      description: "Legendary kacchi biryani since 1939",
      longDescription: "Haji Biryani is the most famous biryani restaurant in Dhaka, serving their legendary kacchi biryani since 1939. The secret family recipe has been passed down for generations. Must try their signature kacchi along with borhani (a yogurt drink) and firni for dessert.",
      type: "Food",
      cost: 300,
      tips: ["Try borhani", "Cash only", "Gets crowded at lunch"],
      transport: { mode: "walking", cost: 0, label: "Walking • Free" },
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop"
    },
    {
      id: 6,
      name: "Shankhari Bazaar",
      description: "400-year-old artisan neighborhood",
      longDescription: "Shankhari Bazaar is a 400-year-old narrow lane in Old Dhaka, home to Hindu artisans who make bangles and ornaments from conch shells. Walking through this historic street is like stepping back in time. You can watch craftsmen at work and buy unique handmade jewelry.",
      type: "Shopping",
      cost: 200,
      tips: ["Bargain here", "Watch craftsmen", "Buy unique souvenirs"],
      transport: { mode: "rickshaw", cost: 20, label: "Rickshaw • ৳20" },
      image: "https://images.unsplash.com/photo-1590736969955-71cc94901144?w=400&h=300&fit=crop"
    },
    {
      id: 7,
      name: "Buriganga Sunset",
      description: "Scenic river view at golden hour",
      longDescription: "End your Old Dhaka adventure by watching the sunset over the Buriganga River. The golden light reflecting off the water and the silhouettes of boats create a magical atmosphere. This is the perfect way to conclude your heritage trail.",
      type: "Scenic",
      cost: 0,
      tips: ["Best at 5PM", "Great photos", "Peaceful end to the day"],
      transport: { mode: "walking", cost: 0, label: "Walking • Free" },
      image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop"
    },
  ],
  budget: {
    transport: 190,
    food: 550,
    activities: 70,
    buffer: 190,
    total: 1000,
  },
  transportSummary: [
    { mode: "Rickshaw", icon: "🛺", cost: 70 },
    { mode: "Walking", icon: "🚶", cost: 0 },
    { mode: "CNG", icon: "🛵", cost: 80 },
    { mode: "Metro", icon: "🚇", cost: 40 },
  ],
}

export default function ItineraryPage() {
  const params = useParams()
  const router = useRouter()
  const [trip, setTrip] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [completedStops, setCompletedStops] = useState<number[]>([])
  const [showAllStops, setShowAllStops] = useState(false)
  const [selectedStop, setSelectedStop] = useState<any | null>(null)
  const [chatMessage, setChatMessage] = useState("")
  const [chatMessages, setChatMessages] = useState<Array<{role: 'user' | 'assistant', content: string}>>([])
  const [isChatOpen, setIsChatOpen] = useState(false)

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          router.push('/login')
          return
        }

        // Fetch trip with stops from Supabase
        const { data: tripData } = await supabase
          .from('trips')
          .select(`
            *,
            trip_stops (*)
          `)
          .eq('id', params.id as string)
          .eq('user_id', user.id)
          .single()

        if (tripData) {
          setTrip({
            ...tripData,
            stops: (tripData.trip_stops || []).sort((a: any, b: any) => a.position - b.position),
          })
        }
      } catch (err) {
        console.error('[v0] Trip fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchTrip()
  }, [params.id, router])

  const toggleComplete = (stopId: number) => {
    setCompletedStops((prev) =>
      prev.includes(stopId)
        ? prev.filter((id) => id !== stopId)
        : [...prev, stopId]
    )
  }

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return
    
    setChatMessages(prev => [...prev, { role: 'user', content: chatMessage }])
    // Simulate AI response
    setTimeout(() => {
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Great question! Based on your itinerary, I'd suggest... [AI response about: "${chatMessage}"]` 
      }])
    }, 1000)
    setChatMessage("")
  }

  const visibleStops = showAllStops ? itineraryData.stops : itineraryData.stops.slice(0, 3)
  const remainingStops = itineraryData.stops.length - 3
  const progress = (completedStops.length / itineraryData.stops.length) * 100

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="pt-24 pb-32 lg:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <LiveInterventions />
          <div className="grid lg:grid-cols-[280px_1fr_320px] gap-8">
            
            {/* Left Sidebar - Trip Info */}
            <div className="space-y-6">
              {/* Back Button */}
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="gap-2 -ml-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              {/* Trip Title */}
              <div>
                <h1 className="font-display text-2xl font-bold leading-tight">
                  {itineraryData.title}
                </h1>
                <p className="text-sm text-muted-foreground mt-2">
                  {itineraryData.description}
                </p>
              </div>

              {/* Trip Meta */}
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1.5 bg-cyan-500/10 text-cyan-600 border-cyan-500/30">
                  <Clock className="h-3 w-3" />
                  {itineraryData.totalDuration}
                </Badge>
                <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1.5 bg-coral/10 text-coral border-coral/30">
                  ৳{itineraryData.budget.total - 200}-{itineraryData.budget.total}
                </Badge>
                <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1.5 bg-primary/10 text-primary border-primary/30">
                  <Users className="h-3 w-3" />
                  {itineraryData.groupSize}
                </Badge>
              </div>

              {/* Trip Progress Card */}
              <div className="glass-card rounded-xl p-4 border border-border/50">
                <h3 className="text-sm font-medium mb-3">Trip Progress</h3>
                <Progress value={progress} className="h-2 mb-2" />
                <p className="text-xs text-muted-foreground">
                  {completedStops.length} of {itineraryData.stops.length} stops visited
                </p>
              </div>

              {/* Safety Status */}
              <div className="glass-card rounded-xl p-4 border border-border/50">
                <h3 className="text-sm font-medium mb-3">Safety Status</h3>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-medium text-green-600">All Clear</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Last updated 5 min ago
                </p>
              </div>
            </div>

            {/* Center - Map & Route Timeline */}
            <div className="space-y-6">
              {/* Interactive Live Map */}
              {trip && trip.stops && trip.stops.length > 0 ? (
                <div className="rounded-2xl overflow-hidden border border-border shadow-sm">
                  <CholoMap
                    stops={trip.stops.map((s: any, idx: number) => ({
                      lat: s.lat,
                      lng: s.lng,
                      name: s.name,
                      order: idx + 1,
                    }))}
                    startLat={trip.start_lat || 23.7631}
                    startLng={trip.start_lng || 90.3826}
                    trafficLevel={trip.weather_summary?.includes('Heavy') ? 'heavy' : trip.weather_summary?.includes('Moderate') ? 'moderate' : 'light'}
                  />
                </div>
              ) : null}

              {/* Route Timeline */}
              <div className="relative">
              <div className="relative pl-12">
                {visibleStops.map((stop, index) => {
                  const isCompleted = completedStops.includes(stop.id)
                  const isFirst = index === 0

                  return (
                    <div key={stop.id} className="relative pb-16 last:pb-0">
                      {/* Connecting Dashed Line */}
                      {index < visibleStops.length - 1 && (
                        <div 
                          className="absolute w-0.5 border-l-2 border-dashed border-cyan-400/50"
                          style={{ 
                            left: "15px",
                            top: "40px",
                            height: "calc(100% - 24px)"
                          }}
                        />
                      )}

                      {/* Transport Badge - ABOVE the card with proper spacing */}
                      {!isFirst && stop.transport.label && (
                        <div 
                          className="absolute left-12 -top-6 z-10"
                        >
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "text-xs gap-1 rounded-full shadow-sm bg-card border",
                              stop.transport.mode === "walking" 
                                ? "bg-teal/10 text-teal border-teal/30"
                                : "bg-coral/10 text-coral border-coral/30"
                            )}
                          >
                            {stop.transport.mode === "walking" ? (
                              <Footprints className="h-3 w-3" />
                            ) : (
                              <Car className="h-3 w-3" />
                            )}
                            {stop.transport.label}
                          </Badge>
                        </div>
                      )}

                      {/* Stop Node */}
                      <div className="flex items-start gap-4">
                        <button
                          onClick={() => toggleComplete(stop.id)}
                          className={cn(
                            "relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all flex-shrink-0",
                            isCompleted
                              ? "bg-cyan-500 text-white"
                              : "bg-cyan-500/20 text-cyan-600 border-2 border-cyan-500"
                          )}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : (
                            index + 1
                          )}
                        </button>

                        {/* Stop Content Card - Clickable */}
                        <div 
                          onClick={() => setSelectedStop(stop)}
                          className={cn(
                            "flex-1 glass-card rounded-xl p-4 border transition-all cursor-pointer",
                            isCompleted 
                              ? "border-cyan-500/30 bg-cyan-500/5 opacity-70"
                              : "border-border/50 hover:border-primary/30 hover:shadow-md"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className={cn(
                                  "font-semibold",
                                  isCompleted && "line-through text-muted-foreground"
                                )}>
                                  {stop.name}
                                </h3>
                                {isFirst && (
                                  <Badge className="bg-cyan-500 text-white text-xs px-2 py-0">
                                    Start
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {stop.description}
                              </p>
                              {stop.cost !== undefined && stop.cost > 0 && (
                                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                  <Ticket className="h-3 w-3" />
                                  Entry ৳{stop.cost}
                                </p>
                              )}
                            </div>
                            <Badge 
                              variant="secondary" 
                              className={cn(
                                "text-xs flex-shrink-0",
                                stop.type === "Heritage" && "bg-primary/10 text-primary",
                                stop.type === "Food" && "bg-coral/10 text-coral",
                                stop.type === "Shopping" && "bg-gold/10 text-gold",
                                stop.type === "Scenic" && "bg-teal/10 text-teal",
                                stop.type === "Start" && "bg-cyan-500/10 text-cyan-600"
                              )}
                            >
                              {stop.type}
                            </Badge>
                          </div>
                          
                          {stop.tips && stop.tips.length > 0 && (
                            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                              <Camera className="h-3 w-3" />
                              {stop.tips[0]}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}

                {/* Show More Button */}
                {!showAllStops && remainingStops > 0 && (
                  <div className="relative pt-4 pl-12">
                    <button
                      onClick={() => setShowAllStops(true)}
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 text-cyan-600 hover:bg-cyan-500/20 transition-colors text-sm font-medium"
                    >
                      See {remainingStops} more stops
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar - Budget & Transport */}
            <div className="space-y-6">
              {/* Budget Breakdown */}
              <div className="glass-card rounded-xl p-5 border border-border/50">
                <h3 className="font-semibold mb-1">Budget Breakdown</h3>
                <p className="text-xs text-muted-foreground mb-5">Estimated spend per person</p>

                {/* Donut Chart */}
                <div className="relative w-40 h-40 mx-auto mb-6">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle
                      cx="50" cy="50" r="38"
                      fill="none" stroke="currentColor" strokeWidth="8"
                      className="text-secondary"
                    />
                    {/* Transport - Coral */}
                    <circle
                      cx="50" cy="50" r="38"
                      fill="none" stroke="#FF6B6B" strokeWidth="8"
                      strokeDasharray={`${(itineraryData.budget.transport / itineraryData.budget.total) * 238.76} 238.76`}
                      strokeLinecap="round"
                    />
                    {/* Food - Gold */}
                    <circle
                      cx="50" cy="50" r="38"
                      fill="none" stroke="#FFB347" strokeWidth="8"
                      strokeDasharray={`${(itineraryData.budget.food / itineraryData.budget.total) * 238.76} 238.76`}
                      strokeDashoffset={`-${(itineraryData.budget.transport / itineraryData.budget.total) * 238.76}`}
                      strokeLinecap="round"
                    />
                    {/* Activities - Teal */}
                    <circle
                      cx="50" cy="50" r="38"
                      fill="none" stroke="#20B2AA" strokeWidth="8"
                      strokeDasharray={`${(itineraryData.budget.activities / itineraryData.budget.total) * 238.76} 238.76`}
                      strokeDashoffset={`-${((itineraryData.budget.transport + itineraryData.budget.food) / itineraryData.budget.total) * 238.76}`}
                      strokeLinecap="round"
                    />
                    {/* Buffer - Purple */}
                    <circle
                      cx="50" cy="50" r="38"
                      fill="none" stroke="#8B5CF6" strokeWidth="8"
                      strokeDasharray={`${(itineraryData.budget.buffer / itineraryData.budget.total) * 238.76} 238.76`}
                      strokeDashoffset={`-${((itineraryData.budget.transport + itineraryData.budget.food + itineraryData.budget.activities) / itineraryData.budget.total) * 238.76}`}
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Legend */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#FF6B6B" }} />
                      <span className="text-sm">Transport</span>
                    </div>
                    <span className="text-sm font-medium">৳{itineraryData.budget.transport}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#FFB347" }} />
                      <span className="text-sm">Food</span>
                    </div>
                    <span className="text-sm font-medium">৳{itineraryData.budget.food}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#20B2AA" }} />
                      <span className="text-sm">Activities</span>
                    </div>
                    <span className="text-sm font-medium">৳{itineraryData.budget.activities}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#8B5CF6" }} />
                      <span className="text-sm">Buffer</span>
                    </div>
                    <span className="text-sm font-medium">৳{itineraryData.budget.buffer}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="text-sm font-medium">Total Estimated</span>
                    <span className="text-lg font-bold text-coral">৳{itineraryData.budget.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Transport Summary */}
              <div className="glass-card rounded-xl p-5 border border-border/50">
                <h3 className="font-semibold mb-4">Transport Summary</h3>
                <div className="space-y-3">
                  {itineraryData.transportSummary.map((item) => (
                    <div key={item.mode} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{item.icon}</span>
                        <span className="text-sm">{item.mode}</span>
                      </div>
                      <span className="text-sm font-medium">
                        {item.cost > 0 ? `৳${item.cost}` : "Free"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Map Button - Positioned ABOVE the chat area */}
      <button 
        className={cn(
          "fixed right-6 w-14 h-14 rounded-full bg-primary text-white shadow-xl flex items-center justify-center hover:bg-primary/90 transition-all hover:scale-105 z-50",
          isChatOpen ? "bottom-80" : "bottom-28"
        )}
        onClick={() => alert("Opening map view...")}
      >
        <Map className="h-6 w-6" />
      </button>

      {/* Bottom Chat Bar - Collapsible */}
      <div className={cn(
        "fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border z-40 transition-all duration-300",
        isChatOpen ? "h-auto" : "h-auto"
      )}>
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          {/* Chat Toggle Header */}
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="w-full py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              <span className="font-medium text-sm">AI Trip Assistant</span>
              {chatMessages.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {chatMessages.length} messages
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isChatOpen ? (
                <ChevronDown className="h-5 w-5 text-muted-foreground" />
              ) : (
                <ChevronUp className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
          </button>

          {/* Expanded Chat Content */}
          {isChatOpen && (
            <div className="pb-4 animate-in slide-in-from-bottom duration-200">
              {/* Chat Messages */}
              <div className="max-h-48 overflow-y-auto mb-3 space-y-2 px-1">
                {chatMessages.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Ask me anything about your trip! I can help you customize, get directions, or find more info.
                  </p>
                ) : (
                  chatMessages.map((msg, idx) => (
                    <div key={idx} className={cn(
                      "text-sm p-3 rounded-xl max-w-[85%]",
                      msg.role === 'user' 
                        ? "bg-primary text-primary-foreground ml-auto" 
                        : "bg-secondary"
                    )}>
                      {msg.content}
                    </div>
                  ))
                )}
              </div>
              
              {/* Chat Input */}
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask about your trip or make changes..."
                    className="w-full px-4 py-3 pr-12 rounded-full border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                  <Button 
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={!chatMessage.trim()}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2">
                Try: &quot;Add a coffee break&quot; or &quot;What&apos;s the best time to visit Lalbagh?&quot;
              </p>
            </div>
          )}

          {/* Collapsed State - Quick Input */}
          {!isChatOpen && (
            <div className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSendMessage()
                        setIsChatOpen(true)
                      }
                    }}
                    onFocus={() => setIsChatOpen(true)}
                    placeholder="Ask about your trip or make changes..."
                    className="w-full px-4 py-3 pr-12 rounded-full border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                  <Button 
                    size="icon"
                    onClick={() => {
                      handleSendMessage()
                      setIsChatOpen(true)
                    }}
                    disabled={!chatMessage.trim()}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Activity Detail Modal */}
      {selectedStop && (
        <div 
          className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedStop(null)}
        >
          <div 
            className="relative w-full max-w-lg bg-card rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image */}
            <div className="relative h-48">
              <img
                src={selectedStop.image}
                alt={selectedStop.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
              <button 
                onClick={() => setSelectedStop(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <Badge 
                className={cn(
                  "absolute bottom-4 left-4",
                  selectedStop.type === "Heritage" && "bg-primary",
                  selectedStop.type === "Food" && "bg-coral",
                  selectedStop.type === "Shopping" && "bg-gold text-foreground",
                  selectedStop.type === "Scenic" && "bg-teal",
                  selectedStop.type === "Start" && "bg-cyan-500"
                )}
              >
                {selectedStop.type}
              </Badge>
            </div>

            {/* Content */}
            <div className="p-6">
              <h2 className="font-display text-2xl font-bold mb-2">{selectedStop.name}</h2>
              <p className="text-muted-foreground mb-4">{selectedStop.longDescription}</p>

              {/* Tips */}
              <div className="space-y-2 mb-6">
                <h4 className="text-sm font-medium">Tips & Info</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedStop.tips.map((tip) => (
                    <Badge key={tip} variant="secondary" className="text-xs">
                      {tip}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button 
                  className="flex-1 gap-2"
                  onClick={() => {
                    toggleComplete(selectedStop.id)
                    setSelectedStop(null)
                  }}
                >
                  {completedStops.includes(selectedStop.id) ? (
                    <>
                      <X className="h-4 w-4" />
                      Mark Incomplete
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Mark as Complete
                    </>
                  )}
                </Button>
                <Button variant="outline" className="gap-2">
                  <Map className="h-4 w-4" />
                  Directions
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
