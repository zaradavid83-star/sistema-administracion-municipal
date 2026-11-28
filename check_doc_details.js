const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function run() {
  const { data: d9 } = await supabase.from('documentos').select('*').eq('id', 9);
  console.log('Tiene campo detalles?:', 'detalles' in (d9[0] || {}));
  console.log('Valores d9:', d9[0]);
}

run().catch(console.error);

