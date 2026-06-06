import { createClient } from '@supabase/supabase-js'
import path from 'path'
import dotenv from 'dotenv'
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

async function main() {
  const { data } = await supabase.from('places').select('id, name, category, cover_image').limit(10000)
  if (!data) return
  const custom = data.filter((p: any) => p.cover_image && !p.cover_image.includes('unsplash.com'))
  const unsplash = data.filter((p: any) => p.cover_image?.includes('unsplash.com'))
  const none = data.filter((p: any) => !p.cover_image)
  console.log(`Total: ${data.length} | Custom: ${custom.length} | Unsplash: ${unsplash.length} | None: ${none.length}`)
  if (custom.length > 0) {
    const hq = custom.filter((p: any) => p.cover_image?.includes('wikimedia.org/wiki/Special:FilePath/'))
    const other = custom.filter((p: any) => !p.cover_image?.includes('wikimedia.org'))
    console.log(`  WikiCommons: ${hq.length} | Other: ${other.length}`)
    console.log('\nFirst 15 WikiCommons:')
    for (const p of hq.slice(0, 15)) {
      const fname = p.cover_image?.split('/Special:FilePath/')[1]?.split('?')[0]
      console.log(`  ${(p.name || '').slice(0, 40).padEnd(42)} ${decodeURIComponent(fname || '').slice(0, 55)}`)
    }
    if (other.length > 0) {
      console.log(`\n${other.length} non-Wiki URLs:`)
      for (const p of other) console.log(`  ${(p.name || '').slice(0, 40).padEnd(42)} ${(p.cover_image || '').slice(0, 70)}`)
    }
  }
}
main()
