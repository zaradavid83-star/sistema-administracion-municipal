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
  const rifs = [
    { rif: 'J-401273033', name: 'Hotel Baywatch' },
    { rif: 'J-312768320', name: 'Catania Hipermercado' },
    { rif: 'V-173166539', name: 'Comercializadora Meilly' },
    { rif: 'J-293866359', name: 'Inversiones la Ardileña' },
    { rif: 'J-504530115', name: 'Carnes el Granjero 1' },
    { rif: 'J-307235101', name: 'Colegio Guadalupe' }
  ];

  for (let item of rifs) {
    console.log(`\n=== ${item.name} (${item.rif}) ===`);
    const { data: inms } = await supabase.from('inmuebles').select('id, saldo_favor_bs').eq('identidad', item.rif);
    console.log('Saldo actual en inmueble:', inms);
    const { data: pagos } = await supabase.from('pagos_reportados').select('id, created_at, monto, tipo, detalles').eq('identidad', item.rif);
    pagos.forEach(p => {
      let d = p.detalles;
      if (typeof d === 'string') try { d = JSON.parse(d); } catch(e){}
      console.log(`Pago: ${p.id} | Fecha: ${p.created_at} | Monto: ${p.monto} | Conciliado: ${d?.monto_conciliado} | TotSelec: ${d?.total_seleccionado} | SaldoFavorDetalle: ${d?.saldo_favor} | Cajero: ${d?.cajero} | Analista: ${d?.analista}`);
    });
  }
}

run();
