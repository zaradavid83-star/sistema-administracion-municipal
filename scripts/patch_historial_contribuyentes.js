const fs = require('fs');

let code = fs.readFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', 'utf-8');

const markerStart = 'const periodoLabel = getMesFull(d.emision);';
const markerEnd = 'if (d.estado === \'Pagado\') {';

const pStart = code.indexOf(markerStart);
const pEnd = code.indexOf(markerEnd);

if (pStart === -1 || pEnd === -1) {
  console.error('No se encontraron marcadores en historial:', { pStart, pEnd });
  process.exit(1);
}

const replacement = `const periodoLabel = getMesFull(d.emision);
                            let finalMonto = Number(parseFloat(String(d.monto || '0').replace(/[^\\d.]/g, '')));
                            if (d.estado !== 'Abonado' && d.referencia?.startsWith('CM-') && typeof tcmmv !== 'undefined' && tcmmv && tcmmv > 0) {
                               const cleanStr = (s: any) => String(s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
                               const refClean = cleanStr(d.referencia);
                               const userInmsHist = inmuebles.filter((i: any) =>
                                 (i.identidad || '').replace(/-/g,'').toUpperCase() === (viewData?.Identidad || '').replace(/-/g,'').toUpperCase() &&
                                 i.estado !== 'Eliminado'
                               );
                               const specificInms = userInmsHist.filter((inm: any) => {
                                 const inmClean = cleanStr(inm.inmueble || (inm as any).Inmueble);
                                 return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                               });
                               const targetInms = specificInms.length > 0 ? specificInms : userInmsHist;
                               if (targetInms.length > 0) {
                                 let sumMMV = 0;
                                 targetInms.forEach((inm: any) => {
                                   const cant = parseFloat(inm.cant_inmuebles || 1);
                                   const mmv = parseFloat(inm.mmv_mes || 0);
                                   if (mmv > 0) sumMMV += cant * mmv;
                                 });
                                 if (sumMMV > 0) finalMonto = parseFloat((sumMMV * tcmmv).toFixed(2));
                               }
                            }
                            `;

code = code.substring(0, pStart) + replacement + code.substring(pEnd);
fs.writeFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', code, 'utf-8');
console.log('Historial en contribuyentes actualizado con éxito!');
