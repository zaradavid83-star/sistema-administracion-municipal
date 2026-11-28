const fs = require('fs');

let caja = fs.readFileSync('src/app/(admin)/admin/caja/page.tsx', 'utf-8');
caja = caja.replace(
  'const isCondo = foundUser?.isCondominio || userInms.some((i: any) => (parseInt(i.cant_inmuebles) || 1) > 1);',
  'const isCondo = foundUser?.isCondominio || userInmsRec.some((i: any) => (parseInt(i.cant_inmuebles) || 1) > 1);'
);
fs.writeFileSync('src/app/(admin)/admin/caja/page.tsx', caja, 'utf-8');
console.log('caja userInmsRec corregido!');
