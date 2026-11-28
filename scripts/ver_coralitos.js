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
  console.log('=== RASTREANDO PAGOS DE CORALITOS V (J-301795806) ===');
  const { data: pCor } = await supabase.from('pagos_reportados').select('*').eq('identidad', 'J-301795806');
  pCor.forEach(p => {
    let d = p.detalles;
    if (typeof d === 'string') try { d = JSON.parse(d); } catch(e){}
    console.log(`Pago ID: ${p.id} | Monto: ${p.monto} | Conciliado: ${d?.monto_conciliado} | Recibos: ${d?.recibos}`);
  });

  const { data: inmCor } = await supabase.from('inmuebles').select('id, saldo_favor_bs').eq('identidad', 'J-301795806');
  console.log('Saldo favor actual Coralitos V:', inmCor);
  console.log('Diferencia entre 504.424,99 y 48.884,05 = ', 504424.99 - 48884.05);
  console.log('Monto 504.424,99 menos monto pago 50.467 = ', 504424.99 - 50467);
  console.log('Monto conciliado 504.424,99 menos recibo mensual (aprox 49.598) = ', 504424.99 - 49598);
}

run();
