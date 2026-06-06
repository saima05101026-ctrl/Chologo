#!/usr/bin/env npx tsx
/**
 * Manual Places Enrichment Tool
 * 
 * Usage:
 * 1. Fill places.csv with data from Google Maps
 * 2. Run: npx tsx scripts/enrich-places.ts
 * 
 * CSV columns: name,category,area,lat,lng,description,cost_min,cost_max,avg_rating,rating_count,indoor,ac_available,open_hour,close_hour,safety_score
 */

import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

// Load .env.local from project root explicitly
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ Add SUPABASE_SERVICE_ROLE_KEY to .env.local (from Supabase Dashboard → Settings → API)')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

const CATEGORIES = ['food', 'cafe', 'heritage', 'art', 'shopping', 'park', 'nightlife', 'adventure', 'culture', 'market', 'viewpoint'] as const

function parseCSV(csv: string): Record<string, string>[] {
  const lines = csv.trim().split('\n')
  const headers = lines[0].split(',').map(h => h.trim())
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''))
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
  })
}

function inferDefaults(row: Record<string, string>) {
  const cat = (row.category || 'food').toLowerCase()
  const rating = Number(row.avg_rating) || 4.0
  
  return {
    name: row.name,
    category: CATEGORIES.includes(cat as any) ? cat : 'food',
    city: 'Dhaka',
    area: row.area || null,
    lat: Number(row.lat),
    lng: Number(row.lng),
    description: row.description || null,
    cover_image: null,
    cost_min: Number(row.cost_min) || (cat === 'food' ? 300 : cat === 'cafe' ? 200 : cat === 'shopping' ? 100 : cat === 'park' ? 0 : 200),
    cost_max: Number(row.cost_max) || (cat === 'food' ? 800 : cat === 'cafe' ? 500 : cat === 'shopping' ? 2000 : cat === 'park' ? 50 : 500),
    avg_rating: rating,
    rating_count: Number(row.rating_count) || 10,
    indoor: row.indoor?.toLowerCase() === 'true' || !['park', 'viewpoint', 'adventure'].includes(cat),
    ac_available: row.ac_available?.toLowerCase() === 'true' || ['food', 'cafe', 'shopping', 'art', 'culture', 'nightlife'].includes(cat),
    open_hour: Number(row.open_hour) || (cat === 'nightlife' ? 17 : cat === 'park' ? 6 : cat === 'cafe' ? 8 : 9),
    close_hour: Number(row.close_hour) || (cat === 'nightlife' ? 2 : cat === 'heritage' ? 17 : cat === 'park' ? 20 : 22),
    safety_score: Number(row.safety_score) || (cat === 'nightlife' ? 78 : cat === 'viewpoint' ? 72 : 82),
    popularity_score: 50,
    hidden_gem_score: 10,
    local_favorite: false,
  }
}

async function main() {
  const csvPath = path.join(__dirname, '../places.csv')
  
  if (!fs.existsSync(csvPath)) {
    // Create template
    const template = `name,category,area,lat,lng,description,cost_min,cost_max,avg_rating,rating_count,indoor,ac_available,open_hour,close_hour,safety_score
Haji Biryani,food,Old Dhaka,23.7128,90.4098,"Legendary biryani since 1939",250,600,4.9,1247,false,false,10,20,72
North End Coffee,cafe,Gulshan,23.7808,90.4125,"Specialty coffee roastery",250,600,4.6,280,true,true,8,23,90
`
    fs.writeFileSync(csvPath, template)
    console.log('📝 Created places.csv template - fill it with your places')
    console.log('   Columns: name,category,area,lat,lng,description,cost_min,cost_max,avg_rating,rating_count,indoor,ac_available,open_hour,close_hour,safety_score')
    console.log('   Categories:', CATEGORIES.join(', '))
    return
  }

  const csv = fs.readFileSync(csvPath, 'utf-8')
  const rows = parseCSV(csv)
  console.log(`📥 Found ${rows.length} places in CSV`)

  let inserted = 0
  let skipped = 0

  for (const row of rows) {
    if (!row.name || !row.lat || !row.lng) {
      console.log(`⚠️  Skipping invalid row: ${row.name}`)
      continue
    }

    const place = inferDefaults(row)
    const slug = place.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    const { data: existing } = await supabase
      .from('places')
      .select('id')
      .or(`name.eq.${place.name.replace(/'/g, "''")},name.ilike.%${slug}%`)
      .eq('city', 'Dhaka')
      .maybeSingle()

    if (existing) {
      console.log(`⏭️  Exists: ${place.name}`)
      skipped++
      continue
    }

    const { error } = await supabase.from('places').insert(place)
    if (error) {
      console.error(`❌ ${place.name}: ${error.message}`)
    } else {
      console.log(`✅ Inserted: ${place.name} (${place.area})`)
      inserted++
    }
  }

  console.log(`\n✅ Done: ${inserted} inserted, ${skipped} skipped`)
}

main().catch(console.error)