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
  const { data: inmsCaracola } = await supabase.from('inmuebles').select('*').ilike('identidad', '%507529088%');
  console.log('Caracola inms count:', inmsCaracola.length);
  console.log('Caracola inms:', inmsCaracola.map(i => ({ id: i.id, cod: i.cod_cont, inm: i.inmueble, mmv: i.mmv_mes, cant: i.cant_inmuebles })));

  const { data: inmsSev } = await supabase.from('inmuebles').select('*').ilike('identidad', '%075843010%');
  console.log('Severino inms count:', inmsSev.length);
  console.log('Severino inms:', inmsSev.map(i => ({ id: i.id, cod: i.cod_cont, inm: i.inmueble, mmv: i.mmv_mes, cant: i.cant_inmuebles })));
}
check();
