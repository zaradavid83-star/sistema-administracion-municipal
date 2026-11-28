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
  console.log('=== RASTREANDO PAGOS CON TIPO = "Saldo a Favor" O det.saldo_favor > 0 ===');
  const { data: pagos } = await supabase
    .from('pagos_reportados')
    .select('id, identidad, monto, tipo, estado, detalles, created_at')
    .order('created_at', { ascending: false });

  const generadores = [];
  const liquidadores = [];

  pagos.forEach(p => {
    let d = p.detalles;
    if (typeof d === 'string') try { d = JSON.parse(d); } catch(e){}
    
    // Si generó saldo a favor en caja
    const sf = parseFloat(d?.saldo_favor || d?.saldo_favor_bs || 0);
    if (sf > 0) {
      generadores.push({
        id: p.id,
        fecha: p.created_at,
        identidad: p.identidad,
        monto_pago: p.monto,
        saldo_favor_generado: sf,
        cajero: d?.cajero || 'N/A',
        analista: d?.analista || 'N/A',
        tipo: p.tipo,
        referencia: p.referencia,
        recibos: d?.recibos || []
      });
    }

    // Si liquidó facturas usando Saldo a Favor
    if (p.tipo === 'Saldo a Favor') {
      liquidadores.push({
        id: p.id,
        fecha: p.created_at,
        identidad: p.identidad,
        monto_liquidado: parseFloat(p.monto),
        cajero: d?.cajero || 'N/A',
        referencia: p.referencia,
        recibos: d?.recibos || []
      });
    }
  });

  console.log(`Operaciones que generaron saldo a favor en caja: ${generadores.length}`);
  console.log(`Operaciones que liquidaron facturas con saldo a favor: ${liquidadores.length}`);

  // Agrupado por cajero generador
  const genPorCajero = {};
  generadores.forEach(g => {
    genPorCajero[g.cajero] = genPorCajero[g.cajero] || { count: 0, total: 0 };
    genPorCajero[g.cajero].count++;
    genPorCajero[g.cajero].total += g.saldo_favor_generado;
  });
  console.log('\n--- CAJEROS QUE GENERARON SALDO A FAVOR ---');
  console.table(genPorCajero);

  // Agrupado por cajero liquidador
  const liqPorCajero = {};
  liquidadores.forEach(l => {
    liqPorCajero[l.cajero] = liqPorCajero[l.cajero] || { count: 0, total: 0 };
    liqPorCajero[l.cajero].count++;
    liqPorCajero[l.cajero].total += l.monto_liquidado;
  });
  console.log('\n--- CAJEROS QUE LIQUIDARON RECIBOS CON SALDO A FAVOR ---');
  console.table(liqPorCajero);
}

run();
