const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function run() {
  const { data: pagos } = await supabase
    .from('pagos_reportados')
    .select('id, referencia, monto, banco, tipo, estado, detalles, created_at')
    .ilike('identidad', '%297655948%');

  for (const p of pagos) {
    let det = p.detalles;
    if (typeof det === 'string') {
      try { det = JSON.parse(det); } catch(e){}
    }
    if (det && det.comprobante_b64) delete det.comprobante_b64;
    console.log({
      id: p.id,
      ref: p.referencia,
      monto: p.monto,
      estado: p.estado,
      created_at: p.created_at,
      recibos: det?.recibos,
      recibosIds: det?.recibosIds,
      observaciones: det?.observaciones,
      comprobante_nombre: det?.comprobante_nombre
    });
  }

  // Ver si existen facturas con ID 26091 o facturas anteriores eliminadas
  const { data: f26091 } = await supabase.from('facturas').select('*').eq('id', 26091);
  console.log('Factura 26091:', f26091);

  // Ver todas las facturas de Matrix TV
  const { data: facs } = await supabase
    .from('facturas')
    .select('id, referencia, monto, emision, vencimiento, estado, created_at')
    .ilike('identidad', '%297655948%');
  console.log('Facturas Matrix TV:', facs);
}

run().catch(console.error);

