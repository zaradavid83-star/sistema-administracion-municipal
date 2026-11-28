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
  const tcmmv = 1011.18;
  const { data: users } = await supabase.from('inmuebles').select('*').ilike('contribuyente', '%prueba%2%');
  const userInms = users || [];
  const { data: facs } = await supabase.from('facturas').select('*').or(`identidad.eq.V-987456322,contribuyente.ilike.%prueba%2%`);
  const pendingFacs = (facs || []).filter(f => f.estado === 'Pendiente');

  console.log('=== CALCULO EN CONVENIOS-PAGO ===');
  const totalMMV = userInms.reduce((acc, curr) => acc + (parseFloat(curr.deuda_mmv) || 0), 0);
  const totalCongelada = userInms.reduce((acc, curr) => acc + (parseFloat(curr.deuda_congelada_bs) || 0), 0);
  const totalFacturasBs = pendingFacs.reduce((acc, curr) => acc + (parseFloat(curr.monto) || 0), 0);
  const montoConveniosPago = ((totalMMV * tcmmv) + totalCongelada + totalFacturasBs);
  console.log({
    totalMMV,
    totalMMV_en_Bs: totalMMV * tcmmv,
    totalCongelada,
    totalFacturasBs,
    montoConveniosPago: montoConveniosPago.toFixed(2)
  });

  console.log('=== CALCULO EN CONTRIBUYENTES (MODAL DEUDAS) ===');
  // En contribuyentes, cómo se calcula?
  pendingFacs.forEach(f => {
    console.log(`Factura: ${f.referencia}, Monto: ${f.monto}`);
  });
  console.log('Suma directa de facturas pendientes:', totalFacturasBs.toFixed(2));
}
run();
