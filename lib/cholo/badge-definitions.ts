export interface BadgeDefinition {
  slug: string
  name: string
  description: string
  icon: string
  xp_reward: number
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    slug: 'first-trip',
    name: 'First Adventure',
    description: 'Saved your first trip',
    icon: '🌟',
    xp_reward: 50,
  },
  {
    slug: 'explorer-i',
    name: 'Explorer I',
    description: 'Saved 3 trips',
    icon: '🗺️',
    xp_reward: 100,
  },
  {
    slug: 'explorer-ii',
    name: 'Explorer II',
    description: 'Saved 10 trips',
    icon: '🧭',
    xp_reward: 250,
  },
  {
    slug: 'explorer-iii',
    name: 'Explorer III',
    description: 'Saved 25 trips',
    icon: '🏆',
    xp_reward: 500,
  },
  {
    slug: 'dhaka-pioneer',
    name: 'Dhaka Pioneer',
    description: 'Explored 5 different areas',
    icon: '🏙️',
    xp_reward: 200,
  },
  {
    slug: 'hidden-gem-hunter',
    name: 'Hidden Gem Hunter',
    description: 'Visited 3 hidden gem places',
    icon: '💎',
    xp_reward: 150,
  },
  {
    slug: 'weekend-explorer',
    name: 'Weekend Explorer',
    description: 'Completed 2 trips in a weekend',
    icon: '🌆',
    xp_reward: 100,
  },
  {
    slug: 'budget-master',
    name: 'Budget Master',
    description: 'Completed a trip under budget',
    icon: '💰',
    xp_reward: 75,
  },
  {
    slug: 'culture-vulture',
    name: 'Culture Vulture',
    description: 'Visited 3 cultural sites',
    icon: '🎭',
    xp_reward: 100,
  },
  {
    slug: 'foodie',
    name: 'Foodie',
    description: 'Visited 5 different food spots',
    icon: '🍽️',
    xp_reward: 100,
  },
]

export interface TierDefinition {
  name: string
  minXp: number
}

export const TIERS: TierDefinition[] = [
  { name: 'Explorer', minXp: 0 },
  { name: 'Adventurer', minXp: 200 },
  { name: 'Trailblazer', minXp: 500 },
  { name: 'Pioneer', minXp: 1000 },
  { name: 'Legend', minXp: 2500 },
]

export function getTier(xp: number): { name: string; nextTier: string | null; xpForNext: number; prevXp: number } {
  let current = TIERS[0]
  let next: TierDefinition | null = null
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (xp >= TIERS[i].minXp) {
      current = TIERS[i]
      next = TIERS[i + 1] ?? null
      break
    }
  }
  return {
    name: current.name,
    nextTier: next?.name ?? null,
    xpForNext: next?.minXp ?? current.minXp,
    prevXp: current.minXp,
  }
}
