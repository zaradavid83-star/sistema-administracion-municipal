const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function run() {
  const { data: docs, error } = await supabase
    .from('documentos')
    .select('*')
    .eq('tipo', 'Nota de Credito')
    .order('created_at', { ascending: false })
    .limit(10);
  console.log('Notas de credito en documentos:', docs);

  const { data: abonos } = await supabase
    .from('pagos_reportados')
    .select('*')
    .eq('banco', 'Saldo a Favor')
    .limit(5);
  console.log('Pagos con Saldo a Favor:', abonos);
}

run().catch(console.error);

