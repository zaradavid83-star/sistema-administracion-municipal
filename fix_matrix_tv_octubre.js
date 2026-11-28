const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function fix() {
  console.log('--- Marcando facturas de octubre de Matrix Tv como Pagado ---');

  const { data, error } = await supabase
    .from('facturas')
    .update({ estado: 'Pagado' })
    .in('id', [26970, 26971])
    .select();

  if (error) {
    console.error('Error al actualizar:', error);
  } else {
    console.log('Facturas actualizadas exitosamente:', data);
  }

  // Verificar estado actual
  const { data: facs } = await supabase
    .from('facturas')
    .select('id, referencia, monto, emision, vencimiento, estado')
    .ilike('identidad', '%297655948%')
    .order('emision', { ascending: true });
  console.log('Estado actual de facturas:', facs);
}

fix().catch(console.error);

