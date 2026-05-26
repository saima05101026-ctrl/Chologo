"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CloudRain, AlertTriangle, Zap, X, ArrowRight, Train, Sparkles, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

type Intervention = {
  id: string
  type: "weather" | "traffic" | "fomo"
  active: boolean
}

const initial: Intervention[] = [
  { id: "weather", type: "weather", active: true },
  { id: "traffic", type: "traffic", active: true },
  { id: "fomo", type: "fomo", active: true },
]

export function LiveInterventions() {
  const [items, setItems] = useState(initial)
  const dismiss = (id: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, active: false } : i)))

  const visible = items.filter((i) => i.active)
  if (visible.length === 0) return null

  return (
    <div className="space-y-3 mb-6">
      {visible.map((item) => {
        if (item.type === "weather") {
          return (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-2xl border border-teal/30 bg-gradient-to-r from-teal/10 via-teal/5 to-background p-4 lg:p-5"
            >
              <button
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss alert"
                className="absolute top-3 right-3 w-7 h-7 rounded-full hover:bg-foreground/10 flex items-center justify-center transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-start gap-3 pr-8">
                <div className="w-10 h-10 rounded-xl bg-teal/20 text-teal flex items-center justify-center flex-shrink-0">
                  <CloudRain className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h4 className="font-semibold text-sm">Seamless Plan B: Rain Detected</h4>
                    <Badge className="bg-teal/20 text-teal border-0 text-[10px] gap-1">
                      <Sparkles className="h-2.5 w-2.5" />
                      Auto-swapped
                    </Badge>
                  </div>
                  <p className="text-xs lg:text-sm text-muted-foreground mb-3">
                    Heavy showers expected from 3:00 PM. We swapped <span className="font-medium text-foreground">Buriganga Sunset</span> for{" "}
                    <span className="font-medium text-foreground">Beauty Boarding Cafe</span> — an indoor heritage spot nearby.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" className="h-7 text-xs rounded-full gap-1 border-teal/30 hover:bg-teal/10">
                      View Swap
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs rounded-full" onClick={() => dismiss(item.id)}>
                      Keep Original
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )
        }

        if (item.type === "traffic") {
          return (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-2xl border border-coral/30 bg-gradient-to-r from-coral/10 via-coral/5 to-background p-4 lg:p-5"
            >
              <button
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss alert"
                className="absolute top-3 right-3 w-7 h-7 rounded-full hover:bg-foreground/10 flex items-center justify-center transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-start gap-3 pr-8">
                <div className="w-10 h-10 rounded-xl bg-coral/20 text-coral flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h4 className="font-semibold text-sm">Fluid Itinerary: Traffic Bottleneck</h4>
                    <Badge className="bg-coral/20 text-coral border-0 text-[10px]">Live</Badge>
                  </div>
                  <p className="text-xs lg:text-sm text-muted-foreground mb-3">
                    Heavy traffic on Mirpur Rd → Lalbagh (32 min delay). Skip the CNG and walk to{" "}
                    <span className="font-medium text-foreground">Dhaka University Metro</span> — saves 20 min.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" className="h-7 text-xs rounded-full gap-1 bg-coral hover:bg-coral/90 text-white">
                      <Train className="h-3 w-3" />
                      Reroute via Metro
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs rounded-full" onClick={() => dismiss(item.id)}>
                      Stay on Route
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )
        }

        return (
          <div
            key={item.id}
            className="relative overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-r from-gold/10 via-gold/5 to-background p-4 lg:p-5"
          >
            <button
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss alert"
              className="absolute top-3 right-3 w-7 h-7 rounded-full hover:bg-foreground/10 flex items-center justify-center transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <div className="flex items-start gap-3 pr-8">
              <div className="w-10 h-10 rounded-xl bg-gold/20 text-gold flex items-center justify-center flex-shrink-0">
                <Zap className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h4 className="font-semibold text-sm">Limited Tonight Only</h4>
                  <Badge className="bg-gold/30 text-foreground border-0 text-[10px] gap-1">
                    <Clock className="h-2.5 w-2.5" />
                    Ends 10 PM
                  </Badge>
                </div>
                <p className="text-xs lg:text-sm text-muted-foreground mb-3">
                  <span className="font-medium text-foreground">Puran Dhaka Food Festival</span> is happening 8 min from your route. 12 unique stalls, ends in 4 hours.
                </p>
                <Button size="sm" variant="outline" className="h-7 text-xs rounded-full gap-1 border-gold/40 hover:bg-gold/10">
                  Add to Itinerary
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
