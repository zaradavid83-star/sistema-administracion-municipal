const fs = require('fs');

let code = fs.readFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', 'utf-8');

// 1. Modificar getMontoActual (alrededor de la línea 2768)
const markerStart = 'const getMontoActual = (f: any): number => {';
const markerEnd = 'const totalBs = deudas.reduce((acc: number, f: any) => acc + getMontoActual(f), 0);';

const pStart = code.indexOf(markerStart);
const pEnd = code.indexOf(markerEnd);

if (pStart === -1 || pEnd === -1) {
  console.error('No se encontraron los marcadores de getMontoActual:', { pStart, pEnd });
  process.exit(1);
}

const replacement = `const cleanCode = (s: any) => String(s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

                    const getMontoActual = (f: any): number => {
                      if (f.estado === 'Abonado') return parseFloat(String(f.monto || '0').replace(/[^\\d.]/g, '')) || 0;
                      let base = parseFloat(String(f.monto || '0').replace(/[^\\d.]/g, '')) || 0;
                      const ajuste = facturasAjustes[f.referencia];
                      if (ajuste) {
                        if (ajuste.mmv_mes && ajuste.mmv_mes > 0 && tcmmv > 0) {
                          base = parseFloat((ajuste.mmv_mes * tcmmv).toFixed(2));
                        } else if (ajuste.monto) {
                          base = parseFloat(ajuste.monto);
                        }
                      } else if (f.referencia?.startsWith('CM-')) {
                        const refClean = cleanCode(f.referencia);
                        const specificInms = userInms.filter((inm: any) => {
                          const inmClean = cleanCode(inm.inmueble || inm.Inmueble);
                          return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                        });
                        const targetInms = specificInms.length > 0 ? specificInms : userInms;

                        if (targetInms.length > 0 && tcmmv > 0) {
                          let sumMMV = 0;
                          targetInms.forEach((inm: any) => {
                            const cant = parseFloat(inm.cant_inmuebles || 1);
                            const mmv = parseFloat(inm.mmv_mes || 0);
                            if (mmv > 0) sumMMV += cant * mmv;
                          });
                          if (sumMMV > 0) base = parseFloat((sumMMV * tcmmv).toFixed(2));
                        }
                      }
                      
                      let montoPendiente = 0;
                      let tasaPago = null;
                      viewPagos.filter((p: any) => p.estado === 'Por Verificar').forEach((p: any) => {
                        let det: any = {};
                        try { det = typeof p.detalles === 'string' ? JSON.parse(p.detalles) : (p.detalles || {}); } catch(e){}
                        const refs: string[] = det.recibos || [];
                        if (refs.includes(f.referencia)) {
                          const montoPago = parseFloat(String(p.monto || '0').replace(/[^\\d.]/g, '')) || 0;
                          if (refs.length > 0) montoPendiente += (montoPago / refs.length);
                          if (det.tasa_bcv) tasaPago = parseFloat(det.tasa_bcv);
                        }
                      });

                      if (tasaPago && tasaPago > 0 && f.referencia?.startsWith('CM-')) {
                        const refClean = cleanCode(f.referencia);
                        const specificInms = userInms.filter((inm: any) => {
                          const inmClean = cleanCode(inm.inmueble || inm.Inmueble);
                          return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                        });
                        const targetInms = specificInms.length > 0 ? specificInms : userInms;

                        if (targetInms.length > 0) {
                          let sumMMV = 0;
                          targetInms.forEach((inm: any) => {
                            const cant = parseFloat(inm.cant_inmuebles || 1);
                            const mmv = parseFloat(inm.mmv_mes || 0);
                            if (mmv > 0) sumMMV += cant * mmv;
                          });
                          if (sumMMV > 0) base = parseFloat((sumMMV * tasaPago).toFixed(2));
                        }
                      }

                      return Math.max(0, base - montoPendiente);
                    };

                    `;

code = code.substring(0, pStart) + replacement + code.substring(pEnd);
fs.writeFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', code, 'utf-8');
console.log('getMontoActual actualizado con éxito!');
