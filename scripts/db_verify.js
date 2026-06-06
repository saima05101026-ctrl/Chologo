const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Read .env.local manually to get supabase environment variables
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] ? match[2].trim() : '';
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    env[match[1]] = value;
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verify() {
  console.log('--- DB VERIFY ---');
  
  // SELECT id, title FROM trips ORDER BY created_at DESC LIMIT 5;
  const { data: trips, error: tripsError } = await supabase
    .from('trips')
    .select('id, title, created_at')
    .order('created_at', { ascending: false })
    .limit(5);

  if (tripsError) {
    console.error('Error fetching trips:', tripsError);
  } else {
    console.log('Trips (latest 5):');
    console.table(trips);
  }

  // Fetch profiles
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('*')
    .limit(10);
  if (profilesError) {
    console.error('Error fetching profiles:', profilesError);
  } else {
    console.log('Profiles:');
    console.table(profiles);
  }

  // SELECT trip_id, COUNT(*) AS stop_count FROM trip_stops GROUP BY trip_id;
  const { data: stops, error: stopsError } = await supabase
    .from('trip_stops')
    .select('trip_id');

  if (stopsError) {
    console.error('Error fetching trip stops:', stopsError);
  } else {
    const counts = {};
    for (const stop of stops) {
      counts[stop.trip_id] = (counts[stop.trip_id] || 0) + 1;
    }
    console.log('Trip stops count per trip_id:');
    console.table(Object.entries(counts).map(([tripId, count]) => ({ trip_id: tripId, stop_count: count })));
  }
}

verify();
