#!/usr/bin/env npx tsx
/**
 * v2 - Auto-resolves lat/lng from place names using Nominatim (free, no key)
 *
 * Usage:
 * 1. Fill places_simple.csv with: name,category,area,description (lat/lng auto-filled)
 * 2. Run: npx tsx scripts/enrich-places-v2.ts
 */

import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_SERVICE_KEY) {
  console.error('Add SUPABASE_SERVICE_ROLE_KEY to .env.local')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

const CATEGORIES = ['food', 'cafe', 'heritage', 'art', 'shopping', 'park', 'nightlife', 'adventure', 'culture', 'market', 'viewpoint'] as const

async function geocode(name: string, area: string, retries = 3): Promise<{ lat: number; lng: number } | null> {
  const query = `${name}, ${area}, Dhaka, Bangladesh`
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'CholoGo/1.0' } })
      const data = await res.json()
      if (data && data.length > 0) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
      }
    } catch {
      if (attempt < retries) await new Promise(r => setTimeout(r, 1000))
    }
  }
  return null
}

function parseCSV(csv: string): Record<string, string>[] {
  const lines = csv.trim().split('\n')
  const headers = lines[0].split(',').map(h => h.trim())
  return lines.slice(1).filter(Boolean).map(line => {
    const values: string[] = []
    let current = ''
    let inQuote = false
    for (const char of line) {
      if (char === '"') { inQuote = !inQuote; continue }
      if (char === ',' && !inQuote) { values.push(current.trim()); current = ''; continue }
      current += char
    }
    values.push(current.trim())
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
  })
}

async function main() {
  const csvPath = path.join(__dirname, '../places_simple.csv')

  if (!fs.existsSync(csvPath)) {
    const template = `name,category,area,description,cost_min,cost_max,avg_rating
# Add your NEW places below (lat/lng auto-resolved via Nominatim)
# Example:
# Mama Papa Shop,cafe,Banani,Cozy neighborhood cafe,150,400,4.2`
    fs.writeFileSync(csvPath, template)
    console.log('Created places_simple.csv template')
    console.log('Columns: name, category, area, description, cost_min, cost_max, avg_rating')
    return
  }

  const csv = fs.readFileSync(csvPath, 'utf-8')
  const rows = parseCSV(csv)
  console.log(`Found ${rows.length} places in CSV`)

  let inserted = 0
  let skipped = 0
  let failed = 0

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const name = row.name?.trim()
    const area = row.area?.trim()
    const cat = (row.category || 'food').toLowerCase()

    if (!name || !area) {
      console.log(`Row ${i + 1}: missing name or area - skipping`)
      continue
    }

    const rating = Number(row.avg_rating) || 4.0
    console.log(`${i + 1}/${rows.length}: ${name} (${area}) ...`)

    const coords = await geocode(name, area)
    if (!coords) {
      console.log(`Could not find lat/lng for "${name}" in ${area}`)
      failed++
      continue
    }

    const place = {
      name,
      category: CATEGORIES.includes(cat as any) ? cat : 'food',
      city: 'Dhaka',
      area,
      lat: coords.lat,
      lng: coords.lng,
      description: row.description || null,
      cover_image: null,
      cost_min: Number(row.cost_min) || 200,
      cost_max: Number(row.cost_max) || 600,
      avg_rating: rating,
      rating_count: 10,
      indoor: !['park', 'viewpoint', 'adventure'].includes(cat),
      ac_available: ['food', 'cafe', 'shopping', 'art', 'culture', 'nightlife'].includes(cat),
      open_hour: cat === 'nightlife' ? 17 : cat === 'park' ? 6 : cat === 'cafe' ? 8 : 9,
      close_hour: cat === 'nightlife' ? 2 : cat === 'heritage' ? 17 : cat === 'park' ? 20 : 22,
      safety_score: cat === 'nightlife' ? 78 : cat === 'viewpoint' ? 72 : 82,
      popularity_score: 50,
      hidden_gem_score: 10,
      local_favorite: false,
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    const { data: existing } = await supabase
      .from('places')
      .select('id')
      .or(`name.eq.${name.replace(/'/g, "''")},name.ilike.%${slug}%`)
      .eq('city', 'Dhaka')
      .maybeSingle()

    if (existing) {
      console.log(`Already exists: ${name}`)
      skipped++
      continue
    }

    const { error } = await supabase.from('places').insert(place)
    if (error) {
      console.error(`${name}: ${error.message}`)
      failed++
    } else {
      console.log(`Inserted: ${name} [${coords.lat}, ${coords.lng}]`)
      inserted++
    }

    if (i < rows.length - 1) await new Promise(r => setTimeout(r, 1100))
  }

  console.log(`\nDone: ${inserted} inserted, ${skipped} skipped, ${failed} failed`)
}

main().catch(console.error)
