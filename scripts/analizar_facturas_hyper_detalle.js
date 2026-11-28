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

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  const { data: facturasHyper } = await supabase.from('facturas').select('*').or('identidad.ilike.%506602253%,contribuyente.ilike.%Hyper%');
  console.log('Facturas de Hyper con estado y referencia:');
  console.table(facturasHyper.map(f => ({
    id: f.id,
    referencia: f.referencia,
    identidad: f.identidad,
    contribuyente: f.contribuyente,
    monto: f.monto,
    emision: f.emision,
    estado: f.estado,
    created_at: f.created_at
  })));
}

run();
