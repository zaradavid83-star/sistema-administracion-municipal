const fs = require('fs');

// 1. Patch src/app/api/contribuyente/pago/route.ts
const pathApi = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/api/contribuyente/pago/route.ts';
let api = fs.readFileSync(pathApi, 'utf8').replace(/\r\n/g, '\n');

const targetApi = `    // Verificar duplicado si hay referencia (BLOQUEO ESTRICTO)
    if (referencia && referencia.trim()) {
      const refLimpia = referencia.trim();
      const { data: dupReportados } = await supabase
        .from('pagos_reportados')
        .select('id')
        .eq('referencia', refLimpia)
        .limit(1);
      if (dupReportados && dupReportados.length > 0) {
        return NextResponse.json({ error: \`⛔ BLOQUEO FINANCIERO: El número de referencia "\${refLimpia}" ya fue registrado previamente en un pago. No se permite reutilizar referencias.\` }, { status: 400 });
      }

      const { data: dupFacturas } = await supabase
        .from('facturas')
        .select('id')
        .eq('referencia_pago', refLimpia)
        .limit(1);
      if (dupFacturas && dupFacturas.length > 0) {
        return NextResponse.json({ error: \`⛔ BLOQUEO FINANCIERO: La referencia "\${refLimpia}" ya fue liquidada en una factura anterior.\` }, { status: 400 });
      }
    }`;

const replApi = `    // Verificar duplicado si hay referencia (BLOQUEO ESTRICTO excepto si el pago previo fue Rechazado o Anulado)
    if (referencia && referencia.trim()) {
      const refLimpia = referencia.trim();
      const { data: dupReportados } = await supabase
        .from('pagos_reportados')
        .select('id, estado')
        .eq('referencia', refLimpia)
        .not('estado', 'in', '("Rechazado","Anulado")')
        .limit(1);
      if (dupReportados && dupReportados.length > 0) {
        return NextResponse.json({ error: \`⛔ BLOQUEO FINANCIERO: El número de referencia "\${refLimpia}" ya fue registrado previamente en un pago activo o aprobado. No se permite reutilizar referencias activas.\` }, { status: 400 });
      }

      const { data: dupFacturas } = await supabase
        .from('facturas')
        .select('id, estado')
        .eq('referencia_pago', refLimpia)
        .eq('estado', 'Pagado')
        .limit(1);
      if (dupFacturas && dupFacturas.length > 0) {
        return NextResponse.json({ error: \`⛔ BLOQUEO FINANCIERO: La referencia "\${refLimpia}" ya fue liquidada en una factura pagada.\` }, { status: 400 });
      }
    }`;

console.log('Includes targetApi:', api.includes(targetApi));
if (api.includes(targetApi)) {
  api = api.replace(targetApi, replApi);
  fs.writeFileSync(pathApi, api, 'utf8');
  console.log('API patched successfully!');
}

// 2. Patch src/app/cobro-movil/page.tsx
const pathCobro = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/cobro-movil/page.tsx';
let cobro = fs.readFileSync(pathCobro, 'utf8').replace(/\r\n/g, '\n');

const targetCobro = `    // Verificar referencia duplicada (BLOQUEO ESTRICTO)
    const refTrim = referencia.trim();
    const { data: dupCheck } = await supabase
      .from('pagos_reportados')
      .select('id')
      .eq('referencia', refTrim)
      .limit(1);
    if (dupCheck && dupCheck.length > 0) {
      setPayError(\`⛔ BLOQUEO: El número de referencia "\${refTrim}" ya fue registrado previamente en el sistema.\`);
      setIsProcessing(false);
      return;
    }

    const { data: dupFact } = await supabase
      .from('facturas')
      .select('id')
      .eq('referencia_pago', refTrim)
      .limit(1);
    if (dupFact && dupFact.length > 0) {
      setPayError(\`⛔ BLOQUEO: La referencia "\${refTrim}" ya fue liquidada en una factura anterior.\`);
      setIsProcessing(false);
      return;
    }`;

const replCobro = `    // Verificar referencia duplicada (BLOQUEO ESTRICTO excepto si el pago previo fue Rechazado o Anulado)
    const refTrim = referencia.trim();
    const { data: dupCheck } = await supabase
      .from('pagos_reportados')
      .select('id, estado')
      .eq('referencia', refTrim)
      .not('estado', 'in', '("Rechazado","Anulado")')
      .limit(1);
    if (dupCheck && dupCheck.length > 0) {
      setPayError(\`⛔ BLOQUEO: El número de referencia "\${refTrim}" ya fue registrado previamente en un pago activo o aprobado.\`);
      setIsProcessing(false);
      return;
    }

    const { data: dupFact } = await supabase
      .from('facturas')
      .select('id, estado')
      .eq('referencia_pago', refTrim)
      .eq('estado', 'Pagado')
      .limit(1);
    if (dupFact && dupFact.length > 0) {
      setPayError(\`⛔ BLOQUEO: La referencia "\${refTrim}" ya fue liquidada en una factura pagada.\`);
      setIsProcessing(false);
      return;
    }`;

console.log('Includes targetCobro:', cobro.includes(targetCobro));
if (cobro.includes(targetCobro)) {
  cobro = cobro.replace(targetCobro, replCobro);
  fs.writeFileSync(pathCobro, cobro, 'utf8');
  console.log('Cobro-movil patched successfully!');
}
