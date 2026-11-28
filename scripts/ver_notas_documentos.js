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
  console.log('=== CONSULTANDO TABLA DOCUMENTOS (NOTAS DE CREDITO) ===');
  const { data: notas, error: errNotas } = await supabase
    .from('documentos')
    .select('*')
    .ilike('tipo', '%credito%')
    .order('created_at', { ascending: false });

  if (errNotas) {
    console.error('Error documentos:', errNotas);
  } else {
    console.log(`Total notas de credito en tabla documentos: ${notas.length}`);
    notas.forEach((n, idx) => {
      console.log(`[${idx+1}] ID: ${n.id} | Fecha: ${n.created_at} | RIF: ${n.identidad} | Contribuyente: ${n.contribuyente} | Estado: ${n.estado} | Detalles: ${typeof n.detalles === 'string' ? n.detalles : JSON.stringify(n.detalles)}`);
    });
  }

  console.log('\n=== COLUMNAS REALES DE INMUEBLES ===');
  const { data: inm1 } = await supabase.from('inmuebles').select('*').limit(1);
  if (inm1 && inm1.length > 0) {
    console.log('Columnas de inmuebles:', Object.keys(inm1[0]));
  }
}

run();
