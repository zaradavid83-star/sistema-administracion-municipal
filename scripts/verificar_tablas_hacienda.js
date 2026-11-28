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
  const { data: catastroData, error: e1 } = await supabase.from('hacienda_catastro').select('*').limit(1);
  console.log('hacienda_catastro exists:', !e1, e1 ? e1.message : 'OK');

  const { data: empData, error: e2 } = await supabase.from('hacienda_empresas').select('*').limit(1);
  console.log('hacienda_empresas exists:', !e2, e2 ? e2.message : 'OK');

  const { data: declData, error: e3 } = await supabase.from('hacienda_declaraciones').select('*').limit(1);
  console.log('hacienda_declaraciones exists:', !e3, e3 ? e3.message : 'OK');

  const { data: solData, error: e4 } = await supabase.from('inmuebles').select('id, solvencia_hacienda, solvencia_catastro, solvencia_aseo').limit(1);
  console.log('inmuebles solvencia columns:', !e4, e4 ? e4.message : 'OK');
}

run();
