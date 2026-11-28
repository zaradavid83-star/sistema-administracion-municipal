const fs = require('fs');

// 1. contribuyentes/page.tsx
let content = fs.readFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', 'utf8');

// En la tabla principal (línea ~2570):
content = content.replace(
  'const hasDebt = debtAmountNum > 0.01;',
  `const hasPendingOrVerif = rowRecibos.some((r: any) => r.estado === 'Pendiente' || r.estado === 'Por Verificar' || r.estado === 'Abonado');
        const hasDebt = debtAmountNum > 0.01 || hasPendingOrVerif;`
);

content = content.replace(
  'title={`Deuda pendiente: Bs. ${debtAmount}`}',
  `title={debtAmountNum > 0.01 ? \`Deuda pendiente: Bs. \${debtAmount}\` : 'Pagos en verificación o recibos pendientes de conciliación'}`
);

// En el Modal de Contribuyente:
content = content.replace(
  'const isSolventeLive = viewFacturasDb.length === 0 || totalDeudaActual <= 0;',
  `const hasFacturasNoPagadas = viewFacturasDb.some((f: any) => f.estado === 'Pendiente' || f.estado === 'Por Verificar' || f.estado === 'Abonado');
                const isSolventeLive = !hasFacturasNoPagadas && totalDeudaActual <= 0;`
);

content = content.replace(
  'Posee <strong>{viewFacturasDb.length} recibo(s)</strong> pendientes por un total de <strong>Bs. {totalDeudaActual.toLocaleString(\'es-VE\', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>.',
  'Posee <strong>{viewFacturasDb.length} recibo(s)</strong> pendientes o en verificación por un total de <strong>Bs. {totalDeudaActual.toLocaleString(\'es-VE\', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>.'
);

content = content.replace(
  'if (deudas.length === 0) {',
  `const deudasNoLiquidadas = deudas.filter((f: any) => f.estado === 'Pendiente' || f.estado === 'Por Verificar' || f.estado === 'Abonado');
                    if (deudasNoLiquidadas.length === 0 && totalBs <= 0) {`
);

fs.writeFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', content, 'utf8');
console.log('src/app/(admin)/admin/contribuyentes/page.tsx OK');

// 2. certificados/page.tsx
let certContent = fs.readFileSync('src/app/(admin)/admin/certificados/page.tsx', 'utf8');
certContent = certContent.replace(
  ".filter((f: any) => f.estado === 'Pendiente');",
  ".filter((f: any) => f.estado === 'Pendiente' || f.estado === 'Por Verificar' || f.estado === 'Abonado');"
);
fs.writeFileSync('src/app/(admin)/admin/certificados/page.tsx', certContent, 'utf8');
console.log('src/app/(admin)/admin/certificados/page.tsx OK');

// 3. portal/solvencia/page.tsx
let portContent = fs.readFileSync('src/app/portal/(dashboard)/solvencia/page.tsx', 'utf8');
portContent = portContent.replace(
  "const pendientes = misFact.filter((f: any) => f.estado === 'Pendiente' || f.estado === 'Abonado');",
  "const pendientes = misFact.filter((f: any) => f.estado === 'Pendiente' || f.estado === 'Por Verificar' || f.estado === 'Abonado');"
);
fs.writeFileSync('src/app/portal/(dashboard)/solvencia/page.tsx', portContent, 'utf8');
console.log('src/app/portal/(dashboard)/solvencia/page.tsx OK');
