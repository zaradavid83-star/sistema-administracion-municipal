const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envPath = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local';
const env = fs.readFileSync(envPath, 'utf8');
let url = '', key = '';
env.split('\n').forEach(line => {
  if (line.startsWith('NEXT_PUBLIC_SUPABASE_URL=')) url = line.split('=')[1].trim();
  if (line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')) key = line.split('=')[1].trim();
});

const supabase = createClient(url, key);

async function run() {
  const { data: trabs } = await supabase.from('trabajadores').select('*');
  console.log('Trabajadores en tabla:');
  trabs.forEach(t => {
    console.log(`- ID: ${t.id} | Usuario: ${t.usuario} | Nombre: ${t.nombre} | Rol: ${t.rol} | Estado: ${t.estado}`);
  });

  const { data: logs } = await supabase
    .from('audit_logs')
    .select('user_id')
    .ilike('action', '%censo%');

  const uCounts = {};
  (logs || []).forEach(l => {
    const u = l.user_id || 'NULL';
    uCounts[u] = (uCounts[u] || 0) + 1;
  });
  console.log('\nUsuarios en audit_logs de censos:');
  console.log(uCounts);
}
run();

