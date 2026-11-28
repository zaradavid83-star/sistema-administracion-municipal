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
  const { data: conv } = await supabase.from('convenios').select('*').eq('id', 5).single();
  console.log('Convenio id 5 completo:', conv);

  const { data: convTita } = await supabase.from('convenios').select('*').ilike('contribuyente', '%Tita%');
  console.log('Convenios de Posada Turistica Tita:', convTita);

  const { data: allConvImp } = await supabase.from('convenios').select('*').ilike('numero', 'CONV-IMP-%');
  console.log('Todos los CONV-IMP:', allConvImp);
}

run();
