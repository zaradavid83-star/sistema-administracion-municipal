const fs = require('fs');

const pathCaja = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/caja/page.tsx';
let c = fs.readFileSync(pathCaja, 'utf8').replace(/\r\n/g, '\n');

// 1. Transferencias múltiples loop
const t1 = `          const { data: dupCheck } = await supabase
            .from('pagos_reportados')
            .select('id')
            .eq('referencia', t.referencia.trim())
            .limit(1);`;
const r1 = `          const { data: dupCheck } = await supabase
            .from('pagos_reportados')
            .select('id, estado')
            .eq('referencia', t.referencia.trim())
            .not('estado', 'in', '("Rechazado","Anulado")')
            .limit(1);`;

// 2. Transferencia individual
const t2 = `        // Verificar referencia duplicada
        const { data: dupCheck } = await supabase
          .from('pagos_reportados')
          .select('id')
          .eq('referencia', referencia)
          .limit(1);`;
const r2 = `        // Verificar referencia duplicada (excluye pagos Rechazados o Anulados)
        const { data: dupCheck } = await supabase
          .from('pagos_reportados')
          .select('id, estado')
          .eq('referencia', referencia)
          .not('estado', 'in', '("Rechazado","Anulado")')
          .limit(1);`;

// 3. Debito / Punto de Venta
const t3 = `      // Verificar referencia duplicada (BLOQUEO ESTRICTO)
      const refDebTrim = referenciaDebito.trim();
      const { data: dupCheck } = await supabase
        .from('pagos_reportados')
        .select('id')
        .eq('referencia', refDebTrim)
        .limit(1);`;
const r3 = `      // Verificar referencia duplicada (BLOQUEO ESTRICTO excepto si fue Rechazado o Anulado)
      const refDebTrim = referenciaDebito.trim();
      const { data: dupCheck } = await supabase
        .from('pagos_reportados')
        .select('id, estado')
        .eq('referencia', refDebTrim)
        .not('estado', 'in', '("Rechazado","Anulado")')
        .limit(1);`;

// 4. Dup check en facturas para Debito
const t4 = `      const { data: dupFacturas } = await supabase
        .from('facturas')
        .select('id')
        .eq('referencia_pago', refDebTrim)
        .limit(1);`;
const r4 = `      const { data: dupFacturas } = await supabase
        .from('facturas')
        .select('id, estado')
        .eq('referencia_pago', refDebTrim)
        .eq('estado', 'Pagado')
        .limit(1);`;

// 5. Advertencias en tiempo real (onChange de transferenciasMultiples)
const t5 = `const { data } = await supabase.from('pagos_reportados').select('id').eq('referencia', val).limit(1);`;
const r5 = `const { data } = await supabase.from('pagos_reportados').select('id, estado').eq('referencia', val).not('estado', 'in', '("Rechazado","Anulado")').limit(1);`;

console.log('Includes t1:', c.includes(t1));
console.log('Includes t2:', c.includes(t2));
console.log('Includes t3:', c.includes(t3));
console.log('Includes t4:', c.includes(t4));
console.log('Includes t5:', c.includes(t5));

if (c.includes(t1)) c = c.replace(t1, r1);
if (c.includes(t2)) c = c.replace(t2, r2);
if (c.includes(t3)) c = c.replace(t3, r3);
if (c.includes(t4)) c = c.replace(t4, r4);
// t5 aparece en dos lugares (onChange transferencia individual y múltiple)
while (c.includes(t5)) {
  c = c.replace(t5, r5);
}

fs.writeFileSync(pathCaja, c, 'utf8');
console.log('Caja page updated successfully!');

// 6. Conciliacion: filtrar en pagosCoincidentes solo los que NO sean Rechazados o Anulados
const pathConc = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/caja/conciliacion/page.tsx';
let conc = fs.readFileSync(pathConc, 'utf8').replace(/\r\n/g, '\n');

const tConc = `        const { data: dups } = await supabase
          .from('pagos_reportados')
          .select('id, referencia, identidad, monto, estado, created_at, banco, tipo')
          .eq('referencia', refVerif)
          .neq('id', pago.id);`;

const rConc = `        const { data: dups } = await supabase
          .from('pagos_reportados')
          .select('id, referencia, identidad, monto, estado, created_at, banco, tipo')
          .eq('referencia', refVerif)
          .neq('id', pago.id)
          .not('estado', 'in', '("Rechazado","Anulado")');`;

console.log('Includes tConc:', conc.includes(tConc));
if (conc.includes(tConc)) {
  conc = conc.replace(tConc, rConc);
  fs.writeFileSync(pathConc, conc, 'utf8');
  console.log('Conciliacion updated successfully!');
}
