const fs = require('fs');

const pathContribuyentes = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/contribuyentes/page.tsx';
let c = fs.readFileSync(pathContribuyentes, 'utf8');

// Patch 1: En getMontoActual
const target1 = `                        const refClean = cleanCode(f.referencia);
                        const specificInms = userInms.filter((inm: any) => {
                          const inmClean = cleanCode(inm.inmueble || inm.Inmueble);
                          return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                        });
                        const targetInms = specificInms.length > 0 ? specificInms : userInms;`;

const repl1 = `                        const refClean = cleanCode(f.referencia);
                        const specificInms = userInms.filter((inm: any) => {
                          const inmClean = cleanCode(inm.inmueble || inm.Inmueble);
                          const isGenericInm = inmClean.startsWith('inmueble') || inmClean.startsWith('local');
                          return !isGenericInm && inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                        });
                        const targetInms = specificInms.length > 0 ? specificInms : userInms;`;

// Patch 2: En tasaPago
const target2 = `                      if (tasaPago && tasaPago > 0 && f.referencia?.startsWith('CM-')) {
                        const refClean = cleanCode(f.referencia);
                        const specificInms = userInms.filter((inm: any) => {
                          const inmClean = cleanCode(inm.inmueble || inm.Inmueble);
                          return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                        });
                        const targetInms = specificInms.length > 0 ? specificInms : userInms;`;

const repl2 = `                      if (tasaPago && tasaPago > 0 && f.referencia?.startsWith('CM-')) {
                        const refClean = cleanCode(f.referencia);
                        const specificInms = userInms.filter((inm: any) => {
                          const inmClean = cleanCode(inm.inmueble || inm.Inmueble);
                          const isGenericInm = inmClean.startsWith('inmueble') || inmClean.startsWith('local');
                          return !isGenericInm && inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                        });
                        const targetInms = specificInms.length > 0 ? specificInms : userInms;`;

// Patch 3: En Historial de Recibos
const target3 = `                               const specificInms = userInmsHist.filter((inm: any) => {
                                 const inmClean = cleanStr(inm.inmueble || (inm as any).Inmueble);
                                 return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                               });
                               const targetInms = specificInms.length > 0 ? specificInms : userInmsHist;`;

const repl3 = `                               const specificInms = userInmsHist.filter((inm: any) => {
                                 const inmClean = cleanStr(inm.inmueble || (inm as any).Inmueble);
                                 const isGenericInm = inmClean.startsWith('inmueble') || inmClean.startsWith('local');
                                 return !isGenericInm && inmClean && inmClean.length > 2 && refClean.includes(inmClean);
                               });
                               const targetInms = specificInms.length > 0 ? specificInms : userInmsHist;`;

console.log('Includes target1:', c.includes(target1));
console.log('Includes target2:', c.includes(target2));
console.log('Includes target3:', c.includes(target3));

if (c.includes(target1)) c = c.replace(target1, repl1);
if (c.includes(target2)) c = c.replace(target2, repl2);
if (c.includes(target3)) c = c.replace(target3, repl3);

fs.writeFileSync(pathContribuyentes, c, 'utf8');
console.log('Contribuyentes patched successfully!');
