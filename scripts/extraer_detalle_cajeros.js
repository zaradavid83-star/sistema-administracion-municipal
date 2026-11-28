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
  console.log('Extrayendo todas las transacciones de pagos...');
  let allPagos = [];
  let page = 0;
  while (true) {
    const { data, error } = await supabase
      .from('pagos_reportados')
      .select('id, identidad, contribuyente, monto, tipo, estado, referencia, created_at, detalles')
      .range(page * 1000, (page + 1) * 1000 - 1)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) break;
    allPagos = allPagos.concat(data);
    if (data.length < 1000) break;
    page++;
  }

  console.log('Total pagos leídos:', allPagos.length);

  // Filtrar operaciones de Saldo a Favor (generadas o liquidadas)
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
        contribuyente: p.contribuyente || d?.contribuyente || '---',
        tipo_accion: esLiquidacionConSaldo ? 'LIQUIDÓ CON SALDO A FAVOR' : 'GENERÓ SALDO A FAVOR',
        monto_transaccion: parseFloat(p.monto) || 0,
        monto_saldo: esLiquidacionConSaldo ? (parseFloat(p.monto) || 0) : sfGenerado,
        metodo_pago: p.tipo,
        referencia: p.referencia || '---',
        recibos: d?.recibos || []
      });
    }
  });

  fs.writeFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/scripts/transacciones_por_cajero.json', JSON.stringify(transaccionesPorCajero, null, 2), 'utf8');
  console.log('Cajeros encontrados:', Object.keys(transaccionesPorCajero));
  Object.keys(transaccionesPorCajero).forEach(c => {
    console.log(`- ${c}: ${transaccionesPorCajero[c].length} transacciones`);
  });
}

run();
