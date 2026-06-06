"use client"

import { createBrowserClient } from '@supabase/ssr'
import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react'
import { getGuestTrialsUsed } from '@/lib/cholo/guest'
import { migrateGuestTrips } from '@/lib/cholo/migrate-guest'

interface User {
  id: string
  name: string
  email: string
  avatar?: string
  plansGenerated: number
  joinedAt: string
}

interface AuthResult {
  success: boolean
  error?: string
  needsVerification?: boolean
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  freePlansRemaining: number
  login: (email: string, password: string) => Promise<AuthResult>
  signup: (name: string, email: string, password: string) => Promise<AuthResult>
  logout: () => Promise<void>
  incrementPlansGenerated: () => void
  canGeneratePlan: () => boolean
}

const FREE_PLAN_LIMIT = 2
const DEV_BYPASS = process.env.NEXT_PUBLIC_ALLOW_UNLIMITED_PLANS === 'true'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function mapSupabaseUser(user: any): User {
  return {
    id: user.id,
    name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Explorer',
    email: user.email || '',
    avatar: user.user_metadata?.avatar_url,
    plansGenerated: 0,
    joinedAt: user.created_at || new Date().toISOString(),
  }
}

async function ensureProfile(displayName: string) {
  try {
    const res = await fetch('/api/auth/profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ displayName }),
    })
    if (!res.ok) {
      console.error('[AuthProvider] Profile creation failed:', res.status)
    }
  } catch (error) {
    console.error('[AuthProvider] Failed to ensure profile:', error)
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [guestTrialsUsed, setGuestTrialsUsed] = useState(0)
  const supabase = useMemo(() => createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  ), [])

  useEffect(() => {
    const initializeAuth = async () => {
      const { data } = await supabase.auth.getSession()
      const sessionUser = data.session?.user ? mapSupabaseUser(data.session.user) : null
      setUser(sessionUser)

      if (sessionUser) {
        await ensureProfile(sessionUser.name)
      }

      setIsLoading(false)
    }

    initializeAuth()

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      const sessionUser = session?.user ? mapSupabaseUser(session.user) : null
      setUser(sessionUser)
      if (event === 'SIGNED_IN' && sessionUser) {
        await ensureProfile(sessionUser.name)
        migrateGuestTrips()
      }
    })

    const handleStorageChange = () => {
      setGuestTrialsUsed(getGuestTrialsUsed())
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('chologo:guestTrialsUpdated', handleStorageChange)

    return () => {
      listener?.subscription.unsubscribe()
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('chologo:guestTrialsUpdated', handleStorageChange)
    }
  }, [])

  const login = async (email: string, password: string): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    if (data.user) {
      const authenticatedUser = mapSupabaseUser(data.user)
      setUser(authenticatedUser)
      await ensureProfile(authenticatedUser.name)
      migrateGuestTrips()
      return { success: true }
    }

    return { success: false, error: 'Unable to sign in. Please try again.' }
  }

  const signup = async (name: string, email: string, password: string): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    })

    if (error) {
      if (error.message?.toLowerCase().includes('already registered')) {
        return { success: false, error: 'An account with this email already exists. Try signing in instead.' }
      }
      return { success: false, error: error.message }
    }

    if (data.session && data.user) {
      const authenticatedUser = mapSupabaseUser(data.user)
      setUser(authenticatedUser)
      await ensureProfile(authenticatedUser.name)
      migrateGuestTrips()
      return { success: true }
    }

    if (data.user && data.user.identities && data.user.identities.length > 0) {
      return {
        success: true,
        needsVerification: true,
      }
    }

    return { success: false, error: 'Unable to sign up. Please try again.' }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  const incrementPlansGenerated = () => {
    if (user) {
      setUser({ ...user, plansGenerated: user.plansGenerated + 1 })
    }
  }

  const canGeneratePlan = (): boolean => {
    if (user) return true
    return guestTrialsUsed < FREE_PLAN_LIMIT
  }

  const freePlansRemaining = user ? Infinity : (DEV_BYPASS ? Infinity : Math.max(0, FREE_PLAN_LIMIT - guestTrialsUsed))

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        freePlansRemaining,
        login,
        signup,
        logout,
        incrementPlansGenerated,
        canGeneratePlan,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
