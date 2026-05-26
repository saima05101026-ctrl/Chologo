"use client"

import { Wallet, MapPin, Shield, Sofa, Star } from "lucide-react"
import { cn } from "@/lib/utils"

export type ScoreFactors = {
  budget: number // 0-100
  distance: number
  safety: number
  comfort: number
  rating: number
}

const factors = [
  { key: "budget" as const, label: "Budget Fit", icon: Wallet, color: "bg-coral", text: "text-coral" },
  { key: "distance" as const, label: "Distance", icon: MapPin, color: "bg-primary", text: "text-primary" },
  { key: "safety" as const, label: "Safety", icon: Shield, color: "bg-teal", text: "text-teal" },
  { key: "comfort" as const, label: "Comfort", icon: Sofa, color: "bg-gold", text: "text-gold" },
  { key: "rating" as const, label: "Rating", icon: Star, color: "bg-primary", text: "text-primary" },
]

export function ScoreBreakdown({ scores, mode }: { scores: ScoreFactors; mode?: string }) {
  const total = Math.round(
    (scores.budget + scores.distance + scores.safety + scores.comfort + scores.rating) / 5
  )

  return (
    <div className="rounded-xl bg-secondary/40 border border-border/50 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
            Why we picked this
          </p>
          <p className="text-sm font-semibold mt-0.5">
            Multi-criteria score: <span className="text-primary">{total}/100</span>
            {mode && (
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                · weighted for {mode}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {factors.map((f) => {
          const value = scores[f.key]
          return (
            <div key={f.key} className="flex flex-col items-center gap-1.5">
              <div className="relative w-full h-14 lg:h-16 bg-background rounded-md overflow-hidden flex items-end">
                <div
                  className={cn("w-full transition-all duration-700", f.color)}
                  style={{ height: `${value}%` }}
                />
                <div className="absolute inset-x-0 top-1 flex justify-center">
                  <f.icon className={cn("h-3 w-3 lg:h-3.5 lg:w-3.5", f.text)} />
                </div>
              </div>
              <div className="text-center">
                <p className="text-[10px] lg:text-[11px] font-medium leading-none">{f.label}</p>
                <p className={cn("text-[10px] lg:text-xs font-bold mt-0.5", f.text)}>{value}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
