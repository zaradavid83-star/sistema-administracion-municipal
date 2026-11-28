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
  const { data: convs } = await supabase.from('convenios').select('*').limit(10);
  console.log('Total convenios en muestra:', convs ? convs.length : 0);
  if (convs) {
    convs.forEach(c => {
      let cuotas = [];
      try { cuotas = JSON.parse(c.detalle_cuotas || '[]'); } catch(e){}
      console.log(c.numero, c.identidad, c.contribuyente, 'Cuotas:', cuotas.length, 'Estado:', c.estado);
      if (cuotas.length > 0) {
        console.log('  Muestra cuota 0:', cuotas[0]);
      }
    });
  }
}
test();
