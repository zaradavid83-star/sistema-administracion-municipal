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
  const { data: fact1 } = await supabase.from('facturas').select('*').ilike('referencia', '%68962%');
  console.log('Factura con 68962:', fact1);

  const { data: fact2 } = await supabase.from('facturas').select('*').ilike('identidad', '%506602253%');
  console.log('Facturas por identidad J-506602253:', fact2);

  const { data: fact3 } = await supabase.from('facturas').select('*').ilike('identidad', '%J506602253%');
  console.log('Facturas por identidad J506602253:', fact3);
}

check();
