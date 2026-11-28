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
  console.log('--- BUSCANDO INMUEBLES CON G-200099976 O C-000180 ---');
  const { data: inms } = await supabase.from('inmuebles').select('*').or('identidad.ilike.%200099976%,cod_cont.ilike.%000180%');
  console.log('Inmuebles:', inms);

  console.log('--- BUSCANDO CONVENIO CONV-IMP-32674817 ---');
  const { data: convs } = await supabase.from('convenios').select('*').or('numero.ilike.%32674817%,rif.ilike.%200099976%');
  console.log('Convenios:', convs);

  console.log('--- BUSCANDO POSADA TURISTICA TITA ---');
  const { data: posada } = await supabase.from('inmuebles').select('*').ilike('contribuyente', '%Posada Turistica Tita%');
  console.log('Posada Turistica Tita:', posada);
}

run();
