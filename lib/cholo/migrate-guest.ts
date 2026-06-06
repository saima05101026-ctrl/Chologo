import { loadLastPlan, PREVIEW_KEYS, type StoredPlan, type TripOption } from './preview-storage'
import { buildSavePayload } from './build-save-payload'

export async function migrateGuestTrips(): Promise<{ migrated: number }> {
  if (typeof window === 'undefined') return { migrated: 0 }

  const plan: StoredPlan | null = loadLastPlan()
  if (!plan) return { migrated: 0 }

  const savedTrips = plan.savedTrips
  if (!savedTrips || Object.keys(savedTrips).length === 0) return { migrated: 0 }

  const options = plan.tripOptions ?? (plan.trip ? [plan.trip] : [])
  let migrated = 0

  for (const [optionId] of Object.entries(savedTrips)) {
    const option: TripOption | undefined = options.find((o) => o.id === optionId)
    if (!option) continue

    const payload = buildSavePayload(plan, option)

    try {
      const res = await fetch('/api/trips/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) migrated++
    } catch {
      // Silently skip failed migrations
    }
  }

  // Clear guest storage after migration
  for (const key of Object.values(PREVIEW_KEYS)) {
    localStorage.removeItem(key)
  }

  return { migrated }
}
