const fs = require('fs');
const files = [
  'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/contribuyentes/page.tsx',
  'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/caja/page.tsx',
  'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/estado-cuenta/page.tsx',
  'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/portal/(dashboard)/estado-cuenta/page.tsx',
  'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/lib/pdfGenerator.ts'
];

files.forEach(f => {
  if (fs.existsSync(f)) {
    const c = fs.readFileSync(f, 'utf-8');
    console.log('\n====================================');
    console.log('FILE:', f);
    console.log('====================================');
    c.split('\n').forEach((line, i) => {
      if (
        line.includes('targetInm') || 
        line.includes('matchedInm') || 
        line.includes('getFacturasParaInmueble') ||
        line.includes('calcMonto') ||
        line.includes('getMontoActual') ||
        line.includes('getReciboMonto') ||
        line.includes('cant_inmuebles') ||
        line.includes('mmv_mes') ||
        line.includes('imprimirEstadoDeCuenta')
      ) {
        console.log(`${i+1}: ${line.trim()}`);
      }
    });
  }
});
