"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  MapPin,
  Clock,
  Star,
  Trophy,
  Calendar,
  ChevronRight,
  ChevronDown,
  Bell,
  User,
  CheckCircle2,
  Camera,
  Utensils,
  Footprints,
  Moon,
  Heart,
  Waves,
  Building,
  Crown,
  Map,
  TrendingUp,
  Users,
  Wallet,
  Play,
  Lock,
  ExternalLink
} from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

// Mock user data
const userData = {
  name: "Rahim the Explorer",
  rank: "Gold Pathfinder",
  rankColor: "text-gold",
  level: 42,
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
  location: "Dhaka, Bangladesh",
  joinDate: "Joined March 2024",
  stats: {
    questsDone: 23,
    placesVisited: 156,
    badgesEarned: 12,
    xpPoints: 4280,
  },
  xpToNextRank: 5000,
  hangoutHistory: [
    { 
      id: 1, 
      name: "Old Dhaka Heritage Trail", 
      stops: 7, 
      duration: "5 hours", 
      category: "Heritage & Culture",
      badges: ["Heritage Master", "Photographer"],
      date: "Completed Dec 15, 2024",
      image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=100&h=100&fit=crop"
    },
    { 
      id: 2, 
      name: "Dhaka Street Food Crawl", 
      stops: 10, 
      duration: "4 hours", 
      category: "Food & Culture",
      badges: ["Foodie Legend", "Night Owl"],
      date: "Completed Nov 28, 2024",
      image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=100&h=100&fit=crop"
    },
    { 
      id: 3, 
      name: "Mughal Architecture Tour", 
      stops: 5, 
      duration: "3 hours", 
      category: "Architecture",
      badges: ["History Buff"],
      date: "Completed Oct 10, 2024",
      image: "https://images.unsplash.com/photo-1545378358-7e1d5c1b7d1e?w=100&h=100&fit=crop"
    },
    { 
      id: 4, 
      name: "Buriganga River Sunset Cruise", 
      stops: 4, 
      duration: "2.5 hours", 
      category: "Nature & Scenic",
      badges: ["River Voyager", "Sunset Chaser"],
      date: "Completed Sep 22, 2024",
      image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=100&h=100&fit=crop"
    },
  ],
  savedSpots: [
    { name: "Ahsan Manzil", type: "Heritage" },
    { name: "Sadarghat Terminal", type: "Scenic" },
    { name: "Lalbagh Fort", type: "Heritage" },
    { name: "Haji Biryani", type: "Food" },
  ],
  badges: [
    { id: 1, name: "First Steps", icon: Footprints, color: "bg-coral", earned: true },
    { id: 2, name: "Foodie", icon: Utensils, color: "bg-coral", earned: true },
    { id: 3, name: "Shutterbug", icon: Camera, color: "bg-primary", earned: true },
    { id: 4, name: "Navigator", icon: Map, color: "bg-teal", earned: true },
    { id: 5, name: "Night Owl", icon: Moon, color: "bg-primary", earned: true },
    { id: 6, name: "Streak King", icon: TrendingUp, color: "bg-coral", earned: true },
    { id: 7, name: "Local Fave", icon: Heart, color: "bg-coral", earned: true },
    { id: 8, name: "River Soul", icon: Waves, color: "bg-teal", earned: true },
    { id: 9, name: "Historian", icon: Building, color: "bg-primary", earned: true },
    { id: 10, name: "Cartographer", icon: Map, color: "bg-teal", earned: true },
    { id: 11, name: "Elite", icon: Crown, color: "bg-gold", earned: true },
    { id: 12, name: "Locked", icon: Lock, color: "bg-muted", earned: false },
  ],
  adventureStats: {
    totalTime: "68h",
    distance: "142km",
    totalSpent: "৳8,450",
    coTravelers: 34,
  },
  nextQuest: {
    name: "Puran Dhaka Food Festival",
    available: true,
  },
}

export default function ProfilePage() {
  const [showAllQuests, setShowAllQuests] = useState(false)
  const xpProgress = (userData.stats.xpPoints / userData.xpToNextRank) * 100

  const visibleQuests = showAllQuests ? userData.hangoutHistory : userData.hangoutHistory.slice(0, 4)

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="pt-20 pb-16">
        {/* Profile Header with Gradient */}
        <div className="relative bg-gradient-to-b from-primary/10 via-background to-background pb-8">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-8">
            {/* Avatar & Basic Info */}
            <div className="flex flex-col items-center text-center">
              {/* Avatar with Level Badge */}
              <div className="relative mb-4">
                <div className="relative">
                  <img
                    src={userData.avatar}
                    alt={userData.name}
                    className="w-28 h-28 rounded-full border-4 border-primary/30 object-cover shadow-2xl"
                  />
                  {/* Level Badge */}
                  <div className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-gradient-to-br from-primary to-coral flex items-center justify-center text-white font-bold text-sm shadow-lg">
                    {userData.level}
                  </div>
                  {/* Camera Icon */}
                  <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-teal flex items-center justify-center cursor-pointer hover:bg-teal/90 transition-colors">
                    <Camera className="h-4 w-4 text-white" />
                  </div>
                </div>
              </div>

              {/* Name & Rank */}
              <h1 className="font-display text-2xl font-bold mb-1">
                {userData.name}
              </h1>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-muted-foreground text-sm">Adventurer Rank:</span>
                <span className={cn("font-semibold flex items-center gap-1", userData.rankColor)}>
                  {userData.rank}
                  <Star className="h-4 w-4 fill-current" />
                </span>
              </div>

              {/* Location & Join Date */}
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {userData.location}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {userData.joinDate}
                </span>
              </div>

              {/* Stats Row */}
              <div className="flex items-center justify-center gap-6 lg:gap-10 glass-card rounded-2xl px-8 py-5">
                <div className="text-center">
                  <p className="text-2xl font-bold">{userData.stats.questsDone}</p>
                  <p className="text-xs text-muted-foreground">Quests Done</p>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <p className="text-2xl font-bold">{userData.stats.placesVisited}</p>
                  <p className="text-xs text-muted-foreground">Places Visited</p>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <p className="text-2xl font-bold">{userData.stats.badgesEarned}</p>
                  <p className="text-xs text-muted-foreground">Badges Earned</p>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{userData.stats.xpPoints.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">XP Points</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="mx-auto max-w-5xl px-4 sm:px-6 mt-8">
          <div className="grid lg:grid-cols-[1fr_340px] gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Hangout History */}
              <div className="glass-card rounded-2xl p-5 border border-border/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-primary" />
                    Hangout History — Completed Quests
                  </h3>
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    {userData.stats.questsDone} Completed
                  </Badge>
                </div>

                <div className="space-y-3">
                  {visibleQuests.map((quest) => (
                    <div key={quest.id} className="bg-secondary/30 rounded-xl p-4 flex items-center gap-4 hover:bg-secondary/50 transition-colors cursor-pointer">
                      <img 
                        src={quest.image} 
                        alt={quest.name}
                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium">{quest.name}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {quest.stops} stops • {quest.duration} • {quest.category}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {quest.badges.map((badge) => (
                            <Badge key={badge} className="text-xs bg-primary/10 text-primary border-0 px-2 py-0.5">
                              {badge}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <div className="flex gap-1.5">
                          <div className="w-7 h-7 rounded-full bg-teal/10 flex items-center justify-center">
                            <CheckCircle2 className="h-4 w-4 text-teal" />
                          </div>
                          <div className="w-7 h-7 rounded-full bg-coral/10 flex items-center justify-center">
                            <Camera className="h-4 w-4 text-coral" />
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground">{quest.date}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {userData.hangoutHistory.length > 4 && (
                  <button 
                    onClick={() => setShowAllQuests(!showAllQuests)}
                    className="w-full mt-4 flex items-center justify-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
                  >
                    <ChevronDown className={cn("h-4 w-4 transition-transform", showAllQuests && "rotate-180")} />
                    View All {userData.stats.questsDone} Quests
                  </button>
                )}
              </div>

              {/* Achievement Badges */}
              <div className="glass-card rounded-2xl p-5 border border-border/50">
                <h3 className="font-semibold flex items-center gap-2 mb-5">
                  <Trophy className="h-5 w-5 text-coral" />
                  Achievement Badges
                </h3>

                <div className="grid grid-cols-6 gap-4">
                  {userData.badges.map((badge) => (
                    <div key={badge.id} className="text-center group cursor-pointer">
                      <div className={cn(
                        "w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-2 transition-transform group-hover:scale-110",
                        badge.earned ? badge.color : "bg-muted"
                      )}>
                        <badge.icon className={cn(
                          "h-7 w-7",
                          badge.earned ? "text-white" : "text-muted-foreground"
                        )} />
                      </div>
                      <span className={cn(
                        "text-xs",
                        badge.earned ? "text-foreground" : "text-muted-foreground"
                      )}>
                        {badge.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Saved Spots Map */}
              <div className="glass-card rounded-2xl p-5 border border-border/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Saved Spots — Dhaka
                  </h3>
                  <Badge className="bg-coral/10 text-coral border-coral/20">
                    12 Pins
                  </Badge>
                </div>

                {/* Map Placeholder */}
                <div className="relative h-40 bg-secondary/50 rounded-xl mb-4 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-teal/5" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex gap-4">
                      <div className="w-3 h-3 rounded-full bg-coral animate-pulse" />
                      <div className="w-3 h-3 rounded-full bg-primary animate-pulse" style={{ animationDelay: "0.5s" }} />
                      <div className="w-3 h-3 rounded-full bg-teal animate-pulse" style={{ animationDelay: "1s" }} />
                    </div>
                  </div>
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    12 saved locations across Dhaka
                  </div>
                </div>

                {/* Saved Spots List */}
                <div className="space-y-2">
                  {userData.savedSpots.map((spot) => (
                    <div key={spot.name} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          spot.type === "Heritage" ? "bg-primary" :
                          spot.type === "Food" ? "bg-coral" :
                          "bg-teal"
                        )} />
                        <span className="text-sm">{spot.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{spot.type}</span>
                    </div>
                  ))}
                </div>

                <Button variant="ghost" className="w-full mt-3 text-primary hover:text-primary/80 hover:bg-primary/5 gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Open Full Map
                </Button>
              </div>

              {/* Adventure Stats */}
              <div className="glass-card rounded-2xl p-5 border border-border/50">
                <h3 className="font-semibold flex items-center gap-2 mb-4">
                  <TrendingUp className="h-5 w-5 text-teal" />
                  Adventure Stats
                </h3>

                {/* XP Progress */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">XP to Next Rank</span>
                    <span className="text-primary font-medium">
                      {userData.stats.xpPoints.toLocaleString()} / {userData.xpToNextRank.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={xpProgress} className="h-2" />
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-secondary/30 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-xl font-bold">{userData.adventureStats.totalTime}</p>
                    <p className="text-xs text-muted-foreground">Total Time</p>
                  </div>
                  <div className="bg-secondary/30 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Map className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-xl font-bold">{userData.adventureStats.distance}</p>
                    <p className="text-xs text-muted-foreground">Distance</p>
                  </div>
                  <div className="bg-secondary/30 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Wallet className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-xl font-bold text-coral">{userData.adventureStats.totalSpent}</p>
                    <p className="text-xs text-muted-foreground">Total Spent</p>
                  </div>
                  <div className="bg-secondary/30 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-xl font-bold">{userData.adventureStats.coTravelers}</p>
                    <p className="text-xs text-muted-foreground">Co-Travelers</p>
                  </div>
                </div>
              </div>

              {/* Next Quest CTA */}
              <div className="glass-card rounded-2xl p-5 border border-primary/20 bg-primary/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Next Quest Available!</p>
                    <p className="text-xs text-muted-foreground">{userData.nextQuest.name} awaits</p>
                  </div>
                  <Button size="sm" className="bg-primary hover:bg-primary/90 gap-1">
                    <Play className="h-3 w-3" />
                    Start
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
