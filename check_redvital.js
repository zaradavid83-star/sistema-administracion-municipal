const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('c:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  const k = parts[0];
  const v = parts.slice(1).join('=');
  if (k && v) env[k.trim()] = v.trim().replace(/^['"]|['"]$/g, '');
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function check() {
  console.log('--- TABLAS RELACIONADAS CON FACTURAS SENIAT ---');
  // Let's check facturas table
  const { data: facturasSeniat, error: fErr } = await supabase.from('facturas_seniat').select('*').ilike('rif', '%500328800%');
  if (fErr) console.log('Error facturas_seniat:', fErr.message);
  else {
    console.log('Facturas Seniat found:', facturasSeniat?.length);
    facturasSeniat?.forEach(f => {
      console.log('--- FACTURA SENIAT ---');
      console.log('id:', f.id, 'control:', f.numero_control, 'monto_total:', f.monto_total, 'subtotal:', f.subtotal, 'iva:', f.iva);
      console.log('detalles/items:', JSON.stringify(f.detalles || f.items || f.concepto || f.conceptos || f, null, 2));
    });
  }

  // Check pagos_reportados
  const { data: pagos } = await supabase.from('pagos_reportados').select('*').ilike('identidad', '%500328800%');
  console.log('--- PAGOS REPORTADOS ---', pagos?.length);
  pagos?.forEach(p => console.log('pago:', p.id, p.monto, p.banco, p.referencia, p.detalles, p.observacion));

  // Check recibos
  const { data: recs } = await supabase.from('recibos').select('*').ilike('identidad', '%500328800%');
  console.log('--- RECIBOS ---', recs?.length);
  recs?.forEach(r => console.log('recibo:', r.id, r.numero_recibo, r.monto, r.estado, r.referencia, r.concepto));
}

check();
