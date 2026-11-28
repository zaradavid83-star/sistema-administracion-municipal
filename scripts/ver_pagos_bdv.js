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
  const { data: pBdv } = await supabase.from('pagos_reportados').select('*').or('identidad.ilike.%200099976%,identidad.ilike.%299884901%');
  console.log('Pagos reportados de BDV o Posada Tita:');
  console.table((pBdv || []).map(p => ({
    id: p.id,
    identidad: p.identidad,
    referencia: p.referencia,
    monto: p.monto,
    estado: p.estado,
    banco: p.banco,
    created_at: p.created_at
  })));

  const { data: inmsBDV } = await supabase.from('inmuebles').select('id, identidad, contribuyente, saldo_favor_bs').ilike('identidad', '%200099976%');
  console.log('Inmueble BDV saldo a favor:', inmsBDV);
}

run();
