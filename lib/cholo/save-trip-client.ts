import type { SaveTripPayload } from '@/lib/cholo/build-save-payload'

export type SaveTripClientResult =
  | {
      success: true
      tripId: string
      alreadySaved?: boolean
      scores?: unknown
    }
  | {
      success: false
      error: string
      code?: string
      tripId?: string
    }

export async function saveTripToDatabase(payload: SaveTripPayload): Promise<SaveTripClientResult> {
  const response = await fetch('/api/trips/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const result = await response.json()

  if (!response.ok || !result.success) {
    return {
      success: false,
      error: result.error || 'Failed to save trip. Please try again.',
      code: result.code,
      tripId: result.tripId,
    }
  }

  return {
    success: true,
    tripId: result.tripId,
    alreadySaved: result.alreadySaved,
    scores: result.scores,
  }
}
