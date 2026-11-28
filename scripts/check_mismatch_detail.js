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

async function test() {
  const { data: inms8 } = await supabase.from('inmuebles').select('id, contribuyente, identidad, cant_inmuebles').eq('id', 8);
  console.log('Inmueble en tabla inmuebles con id=8:');
  console.log(inms8);

  const { data: condo8 } = await supabase.from('condominios').select('id, nombre, identidad, codigo').eq('id', 8);
  console.log('Condominio en tabla condominios con id=8:');
  console.log(condo8);
}
test();
