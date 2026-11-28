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
  console.log('=== AUDITORIA INDIVIDUAL DE LOS CASOS > 10.000 Bs ===');
  const rifs = [
    { rif: 'J-301795806', nombre: 'Conjunto Residencial Coralitos V' },
    { rif: 'J-296892555', nombre: 'Conjunto Vacacional Gran Marina Tucacas' },
    { rif: 'J-401273033', nombre: 'Hotel Baywatch Morrocoy C.A.' },
    { rif: 'J-312768320', nombre: 'Catania Hipermercado C.A.' },
    { rif: 'V-173166539', nombre: 'Comercializadora Meilly' },
    { rif: 'J-293866359', nombre: 'Inversiones la Ardileña C.A.' },
    { rif: 'J-504530115', nombre: 'Carnes el Granjero 1 C.A.' },
    { rif: 'J-307235101', nombre: 'U.E. Col. Ntra Sra de Guadalupe' },
    { rif: 'J-303358640', nombre: 'Marina Cayo Mar, S.C.' },
    { rif: 'J-075303776', nombre: 'Marina Costa Azul, C.A.' },
    { rif: 'V-093384233', nombre: 'Gerardo Valdemar Garcia Aldana' },
    { rif: 'J-403983348', nombre: 'Operadora Tucacas Beach Hotel C.A.' },
    { rif: 'V-131162770', nombre: 'Miguel Angel Guevara Fernandez' }
  ];

  for (const c of rifs) {
    const { data: inm } = await supabase.from('inmuebles').select('id, saldo_favor_bs, mmv_mes, cant_inmuebles').eq('identidad', c.rif).single();
    const { data: pagos } = await supabase.from('pagos_reportados').select('id, monto, tipo, estado, detalles, created_at').eq('identidad', c.rif);
    const { data: facturas } = await supabase.from('facturas').select('id, numero_factura, periodo, monto, estado').eq('identidad', c.rif);

    const totalPagadoReal = (pagos || [])
      .filter(p => p.estado === 'Aprobado' && p.tipo !== 'Saldo a Favor')
      .reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);

    const totalFacturas = (facturas || []).reduce((sum, f) => sum + (parseFloat(f.monto) || 0), 0);

    console.log(`\n-------------------------------------------------------------`);
    console.log(`[${c.rif}] ${c.nombre}`);
    console.log(`Saldo actual en sistema: Bs. ${inm ? inm.saldo_favor_bs : 0}`);
    console.log(`Total pagos reales en bancos: Bs. ${totalPagadoReal.toFixed(2)} (${pagos ? pagos.length : 0} pagos)`);
    console.log(`Total facturas emitidas: Bs. ${totalFacturas.toFixed(2)} (${facturas ? facturas.length : 0} facturas)`);
    console.log(`Diferencia matemática pura (Pagos - Facturas): Bs. ${(totalPagadoReal - totalFacturas).toFixed(2)}`);
  }
}

run();
