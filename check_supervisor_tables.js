const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function createTables() {
  console.log('--- Comprobando tablas supervisor_rutas y supervisor_viajes ---');

  // Intentamos consultar si ya existen
  const { data: d1, error: e1 } = await supabase.from('supervisor_viajes').select('*').limit(1);
  if (e1) {
    console.log('supervisor_viajes no existe o error:', e1.message);
  } else {
    console.log('supervisor_viajes existe');
  }

  const { data: d2, error: e2 } = await supabase.from('supervisor_gps').select('*').limit(1);
  if (e2) {
    console.log('supervisor_gps no existe o error:', e2.message);
  } else {
    console.log('supervisor_gps existe');
  }
}

createTables().catch(console.error);

