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
  const { data: f1 } = await supabase.from('facturas').select('*').limit(1);
  console.log('Columnas facturas:', Object.keys(f1[0]));

  // Buscar facturas de Coralitos V
  const { data: fCor } = await supabase.from('facturas').select('*').ilike('referencia', '%I-000159%');
  console.log('Facturas Coralitos V (I-000159):', fCor ? fCor.length : 0);
  if (fCor) fCor.forEach(f => console.log(' - Ref:', f.referencia, 'Monto:', f.monto, 'Estado:', f.estado, 'Emision:', f.emision, 'Identidad:', f.identidad));

  // Buscar facturas de Gran Marina (I-000034)
  const { data: fMar } = await supabase.from('facturas').select('*').ilike('referencia', '%I-000034%');
  console.log('\nFacturas Gran Marina (I-000034):', fMar ? fMar.length : 0);
  if (fMar) fMar.forEach(f => console.log(' - Ref:', f.referencia, 'Monto:', f.monto, 'Estado:', f.estado, 'Emision:', f.emision, 'Identidad:', f.identidad));

  // Buscar facturas de Hotel Baywatch (I-000097)
  const { data: fBay } = await supabase.from('facturas').select('*').ilike('referencia', '%I-000097%');
  console.log('\nFacturas Hotel Baywatch (I-000097):', fBay ? fBay.length : 0);
  if (fBay) fBay.forEach(f => console.log(' - Ref:', f.referencia, 'Monto:', f.monto, 'Estado:', f.estado, 'Emision:', f.emision, 'Identidad:', f.identidad));

  // Buscar facturas de Catania (I-000064)
  const { data: fCat } = await supabase.from('facturas').select('*').ilike('referencia', '%I-000064%');
  console.log('\nFacturas Catania (I-000064):', fCat ? fCat.length : 0);
  if (fCat) fCat.forEach(f => console.log(' - Ref:', f.referencia, 'Monto:', f.monto, 'Estado:', f.estado, 'Emision:', f.emision, 'Identidad:', f.identidad));
}

run();
