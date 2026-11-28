const fs = require('fs');

let rawCode = fs.readFileSync('src/store/AppContext.tsx', 'utf-8');
const isCRLF = rawCode.includes('\r\n');
let code = rawCode.replace(/\r\n/g, '\n');

const oldLogic = `            // Mantener el estado más severo si hay múltiples (Eliminado > Inactivo > Activo)
            if (row.estado === 'Eliminado' || (row.estado === 'Inactivo' && existing.Estado !== 'Eliminado')) {
              existing.Estado = row.estado;
            }`;

const newLogic = `            // Si tiene al menos un inmueble Activo, el contribuyente debe permanecer Activo
            if (existing.Estado === 'Eliminado' && (row.estado === 'Activo' || !row.estado)) {
              existing.Estado = 'Activo';
            } else if (existing.Estado !== 'Activo' && row.estado === 'Activo') {
              existing.Estado = 'Activo';
            }`;

if (code.includes(oldLogic)) {
  code = code.replace(oldLogic, newLogic);
  if (isCRLF) code = code.replace(/\n/g, '\r\n');
  fs.writeFileSync('src/store/AppContext.tsx', code, 'utf-8');
  console.log('AppContext actualizado con éxito!');
} else {
  console.log('No se encontró oldLogic en AppContext');
}
