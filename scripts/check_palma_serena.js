const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    env[parts[0].trim()] = parts.slice(1).join('=').trim().replace(/['"]/g, '');
  }
});
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  const { data: facs } = await supabase.from('facturas').select('*').or('identidad.eq.J-308841501,identidad.eq.V-13594815,referencia.ilike.%I-000443%');
  console.log('Facturas:', facs);
  const { data: pagos } = await supabase.from('pagos_reportados').select('*').or('identidad.eq.J-308841501,identidad.eq.V-13594815');
  console.log('Pagos:', pagos);
  const { data: inms } = await supabase.from('inmuebles').select('*').or('identidad.eq.J-308841501,inmueble.eq.I-000443');
  console.log('Inmuebles:', inms);
}
run();
