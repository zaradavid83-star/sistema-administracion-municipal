const fs = require('fs');
const path = require('path');

const dotenv = fs.readFileSync(path.join(__dirname, '../.env.local'), 'utf-8');
const env = {};
dotenv.split('\n').forEach(line => {
  const parts = line.trim().split('=');
  const k = parts[0];
  const v = parts.slice(1).join('=');
  if(k && v) env[k.trim()] = v.trim().replace(/^['"]|['"]$/g, '');
});

const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function check() {
  const { data: allF } = await supabase.from('facturas').select('*').ilike('referencia', '%CM-%');
  const matching = allF.filter(f => f.referencia.includes('68962') || f.referencia.includes('000318') || f.referencia.includes('14117'));
  console.log('Matching CM- facturas in entire table:', matching);

  const { data: pags } = await supabase.from('pagos_reportados').select('*').or('identidad.ilike.%506602253%,identidad.ilike.%J506602253%');
  console.log('Pagos reportados Hyper:', pags);
}
check();
