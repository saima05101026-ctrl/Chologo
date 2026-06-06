export interface FomoEventInput {
  id?: string
  title: string
  description: string
  area: string
  city: string
  category: string
  lat: number
  lng: number
  badge_label?: string
  emoji?: string
  starts_at?: string
  ends_at?: string
}

const NOW = new Date()
const DAY = 24 * 60 * 60 * 1000

function daysFromNow(n: number): string {
  return new Date(NOW.getTime() + n * DAY).toISOString()
}

export const STATIC_FOMO_EVENTS: FomoEventInput[] = [
  {
    id: 'fomo-bangladesh-shilpakala',
    title: 'Bangladesh Shilpakala Academy Exhibition',
    description: 'Contemporary art exhibition featuring local artists. Free entry.',
    area: 'Shahbagh', city: 'Dhaka', category: 'art',
    lat: 23.7380, lng: 90.3950,
    badge_label: 'Art Lover', emoji: '🎨',
    starts_at: daysFromNow(0), ends_at: daysFromNow(14),
  },
  {
    id: 'fomo-goethe-film',
    title: 'Goethe Institut Film Screening',
    description: 'Weekly German film screenings with Bengali subtitles.',
    area: 'Dhanmondi', city: 'Dhaka', category: 'culture',
    lat: 23.7465, lng: 90.3762,
    badge_label: 'Film Buff', emoji: '🎬',
    starts_at: daysFromNow(0), ends_at: daysFromNow(7),
  },
  {
    id: 'fomo-alliance-cafe',
    title: 'Alliance Française Language Café',
    description: 'French conversation practice over coffee. Free for members.',
    area: 'Dhanmondi', city: 'Dhaka', category: 'cafe',
    lat: 23.7460, lng: 90.3780,
    badge_label: 'Polyglot', emoji: '☕',
    starts_at: daysFromNow(1), ends_at: daysFromNow(30),
  },
  {
    id: 'fomo-bengal-gallery',
    title: 'Bengal Gallery Night',
    description: 'Evening art walk at Bengal Shilpalay. Curated exhibits and live music.',
    area: 'Dhanmondi', city: 'Dhaka', category: 'art',
    lat: 23.7455, lng: 90.3750,
    badge_label: 'Art Connoisseur', emoji: '🖼️',
    starts_at: daysFromNow(0), ends_at: daysFromNow(10),
  },
  {
    id: 'fomo-bashundhara-food',
    title: 'Bashundhara Food Festival',
    description: 'Street food from 50+ stalls across Bangladesh. Live cooking demos.',
    area: 'Bashundhara', city: 'Dhaka', category: 'food',
    lat: 23.8135, lng: 90.4285,
    badge_label: 'Foodie', emoji: '🍜',
    starts_at: daysFromNow(3), ends_at: daysFromNow(17),
  },
  {
    id: 'fomo-hatirjheel-walk',
    title: 'Hatirjheel Night Walk',
    description: 'Guided evening walk around the lake. Every Friday and Saturday.',
    area: 'Hatirjheel', city: 'Dhaka', category: 'park',
    lat: 23.7698, lng: 90.4251,
    badge_label: 'Night Owl', emoji: '🌙',
    starts_at: daysFromNow(0), ends_at: daysFromNow(60),
  },
  {
    id: 'fomo-gulshan-bazaar',
    title: 'Gulshan Winter Bazaar',
    description: 'Pop-up market with handmade crafts, vintage finds, and local snacks.',
    area: 'Gulshan', city: 'Dhaka', category: 'shopping',
    lat: 23.7925, lng: 90.4078,
    badge_label: 'Bargain Hunter', emoji: '🛍️',
    starts_at: daysFromNow(0), ends_at: daysFromNow(21),
  },
  {
    id: 'fomo-lalbagh-fort',
    title: 'Lalbagh Fort Light Show',
    description: 'Sound and light show depicting the history of Old Dhaka. Evening only.',
    area: 'Old Dhaka', city: 'Dhaka', category: 'heritage',
    lat: 23.7190, lng: 90.3882,
    badge_label: 'History Buff', emoji: '🏛️',
    starts_at: daysFromNow(0), ends_at: daysFromNow(90),
  },
  {
    id: 'fomo-dhk-trade-fair',
    title: 'Dhaka International Trade Fair',
    description: 'Annual trade fair with pavilions from 30+ countries. Weekends busy.',
    area: 'Sher-e-Bangla Nagar', city: 'Dhaka', category: 'shopping',
    lat: 23.7710, lng: 90.3760,
    badge_label: 'Globetrotter', emoji: '🌍',
    starts_at: daysFromNow(14), ends_at: daysFromNow(44),
  },
  {
    id: 'fomo-panam-photography',
    title: 'Panam Street Photography Walk',
    description: 'Guided photography tour of the abandoned colonial city. Gear provided.',
    area: 'Narayanganj', city: 'Dhaka', category: 'adventure',
    lat: 23.6150, lng: 90.5000,
    badge_label: 'Photographer', emoji: '📸',
    starts_at: daysFromNow(0), ends_at: daysFromNow(30),
  },
]

export function getRelevantFomoEvents(
  area?: string | null,
  category?: string | null,
  limit = 4
): FomoEventInput[] {
  const now = new Date()
  let events = STATIC_FOMO_EVENTS.filter((evt) => {
    if (evt.ends_at && new Date(evt.ends_at) < now) return false
    return true
  })

  if (area) {
    const areaLower = area.toLowerCase()
    events.sort((a, b) => {
      const aMatch = a.area.toLowerCase().includes(areaLower) ? 1 : 0
      const bMatch = b.area.toLowerCase().includes(areaLower) ? 1 : 0
      return bMatch - aMatch
    })
  }

  if (category) {
    const catLower = category.toLowerCase().split(',')
    events.sort((a, b) => {
      const aMatch = catLower.some((c) => a.category.includes(c)) ? 1 : 0
      const bMatch = catLower.some((c) => b.category.includes(c)) ? 1 : 0
      return bMatch - aMatch
    })
  }

  return events.slice(0, limit)
}
