const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const envContent = fs.readFileSync('.env.local', 'utf8');
const env = {};
envContent.split(/\r?\n/).forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const k = parts[0].trim();
    const v = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
    env[k] = v;
  }
});
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function checkLoadPagos() {
  console.time('loadPagos-query');
  const { data, error } = await supabase
    .from('pagos_reportados')
    .select('id, identidad, monto, banco, referencia, tipo, estado, created_at, detalles')
    .not('estado','in','(Anulado,Reversado,Condonado)')
    .order('created_at', { ascending: false });
  console.timeEnd('loadPagos-query');
  console.log('Result:', data ? data.length : null, 'error:', error);
}
checkLoadPagos();
