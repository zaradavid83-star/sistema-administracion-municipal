const fs = require('fs');

let rawCode = fs.readFileSync('src/app/(admin)/admin/caja/page.tsx', 'utf-8');
const isCRLF = rawCode.includes('\r\n');
let code = rawCode.replace(/\r\n/g, '\n');

// 1. Modificar etiqueta del inmueble en caja (alrededor de la línea 2276)
const oldLabelMarker = `                              const matchedInm = userInms.find((i: any) => i.inmueble && r.referencia.includes(i.inmueble));
                              if (!matchedInm) return null;
                              const desc = [matchedInm.tipo, matchedInm.actividad_principal].filter(Boolean).join(' · ') || matchedInm.clasificacion || '';
                              return <p className="text-[10px] text-emerald-700 font-semibold mt-0.5 truncate max-w-[220px]">{matchedInm.inmueble}{desc ? \` · \${desc}\` : ''}</p>;`;

const newLabelMarker = `                              const cleanStr = (s: any) => String(s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
                              const refClean = cleanStr(r.referencia);
                              const matchedInm = userInms.find((i: any) => {
                                const inmClean = cleanStr(i.inmueble || i.Inmueble);
                                return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                              });
                              if (!matchedInm) {
                                if (userInms.length > 1) {
                                  const isCondo = isCondominioFound;
                                  return <p className="text-[10px] text-emerald-700 font-semibold mt-0.5 truncate max-w-[220px]">Consolidado ({userInms.length} {isCondo ? 'Apartamentos' : 'Locales'})</p>;
                                }
                                return null;
                              }
                              const desc = [matchedInm.tipo, matchedInm.actividad_principal].filter(Boolean).join(' · ') || matchedInm.clasificacion || '';
                              return <p className="text-[10px] text-emerald-700 font-semibold mt-0.5 truncate max-w-[220px]">{matchedInm.inmueble}{desc ? \` · \${desc}\` : ''}</p>;`;

if (code.includes(oldLabelMarker)) {
  code = code.replace(oldLabelMarker, newLabelMarker);
  console.log('Etiqueta en caja actualizada');
} else {
  console.log('No se encontro oldLabelMarker exacto en caja');
}

// 2. Modificar facturasPorInmueble en caja (alrededor de la línea 1380)
const oldGroupMarker = `            // Agrupar facturas seleccionadas por inmueble
            const facturasPorInmueble: Record<string, { inm: any; refs: string[] }> = {};
            selectedRecibos.forEach((ref: string) => {
              // Extraer código de inmueble de la referencia CM-I-000080-09-2026
              const matchedInm = userInmsRec.find((i: any) => i.inmueble && ref.includes(i.inmueble));
              const inmKey = matchedInm?.inmueble || '__general__';
              if (!facturasPorInmueble[inmKey]) {
                facturasPorInmueble[inmKey] = { inm: matchedInm || primerInm, refs: [] };
              }
              facturasPorInmueble[inmKey].refs.push(ref);
            });`;

const newGroupMarker = `            // Agrupar facturas seleccionadas por inmueble
            const facturasPorInmueble: Record<string, { inm: any; refs: string[] }> = {};
            const cleanStrBox = (s: any) => String(s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
            selectedRecibos.forEach((ref: string) => {
              const refClean = cleanStrBox(ref);
              const matchedInm = userInmsRec.find((i: any) => {
                const inmClean = cleanStrBox(i.inmueble || i.Inmueble);
                return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
              });
              let finalInm = matchedInm;
              let inmKey = matchedInm?.inmueble || '__general__';
              if (!matchedInm && userInmsRec.length > 1) {
                // Factura global consolidada
                const isCondo = isCondominioFound;
                finalInm = {
                  ...primerInm,
                  inmueble: primerInm.cod_cont || foundUser.Identidad,
                  tipo: isCondo ? \`Condominio Residencial (\${userInmsRec.length} Apartamentos)\` : \`Complejo Comercial (\${userInmsRec.length} Locales)\`,
                  clasificacion: isCondo ? 'Condominio' : 'Comercial'
                };
                inmKey = '__consolidado__';
              } else if (!finalInm) {
                finalInm = primerInm;
              }
              if (!facturasPorInmueble[inmKey]) {
                facturasPorInmueble[inmKey] = { inm: finalInm, refs: [] };
              }
              facturasPorInmueble[inmKey].refs.push(ref);
            });`;

if (code.includes(oldGroupMarker)) {
  code = code.replace(oldGroupMarker, newGroupMarker);
  console.log('Agrupación en caja actualizada');
} else {
  console.log('No se encontro oldGroupMarker exacto en caja');
}

if (isCRLF) code = code.replace(/\n/g, '\r\n');
fs.writeFileSync('src/app/(admin)/admin/caja/page.tsx', code, 'utf-8');
console.log('src/app/(admin)/admin/caja/page.tsx completado!');
