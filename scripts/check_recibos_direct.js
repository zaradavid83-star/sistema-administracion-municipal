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
  const { data: recs, error } = await supabase.from('recibos').select('*').limit(5);
  console.log('Sample recibos error:', error);
  console.log('Sample recibos:', recs ? recs.map(r => ({ id: r.id, ref: r.referencia, identidad: r.identidad, estado: r.estado })) : null);

  const { data: hyperRecs, error: e2 } = await supabase.from('recibos').select('*').ilike('referencia', '%68962%');
  console.log('Recibos 68962:', hyperRecs, e2);

  const { data: hyperRecs2, error: e3 } = await supabase.from('recibos').select('*').ilike('referencia', '%000318%');
  console.log('Recibos 000318:', hyperRecs2, e3);

  const { data: caracolaRecs, error: e4 } = await supabase.from('recibos').select('*').ilike('referencia', '%14117%');
  console.log('Recibos 14117 (Caracola):', caracolaRecs, e4);

  const { data: sevRecs, error: e5 } = await supabase.from('recibos').select('*').ilike('referencia', '%00047%');
  console.log('Recibos Severino (00047):', sevRecs ? sevRecs.length : 0, e5);
}

check();
