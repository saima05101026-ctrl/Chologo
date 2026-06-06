"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { MapPin, Mail, ArrowRight, Loader2, CheckCircle2 } from "lucide-react"

function VerifyContent() {
  const searchParams = useSearchParams()
  const email = searchParams.get("email") || ""
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)
  const [error, setError] = useState("")
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    if (!resent) return
    if (countdown <= 0) {
      setCanResend(true)
      return
    }
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000)
    return () => clearInterval(timer)
  }, [resent, countdown])

  const handleResend = async () => {
    if (!email || resending) return
    setResending(true)
    setError("")
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to resend. Please try again.")
      } else {
        setResent(true)
        setCountdown(60)
        setCanResend(false)
      }
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="glass-card rounded-2xl p-8 border border-border/50 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
        <Mail className="h-8 w-8 text-primary" />
      </div>

      <h1 className="font-display text-2xl font-bold text-foreground mb-2">
        Check your email
      </h1>
      <p className="text-sm text-muted-foreground mb-6">
        We sent a verification link to{" "}
        <span className="font-medium text-foreground">{email || "your email"}</span>
      </p>

      <div className="rounded-xl bg-muted/50 p-4 mb-6 text-left">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-teal mt-0.5 shrink-0" />
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">What to do next:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Open the email from CholoGo</li>
              <li>Click the verification link</li>
              <li>You&apos;ll be signed in automatically</li>
            </ol>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 mb-4 text-left">
        <p className="text-xs text-amber-600 dark:text-amber-400">
          <strong>Tip:</strong> Emails from Supabase often land in spam. 
          Check your spam/junk folder and mark as &quot;Not spam&quot; if found.
        </p>
      </div>

      <div className="text-xs text-muted-foreground mb-6">
        Didn&apos;t receive the email? Check your spam folder, or
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm mb-4">
          {error}
        </div>
      )}

      {resent ? (
        <div className="text-sm text-teal mb-4">
          Verification email resent! Check your inbox.
          {!canResend && (
            <span className="text-muted-foreground">
              {" "}Resend available in {countdown}s
            </span>
          )}
        </div>
      ) : null}

      <Button
        onClick={handleResend}
        disabled={resending || (resent && !canResend) || !email}
        className="w-full h-12 rounded-xl gap-2 text-base mb-4"
        variant="outline"
      >
        {resending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Resending...
          </>
        ) : (
          <>
            Resend verification email
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <div className="flex flex-col gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/login">Back to sign in</Link>
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/plan">Continue as guest</Link>
        </Button>
      </div>
    </div>
  )
}

export default function VerifyPage() {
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
          <VerifyContent />
        </Suspense>
      </div>
    </div>
  )
}
