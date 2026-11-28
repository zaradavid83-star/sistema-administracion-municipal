const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    env[parts[0].trim()] = parts.slice(1).join('=').trim().replace(/['"]/g, '');
  }
});
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  const { count: cAudit, error: e1 } = await supabase.from('auditoria').select('*', { count: 'exact', head: true });
  console.log('Total auditoria rows:', cAudit, e1);
  const { count: cLogs, error: e2 } = await supabase.from('audit_logs').select('*', { count: 'exact', head: true });
  console.log('Total audit_logs rows:', cLogs, e2);

  // Ver si audit_logs tiene filas ordenadas por id desc
  const { data: lastAuditLogs } = await supabase.from('audit_logs').select('*').order('id', { ascending: false }).limit(10);
  console.log('Last audit_logs:', lastAuditLogs);
}
run();
