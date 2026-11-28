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
  const { data: u1 } = await supabase
    .from('unidades_condominio')
    .select('id, condominio_id, numero_unidad, propietario, cedula_rif')
    .eq('cedula_rif', 'V13728782');
  console.log('Unidades asignadas a V13728782:', u1);

  // Ver a qué condominio_id pertenecen
  if (u1 && u1.length > 0) {
    const ids = [...new Set(u1.map(u => u.condominio_id))];
    const { data: condos } = await supabase.from('inmuebles').select('id, contribuyente, identidad').in('id', ids);
    console.log('Condominios matrices de estas unidades:', condos);
  }
}

run();
