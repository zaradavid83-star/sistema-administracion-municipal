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
  const { data: f68962 } = await supabase.from('facturas').select('*').ilike('referencia', '%68962%');
  console.log('Facturas con 68962:', f68962);

  const { data: fAllUser } = await supabase.from('facturas').select('*').or('identidad.ilike.%506602253%,contribuyente.ilike.%Hyper%');
  console.log('Todas facturas Hyper:', fAllUser);

  const { data: pAllUser } = await supabase.from('pagos_reportados').select('*').or('identidad.ilike.%506602253%');
  console.log('Todos pagos Hyper:', pAllUser.map(p => ({
    id: p.id,
    ref: p.referencia,
    monto: p.monto,
    estado: p.estado,
    tipo: p.tipo,
    detalles: p.detalles
  })));
}

run();
