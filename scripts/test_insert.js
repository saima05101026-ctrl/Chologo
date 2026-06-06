const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Read .env.local manually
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

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const fakeUserId = '00000000-0000-0000-0000-000000000000';
  console.log('Testing insert into trips with fake user ID:', fakeUserId);
  const { data, error } = await supabase
    .from('trips')
    .insert({
      user_id: fakeUserId,
      title: 'Test Trip',
      city: 'Dhaka',
      trip_mode: 'balanced',
      budget: 1000,
      group_size: 1,
      comfort_level: 'standard',
      status: 'saved'
    })
    .select();

  if (error) {
    console.error('Insert failed:', error);
  } else {
    console.log('Insert succeeded! Data:', JSON.stringify(data, null, 2));
    // Clean up
    const { error: deleteError } = await supabase
      .from('trips')
      .delete()
      .eq('id', data[0].id);
    console.log('Cleanup delete error:', deleteError);
  }
}

run();
