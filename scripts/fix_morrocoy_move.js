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
  const { data: allC } = await supabase.from('condominios').select('id, nombre, identidad');
  const mor = allC.filter(c => (c.nombre || '').toLowerCase().includes('morrocoy'));
  console.log('Morrocoy en tabla condominios:', mor);

  const { data: allI } = await supabase.from('inmuebles').select('id, contribuyente, identidad');
  const morI = allI.filter(c => (c.contribuyente || '').toLowerCase().includes('morrocoy'));
  console.log('Morrocoy en tabla inmuebles:', morI);

  if (mor.length > 0) {
    const idMorro = mor[0].id;
    // Mover los locales
    const { data: locs } = await supabase.from('unidades_condominio').select('id, numero_unidad').ilike('numero_unidad', '%LOCAL%');
    console.log('Total locales a mover a Morrocoy:', locs?.length);
    for (const l of locs) {
      await supabase.from('unidades_condominio').update({ condominio_id: idMorro }).eq('id', l.id);
    }
    console.log('✓ Locales movidos a Morrocoy Plaza exitosamente.');
  }
}

run();
