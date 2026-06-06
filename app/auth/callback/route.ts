import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const next = searchParams.get('next') ?? '/'

  const supabase = await createClient()

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
    return NextResponse.redirect(`${origin}/auth/error`)
  }

  if (tokenHash) {
    if (type === 'signup') {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'signup',
      })
      if (!error) {
        return NextResponse.redirect(`${origin}/plan`)
      }
      return NextResponse.redirect(`${origin}/auth/error?message=invalid_or_expired_token`)
    }

    if (type === 'email_change') {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'email_change',
      })
      if (!error) {
        return NextResponse.redirect(`${origin}${next}`)
      }
      return NextResponse.redirect(`${origin}/auth/error?message=invalid_or_expired_token`)
    }

    if (type === 'recovery') {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'recovery',
      })
      if (!error) {
        return NextResponse.redirect(`${origin}/auth/reset-password`)
      }
      return NextResponse.redirect(`${origin}/auth/error?message=invalid_or_expired_token`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/error?message=no_code`)
}
