#!/usr/bin/env npx tsx
import { createClient } from '@supabase/supabase-js'
import path from 'path'
import dotenv from 'dotenv'
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

async function main() {
  const { data } = await supabase.from('places').select('id, name, category, area, cover_image').limit(10000)
  if (!data) return
  const withCustom = data.filter(p => p.cover_image && !p.cover_image.includes('unsplash.com'))
  const withUnsplash = data.filter(p => p.cover_image?.includes('unsplash.com'))
  const nullImg = data.filter(p => !p.cover_image)
  console.log(`Total: ${data.length}`)
  console.log(`Custom: ${withCustom.length}`)
  console.log(`Unsplash: ${withUnsplash.length}`)
  console.log(`Null: ${nullImg.length}`)
  console.log('\n=== Custom images ===')
  for (const p of withCustom) {
    console.log(`[${p.category?.padEnd(12)}] ${(p.name || '').slice(0, 50).padEnd(53)} ${p.cover_image?.slice(0, 90)}`)
  }
}
main()
