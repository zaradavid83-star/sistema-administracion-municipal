const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    env[parts[0].trim()] = parts.slice(1).join('=').trim().replace(/['"]/g, '');
  }
});
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  const tables = [
    'inmuebles', 'contribuyentes', 'facturas', 'pagos_reportados', 'convenios', 
    'servicios_especiales', 'pre_registros', 'certificados', 'audit_logs', 
    'auditoria', 'trabajadores', 'rutas', 'viajes_vertederos', 'configuracion',
    'tasas_cambio', 'reclamos', 'comunicados', 'solicitudes'
  ];

  console.log('=== 1. VERIFICACION DE TABLAS Y REGISTROS ===');
  const tableCounts = {};
  for (const t of tables) {
    try {
      const { count, error } = await supabase.from(t).select('*', { count: 'exact', head: true });
      tableCounts[t] = error ? `ERROR: ${error.message}` : count;
    } catch (e) {
      tableCounts[t] = `EXCEPTION: ${e.message}`;
    }
  }
  console.log(JSON.stringify(tableCounts, null, 2));

  console.log('\n=== 2. AUDITORIA DE INMUEBLES ===');
  const { data: inms } = await supabase.from('inmuebles').select('id, identidad, contribuyente, inmueble, mmv_mes, deuda_mmv, estado, cant_inmuebles, clasificacion');
  const inmsWithNullMmv = inms.filter(i => i.mmv_mes === null || i.mmv_mes === undefined);
  const inmsWithZeroMmv = inms.filter(i => i.mmv_mes === 0);
  const inmsWithNullDeuda = inms.filter(i => i.deuda_mmv === null);
  const inmsSinIdentidad = inms.filter(i => !i.identidad || i.identidad.trim() === '');
  const inmsSinInmuebleCod = inms.filter(i => !i.inmueble || i.inmueble.trim() === '');
  
  // Duplicados de identidad + inmueble
  const dupMap = {};
  inms.forEach(i => {
    const k = `${(i.identidad || '').trim().toUpperCase()}_${(i.inmueble || '').trim().toUpperCase()}`;
    dupMap[k] = (dupMap[k] || 0) + 1;
  });
  const dups = Object.entries(dupMap).filter(([_, c]) => c > 1);

  console.log({
    totalInmuebles: inms.length,
    mmv_mes_null: inmsWithNullMmv.length,
    mmv_mes_cero: inmsWithZeroMmv.length,
    deuda_mmv_null: inmsWithNullDeuda.length,
    sin_identidad: inmsSinIdentidad.length,
    sin_codigo_inmueble: inmsSinInmuebleCod.length,
    pares_duplicados_identidad_inmueble: dups.length,
    muestra_duplicados: dups.slice(0, 10)
  });

  console.log('\n=== 3. AUDITORIA DE FACTURAS (RECIBOS) ===');
  const { data: facs } = await supabase.from('facturas').select('id, referencia, contribuyente, identidad, monto, estado, emision, vencimiento');
  const facsMontoCero = facs.filter(f => !f.monto || parseFloat(f.monto) <= 0 || isNaN(parseFloat(f.monto)));
  const facsSinIdentidad = facs.filter(f => !f.identidad || f.identidad.trim() === '');
  const facsSinReferencia = facs.filter(f => !f.referencia || f.referencia.trim() === '');
  const facsEstados = {};
  facs.forEach(f => {
    facsEstados[f.estado] = (facsEstados[f.estado] || 0) + 1;
  });
  
  // Referencias duplicadas en facturas
  const refMap = {};
  facs.forEach(f => {
    if (f.referencia) refMap[f.referencia] = (refMap[f.referencia] || 0) + 1;
  });
  const refDups = Object.entries(refMap).filter(([_, c]) => c > 1);

  console.log({
    totalFacturas: facs.length,
    estadosDistribucion: facsEstados,
    monto_cero_o_invalido: facsMontoCero.length,
    sin_identidad: facsSinIdentidad.length,
    sin_referencia: facsSinReferencia.length,
    referencias_duplicadas: refDups.length,
    muestra_referencias_duplicadas: refDups.slice(0, 10)
  });

  console.log('\n=== 4. AUDITORIA DE PAGOS REPORTADOS ===');
  const { data: pagos } = await supabase.from('pagos_reportados').select('id, identidad, monto, estado, referencia, tipo, banco, detalles, created_at');
  const pagosEstados = {};
  const pagosSinDetalles = [];
  const pagosMontoCero = [];
  const pagosHuerfanos = []; // pagos donde recibosIds o recibos no existen en facturas
  
  pagos.forEach(p => {
    pagosEstados[p.estado] = (pagosEstados[p.estado] || 0) + 1;
    if (!p.monto || parseFloat(p.monto) <= 0) pagosMontoCero.push(p.id);
    if (!p.detalles) pagosSinDetalles.push(p.id);
  });

  console.log({
    totalPagos: pagos.length,
    estadosPagos: pagosEstados,
    monto_cero: pagosMontoCero.length,
    sin_detalles: pagosSinDetalles.length
  });

  console.log('\n=== 5. AUDITORIA DE CONVENIOS ===');
  const { data: convs } = await supabase.from('convenios').select('id, numero, identidad, monto_total, cuotas, estado, detalle_cuotas');
  const convEstados = {};
  const convSinCuotas = [];
  const convConErrorCuotas = [];

  convs.forEach(c => {
    convEstados[c.estado] = (convEstados[c.estado] || 0) + 1;
    if (!c.detalle_cuotas) convSinCuotas.push(c.numero);
    else {
      try {
        const parsed = JSON.parse(c.detalle_cuotas);
        if (!Array.isArray(parsed) || parsed.length === 0) convSinCuotas.push(c.numero);
      } catch (e) {
        convConErrorCuotas.push(c.numero);
      }
    }
  });

  console.log({
    totalConvenios: convs.length,
    estadosConvenios: convEstados,
    sin_detalle_cuotas: convSinCuotas.length,
    error_json_cuotas: convConErrorCuotas.length,
    muestra_sin_cuotas: convSinCuotas.slice(0, 5)
  });
}

run();
