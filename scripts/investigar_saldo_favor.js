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
  console.log('=== ANALISIS DE PAGOS CON TIPO "Saldo a Favor" O det.saldo_favor ===');
  
  // Buscar en pagos_reportados todos los que tengan tipo = 'Saldo a Favor'
  const { data: pagosSaldo, error: errPS } = await supabase
    .from('pagos_reportados')
    .select('id, identidad, monto, referencia, banco, tipo, estado, detalles, created_at')
    .eq('tipo', 'Saldo a Favor')
    .order('created_at', { ascending: false });

  if (errPS) {
    console.error('Error al buscar tipo Saldo a Favor:', errPS);
  } else {
    console.log(`Total pagos_reportados con tipo = "Saldo a Favor": ${pagosSaldo.length}`);
    const cajerosUso = {};
    let totalMontoUsado = 0;
    pagosSaldo.forEach(p => {
      let det = p.detalles;
      if (typeof det === 'string') { try { det = JSON.parse(det); } catch(e){} }
      const c = (det && det.cajero) || 'Sin Cajero';
      const m = Number(p.monto) || 0;
      totalMontoUsado += m;
      if (!cajerosUso[c]) cajerosUso[c] = { count: 0, total: 0 };
      cajerosUso[c].count++;
      cajerosUso[c].total += m;
    });

    console.log(`Monto total liquidado con Saldo a Favor: Bs. ${totalMontoUsado.toFixed(2)}`);
    console.log('Uso de Saldo a Favor por Cajero en Cuadre de Caja:');
    console.table(cajerosUso);

    console.log('\nÚltimos 10 pagos de Saldo a Favor:');
    pagosSaldo.slice(0, 10).forEach(p => {
      let det = p.detalles;
      if (typeof det === 'string') { try { det = JSON.parse(det); } catch(e){} }
      console.log(`- ID: ${p.id} | Fecha: ${p.created_at} | RIF: ${p.identidad} | Monto: Bs. ${p.monto} | Cajero: ${det ? det.cajero : 'N/A'} | Recibos: ${det && det.recibos ? det.recibos.join(', ') : 'N/A'}`);
    });
  }

  // Ahora busquemos cómo se generó el saldo a favor en los inmuebles
  console.log('\n=== REVISANDO LOS 10 INMUEBLES CON MAYOR SALDO A FAVOR ===');
  const { data: topInm } = await supabase
    .from('inmuebles')
    .select('id, cod_cont, identidad, contribuyente, saldo_favor_bs, created_at')
    .gt('saldo_favor_bs', 0)
    .order('saldo_favor_bs', { ascending: false })
    .limit(10);

  for (let inm of topInm) {
    console.log(`\n---------------------------------------------------------`);
    console.log(`Contribuyente: ${inm.contribuyente} | RIF: ${inm.identidad} | Saldo: Bs. ${Number(inm.saldo_favor_bs).toFixed(2)}`);
    
    // Buscar todos los pagos reportados de este RIF
    const { data: pagosRif } = await supabase
      .from('pagos_reportados')
      .select('id, created_at, monto, referencia, tipo, estado, detalles')
      .eq('identidad', inm.identidad)
      .order('created_at', { ascending: true });

    console.log(`Historial de pagos (${pagosRif ? pagosRif.length : 0} registros):`);
    if (pagosRif) {
      pagosRif.forEach(pr => {
        let det = pr.detalles;
        if (typeof det === 'string') { try { det = JSON.parse(det); } catch(e){} }
        console.log(`  * Fecha: ${pr.created_at} | Tipo: ${pr.tipo} | Monto: ${pr.monto} | Ref: ${pr.referencia} | Cajero: ${det ? det.cajero : 'N/A'} | Vuelto/SaldoFavor: ${det ? det.saldo_favor : 'N/A'}`);
      });
    }
  }
}

run();
