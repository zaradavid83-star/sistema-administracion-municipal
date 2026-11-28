const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function run() {
  const { data: countDocs } = await supabase
    .from('documentos')
    .select('id, tipo, estado', { count: 'exact' });
  console.log('Total documentos:', countDocs?.length);
  const tipos = {};
  countDocs?.forEach(d => { tipos[d.tipo] = (tipos[d.tipo] || 0) + 1; });
  console.log('Tipos en documentos:', tipos);
}

run().catch(console.error);

