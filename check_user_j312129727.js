const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function run() {
  console.log('--- REVISANDO PAGOS REPORTADOS J-312129727 ---');
  const { data: prs } = await supabase
    .from('pagos_reportados')
    .select('id, identidad, monto, banco, referencia, tipo, estado, detalles, created_at')
    .eq('identidad', 'J-312129727');

  for (const p of prs) {
    console.log(`\nID: ${p.id} | Fecha: ${p.created_at} | Ref: ${p.referencia} | Monto: ${p.monto} | Banco: ${p.banco} | Tipo: ${p.tipo} | Estado: ${p.estado}`);
    let det = p.detalles;
    if (typeof det === 'string') {
      try { det = JSON.parse(det); } catch(e){}
    }
    // Delete base64 if present so it doesn't flood console
    if (det && det.comprobante_b64) delete det.comprobante_b64;
    console.log('Detalles:', JSON.stringify(det, null, 2));
  }

  console.log('\n--- REVISANDO FACTURAS DE ESTE INMUEBLE / RIF ---');
  const { data: facs } = await supabase
    .from('facturas')
    .select('*')
    .eq('identidad', 'J-312129727');
  console.log(facs);

  console.log('\n--- REVISANDO INMUEBLE ---');
  const { data: inm } = await supabase
    .from('inmuebles')
    .select('id, cod_cont, identidad, contribuyente, inmueble, saldo, saldo_favor_bs, deuda_mmv, cant_inmuebles, mmv_mes')
    .eq('identidad', 'J-312129727');
  console.log(inm);
}

run().catch(console.error);
