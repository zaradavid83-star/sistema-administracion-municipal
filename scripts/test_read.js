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
  console.log('Probando lectura directa de pagos_reportados...');
  const { data, error } = await supabase
    .from('pagos_reportados')
    .select('id, identidad, monto, tipo, estado, referencia, created_at, detalles')
    .limit(10);

  if (error) {
    console.error('Error supabase:', error);
  } else {
    console.log('Lectura exitosa. Filas:', data.length);
  }
}

run();
