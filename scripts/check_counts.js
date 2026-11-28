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

async function check() {
  const { data: d1, count: c1 } = await supabase.from('hacienda_catastro').select('*', { count: 'exact' });
  console.log('hacienda_catastro count:', c1, 'filas:', d1?.length);
  const { data: d2, count: c2 } = await supabase.from('hacienda_empresas').select('*', { count: 'exact' });
  console.log('hacienda_empresas count:', c2, 'filas:', d2?.length);
}
check();
