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

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  console.log('--- REVISANDO CATANIA (J-312768320) ---');
  const { data: pCat } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-312768320');
  pCat.forEach(p => console.log('Catania pago:', p.id, p.monto, p.tipo, p.detalles));

  console.log('--- REVISANDO BAYWATCH (J-401273033) ---');
  const { data: pBay } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-401273033');
  pBay.forEach(p => console.log('Baywatch pago:', p.id, p.monto, p.tipo, p.detalles));

  console.log('--- REVISANDO CORALITOS V (J-301795806) ---');
  const { data: pCor } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-301795806');
  pCor.forEach(p => console.log('Coralitos pago:', p.id, p.monto, p.tipo, p.detalles));
}

run();
