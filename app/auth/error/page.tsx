"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { MapPin, AlertCircle, ArrowRight } from "lucide-react"

const ERROR_MESSAGES: Record<string, string> = {
  invalid_or_expired_token: "This verification link is invalid or expired. Please request a new one.",
  no_code: "No authentication code was provided. Please try signing in again.",
}

function AuthErrorContent() {
  const searchParams = useSearchParams()
  const message = searchParams.get("message") || "unknown"
  const displayMessage = ERROR_MESSAGES[message] || "Something went wrong during authentication."

  return (
    <div className="glass-card rounded-2xl p-8 border border-border/50 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10">
        <AlertCircle className="h-8 w-8 text-destructive" />
      </div>

      <h1 className="font-display text-2xl font-bold text-foreground mb-2">
        Authentication Error
      </h1>
      <p className="text-sm text-muted-foreground mb-6">
        {displayMessage}
      </p>

      <div className="flex flex-col gap-2">
        <Button asChild className="w-full h-12 rounded-xl gap-2 text-base">
          <Link href="/login">
            Try signing in again
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href="/signup">Create a new account</Link>
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/plan">Continue as guest</Link>
        </Button>
      </div>
    </div>
  )
}

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/30 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-8">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <MapPin className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="font-display text-2xl font-bold">
              Cholo<span className="text-primary">Go</span>
            </span>
          </Link>
        </div>

        <Suspense fallback={
          <div className="glass-card rounded-2xl p-8 border border-border/50 text-center">
            <p className="text-sm text-muted-foreground">Loading...</p>
          </div>
        }>
          <AuthErrorContent />
        </Suspense>
      </div>
    </div>
  )
}
