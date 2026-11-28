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
  console.log('=== AUDITORIA COMPLETA DE ANOMALIAS ===');

  // 1. Convenios
  const { data: convs, error: eConv } = await supabase.from('convenios').select('*');
  console.log('Total convenios:', convs ? convs.length : 'Error ' + eConv?.message);
  if (convs) {
    const sinCuotas = convs.filter(c => !c.detalle_cuotas || c.detalle_cuotas === '[]' || c.detalle_cuotas === '');
    const conMeta = convs.filter(c => c.documento_url && c.documento_url.startsWith('meta:'));
    console.log('Convenios sin detalle_cuotas:', sinCuotas.length);
    console.log('Convenios originados por decreto (meta:):', conMeta.length);
  }

  // 2. Facturas huérfanas o con montos anómalos
  const { data: facsMontoCero } = await supabase.from('facturas').select('id, referencia, contribuyente, monto, estado').or('monto.is.null,monto.eq.0,monto.eq.0.00');
  console.log('Facturas con monto 0 o nulo:', facsMontoCero);

  // 3. Inmuebles con mmv_mes = null o 0
  const { data: inmsSinTarifa } = await supabase.from('inmuebles').select('id, identidad, contribuyente, inmueble, mmv_mes, deuda_mmv, clasificacion').or('mmv_mes.is.null,mmv_mes.eq.0').limit(20);
  console.log('Muestra de inmuebles sin tarifa mmv_mes asignada (total 79):', inmsSinTarifa.slice(0, 5));

  // 4. Servicios especiales (Ver el error de check constraint que salió en la captura)
  const { data: servs } = await supabase.from('servicios_especiales').select('*').limit(20);
  console.log('Servicios especiales existentes:', servs);

  // 5. Pagos con estado "Con Diferencia" o pendientes de conciliar
  const { data: pagosDif } = await supabase.from('pagos_reportados').select('id, identidad, monto, referencia, estado, created_at, detalles').eq('estado', 'Con Diferencia');
  console.log('Pagos "Con Diferencia":', pagosDif ? pagosDif.length : 0);

  const { data: pagosPorVerificar } = await supabase.from('pagos_reportados').select('id, identidad, monto, referencia, estado, created_at').eq('estado', 'Por Verificar');
  console.log('Pagos "Por Verificar" en cola:', pagosPorVerificar);
}

run();
