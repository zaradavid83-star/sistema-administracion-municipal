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
  const { data: users, error: errU } = await supabase.from('inmuebles').select('*').ilike('contribuyente', '%prueba%2%');
  console.log('Inmuebles prueba 2:', users, errU);
  
  if (users && users.length > 0) {
    const ident = users[0].identidad;
    const { data: facs } = await supabase.from('facturas').select('*').or(`identidad.eq.${ident},contribuyente.ilike.%prueba%2%`);
    console.log('Facturas prueba 2:', facs);
    
    const { data: convs } = await supabase.from('convenios').select('*').or(`identidad.eq.${ident},contribuyente.ilike.%prueba%2%`);
    console.log('Convenios prueba 2:', convs);
  } else {
    const { data: facs } = await supabase.from('facturas').select('*').ilike('contribuyente', '%prueba%2%');
    console.log('Facturas solo por contribuyente:', facs);
  }
}
run();
