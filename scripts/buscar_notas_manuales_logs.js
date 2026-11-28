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
  console.log('--- REVISANDO TABLA DOCUMENTOS (TODOS LOS REGISTROS) ---');
  const { data: docs } = await supabase.from('documentos').select('*').order('created_at', { ascending: false });
  console.log('Total documentos:', docs ? docs.length : 0);
  if (docs) {
    docs.forEach(d => console.log('Doc:', d.id, d.identidad, d.contribuyente, d.tipo, d.estado, d.created_at, d.detalles));
  }

  console.log('\n--- REVISANDO AUDIT_LOGS PARA NOTA DE CREDITO O SALDO ---');
  const { data: logs } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200);
  console.log('Logs totales obtenidos:', logs ? logs.length : 0);
  if (logs) {
    const notasLogs = logs.filter(l => {
      const s = JSON.stringify(l).toLowerCase();
      return s.includes('nota') || s.includes('credito') || s.includes('saldo') || s.includes('revers');
    });
    console.log('Logs relacionados a notas/saldos/reversos:', notasLogs.length);
    notasLogs.forEach(l => console.log('Log:', l.id, l.usuario, l.accion, l.detalles, l.created_at));
  }
}

run();
