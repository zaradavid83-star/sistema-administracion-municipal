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
  console.log('=== RASTREANDO TODOS LOS INMUEBLES CON SALDO_FAVOR_BS > 0 ===');
  const { data: inms, error } = await supabase
    .from('inmuebles')
    .select('id, identidad, contribuyente, saldo_favor_bs, mmv_mes, cant_inmuebles, created_at')
    .gt('saldo_favor_bs', 0)
    .order('saldo_favor_bs', { ascending: false });

  if (error) return console.error(error);

  console.log(`Total inmuebles con saldo a favor: ${inms.length}`);
  const totalBs = inms.reduce((a, b) => a + (Number(b.saldo_favor_bs) || 0), 0);
  console.log(`Monto total acumulado: Bs. ${totalBs.toFixed(2)}`);

  // Agrupar por contribuyente
  const rifs = inms.map(i => i.identidad);
  
  // Buscar pagos de estos RIFs
  console.log('Buscando pagos asociados...');
  const { data: pagos } = await supabase
    .from('pagos_reportados')
    .select('id, identidad, monto, tipo, estado, detalles, created_at')
    .in('identidad', rifs.slice(0, 50));

  console.log(`Pagos encontrados para los top 50: ${pagos ? pagos.length : 0}`);

  // Verificar cuáles tienen pagos y cuáles no
  let conPagos = 0;
  let sinPagos = 0;
  const pagosPorRif = {};
  if (pagos) {
    pagos.forEach(p => {
      pagosPorRif[p.identidad] = (pagosPorRif[p.identidad] || 0) + 1;
    });
  }

  inms.slice(0, 50).forEach(i => {
    if (pagosPorRif[i.identidad]) conPagos++;
    else sinPagos++;
  });

  console.log(`De los 50 mayores: Con pagos reportados: ${conPagos} | Sin ningún pago reportado: ${sinPagos}`);

  // Analizar los 10 primeros
  console.log('\nTop 10 análisis detallado:');
  inms.slice(0, 10).forEach(i => {
    console.log(`- ${i.identidad} | ${i.contribuyente} | Saldo: Bs. ${Number(i.saldo_favor_bs).toFixed(2)} | Pagos: ${pagosPorRif[i.identidad] || 0}`);
  });
}

run();
