import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('[ProfileRoute] Auth error:', userError)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({} as { displayName?: string }))
    const displayName = body?.displayName || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Explorer'

    // Use UPSERT for idempotent profile creation
    const { data, error } = await supabase
      .from('profiles')
      .upsert(
        {
          id: user.id,
          display_name: displayName,
          city: 'Dhaka',
          tier: 'Explorer',
          xp: 0,
          plans_generated: 0,
          trips_completed: 0,
          preferred_mode: 'balanced',
          monthly_budget: 2000,
        },
        { onConflict: 'id' }
      )
      .select()
      .single()

    if (error) {
      console.error('[ProfileRoute] UPSERT failed:', error.message, 'Code:', error.code)
      return NextResponse.json(
        { error: `Profile creation failed: ${error.message}` },
        { status: 500 }
      )
    }

    console.log('[ProfileRoute] Profile ensured for user:', user.id)
    return NextResponse.json({ success: true, profile: data })
  } catch (err) {
    console.error('[ProfileRoute] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
