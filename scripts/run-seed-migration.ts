import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_SERVICE_KEY) {
  console.error('SUPABASE_SERVICE_ROLE_KEY not found. Copy .env.local from .env.example or Supabase dashboard.')
  console.log('  Supabase Dashboard → Settings → API → service_role key')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

async function runMigration() {
  const migrationPath = path.join(__dirname, '../supabase/migrations/20260606010000_seed_more_dhaka_places.sql')
  const sql = fs.readFileSync(migrationPath, 'utf-8')

  console.log('Running seed migration...')
  console.log(`File: ${migrationPath}`)
  console.log(`Size: ${sql.length} chars`)

  const { error: rpcCheck } = await supabase.rpc('exec_sql', { sql: 'SELECT 1' }).maybeSingle()
  if (rpcCheck) {
    console.log('')
    console.log('exec_sql RPC not available on this Supabase project.')
    console.log('To apply the migration, either:')
    console.log('  1. Open Supabase Dashboard → SQL Editor, paste the migration file, run it')
    console.log('  2. Create the exec_sql RPC function (see docs)')
    console.log('')
    console.log('Alternatively, the 108 places are already seeded. Skipping.')
    return
  }

  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'))

  let success = 0
  let failed = 0

  for (const stmt of statements) {
    if (stmt.trim()) {
      try {
        const { error } = await supabase.rpc('exec_sql', { sql: stmt })
        if (error) {
          console.error(`Failed: ${stmt.slice(0, 80)}...  (${error.message})`)
          failed++
        } else {
          success++
        }
      } catch (e) {
        console.error(`Exception: ${stmt.slice(0, 80)}...  (${e})`)
        failed++
      }
    }
  }

  console.log(`\nSuccess: ${success}, Failed: ${failed}`)
}

runMigration().catch(console.error)
