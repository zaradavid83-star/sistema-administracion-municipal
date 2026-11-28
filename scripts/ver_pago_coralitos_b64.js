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
  const { data: pCor } = await supabase.from('pagos_reportados').select('*').eq('id', '8ac346e6-c1f7-4a12-8679-9c3c8e737421').single();
  let d = pCor.detalles;
  if (typeof d === 'string') d = JSON.parse(d);
  console.log('Comprobante b64 exists:', !!d.comprobante_b64);
  console.log('Comprobante url:', d.comprobante_url);
  console.log('Comprobante nombre:', d.comprobante_nombre);
  console.log('Monto reportado:', pCor.monto);
  console.log('Monto conciliado:', d.monto_conciliado);
  console.log('Analista:', d.analista);
  console.log('Observaciones:', d.observaciones);
}

run();
