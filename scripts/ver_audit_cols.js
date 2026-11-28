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
  const { data: a } = await supabase.from('audit_logs').select('*').limit(3);
  if (a && a.length > 0) {
    console.log('Cols audit_logs:', Object.keys(a[0]));
    console.log('Sample audit:', a[0]);
  } else {
    console.log('audit_logs vacía');
  }

  // Ver doc #9
  const { data: d9 } = await supabase.from('documentos').select('*').eq('id', 9);
  console.log('Doc 9 completo:', d9);
}

run();
