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
  console.log('=== RASTREANDO PAGOS DE BAYWATCH (J-401273033) ===');
  const { data: pBay } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-401273033');
  console.log('Pagos Baywatch:', JSON.stringify(pBay, null, 2));

  console.log('\n=== RASTREANDO FACTURAS DE BAYWATCH ===');
  const { data: fBay } = await supabase.from('facturas').select('*').eq('inmueble_id', 96);
  console.log('Facturas Baywatch:', JSON.stringify(fBay, null, 2));

  console.log('\n=== RASTREANDO PAGOS DE CATANIA (J-312768320) ===');
  const { data: pCat } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-312768320');
  console.log('Pagos Catania:', JSON.stringify(pCat, null, 2));

  console.log('\n=== RASTREANDO FACTURAS DE CATANIA ===');
  const { data: fCat } = await supabase.from('facturas').select('*').eq('inmueble_id', 68);
  console.log('Facturas Catania:', JSON.stringify(fCat, null, 2));

  console.log('\n=== RASTREANDO PAGOS DE GRAN MARINA (J-296892555) ===');
  const { data: pMar } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-296892555');
  console.log('Pagos Gran Marina:', JSON.stringify(pMar, null, 2));

  console.log('\n=== RASTREANDO FACTURAS DE GRAN MARINA ===');
  const { data: fMar } = await supabase.from('facturas').select('*').eq('inmueble_id', 35);
  console.log('Facturas Gran Marina:', JSON.stringify(fMar, null, 2));
}

run();
