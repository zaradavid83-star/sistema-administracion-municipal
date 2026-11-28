const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envContent = fs.readFileSync('C:\\Users\\david\\Desktop\\tucacas\\global_green_tucacas\\.env.local', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  console.log('=== CASO 1: J-506602253 ===');
  const { data: contrib1 } = await supabase.from('contribuyentes').select('*').ilike('rif', '%506602253%');
  console.log('Contribuyente 1:', contrib1);

  const { data: inms1 } = await supabase.from('inmuebles').select('*').ilike('rif_contribuyente', '%506602253%');
  console.log('Inmuebles 1:', inms1);

  const { data: facs1 } = await supabase.from('facturas').select('*').ilike('rif_contribuyente', '%506602253%');
  console.log('Facturas 1:', facs1?.map(f => ({ id: f.id, numero: f.numero_factura || f.numero, mes: f.mes_periodo, estado: f.estado, monto: f.monto_total, monto_pagado: f.monto_pagado, notas: f.notas })));

  const { data: pagos1 } = await supabase.from('pagos_reportados').select('*').ilike('rif', '%506602253%');
  console.log('Pagos 1:', pagos1?.map(p => ({ id: p.id, ref: p.referencia, monto: p.monto, estado: p.estado, fecha: p.created_at, analista: p.analista_id, detalles: p.detalles })));

  const { data: recibos1 } = await supabase.from('recibos').select('*').ilike('rif_contribuyente', '%506602253%');
  console.log('Recibos 1:', recibos1?.map(r => ({ id: r.id, numero: r.numero_recibo, monto: r.monto_total, estado: r.estado, fecha: r.created_at })));

  console.log('\n=== CASO 2: RESIDENCIAS LAS CARACOLA (J-507529088 / N-14117) ===');
  const { data: contrib2 } = await supabase.from('contribuyentes').select('*').ilike('rif', '%507529088%');
  console.log('Contribuyente 2:', contrib2);

  const { data: inms2 } = await supabase.from('inmuebles').select('*').or(`rif_contribuyente.ilike.%507529088%,numero_licencia.ilike.%14117%`);
  console.log('Inmuebles 2 count:', inms2?.length);
  console.log('Inmuebles 2:', inms2);

  const { data: facs2 } = await supabase.from('facturas').select('*').ilike('rif_contribuyente', '%507529088%');
  console.log('Facturas 2:', facs2?.map(f => ({ id: f.id, numero: f.numero_factura || f.numero, mes: f.mes_periodo, estado: f.estado, monto: f.monto_total, inmueble_id: f.inmueble_id, tipo: f.tipo_factura || f.tipo })));
}
run();
