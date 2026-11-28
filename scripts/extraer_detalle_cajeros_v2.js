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
  console.log('Extrayendo pagos por bloques de 1000...');
  let allPagos = [];
  let from = 0;
  const step = 1000;
  
  while (true) {
    const { data, error } = await supabase
      .from('pagos_reportados')
      .select('id, identidad, monto, tipo, estado, referencia, created_at, detalles')
      .range(from, from + step - 1);

    if (error) {
      console.error('Error en rango:', from, error);
      break;
    }
    if (!data || data.length === 0) break;
    allPagos = allPagos.concat(data);
    console.log(`Leídos ${data.length} registros (Total acumulado: ${allPagos.length})`);
    if (data.length < step) break;
    from += step;
  }

  // Filtrar operaciones de Saldo a Favor / Notas de Crédito
  const transaccionesPorCajero = {};

  allPagos.forEach(p => {
    let d = p.detalles;
    if (typeof d === 'string') try { d = JSON.parse(d); } catch(e){}

    const sfGenerado = parseFloat(d?.saldo_favor || d?.saldo_favor_bs || 0);
    const esLiquidacionConSaldo = p.tipo === 'Saldo a Favor';
    const cajero = d?.cajero || (p.tipo === 'taquilla' ? 'Taquilla sin ID' : (d?.analista || 'Portal Web / Directo'));

    if (sfGenerado > 0 || esLiquidacionConSaldo) {
      if (!transaccionesPorCajero[cajero]) {
        transaccionesPorCajero[cajero] = [];
      }

      transaccionesPorCajero[cajero].push({
        id: p.id,
        fecha: p.created_at,
        rif: p.identidad,
        tipo_accion: esLiquidacionConSaldo ? 'LIQUIDÓ RECIBO CON SALDO' : 'GENERÓ SALDO A FAVOR',
        monto_pago: parseFloat(p.monto) || 0,
        monto_saldo: esLiquidacionConSaldo ? (parseFloat(p.monto) || 0) : sfGenerado,
        metodo_pago: p.tipo,
        referencia: p.referencia || '---',
        recibos: d?.recibos || []
      });
    }
  });

  fs.writeFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/scripts/transacciones_por_cajero.json', JSON.stringify(transaccionesPorCajero, null, 2), 'utf8');
  console.log('\n--- RESUMEN POR CAJERO ---');
  Object.keys(transaccionesPorCajero).sort().forEach(c => {
    const list = transaccionesPorCajero[c];
    const gen = list.filter(x => x.tipo_accion === 'GENERÓ SALDO A FAVOR');
    const liq = list.filter(x => x.tipo_accion === 'LIQUIDÓ RECIBO CON SALDO');
    const sumGen = gen.reduce((a, b) => a + b.monto_saldo, 0);
    const sumLiq = liq.reduce((a, b) => a + b.monto_saldo, 0);
    console.log(`Cajero: ${c} | Total Transacciones: ${list.length} | Generó: ${gen.length} (Bs. ${sumGen.toFixed(2)}) | Liquidó: ${liq.length} (Bs. ${sumLiq.toFixed(2)})`);
  });
}

run();
