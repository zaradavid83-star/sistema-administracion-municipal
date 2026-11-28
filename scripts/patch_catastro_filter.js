const fs = require('fs');

let c = fs.readFileSync('src/app/catastro/caja/page.tsx', 'utf8');

const targetFilter = "let filtrados = data || [];";
const replaceFilter = `// Regla de Oro: En Catastro NO deben salir condominios matrices (J-...), solo propietarios individuales o parcelas
      let filtrados = (data || []).filter(i => {
        const nom = (i.contribuyente || '').toUpperCase();
        const act = (i.actividad_principal || i.actividad || '').toUpperCase();
        const cls = (i.clasificacion || '').toUpperCase();
        const cant = parseInt(i.cant_inmuebles || '1', 10);

        if (nom.includes('CONDOMINIO') || nom.includes('CONJUNTO RESIDENCIAL') || nom.includes('RESIDENCIAS') || act.includes('CONDOMINIO') || act.includes('ÁREA COMÚN') || act.includes('AREA COMUN')) {
          return false;
        }
        if (cls.includes('TIPO C') && cant > 1) {
          return false;
        }
        return true;
      });`;

if (c.includes(targetFilter)) {
  c = c.replace(targetFilter, replaceFilter);
  fs.writeFileSync('src/app/catastro/caja/page.tsx', c);
  console.log('Catastro caja condo matrix filter applied successfully!');
} else {
  console.error('targetFilter not found');
}
