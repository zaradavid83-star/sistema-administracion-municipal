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
  console.log('--- REASIGNANDO CONV-IMP-32674817 AL VERDADERO RIF J-299884901 Y ESTADO ANULADO/SOLVENTE ---');
  // Como Posada Turistica Tita ya liquido bajo el Decreto DEC-527605 el 15/10/2026 de forma Solvente, este CONV-IMP antiguo del 04/09 queda Anulado/Sustituido.
  const { data, error } = await supabase
    .from('convenios')
    .update({
      identidad: 'J-299884901',
      estado: 'Anulado'
    })
    .eq('id', 5);

  console.log('Resultado update convenio id 5:', data, error);

  // Verificar si quedó algún otro convenio para G-200099976
  const { data: convBDV } = await supabase.from('convenios').select('*').ilike('identidad', '%200099976%');
  console.log('Convenios restantes para Banco de Venezuela:', convBDV);
}

run();
