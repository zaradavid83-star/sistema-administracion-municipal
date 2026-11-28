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
  const { data: cTable, count } = await supabase.from('condominios').select('*', { count: 'exact' });
  console.log('Tabla condominios count:', count);
  if (cTable && cTable.length > 0) {
    console.log('Muestra de 3 condominios en tabla condominios:');
    cTable.slice(0, 3).forEach(c => console.log(c.id, c.nombre, c.identidad, c.codigo));
    const gio = cTable.find(c => c.nombre.includes('Giovanna') || c.identidad.includes('317327772'));
    console.log('Giovanna en tabla condominios:', gio);
  }
}

run();
