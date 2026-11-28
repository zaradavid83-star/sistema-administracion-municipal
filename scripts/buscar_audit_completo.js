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
  console.log('--- REVISANDO AUDIT_LOGS CON COLUMNAS CORRECTAS ---');
  let page = 0;
  let allMatches = [];
  while (page < 10) {
    const { data: logs, error } = await supabase
      .from('audit_logs')
      .select('id, created_at, user_id, action, details')
      .range(page * 1000, (page + 1) * 1000 - 1)
      .order('created_at', { ascending: false });

    if (error || !logs || logs.length === 0) break;
    
    logs.forEach(l => {
      const s = `${l.action || ''} ${l.details || ''}`.toLowerCase();
      if (s.includes('nota') || s.includes('credito') || s.includes('saldo') || s.includes('revers') || s.includes('anula') || s.includes('favor')) {
        allMatches.push(l);
      }
    });
    if (logs.length < 1000) break;
    page++;
  }

  console.log('Total logs coincidentes:', allMatches.length);
  allMatches.forEach(m => {
    console.log(`[${m.created_at}] Usuario: ${m.user_id} | Acción: ${m.action} | Detalles: ${m.details}`);
  });
}

run();
