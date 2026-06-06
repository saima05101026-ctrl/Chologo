/**
 * Guest Trial Management
 * Centralized, single-source-of-truth for guest trial counts.
 * Uses localStorage so counts are shared across tabs and persist
 * for the browser session. Development mode bypass allows unlimited
 * generations when `NODE_ENV === 'development'`.
 */

const GUEST_TRIAL_LIMIT = 2
const GUEST_TRIALS_KEY = 'chologo_guest_trials_used'
// Opt-in bypass controlled via NEXT_PUBLIC_ALLOW_UNLIMITED_PLANS=true
// This flag is safe to expose to the client because it's intentionally
// a public development toggle. Default is disabled.
const DEV_BYPASS = (typeof window !== 'undefined'
  ? process.env.NEXT_PUBLIC_ALLOW_UNLIMITED_PLANS === 'true'
  : process?.env?.NEXT_PUBLIC_ALLOW_UNLIMITED_PLANS === 'true')

/**
 * Get the number of guest trials used so far from localStorage
 */
export function getGuestTrialsUsed(): number {
  if (typeof window === 'undefined') return 0

  const value = localStorage.getItem(GUEST_TRIALS_KEY)
  return value ? parseInt(value, 10) : 0
}

/**
 * Increment the guest trial counter by 1 in localStorage
 * In dev mode this is a no-op (bypass).
 * Dispatches a custom event so same-tab listeners update immediately.
 */
export function incrementGuestTrial(): void {
  if (typeof window === 'undefined') return
  if (DEV_BYPASS) return

  const current = getGuestTrialsUsed()
  localStorage.setItem(GUEST_TRIALS_KEY, String(current + 1))

  // Notify other tabs (storage event) and same-tab listeners
  try {
    window.dispatchEvent(new CustomEvent('chologo:guestTrialsUpdated'))
  } catch (e) {
    // ignore
  }
}

/**
 * Check if the guest user can still use a trial
 * Returns true if trials used < limit. Dev bypass returns true.
 */
export function canUseGuestTrial(): boolean {
  if (typeof window === 'undefined') return true
  if (DEV_BYPASS) return true
  return getGuestTrialsUsed() < GUEST_TRIAL_LIMIT
}

/**
 * Get the number of remaining trials
 */
export function getRemainingTrials(): number {
  if (DEV_BYPASS) return Infinity
  return Math.max(0, GUEST_TRIAL_LIMIT - getGuestTrialsUsed())
}

/**
 * Reset guest trial counter (useful for testing or after signup)
 */
export function resetGuestTrials(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(GUEST_TRIALS_KEY)
  try {
    window.dispatchEvent(new CustomEvent('chologo:guestTrialsUpdated'))
  } catch (e) {
    // ignore
  }
}
