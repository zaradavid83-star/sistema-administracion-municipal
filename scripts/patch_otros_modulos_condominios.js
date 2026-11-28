const fs = require('fs');

const pathEstadoCuenta = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/estado-cuenta/page.tsx';
let c = fs.readFileSync(pathEstadoCuenta, 'utf8');

c = c.replace(/\r\n/g, '\n');

const target1 = `                const match = f.referencia.match(/(I-\\d+|C-\\d+)/);
                if (match) {
                  const possibleInmId = match[0];
                  const specificInm = userInmsForAll.filter((inm: any) => inm.inmueble === possibleInmId || inm.cod_cont === possibleInmId || inm.Inmueble === possibleInmId);
                  if (specificInm.length > 0) {
                    matchedInmuebles = specificInm;
                    descripcionBase += \` (Local/Inmueble: \${possibleInmId})\`;
                  }
                }`;

const repl1 = `                const match = f.referencia.match(/(I-\\d+|C-\\d+)/);
                if (match) {
                  const possibleInmId = match[0];
                  const specificInm = userInmsForAll.filter((inm: any) => inm.inmueble === possibleInmId || inm.cod_cont === possibleInmId || inm.Inmueble === possibleInmId);
                  if (specificInm.length > 0) {
                    matchedInmuebles = specificInm;
                    descripcionBase += \` (Local/Inmueble: \${possibleInmId})\`;
                  }
                } else {
                  // Si no especifica un inmueble o local particular (ej. CM-N14117 de condominio completo), toma todos los inmuebles
                  matchedInmuebles = userInmsForAll;
                }`;

console.log('Includes target1 in estado-cuenta:', c.includes(target1));
if (c.includes(target1)) {
  c = c.replace(target1, repl1);
  fs.writeFileSync(pathEstadoCuenta, c, 'utf8');
  console.log('Estado-cuenta patched successfully!');
}

const pathPortal = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/portal/(dashboard)/estado-cuenta/page.tsx';
let p = fs.readFileSync(pathPortal, 'utf8');
p = p.replace(/\r\n/g, '\n');

const targetPortal = `      const matchedInmueble = misInmuebles.find((inm: any) => inm.inmueble && r.referencia.includes(inm.inmueble));`;
const replPortal = `      const matchedInmueble = misInmuebles.find((inm: any) => {
        const inmName = (inm.inmueble || '').toLowerCase();
        const isGeneric = inmName.startsWith('inmueble') || inmName.startsWith('local');
        return !isGeneric && inm.inmueble && r.referencia.includes(inm.inmueble);
      });`;

console.log('Includes targetPortal:', p.includes(targetPortal));
if (p.includes(targetPortal)) {
  p = p.replace(targetPortal, replPortal);
  fs.writeFileSync(pathPortal, p, 'utf8');
  console.log('Portal estado-cuenta patched successfully!');
}
