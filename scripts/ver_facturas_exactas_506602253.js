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
  const idBusc = 'J-506602253';
  const idClean = 'J506602253';
  const { data, error } = await supabase
    .from('facturas')
    .select('*')
    .or(`identidad.eq.${idBusc},identidad.eq.${idClean}`);
  console.log('Facturas encontradas para J-506602253:', data);
  console.log('Error:', error);
}

run();
