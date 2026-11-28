const fs = require('fs');
const path = require('path');

const dotenv = fs.readFileSync(path.join(__dirname, '../.env.local'), 'utf-8');
const env = {};
dotenv.split('\n').forEach(line => {
  const parts = line.trim().split('=');
  const k = parts[0];
  const v = parts.slice(1).join('=');
  if(k && v) env[k.trim()] = v.trim().replace(/^['"]|['"]$/g, '');
});

const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function check() {
  console.log('=== 1. J-506602253 (Ms. Hyper pb) ===');
  const { data: hyperInms } = await supabase.from('inmuebles').select('*').ilike('identidad', '%506602253%');
  console.log('Inmuebles Hyper:', hyperInms.map(i => ({ id: i.id, cod: i.cod_cont, identidad: i.identidad, nombre: i.contribuyente, inmueble: i.inmueble, mmv: i.mmv_mes, cant: i.cant_inmuebles, estado: i.estado })));

  const { data: hyperFacts } = await supabase.from('facturas').select('*').or('referencia.ilike.%68962%,referencia.ilike.%000318%');
  console.log('Facturas Hyper (68962 / 000318):', hyperFacts);

  console.log('\n=== 2. CARACOLA N-14117 J-507529088 ===');
  const { data: caracolaFacts } = await supabase.from('facturas').select('*').ilike('referencia', '%14117%');
  console.log('Facturas Caracola:', caracolaFacts);

  console.log('\n=== 3. SEVERINO J-075843010 ===');
  const { data: sevFacts } = await supabase.from('facturas').select('*').or('referencia.ilike.%000478%,referencia.ilike.%000480%,referencia.ilike.%000470%');
  console.log('Facturas Severino:', sevFacts);
}

check();
