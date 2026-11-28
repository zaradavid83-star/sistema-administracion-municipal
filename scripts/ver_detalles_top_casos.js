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
  const rifs = ['J-401273033', 'J-312768320', 'J-301795806', 'V-173166539'];
  for (const r of rifs) {
    console.log(`\n=================== RIF: ${r} ===================`);
    const { data: p } = await supabase.from('pagos_reportados').select('*').eq('identidad', r);
    if (p) {
      p.forEach(x => {
        let det = x.detalles;
        if (typeof det === 'string') { try { det = JSON.parse(det); } catch(e){} }
        console.log(`Pago ID: ${x.id}`);
        console.log(` - Fecha: ${x.created_at}`);
        console.log(` - Monto: ${x.monto} | Tipo: ${x.tipo} | Estado: ${x.estado}`);
        console.log(` - Cajero: ${det ? det.cajero : 'N/A'} | Analista: ${det ? det.analista : 'N/A'}`);
        console.log(` - Monto Conciliado: ${det ? det.monto_conciliado : 'N/A'}`);
        console.log(` - Total Seleccionado: ${det ? det.total_seleccionado : 'N/A'}`);
        console.log(` - Saldo Favor en Detalle: ${det ? det.saldo_favor : 'N/A'}`);
        console.log(` - Es Abono: ${det ? det.es_abono : 'N/A'}`);
      });
    }
  }
}

run();
