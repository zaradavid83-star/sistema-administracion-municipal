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
  const { data: bcvCfg } = await supabase.from('sistema_config').select('*').in('id', ['tasa_bcv_manual', 'tasa_bcv_semanal', 'tasa_bcv']);
  console.log('BCV configs:', bcvCfg);
}
check();
