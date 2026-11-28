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
  console.log('=== 1. J-506602253 ===');
  const { data: conts } = await supabase.from('contribuyentes').select('*').ilike('identidad', '%506602253%');
  console.log('Contribuyentes J-506602253:', conts);

  const { data: recs } = await supabase.from('recibos').select('*').or('referencia.ilike.%68962%,referencia.ilike.%000318%,identidad.ilike.%506602253%');
  console.log('Recibos:', recs);

  const { data: inms } = await supabase.from('inmuebles').select('*').ilike('identidad', '%506602253%');
  console.log('Inmuebles J-506602253:', inms);

  const { data: pags } = await supabase.from('pagos').select('*').or('identidad.ilike.%506602253%,rif_cedula.ilike.%506602253%');
  console.log('Pagos J-506602253:', pags);

  console.log('\n=== 2. CARACOLA N-14117 J-507529088 ===');
  const { data: caracolaCont } = await supabase.from('contribuyentes').select('*').ilike('identidad', '%507529088%');
  console.log('Caracola Contribuyente:', caracolaCont);
  const { data: caracolaInms } = await supabase.from('inmuebles').select('*').ilike('identidad', '%507529088%');
  console.log('Caracola Inmuebles count:', caracolaInms ? caracolaInms.length : 0);
  console.log('Caracola Inmuebles sample:', caracolaInms ? caracolaInms.slice(0, 3) : null);
  const { data: caracolaRecs } = await supabase.from('recibos').select('*').or('identidad.ilike.%507529088%,referencia.ilike.%14117%');
  console.log('Caracola Recibos:', caracolaRecs);

  console.log('\n=== 3. SEVERINO J-075843010 ===');
  const { data: sevCont } = await supabase.from('contribuyentes').select('*').ilike('identidad', '%075843010%');
  console.log('Severino Contribuyente:', sevCont);
  const { data: sevInms } = await supabase.from('inmuebles').select('*').ilike('identidad', '%075843010%');
  console.log('Severino Inmuebles count:', sevInms ? sevInms.length : 0);
  const { data: sevRecs } = await supabase.from('recibos').select('*').ilike('identidad', '%075843010%');
  console.log('Severino Recibos:', sevRecs);
}

check();
