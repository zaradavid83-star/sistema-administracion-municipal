const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  const k = parts[0] ? parts[0].trim() : '';
  const v = parts.slice(1).join('=').trim().replace(/^["']|["']$/g, '');
  if (k) env[k] = v;
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  console.log('--- BUSCANDO EN FACTURAS LOS IDS 26262 Y 26545 ---');
  const { data: fAprobadas } = await supabase.from('facturas').select('*').in('id', [26262, 26545]);
  console.log('Facturas aprobadas en ese pago:', fAprobadas);

  console.log('--- BUSCANDO FACTURA DE OCTUBRE DE HYPER ---');
  const { data: fOct } = await supabase.from('facturas').select('*').in('id', [25842]);
  console.log('Factura octubre 25842:', fOct);

  console.log('--- BUSCANDO PAGOS DE OCTUBRE Y DETALLES ---');
  const { data: pOct } = await supabase.from('pagos_reportados').select('*').eq('id', '7a8d4dc9-3d2a-41e4-8ee9-8f2c0443d855');
  console.log('Pago octubre:', pOct);
}

run();
