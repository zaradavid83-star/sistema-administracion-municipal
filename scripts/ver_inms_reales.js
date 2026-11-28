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
  console.log('--- BUSCANDO INMUEBLES DE J-507529088 O CARACOLA ---');
  const { data: inmsCaracola } = await supabase.from('inmuebles').select('*').or('identidad.ilike.%507529088%,contribuyente.ilike.%CARACOLA%,inmueble.ilike.%14117%,cod_cont.ilike.%14117%');
  console.log('Inmuebles Caracola:', inmsCaracola);

  console.log('--- BUSCANDO INMUEBLES DE J-506602253 O HYPER ---');
  const { data: inmsHyper } = await supabase.from('inmuebles').select('*').or('identidad.ilike.%506602253%,contribuyente.ilike.%Hyper%');
  console.log('Inmuebles Hyper:', inmsHyper);
}

run();
