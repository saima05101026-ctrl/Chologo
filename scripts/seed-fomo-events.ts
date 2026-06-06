import { createClient } from '@supabase/supabase-js'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_SERVICE_KEY) {
  console.error('SUPABASE_SERVICE_ROLE_KEY not found.')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

const FOMO_TEMPLATES: Array<{
  category: string
  badgeFn: (name: string) => string
  titleFn: (name: string) => string
  descFn: (name: string) => string
  emoji: string
}> = [
  {
    category: 'food',
    badgeFn: () => 'Today Only',
    titleFn: (name) => `${name} — Chef's Special Tasting Menu`,
    descFn: (name) => `Limited seats available at ${name} for an exclusive tasting menu featuring 6 curated courses with local ingredients. Reservation required, walk-ins not guaranteed.`,
    emoji: '🍽️',
  },
  {
    category: 'food',
    badgeFn: () => 'This Weekend',
    titleFn: (name) => `${name} Weekend Brunch Deal`,
    descFn: (name) => `${name} is offering 20% off on all brunch sets this weekend. Includes complimentary traditional sweets.`,
    emoji: '🥘',
  },
  {
    category: 'cafe',
    badgeFn: () => 'Limited Time',
    titleFn: (name) => `${name} — New Seasonal Menu`,
    descFn: (name) => `${name} just launched their summer specials. Try the mango cheesecake latte and lychee cold brew before they're gone!`,
    emoji: '☕',
  },
  {
    category: 'cafe',
    badgeFn: () => 'Flash Sale',
    titleFn: (name) => `${name}: Buy 1 Get 1 Free`,
    descFn: (name) => `BOGO on all handcrafted beverages at ${name}. Show this event at the counter to redeem. Valid for dine-in only.`,
    emoji: '🧋',
  },
  {
    category: 'heritage',
    badgeFn: () => 'Free Entry',
    titleFn: (name) => `${name} — Free Guided Tour Today`,
    descFn: (name) => `Free guided tours at ${name} starting every hour. Learn the history from expert guides. Last tour starts at 5 PM.`,
    emoji: '🏛️',
  },
  {
    category: 'heritage',
    badgeFn: () => 'Ending Soon',
    titleFn: (name) => `${name} Photography Exhibition`,
    descFn: (name) => `A special photography exhibition is on display at ${name} featuring rare archival photos of Old Dhaka. Final day of exhibition.`,
    emoji: '📸',
  },
  {
    category: 'art',
    badgeFn: () => 'Pop-Up',
    titleFn: (name) => `${name} — Live Art Workshop`,
    descFn: (name) => `Join a live art workshop at ${name}. All materials included. Suitable for beginners. Limited to 15 participants.`,
    emoji: '🎨',
  },
  {
    category: 'shopping',
    badgeFn: () => 'Discount',
    titleFn: (name) => `${name} — 30% Off Select Items`,
    descFn: (name) => `Flash sale at ${name}! Get 30% off on selected handcrafted items. Local artisan products included.`,
    emoji: '🛍️',
  },
  {
    category: 'market',
    badgeFn: () => 'This Week',
    titleFn: (name) => `${name} — Night Market Extended`,
    descFn: (name) => `${name} is staying open late this week! Extra stalls with street food, live music, and artisan crafts. Runs until 11 PM.`,
    emoji: '🏮',
  },
  {
    category: 'park',
    badgeFn: () => 'Family Fun',
    titleFn: (name) => `${name} Open-Air Festival`,
    descFn: (name) => `Family festival at ${name} with food trucks, live performances, and activities for kids. Free entry, bring a picnic mat!`,
    emoji: '🎪',
  },
  {
    category: 'nightlife',
    badgeFn: () => 'Tonight',
    titleFn: (name) => `${name} Live DJ Set`,
    descFn: (name) => `Special guest DJ spinning at ${name} tonight. Cover charge waived before 9 PM. Reserve your table now.`,
    emoji: '🎵',
  },
  {
    category: 'adventure',
    badgeFn: () => 'Weekend Special',
    titleFn: (name) => `${name} — Group Discount`,
    descFn: (name) => `Weekend adventure package at ${name}! Groups of 4+ get 25% off. Equipment and guide included.`,
    emoji: '🧗',
  },
  {
    category: 'culture',
    badgeFn: () => 'Cultural Night',
    titleFn: (name) => `${name} Traditional Music Evening`,
    descFn: (name) => `Experience traditional folk music at ${name}. Featuring live Baul and classical performances. Refreshments included.`,
    emoji: '🎶',
  },
  {
    category: 'viewpoint',
    badgeFn: () => 'Golden Hour',
    titleFn: (name) => `${name} Sunset Gathering`,
    descFn: (name) => `Join the sunset gathering at ${name}. Professional photographer on site for free portraits with the sunset backdrop.`,
    emoji: '🌅',
  },
]

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pad(n: number) {
  return n.toString().padStart(2, '0')
}

function futureDate(daysFromNow: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysFromNow)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

async function seedFomoEvents() {
  console.log('Fetching places from database...')

  const { data: places, error } = await supabase
    .from('places')
    .select('id, name, category, city, area, lat, lng')
    .order('avg_rating', { ascending: false })
    .limit(80)

  if (error) {
    console.error('Failed to fetch places:', error)
    process.exit(1)
  }

  if (!places || places.length === 0) {
    console.log('No places found in database.')
    return
  }

  console.log(`Found ${places.length} places. Generating FOMO events...`)

  const events: Array<{
    title: string
    description: string
    area: string | null
    city: string
    category: string | null
    lat: number | null
    lng: number | null
    starts_at: string
    ends_at: string
    badge_label: string
    emoji: string
  }> = []

  for (const place of places) {
    const templates = FOMO_TEMPLATES.filter((t) => t.category === place.category)
    if (templates.length === 0) continue

    const template = templates[randomInt(0, templates.length - 1)]
    const daysUntilStart = randomInt(0, 3)
    const durationDays = randomInt(1, 3)

    events.push({
      title: template.titleFn(place.name),
      description: template.descFn(place.name),
      area: place.area,
      city: place.city || 'Dhaka',
      category: place.category,
      lat: place.lat,
      lng: place.lng,
      starts_at: futureDate(daysUntilStart),
      ends_at: futureDate(daysUntilStart + durationDays),
      badge_label: template.badgeFn(place.name),
      emoji: template.emoji,
    })
  }

  console.log(`Generated ${events.length} FOMO events. Inserting into DB...`)

  let inserted = 0
  for (const event of events) {
    const { error: insertError } = await supabase.from('fomo_events').insert(event)
    if (insertError) {
      console.error(`Failed to insert event "${event.title.slice(0, 50)}...": ${insertError.message}`)
    } else {
      inserted++
    }
  }

  console.log(`Successfully inserted ${inserted} / ${events.length} FOMO events.`)
  console.log('Done!')
}

seedFomoEvents().catch(console.error)
