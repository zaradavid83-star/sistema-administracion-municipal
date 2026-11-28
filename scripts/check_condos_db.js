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
  const { data: giovanna } = await supabase.from('inmuebles').select('id, contribuyente, identidad, cant_inmuebles').ilike('contribuyente', '%Giovanna%').maybeSingle();
  console.log('Giovanna en inmuebles:', giovanna);

  if (giovanna) {
    const { data: units, count } = await supabase.from('unidades_condominio').select('*', { count: 'exact' }).eq('condominio_id', giovanna.id);
    console.log('Unidades en unidades_condominio para Giovanna:', count, units?.length);
    if (units && units.length > 0) {
      console.log('Primeras 3 unidades:', units.slice(0, 3));
    }
  }

  // Veamos Morrocoy Plaza
  const { data: morrocoy } = await supabase.from('inmuebles').select('id, contribuyente, identidad, cant_inmuebles').ilike('contribuyente', '%Morrocoy Plaza%').maybeSingle();
  console.log('Morrocoy Plaza en inmuebles:', morrocoy);
  if (morrocoy) {
    const { data: unitsM, count: cM } = await supabase.from('unidades_condominio').select('*', { count: 'exact' }).eq('condominio_id', morrocoy.id);
    console.log('Unidades para Morrocoy Plaza:', cM, unitsM?.slice(0, 5));
  }
}

run();
