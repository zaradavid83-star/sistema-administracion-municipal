const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function run() {
  const rifClean = '297655948';
  console.log('--- Buscando datos de Matrix Tv:', rifClean);

  const { data: inms } = await supabase
    .from('inmuebles')
    .select('*')
    .ilike('identidad', `%${rifClean}%`);
  console.log('Inmuebles:', JSON.stringify(inms, null, 2));

  const { data: facs } = await supabase
    .from('facturas')
    .select('*')
    .ilike('identidad', `%${rifClean}%`)
    .order('emision', { ascending: true });
  console.log('Facturas:', JSON.stringify(facs, null, 2));

  const { data: pagos } = await supabase
    .from('pagos_reportados')
    .select('*')
    .ilike('identidad', `%${rifClean}%`)
    .order('created_at', { ascending: true });
  console.log('Pagos reportados:', JSON.stringify(pagos, null, 2));
}

run().catch(console.error);

