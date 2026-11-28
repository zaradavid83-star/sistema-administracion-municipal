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
  console.log('=== CONCILIACIÓN EXACTA DE CORALITOS V ===');
  // Facturas de Coralitos:
  // Septiembre hacia atrás pagados en banco o por carga inicial.
  // 10-2026: Bs. 48.842,04 -> Pagado con Pago f577f84b (Bs. 48.884,05). Diferencia a favor: Bs. 42,01
  // 11-2026: Bs. 49.640,01 -> Pagado con Pago 8ac346e6 (Transferencia real: Bs. 50.467,00). Diferencia a favor: Bs. 826,99
  // Saldo a favor legítimo de Coralitos V = 42,01 + 826,99 = Bs. 869,00
  // En sistema tiene: Bs. 454.826,99 (exceso de Bs. 453.957,99 por error de tipeo)
  console.log('Coralitos V: Saldo en sistema = 454.826,99 | Saldo LEGITIMO = Bs. 869,00');

  console.log('\n=== CONCILIACIÓN EXACTA DE CATANIA HIPERMERCADO ===');
  // Facturas de Catania:
  // 09-2026: Bs. 635.295,94
  // 10-2026: Bs. 683.788,61
  // 11-2026: Bs. 694.960,13
  // Total 3 meses = 2.014.044,68
  // Pagos reales:
  // 02/10: Bs. 683.788,61 (Pagó Octubre)
  // 13/10: Bs. 686.430,31 (Pagó Septiembre)
  // 04/11: Bs. 1.385.132,00 (Pagó Noviembre + Servicio Extraordinario SRV-EXT-1793731732984 por Bs. 690.171,87)
  // Total pagado = 2.755.350,92
  // Verifiquemos si el servicio extraordinario se registró:
  const { data: srvCat } = await supabase.from('servicios_especiales').select('*').eq('referencia', 'SRV-EXT-1793731732984');
  console.log('Servicio extraordinario Catania:', srvCat);

  console.log('\n=== CONCILIACIÓN EXACTA DE HOTEL BAYWATCH ===');
  // Facturas Baywatch:
  // 09-2026: Bs. 392.068,35
  // 10-2026: Bs. 175.831,36 + Servicio extraordinario SRV-EXT-1791572496607 (Bs. 355.961,60) = Bs. 531.792,96
  // Pago 22/10: Bs. 531.792,97 (Diferencia legítima = Bs. 0,01)
  // 11-2026: Bs. 178.704,03 + Servicio extraordinario SRV-EXT-1794498201722 (Bs. 358.662,57) = Bs. 537.366,60
  // Pago 12/11: Bs. 537.366,60 (Diferencia = 0)
  // ¿De dónde salieron los 714.624,18?
  const { data: srvBay } = await supabase.from('servicios_especiales').select('*').in('referencia', ['SRV-EXT-1791572496607', 'SRV-EXT-1794498201722']);
  console.log('Servicios extraordinarios Baywatch:', srvBay);
}

run();
