"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { MapPin } from "lucide-react"

interface LoadingAnimationProps {
  onComplete?: () => void
  duration?: number
}

export function LoadingAnimation({ onComplete, duration = 6000 }: LoadingAnimationProps) {
  const [isVisible, setIsVisible] = useState(true)
  const [stage, setStage] = useState(0)

  useEffect(() => {
    // Stage 1: Background circles appear (0-400ms)
    const timer1 = setTimeout(() => setStage(1), 200)
    // Stage 2: "O" appears with bounce (400-1000ms)
    const timer2 = setTimeout(() => setStage(2), 500)
    // Stage 3: "G" slides in from right (1000-1700ms)
    const timer3 = setTimeout(() => setStage(3), 1200)
    // Stage 4: "Cholo" slides in from left to form "CholoGo" (1700-2500ms)
    const timer4 = setTimeout(() => setStage(4), 2000)
    // Stage 5: Logo icon appears above (2500-3200ms)
    const timer5 = setTimeout(() => setStage(5), 2800)
    // Stage 6: Underline and tagline appear (3200-4200ms)
    const timer6 = setTimeout(() => setStage(6), 3500)
    // Stage 7: Loading dots (4200-5200ms)
    const timer7 = setTimeout(() => setStage(7), 4500)
    // Stage 8: Fade out (5200-6000ms)
    const timer8 = setTimeout(() => setStage(8), 5500)
    // Complete
    const timer9 = setTimeout(() => {
      setIsVisible(false)
      onComplete?.()
    }, duration)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
      clearTimeout(timer4)
      clearTimeout(timer5)
      clearTimeout(timer6)
      clearTimeout(timer7)
      clearTimeout(timer8)
      clearTimeout(timer9)
    }
  }, [duration, onComplete])

  if (!isVisible) return null

  return (
    <div 
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-500",
        stage === 8 && "opacity-0"
      )}
    >
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-coral/5" />
      
      {/* Animated Circles Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 transition-all duration-1000",
            stage >= 1 ? "scale-100 opacity-100" : "scale-0 opacity-0"
          )}
        />
        <div 
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-coral/5 transition-all duration-1000 delay-200",
            stage >= 1 ? "scale-100 opacity-100" : "scale-0 opacity-0"
          )}
        />
        <div 
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full bg-teal/5 transition-all duration-1000 delay-300",
            stage >= 1 ? "scale-100 opacity-100" : "scale-0 opacity-0"
          )}
        />
      </div>

      <div className="relative flex flex-col items-center">
        {/* Logo Icon - Appears after text is formed */}
        <div 
          className={cn(
            "mb-6 transition-all duration-700 ease-out",
            stage >= 5 
              ? "opacity-100 translate-y-0 scale-100" 
              : "opacity-0 translate-y-8 scale-50"
          )}
        >
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-coral flex items-center justify-center shadow-xl shadow-primary/30">
              <MapPin className="h-8 w-8 text-white" />
            </div>
            {/* Ping effect */}
            <div 
              className={cn(
                "absolute inset-0 rounded-2xl bg-primary/30",
                stage >= 5 ? "animate-ping opacity-100" : "opacity-0"
              )}
              style={{ animationDuration: "1.5s" }}
            />
          </div>
        </div>

        {/* Logo Text - Special Animation: O -> G -> Cholo */}
        <div className="flex items-center font-display text-5xl lg:text-6xl font-bold overflow-hidden">
          {/* "Cholo" part - slides in from left */}
          <div 
            className={cn(
              "transition-all duration-700 ease-out",
              stage >= 4 
                ? "opacity-100 translate-x-0" 
                : "opacity-0 -translate-x-20"
            )}
          >
            <span>C</span>
            <span>h</span>
            <span>o</span>
            <span>l</span>
            <span>o</span>
          </div>
          
          {/* "G" - slides in from right before "Cholo" */}
          <span 
            className={cn(
              "text-primary transition-all duration-500 ease-out",
              stage >= 3 
                ? "opacity-100 translate-x-0" 
                : "opacity-0 translate-x-10"
            )}
          >
            G
          </span>
          
          {/* "o" - appears first with bounce */}
          <span 
            className={cn(
              "text-primary transition-all duration-500 ease-out",
              stage >= 2 
                ? "opacity-100 scale-100" 
                : "opacity-0 scale-0"
            )}
            style={{
              animation: stage >= 2 && stage < 4 ? "bounce-in 0.5s ease-out" : "none"
            }}
          >
            o
          </span>
        </div>

        {/* Underline Animation */}
        <div className="relative h-1 mt-3 overflow-hidden">
          <div 
            className={cn(
              "h-full bg-gradient-to-r from-primary via-coral to-teal rounded-full transition-all duration-700 ease-out",
              stage >= 6 ? "w-40" : "w-0"
            )}
          />
        </div>

        {/* Tagline */}
        <p 
          className={cn(
            "mt-6 text-muted-foreground text-lg transition-all duration-500",
            stage >= 6 
              ? "opacity-100 translate-y-0" 
              : "opacity-0 translate-y-4"
          )}
        >
          Discover Dhaka Your Way
        </p>

        {/* Loading Dots */}
        <div className="flex gap-1.5 mt-8">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                "w-2.5 h-2.5 rounded-full bg-primary transition-all duration-300",
                stage >= 7 ? "opacity-100" : "opacity-0"
              )}
              style={{
                animation: stage >= 7 ? "bounce-dot 1s infinite" : "none",
                animationDelay: `${i * 150}ms`,
              }}
            />
          ))}
        </div>
      </div>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes bounce-in {
          0% {
            transform: scale(0);
          }
          50% {
            transform: scale(1.3);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            transform: scale(1);
          }
        }
        @keyframes bounce-dot {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </div>
  )
}
