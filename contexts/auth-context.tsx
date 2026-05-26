"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface User {
  id: string
  name: string
  email: string
  avatar?: string
  plansGenerated: number
  joinedAt: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  freePlansRemaining: number
  login: (email: string, password: string) => Promise<boolean>
  signup: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  incrementPlansGenerated: () => void
  canGeneratePlan: () => boolean
}

const FREE_PLAN_LIMIT = 2

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [guestPlansGenerated, setGuestPlansGenerated] = useState(0)

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem("chologo-user")
    const storedGuestPlans = localStorage.getItem("chologo-guest-plans")
    
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    if (storedGuestPlans) {
      setGuestPlansGenerated(parseInt(storedGuestPlans, 10))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Demo login - in production, this would validate against a real backend
    if (email && password.length >= 6) {
      const newUser: User = {
        id: `user_${Date.now()}`,
        name: email.split("@")[0],
        email,
        plansGenerated: 0,
        joinedAt: new Date().toISOString()
      }
      setUser(newUser)
      localStorage.setItem("chologo-user", JSON.stringify(newUser))
      return true
    }
    return false
  }

  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (name && email && password.length >= 6) {
      const newUser: User = {
        id: `user_${Date.now()}`,
        name,
        email,
        plansGenerated: 0,
        joinedAt: new Date().toISOString()
      }
      setUser(newUser)
      localStorage.setItem("chologo-user", JSON.stringify(newUser))
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("chologo-user")
  }

  const incrementPlansGenerated = () => {
    if (user) {
      const updatedUser = { ...user, plansGenerated: user.plansGenerated + 1 }
      setUser(updatedUser)
      localStorage.setItem("chologo-user", JSON.stringify(updatedUser))
    } else {
      const newCount = guestPlansGenerated + 1
      setGuestPlansGenerated(newCount)
      localStorage.setItem("chologo-guest-plans", newCount.toString())
    }
  }

  const canGeneratePlan = (): boolean => {
    if (user) return true // Logged in users have unlimited plans
    return guestPlansGenerated < FREE_PLAN_LIMIT
  }

  const freePlansRemaining = user ? Infinity : Math.max(0, FREE_PLAN_LIMIT - guestPlansGenerated)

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
        canGeneratePlan
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
