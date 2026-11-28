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
  console.log('--- BUSCANDO J-506602253 ---');
  const { data: c1, error: e1 } = await supabase.from('contribuyentes').select('*').ilike('identidad', '%506602253%');
  console.log('c1:', c1, e1);

  const { data: c1_all } = await supabase.from('contribuyentes').select('id, identidad, razon_social, direccion').limit(5);
  console.log('Muestra contribuyentes cols:', c1_all);

  const { data: user1 } = await supabase.from('contribuyentes').select('*').or('identidad.ilike.%506602253%,razon_social.ilike.%506602253%');
  console.log('user1:', user1);

  console.log('--- BUSCANDO PAGOS O FACTURAS DE J-506602253 ---');
  const { data: p1 } = await supabase.from('pagos_reportados').select('*').ilike('identidad', '%506602253%');
  console.log('pagos1:', p1);

  const { data: f1 } = await supabase.from('facturas').select('*').ilike('identidad', '%506602253%');
  console.log('facturas1:', f1);

  console.log('--- BUSCANDO CARACOLA (J-507529088 o N-14117) ---');
  const { data: c2 } = await supabase.from('contribuyentes').select('*').or('identidad.ilike.%507529088%,razon_social.ilike.%CARACOLA%');
  console.log('user2:', c2);

  const { data: inms2 } = await supabase.from('inmuebles').select('*').or('identidad.ilike.%507529088%,codigo.ilike.%14117%,numero_licencia.ilike.%14117%,nombre_inmueble.ilike.%CARACOLA%');
  console.log('inms2:', inms2);
}

run();
