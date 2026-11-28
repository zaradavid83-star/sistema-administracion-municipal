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

async function simulate() {
  const { data: inmsCaracola } = await supabase.from('inmuebles').select('*').ilike('identidad', '%507529088%');
  const { data: factCaracola } = await supabase.from('facturas').select('*').ilike('referencia', '%14117%');
  console.log('Facturas Caracola:', factCaracola.map(f => f.referencia));

  const totalInms = inmsCaracola.length;
  console.log('Total inms Caracola:', totalInms);

  const getFacturasParaInmueble = (inm, allDeudas) => {
    if (totalInms <= 1) return allDeudas;
    const inmCod = String(inm.inmueble || '').trim().toLowerCase();
    const contCod = String(inm.cod_cont || '').trim().toLowerCase();
    return allDeudas.filter(f => {
      const ref = String(f.referencia).toLowerCase();
      if (inmCod && (ref.includes(inmCod) || ref.replace(/\s+/g, '').includes(inmCod.replace(/\s+/g, '')))) return true;
      if (contCod && ref.includes(contCod)) return true;
      const match = ref.match(/(i-\d+|c-\d+|n-\d+|n\d+)/);
      if (match) return inmCod === match[0] || contCod === match[0];
      return false;
    });
  };

  inmsCaracola.forEach((inm, idx) => {
    const fMatched = getFacturasParaInmueble(inm, factCaracola);
    console.log('Inm ' + idx + ' (' + inm.inmueble + ', cod: ' + inm.cod_cont + '): matched ' + fMatched.length + ' facturas');
  });

  console.log('\n--- SEVERINO ---');
  const { data: inmsSev } = await supabase.from('inmuebles').select('*').ilike('identidad', '%075843010%');
  const { data: factSev } = await supabase.from('facturas').select('*').ilike('identidad', '%075843010%');
  console.log('Facturas Severino:', factSev.map(f => f.referencia));
  inmsSev.forEach((inm, idx) => {
    const fMatched = getFacturasParaInmueble(inm, factSev);
    console.log('Sev Inm ' + idx + ' (' + inm.inmueble + ', cod: ' + inm.cod_cont + '): matched ' + fMatched.length + ' facturas');
  });
}
simulate();
