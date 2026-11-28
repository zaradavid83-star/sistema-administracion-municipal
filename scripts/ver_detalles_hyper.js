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
  const { data: p2 } = await supabase.from('pagos_reportados').select('detalles').eq('id', '4ed54757-b2d7-4029-80d2-40e3ce05faae').single();
  const d = p2.detalles;
  console.log('Pago 29619.72 detalles:');
  console.log('recibos:', d.recibos);
  console.log('recibosIds:', d.recibosIds);
  console.log('observaciones:', d.observaciones);
  console.log('monto_conciliado:', d.monto_conciliado);

  const { data: recs } = await supabase.from('recibos').select('*').in('id', d.recibosIds || []);
  console.log('Recibos asociados a ese pago:', recs);

  const { data: recsAllUser } = await supabase.from('recibos').select('*').or('identidad.ilike.%506602253%,razon_social.ilike.%Hyper%');
  console.log('Todos recibos Hyper:', recsAllUser);
}

run();
