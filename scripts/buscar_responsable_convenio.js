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
  console.log('--- BUSCANDO EN AUDIT_LOGS POR EL CONVENIO CONV-IMP-32674817 O 32674817 ---');
  const { data: logs1 } = await supabase.from('audit_logs').select('*').or('details.ilike.%32674817%,details.ilike.%200099976%,details.ilike.%Posada Turistica Tita%');
  console.log('Logs encontrados:', logs1);

  console.log('--- BUSCANDO LOGS DEL 06 DE SEPTIEMBRE DE 2026 (FECHA DE CREACION DEL CONVENIO) ---');
  const { data: logsDate } = await supabase.from('audit_logs')
    .select('*')
    .gte('created_at', '2026-09-06T00:00:00Z')
    .lte('created_at', '2026-09-07T00:00:00Z');
  console.log('Logs del 06/09/2026:', logsDate);

  console.log('--- REVISANDO ESTRUCTURA DE LA TABLA CONVENIOS (CAMPOS DE USUARIO O CREADOR) ---');
  const { data: convSample } = await supabase.from('convenios').select('*').limit(1);
  console.log('Columnas de convenios:', Object.keys(convSample[0] || {}));

  console.log('--- BUSCANDO OTROS CONV-IMP CREADOS EN ESE MISMO SEGUNDO ---');
  const { data: convBatch } = await supabase.from('convenios')
    .select('id, numero, contribuyente, identidad, monto_total, created_at')
    .ilike('numero', 'CONV-IMP-%');
  console.table(convBatch);
}

run();
