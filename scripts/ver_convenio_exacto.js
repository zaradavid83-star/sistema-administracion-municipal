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
  const { data: conv3267 } = await supabase.from('convenios').select('*').ilike('numero', '%32674817%');
  console.log('Convenio exacto 32674817:', conv3267);

  const { data: convAll } = await supabase.from('convenios').select('id, numero, identidad, estado, documento_url, monto_total').limit(10);
  console.log('Muestra convenios:', convAll);
}

run();
