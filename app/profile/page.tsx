"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Progress } from "@/components/ui/progress"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/contexts/auth-context"
import { getTier } from "@/lib/cholo/badge-definitions"
import type { Database } from "@/types/supabase"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  MapPin,
  Star,
  Trophy,
  Calendar,
  Zap,
  Trash2,
  Eye,
  AlertTriangle,
  X,
  Shield,
} from "lucide-react"
import Link from "next/link"

type ProfileRow = Database['public']['Tables']['profiles']['Row']
type TripRow = Database['public']['Tables']['trips']['Row']

interface UserBadgeRow {
  badge_id: string
  earned_at: string
  badges: {
    slug: string
    name: string
    description: string | null
    icon: string | null
  } | null
}

export default function ProfilePage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [profile, setProfile] = useState<ProfileRow | null>(null)
  const [trips, setTrips] = useState<TripRow[]>([])
  const [badges, setBadges] = useState<UserBadgeRow[]>([])
  const [profileLoading, setProfileLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<TripRow | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (!user) return
    const supabase = createClient()

    const [profileRes, tripsRes, badgesRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase.from('trips').select('*').eq('user_id', user.id).eq('status', 'saved').order('created_at', { ascending: false }),
      supabase.from('user_badges').select('badge_id, earned_at, badges(*)').eq('user_id', user.id),
    ])

    if (profileRes.data) setProfile(profileRes.data)
    setTrips(tripsRes.data || [])
    setBadges((badgesRes.data || []) as unknown as UserBadgeRow[])
    setProfileLoading(false)
  }, [user])

  useEffect(() => {
    if (authLoading) return
    if (!user) { router.push('/login'); return }
    loadData()
  }, [user, authLoading, router, loadData])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    setDeleteError(null)

    try {
      const res = await fetch(`/api/trips/${deleteTarget.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setDeleteError(data.error || 'Failed to delete trip.')
        return
      }
      setTrips((prev) => prev.filter((t) => t.id !== deleteTarget.id))
      setDeleteTarget(null)
      await loadData()
    } catch {
      setDeleteError('An unexpected error occurred.')
    } finally {
      setDeleteLoading(false)
    }
  }

  if (authLoading || profileLoading) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-16 flex items-center justify-center">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </main>
    )
  }

  if (!user || !profile) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-16 flex items-center justify-center">
          <p className="text-muted-foreground">Profile not found</p>
        </div>
      </main>
    )
  }

  const xp = useMemo(() => profile.xp || 0, [profile.xp])
  const tierInfo = useMemo(() => getTier(xp), [xp])
  const xpProgress = useMemo(() =>
    tierInfo.nextTier
      ? ((xp - tierInfo.prevXp) / (tierInfo.xpForNext - tierInfo.prevXp)) * 100
      : 100,
  [xp, tierInfo])

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="pt-20 pb-16">
        <div className="relative bg-gradient-to-b from-primary/10 via-background to-background pb-8">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-8">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary">
                    {(profile.display_name || 'E').charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>

              <h1 className="font-display text-3xl font-bold mb-2">
                {profile.display_name || 'Explorer'}
              </h1>

              <p className="text-muted-foreground mb-1">{user.email}</p>

              {profile.city && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mb-4">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.city}
                </p>
              )}

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-gold" />
                  {tierInfo.name}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Joined {new Date(profile.created_at).toLocaleDateString()}
                </span>
              </div>

              {/* XP Progress */}
              <div className="w-full max-w-md mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium flex items-center gap-1">
                    <Shield className="h-4 w-4 text-primary" />
                    {xp} XP
                  </span>
                  {tierInfo.nextTier && (
                    <span className="text-xs text-muted-foreground">
                      Next: {tierInfo.nextTier} ({tierInfo.xpForNext} XP)
                    </span>
                  )}
                </div>
                <Progress value={xpProgress} className="h-2.5" />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-4 w-full max-w-md glass-card rounded-2xl p-6 border border-border/50">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{xp}</p>
                  <p className="text-xs text-muted-foreground">XP</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{trips.length}</p>
                  <p className="text-xs text-muted-foreground">Saved</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{profile.trips_completed || 0}</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">৳{profile.monthly_budget?.toLocaleString() || 0}</p>
                  <p className="text-xs text-muted-foreground">Budget</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Badges Section */}
        <div className="mx-auto max-w-5xl px-4 sm:px-6 mt-12">
          <h2 className="font-display text-2xl font-bold flex items-center gap-2 mb-6">
            <Trophy className="h-6 w-6 text-gold" />
            Badges
            {badges.length > 0 && (
              <Badge variant="secondary" className="ml-1">{badges.length}</Badge>
            )}
          </h2>

          {badges.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 border border-border/50 text-center mb-12">
              <Trophy className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-sm text-muted-foreground">
                No badges yet. Save your first trip to earn the &ldquo;First Adventure&rdquo; badge!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-12">
              {badges.map((ub) => (
                <div
                  key={ub.badge_id}
                  className="glass-card rounded-xl p-4 border border-border/50 text-center hover:border-gold/30 transition-colors"
                >
                  <div className="text-3xl mb-2">{ub.badges?.icon || '🎖️'}</div>
                  <p className="text-sm font-medium leading-tight">{ub.badges?.name || 'Badge'}</p>
                  {ub.badges?.description && (
                    <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{ub.badges.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Trips Section */}
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Trophy className="h-6 w-6 text-primary" />
              Saved Trips
              {trips.length > 0 && (
                <Badge variant="secondary" className="ml-1">{trips.length}</Badge>
              )}
            </h2>

            {trips.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 border border-border/50 text-center">
                <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground mb-4">
                  No saved trips yet. Generate and save your first itinerary!
                </p>
                <Button asChild><Link href="/plan">Generate Trip</Link></Button>
              </div>
            ) : (
              <div className="space-y-4">
                {trips.map((trip) => (
                  <div key={trip.id} className="glass-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg mb-1 truncate">{trip.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          <span className="flex items-center gap-1.5 flex-wrap">
                            <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                            {trip.city}
                            <span className="text-border">•</span>
                            <span className="capitalize">{trip.trip_mode} mode</span>
                            <span className="text-border">•</span>
                            ৳{trip.budget?.toLocaleString()}
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Saved on {new Date(trip.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button asChild variant="outline" size="sm" className="gap-1.5">
                          <Link href={`/itinerary/${trip.id}`}>
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5 text-destructive hover:text-destructive border-destructive/30"
                          onClick={() => { setDeleteError(null); setDeleteTarget(trip) }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => { if (!deleteLoading) { setDeleteTarget(null); setDeleteError(null) } }}>
          <div className="relative w-full max-w-md bg-card rounded-2xl p-6 shadow-2xl border border-border"
            onClick={(e) => e.stopPropagation()}>
            <button onClick={() => { setDeleteTarget(null); setDeleteError(null) }} disabled={deleteLoading}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center disabled:opacity-50">
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-start gap-4 mb-5">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Delete Trip?</h3>
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">&ldquo;{deleteTarget.title}&rdquo;</strong> will be
                  permanently deleted. This cannot be undone.
                </p>
              </div>
            </div>
            {deleteError && (
              <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-2 mb-4">{deleteError}</p>
            )}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1"
                onClick={() => { setDeleteTarget(null); setDeleteError(null) }} disabled={deleteLoading}>
                Cancel
              </Button>
              <Button variant="destructive" className="flex-1 gap-2" onClick={handleDeleteConfirm} disabled={deleteLoading}>
                {deleteLoading ? <span className="animate-pulse">Deleting...</span> : <><Trash2 className="h-4 w-4" /> Delete</>}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
