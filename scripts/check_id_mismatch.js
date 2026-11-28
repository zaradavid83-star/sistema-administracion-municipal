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
  const { data: units8 } = await supabase.from('unidades_condominio').select('id, numero_unidad, propietario, cedula_rif').eq('condominio_id', 8);
  console.log('Unidades para condominio_id = 8 (Giovanna en tabla condominios, pero Morrocoy en tabla inmuebles):', units8?.length);
  console.log(units8?.slice(0, 5));

  const { data: gioInm } = await supabase.from('inmuebles').select('id, contribuyente, identidad').eq('identidad', 'J-317327772').maybeSingle();
  console.log('Giovanna en tabla inmuebles ID:', gioInm);
  if (gioInm) {
    const { data: unitsGio } = await supabase.from('unidades_condominio').select('*').eq('condominio_id', gioInm.id);
    console.log('Unidades para Giovanna (ID ' + gioInm.id + ' en inmuebles):', unitsGio?.length);
  }
}

run();
