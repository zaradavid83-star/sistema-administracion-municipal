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
  console.log('--- BUSCANDO TODAS LAS FACTURAS QUE EMPIEZAN POR CM-N-68962 O CM-I-000318 O SIMILAR ---');
  const { data: fList } = await supabase.from('facturas').select('*').or('referencia.ilike.%68962%,referencia.ilike.%000318%');
  console.log('Facturas encontradas:', fList);

  console.log('--- BUSCANDO CUALQUIER REGISTRO CON 507529088 O CARACOLA EN FACTURAS ---');
  const { data: fCaracola } = await supabase.from('facturas').select('*').or('identidad.ilike.%507529088%,contribuyente.ilike.%CARACOLA%,referencia.ilike.%14117%');
  console.log('Facturas Caracola:', fCaracola);

  console.log('--- BUSCANDO EN OTRAS TABLAS CARACOLA ---');
  const { data: censo } = await supabase.from('censo_inmuebles').select('*').or('identidad.ilike.%507529088%,nombre_comercial.ilike.%CARACOLA%,propietario.ilike.%CARACOLA%,numero_licencia.ilike.%14117%');
  console.log('Censo Caracola:', censo);

  const { data: padron } = await supabase.from('padron_contribuyentes').select('*').or('identidad.ilike.%507529088%,razon_social.ilike.%CARACOLA%,licencia.ilike.%14117%');
  console.log('Padron Caracola:', padron);
}

run();
