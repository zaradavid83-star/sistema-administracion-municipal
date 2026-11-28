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
  console.log('=== 1. ANALISIS DE INMUEBLES CON SALDO A FAVOR ===');
  const { data: inm, error: errInm } = await supabase
    .from('inmuebles')
    .select('id, codigo_inmueble, razon_social, rif, saldo_favor_bs, metadata')
    .gt('saldo_favor_bs', 0)
    .order('saldo_favor_bs', { ascending: false });

  if (errInm) {
    console.error('Error inmuebles:', errInm);
    return;
  }

  const totalInm = inm.length;
  const totalMonto = inm.reduce((acc, x) => acc + (Number(x.saldo_favor_bs) || 0), 0);
  console.log(`Inmuebles afectados: ${totalInm}`);
  console.log(`Monto acumulado en saldo a favor: Bs. ${totalMonto.toLocaleString('es-VE', { minimumFractionDigits: 2 })}`);

  console.log('\nTOP 15 CONTRIBUYENTES CON SALDO A FAVOR:');
  inm.slice(0, 15).forEach((x, i) => {
    console.log(`${i+1}. RIF: ${x.rif} | Cod: ${x.codigo_inmueble} | Bs. ${Number(x.saldo_favor_bs).toLocaleString('es-VE', { minimumFractionDigits: 2 })} | ${x.razon_social}`);
  });

  console.log('\n=== 2. ANALISIS DE AUDIT_LOGS Y PAGOS_REPORTADOS ===');
  let page = 0;
  let hasMore = true;
  let allPagosConSaldo = [];
  const cajerosStats = {};
  const motivos = {
    vuelto_efectivo: 0,
    excedente_transferencia: 0,
    abono_parcial: 0,
    otro: 0
  };

  while (hasMore && page < 10) {
    const { data: pagos, error: errP } = await supabase
      .from('pagos_reportados')
      .select('id, identidad, monto, referencia, banco, tipo, estado, detalles, created_at')
      .range(page * 1000, (page + 1) * 1000 - 1)
      .order('created_at', { ascending: false });

    if (errP || !pagos || pagos.length === 0) {
      hasMore = false;
      break;
    }

    pagos.forEach(p => {
      let det = p.detalles;
      if (typeof det === 'string') {
        try { det = JSON.parse(det); } catch(e){}
      }
      if (det) {
        const saldo = Number(det.saldo_favor || det.saldo_favor_bs || det.saldoAFavor || det.vuelto_saldo_favor || 0);
        const nota = Number(det.nota_credito || det.nota_credito_aplicada || 0);
        const cajero = det.cajero || det.analista || det.usuario || (p.tipo === 'taquilla' ? 'Taquilla (sin user)' : (p.tipo || 'Desconocido'));
        
        if (saldo > 0 || nota > 0) {
          allPagosConSaldo.push({
            id: p.id,
            created_at: p.created_at,
            identidad: p.identidad,
            monto: p.monto,
            saldo_favor: saldo,
            nota_credito: nota,
            cajero: cajero,
            referencia: p.referencia,
            tipo: p.tipo,
            observacion: det.observacion || det.motivo || ''
          });

          if (!cajerosStats[cajero]) {
            cajerosStats[cajero] = { count: 0, totalSaldo: 0, totalNota: 0, rifs: new Set() };
          }
          cajerosStats[cajero].count++;
          cajerosStats[cajero].totalSaldo += saldo;
          cajerosStats[cajero].totalNota += nota;
          cajerosStats[cajero].rifs.add(p.identidad);
        }
      }
    });

    if (pagos.length < 1000) hasMore = false;
    page++;
  }

  console.log(`Total pagos analizados con saldo/nota: ${allPagosConSaldo.length}`);
  console.log('\nESTADISTICAS POR CAJERO / USUARIO / ORIGEN:');
  Object.keys(cajerosStats).forEach(c => {
    console.log(`- ${c}: ${cajerosStats[c].count} transacciones | Bs. Saldo generado: ${cajerosStats[c].totalSaldo.toFixed(2)} | Bs. Nota aplicada: ${cajerosStats[c].totalNota.toFixed(2)} | Contribuyentes distintos: ${cajerosStats[c].rifs.size}`);
  });

  console.log('\n=== 3. REVISION DE LOS 5 TOP INMUEBLES EN PAGOS_REPORTADOS Y RECIBOS ===');
  for (let top of inm.slice(0, 5)) {
    console.log(`\n--------------------------------------------------`);
    console.log(`RIF: ${top.rif} | Inmueble ID: ${top.id} | Saldo: Bs. ${Number(top.saldo_favor_bs).toFixed(2)} | ${top.razon_social}`);
    
    // Ver pagos de este RIF
    const { data: pagosTop } = await supabase
      .from('pagos_reportados')
      .select('id, created_at, monto, referencia, tipo, estado, detalles')
      .eq('identidad', top.rif)
      .order('created_at', { ascending: false });

    console.log(`Pagos reportados encontrados: ${pagosTop ? pagosTop.length : 0}`);
    if (pagosTop && pagosTop.length > 0) {
      pagosTop.forEach(pt => {
        let det = pt.detalles;
        if (typeof det === 'string') { try { det = JSON.parse(det); } catch(e){} }
        console.log(`  * Pago #${pt.id} | Fecha: ${pt.created_at} | Monto: Bs. ${pt.monto} | Ref: ${pt.referencia} | Tipo: ${pt.tipo} | Cajero: ${det ? (det.cajero || det.analista || 'N/A') : 'N/A'} | SaldoDetalle: ${det ? JSON.stringify(det) : 'null'}`);
      });
    }

    // Ver recibos / recibos_caja / transacciones si existen
    const { data: facturasTop } = await supabase
      .from('facturas')
      .select('id, numero_factura, periodo, monto_bs, estado, saldo_pendiente_bs')
      .eq('inmueble_id', top.id)
      .order('id', { ascending: false })
      .limit(5);

    console.log(`Ultimas facturas (${facturasTop ? facturasTop.length : 0}):`);
    if (facturasTop) {
      facturasTop.forEach(f => console.log(`  * Factura #${f.numero_factura} | Periodo: ${f.periodo} | Bs. ${f.monto_bs} | Estado: ${f.estado} | Pendiente: ${f.saldo_pendiente_bs}`));
    }
  }

  // Ver si existe tabla recibos o notas_credito o transacciones
  console.log('\n=== 4. BUSCAR SI EXISTE TABLA notas_credito O audit_logs ===');
  const { data: nc, error: errNC } = await supabase.from('notas_credito').select('*').limit(5);
  if (!errNC) console.log('Tabla notas_credito EXISTE. Filas:', nc.length);
  else console.log('Tabla notas_credito no existe o dio error:', errNC.message);

  const { data: audit, error: errAudit } = await supabase.from('audit_logs').select('*').limit(5);
  if (!errAudit) console.log('Tabla audit_logs EXISTE. Filas:', audit.length);
  else console.log('Tabla audit_logs no existe o dio error:', errAudit.message);

  const { data: trans, error: errTrans } = await supabase.from('transacciones').select('*').limit(5);
  if (!errTrans) console.log('Tabla transacciones EXISTE. Filas:', trans.length);
  else console.log('Tabla transacciones no existe o dio error:', errTrans.message);
}

run();
