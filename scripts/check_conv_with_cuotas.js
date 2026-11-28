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
  const { data: convs } = await supabase.from('convenios').select('*').not('detalle_cuotas', 'is', null);
  console.log('Convenios con detalle_cuotas:', convs ? convs.length : 0);
  if (convs && convs.length > 0) {
    convs.slice(0, 3).forEach(c => {
      console.log(c.numero, c.identidad, c.contribuyente, c.detalle_cuotas);
    });
  }
}
test();
