const fs = require('fs');

const pathCaja = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/caja/page.tsx';
let c = fs.readFileSync(pathCaja, 'utf8');

// Patch en getMontoRecibo
const target1 = `      let targetInms = userInms.filter((inm: any) =>
        (inm.inmueble && (r.referencia || '').includes(inm.inmueble)) ||
        (inm.cod_cont && (r.referencia || '').includes(inm.cod_cont))
      );
      if (targetInms.length === 0) targetInms = userInms;`;

const repl1 = `      let targetInms = userInms.filter((inm: any) => {
        const inmName = (inm.inmueble || '').toLowerCase();
        const isGeneric = inmName.startsWith('inmueble') || inmName.startsWith('local');
        return !isGeneric && (
          (inm.inmueble && (r.referencia || '').includes(inm.inmueble)) ||
          (inm.cod_cont && (r.referencia || '').includes(inm.cod_cont))
        );
      });
      if (targetInms.length === 0) targetInms = userInms;`;

// Patch en originalMonto
const target2 = `      let targetInms = userInms.filter((inm: any) => (inm.inmueble && r.referencia.includes(inm.inmueble)) || (inm.cod_cont && r.referencia.includes(inm.cod_cont)));
      if (targetInms.length === 0) targetInms = userInms;`;

const repl2 = `      let targetInms = userInms.filter((inm: any) => {
        const inmName = (inm.inmueble || '').toLowerCase();
        const isGeneric = inmName.startsWith('inmueble') || inmName.startsWith('local');
        return !isGeneric && (
          (inm.inmueble && r.referencia.includes(inm.inmueble)) ||
          (inm.cod_cont && r.referencia.includes(inm.cod_cont))
        );
      });
      if (targetInms.length === 0) targetInms = userInms;`;

console.log('Includes target1:', c.includes(target1));
console.log('Includes target2:', c.includes(target2));

if (c.includes(target1)) c = c.replace(target1, repl1);
if (c.includes(target2)) c = c.replace(target2, repl2);

fs.writeFileSync(pathCaja, c, 'utf8');
console.log('Caja patched successfully!');
