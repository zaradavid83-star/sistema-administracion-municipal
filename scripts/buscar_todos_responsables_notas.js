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
  console.log('=== RASTREANDO QUIÉN HA CARGADO NOTAS DE CRÉDITO Y SALDOS A FAVOR MANUALES ===');
  
  // 1. En tabla documentos
  const { data: docs } = await supabase.from('documentos').select('*').order('created_at', { ascending: false });
  console.log('Total documentos:', docs ? docs.length : 0);
  if (docs) {
    docs.forEach(d => {
      console.log(`Doc #${d.id} | Tipo: ${d.tipo} | RIF: ${d.identidad} | Nombre: ${d.contribuyente} | Estado: ${d.estado} | Fecha: ${d.created_at} | Detalles:`, d.detalles);
    });
  }

  // 2. En audit_logs
  const { data: logs } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(500);
  console.log('Total audit_logs:', logs ? logs.length : 0);
  if (logs) {
    const filtrados = logs.filter(l => {
      const s = JSON.stringify(l).toLowerCase();
      return s.includes('nota') || s.includes('credito') || s.includes('saldo_favor') || s.includes('revers');
    });
    console.log('Logs relacionados:', filtrados.length);
    filtrados.forEach(l => {
      console.log(`Audit #${l.id} | Usuario: ${l.usuario} | Accion: ${l.accion} | Fecha: ${l.created_at} | Detalles: ${l.detalles}`);
    });
  }

  // 3. En pagos_reportados con detalles que indiquen nota de credito o saldo a favor manual
  const { data: pagos } = await supabase.from('pagos_reportados').select('id, identidad, monto, tipo, estado, detalles, created_at').order('created_at', { ascending: false }).limit(2000);
  console.log('Pagos analizados:', pagos ? pagos.length : 0);
  const pagosConNotaManual = [];
  if (pagos) {
    pagos.forEach(p => {
      let d = p.detalles;
      if (typeof d === 'string') try { d = JSON.parse(d); } catch(e){}
      if (d) {
        const origen = d.origen_referencia || d.origen || '';
        const obs = d.observaciones || d.observacion || '';
        const motivo = d.motivo || '';
        const fullStr = (origen + ' ' + obs + ' ' + motivo + ' ' + (p.referencia || '')).toLowerCase();
        if (fullStr.includes('manual') || fullStr.includes('nota de credito') || fullStr.includes('credito') || fullStr.includes('saldo a favor manual')) {
          pagosConNotaManual.push({
            id: p.id,
            rif: p.identidad,
            monto: p.monto,
            tipo: p.tipo,
            cajero: d.cajero || d.analista || 'No especificado',
            fecha: p.created_at,
            detalles: d
          });
        }
      }
    });
  }
  console.log('Pagos con referencia a nota/saldo manual:', pagosConNotaManual.length);
  pagosConNotaManual.forEach(p => {
    console.log(`Pago ID: ${p.id} | RIF: ${p.rif} | Monto: ${p.monto} | Cajero: ${p.cajero} | Fecha: ${p.fecha}`);
    console.log('   Detalles:', JSON.stringify(p.detalles));
  });
}

run();
