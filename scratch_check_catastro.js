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
  console.log('--- TRABAJADORES CON CATASTRO EN NOMBRE O USUARIO ---');
  const { data: trabs } = await supabase
    .from('trabajadores')
    .select('*')
    .or('usuario.ilike.%catastro%,nombre.ilike.%catastro%');
  console.log(trabs);

  console.log('\n--- AUDIT LOGS DE CATASTRO ---');
  const { data: logs } = await supabase
    .from('audit_logs')
    .select('usuario, accion, count()', { count: 'exact' })
    .or('usuario.ilike.%catastro%,detalles.ilike.%catastro%')
    .limit(20);
  
  const { data: distinctUsers } = await supabase
    .from('audit_logs')
    .select('usuario')
    .ilike('usuario', '%catastro%');
  const counts = {};
  (distinctUsers || []).forEach(r => {
    counts[r.usuario] = (counts[r.usuario] || 0) + 1;
  });
  console.log('Usuarios de catastro en audit_logs y su cantidad:', counts);
}
run();

