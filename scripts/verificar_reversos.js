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
  console.log('--- REVISANDO AUDIT_LOGS DE REVERSO/ANULACION ---');
  const { data: logs, error } = await supabase
    .from('audit_logs')
    .select('*')
    .ilike('accion', '%FACTURA%')
    .order('created_at', { ascending: false })
    .limit(20);
  console.log('Logs FACTURA:', logs);

  console.log('--- REVISANDO FACTURAS EN ESTADO REVERSADO ---');
  const { data: revFacs } = await supabase
    .from('facturas')
    .select('id, numero_factura, contribuyente, estado, monto, periodo')
    .eq('estado', 'Reversado')
    .limit(20);
  console.log('Facturas reversadas count:', revFacs ? revFacs.length : 0);
  if (revFacs && revFacs.length > 0) console.log(revFacs);

  // Ver Hotel Baywatch en facturas e inmuebles
  console.log('--- CASO 1: HOTEL BAYWATCH ---');
  const { data: baywatchInm } = await supabase
    .from('inmuebles')
    .select('*')
    .eq('identidad', 'J-401273033');
  console.log('Inmueble Baywatch:', baywatchInm);

  // Ver Catania Hipermercado
  console.log('--- CASO 2: CATANIA HIPERMERCADO ---');
  const { data: cataniaInm } = await supabase
    .from('inmuebles')
    .select('*')
    .eq('identidad', 'J-312768320');
  console.log('Inmueble Catania:', cataniaInm);

  // Ver Da Paolo (J-409221130) o Gran Marina (J-296892555)
  console.log('--- CASO 3: CONJUNTO GRAN MARINA ---');
  const { data: marinaInm } = await supabase
    .from('inmuebles')
    .select('*')
    .eq('identidad', 'J-296892555');
  console.log('Inmueble Gran Marina:', marinaInm);
}

run();
