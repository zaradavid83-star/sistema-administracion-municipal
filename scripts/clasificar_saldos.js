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
  console.log('=== DESGLOSE DE INMUEBLES CON SALDO_FAVOR_BS > 0 ===');
  const { data: inms } = await supabase
    .from('inmuebles')
    .select('id, identidad, contribuyente, saldo_favor_bs, mmv_mes, cant_inmuebles')
    .gt('saldo_favor_bs', 0)
    .order('saldo_favor_bs', { ascending: false });

  console.log(`Total registros: ${inms.length}`);
  
  // Categorizar por rangos
  const rangos = {
    mayor_100k: [], // > 100.000 Bs
    entre_10k_100k: [], // 10.000 a 100.000 Bs
    entre_1k_10k: [], // 1.000 a 10.000 Bs
    menor_1k: [] // < 1.000 Bs (pequeños diferenciales o vueltos)
  };

  inms.forEach(i => {
    const s = Number(i.saldo_favor_bs) || 0;
    if (s >= 100000) rangos.mayor_100k.push(i);
    else if (s >= 10000) rangos.entre_10k_100k.push(i);
    else if (s >= 1000) rangos.entre_1k_10k.push(i);
    else rangos.menor_1k.push(i);
  });

  console.log(`> 100.000 Bs (${rangos.mayor_100k.length} casos): Suma Bs. ${rangos.mayor_100k.reduce((a,b)=>a+b.saldo_favor_bs,0).toFixed(2)}`);
  console.log(`10.000 a 100.000 Bs (${rangos.entre_10k_100k.length} casos): Suma Bs. ${rangos.entre_10k_100k.reduce((a,b)=>a+b.saldo_favor_bs,0).toFixed(2)}`);
  console.log(`1.000 a 10.000 Bs (${rangos.entre_1k_10k.length} casos): Suma Bs. ${rangos.entre_1k_10k.reduce((a,b)=>a+b.saldo_favor_bs,0).toFixed(2)}`);
  console.log(`< 1.000 Bs (${rangos.menor_1k.length} casos): Suma Bs. ${rangos.menor_1k.reduce((a,b)=>a+b.saldo_favor_bs,0).toFixed(2)}`);

  console.log('\n--- CASOS ENTRE 10K Y 100K: ---');
  rangos.entre_10k_100k.forEach((x, idx) => {
    console.log(`${idx+1}. ${x.identidad} | ${x.contribuyente} | Bs. ${x.saldo_favor_bs}`);
  });
}

run();
