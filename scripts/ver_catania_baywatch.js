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

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  const { data: pCat } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-312768320');
  console.log('Pagos Catania:');
  pCat.forEach(p => {
    console.log('ID:', p.id, 'Monto:', p.monto, 'Conciliado:', p.detalles?.monto_conciliado, 'Total_selec:', p.detalles?.total_seleccionado, 'Analista:', p.detalles?.analista, 'Cajero:', p.detalles?.cajero);
    console.log('Diferencia:', Number(p.detalles?.monto_conciliado) - Number(p.detalles?.total_seleccionado));
  });

  const { data: pBay } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-401273033');
  console.log('\nPagos Baywatch:');
  pBay.forEach(p => {
    console.log('ID:', p.id, 'Monto:', p.monto, 'Conciliado:', p.detalles?.monto_conciliado, 'Total_selec:', p.detalles?.total_seleccionado, 'Analista:', p.detalles?.analista, 'Cajero:', p.detalles?.cajero);
    console.log('Diferencia:', Number(p.detalles?.monto_conciliado) - Number(p.detalles?.total_seleccionado));
  });
}

run();
