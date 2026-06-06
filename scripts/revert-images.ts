import { createClient } from '@supabase/supabase-js'
import path from 'path'
import dotenv from 'dotenv'
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

const CAT_COVERS: Record<string, string> = {
  food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop',
  cafe: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop',
  heritage: 'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=400&h=300&fit=crop',
  art: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=300&fit=crop',
  shopping: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&h=300&fit=crop',
  park: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=300&fit=crop',
  nightlife: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=300&fit=crop',
  adventure: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop',
  culture: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=300&fit=crop',
  market: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400&h=300&fit=crop',
  viewpoint: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
}
const FALLBACK = 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop'

async function main() {
  console.log('Loading all places...')
  const all: { id: string; category: string }[] = []
  let from = 0
  while (true) {
    const { data, error } = await supabase.from('places').select('id, category').range(from, from + 999)
    if (error || !data?.length) break
    all.push(...data)
    from += 1000
    process.stdout.write(`\rLoaded ${all.length} places...`)
  }
  console.log(`\nLoaded ${all.length} total places`)

  let done = 0
  for (const place of all) {
    const url = CAT_COVERS[place.category] || FALLBACK
    const { error: e } = await supabase.from('places').update({ cover_image: url }).eq('id', place.id)
    if (e) console.error(`Error ${place.id}: ${e.message}`)
    done++
    if (done % 50 === 0) process.stdout.write(`\rReverted ${done}/${all.length}`)
  }
  console.log(`\nDone — ${done} places reverted to Unsplash fallbacks`)
}
main()
