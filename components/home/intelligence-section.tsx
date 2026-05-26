"use client"

import { Brain, MessageSquareText, Calculator, Route, Shield, Wallet, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const brainTasks = [
  { icon: Calculator, label: "Budget Slicing", desc: "Splits BDT across transport, food, entry" },
  { icon: Route, label: "Route Sequencing", desc: "Optimal multi-stop spatial ordering" },
  { icon: Shield, label: "Safety Windows", desc: "Drops risky stops based on time-of-day" },
  { icon: Wallet, label: "Multi-Criteria Scoring", desc: "Deterministic 5-factor location ranking" },
]

const voiceTasks = [
  { label: "Intent Extraction", desc: "Turns messy chat into structured JSON" },
  { label: "Contextual Explainer", desc: "Describes routes in friendly, natural tone" },
]

export function IntelligenceSection() {
  return (
    <section className="relative py-12 lg:py-32 bg-gradient-to-b from-background via-secondary/20 to-background overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 lg:mb-16">
          <Badge variant="secondary" className="mb-3 lg:mb-4 px-3 py-1.5 text-xs font-medium">
            How CholoGo Thinks
          </Badge>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-balance">
            <span className="text-primary">The Brain</span> meets <span className="text-coral">The Voice</span>
          </h2>
          <p className="hidden sm:block mt-3 lg:mt-4 text-sm lg:text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            We split intelligence into a deterministic math engine and a natural language layer — so every
            recommendation is auditable, not a black box.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-4 items-stretch">
          {/* The Brain */}
          <div className="relative glass-card rounded-3xl p-6 lg:p-8 border-2 border-primary/20">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold">The Brain</h3>
                <p className="text-xs text-muted-foreground">Python · Deterministic Scoring</p>
              </div>
            </div>

            <div className="space-y-3">
              {brainTasks.map((task) => (
                <div key={task.label} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50 border border-border/40">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                    <task.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{task.label}</p>
                    <p className="text-xs text-muted-foreground">{task.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Formula */}
            <div className="mt-5 p-4 rounded-xl bg-primary/5 border border-primary/20 font-mono text-xs leading-relaxed text-foreground/80 overflow-x-auto">
              <span className="text-primary font-semibold">Score(L)</span> = w₁·B<sub>s</sub> + w₂·D<sub>s</sub> + w₃·S<sub>s</sub> + w₄·C<sub>s</sub> + w₅·R<sub>s</sub>
              <p className="text-[10px] text-muted-foreground mt-1 font-sans">
                Budget · Distance · Safety · Comfort · Rating
              </p>
            </div>
          </div>

          {/* Arrow Connector */}
          <div className="flex lg:flex-col items-center justify-center gap-3 py-4 lg:py-0">
            <div className="hidden lg:block w-px h-16 bg-gradient-to-b from-transparent via-border to-transparent" />
            <div className="w-12 h-12 rounded-full bg-card border-2 border-border flex items-center justify-center shadow-lg">
              <ArrowRight className="h-5 w-5 text-primary lg:rotate-0 rotate-90" />
            </div>
            <div className="hidden lg:block w-px h-16 bg-gradient-to-b from-transparent via-border to-transparent" />
          </div>

          {/* The Voice */}
          <div className="relative glass-card rounded-3xl p-6 lg:p-8 border-2 border-coral/20">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-coral text-white flex items-center justify-center shadow-lg shadow-coral/30">
                <MessageSquareText className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold">The Voice</h3>
                <p className="text-xs text-muted-foreground">Gemini · Natural Language</p>
              </div>
            </div>

            <div className="space-y-3">
              {voiceTasks.map((task) => (
                <div key={task.label} className="p-3 rounded-xl bg-secondary/50 border border-border/40">
                  <p className="text-sm font-semibold">{task.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{task.desc}</p>
                </div>
              ))}
            </div>

            {/* Sample Translation */}
            <div className="mt-5 space-y-2">
              <div className="p-3 rounded-xl bg-coral/5 border border-coral/20">
                <p className="text-[10px] uppercase tracking-wide text-coral font-semibold mb-1">User says</p>
                <p className="text-xs text-foreground/80 italic">&quot;Cheap food crawl in Old Dhaka tonight&quot;</p>
              </div>
              <div className="text-center text-xs text-muted-foreground">↓ extracts ↓</div>
              <div className="p-3 rounded-xl bg-secondary border border-border/40 font-mono text-[10px] leading-relaxed">
                <span className="text-primary">{"{"}</span><br />
                <span className="ml-2">area: <span className="text-coral">&quot;Old Dhaka&quot;</span>,</span><br />
                <span className="ml-2">budget: <span className="text-teal">500</span>,</span><br />
                <span className="ml-2">tags: [<span className="text-coral">&quot;food&quot;</span>, <span className="text-coral">&quot;night&quot;</span>]</span><br />
                <span className="text-primary">{"}"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 lg:mt-12 text-center">
          <p className="text-xs lg:text-sm text-muted-foreground max-w-xl mx-auto">
            Every recommendation can be traced to a number — never a hallucination.
          </p>
        </div>
      </div>
    </section>
  )
}
