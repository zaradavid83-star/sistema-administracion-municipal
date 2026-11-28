const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function run() {
  const { data: inms } = await supabase
    .from('inmuebles')
    .select('identidad, contribuyente, saldo_favor_bs')
    .gt('saldo_favor_bs', 0)
    .limit(10);
  console.log('Inmuebles con saldo_favor_bs > 0:', inms);
}

run().catch(console.error);

