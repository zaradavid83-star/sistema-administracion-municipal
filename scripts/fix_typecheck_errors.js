const fs = require('fs');

// 1. Fix src/app/(admin)/admin/contribuyentes/page.tsx
let cont = fs.readFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', 'utf-8');
const oldContDecl = `  const imprimirEstadoDeCuenta = async (formato: 'agrupado' | 'detallada' = tipoVistaDeuda) => {
    const cleanStr = (s: any) => String(s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

    // Ordenar deudas cronológicamente
    const deudas = [...viewFacturasDb].sort((a: any, b: any) => {
      const dA = new Date(a.emision || '1900-01-01').getTime();
      const dB = new Date(b.emision || '1900-01-01').getTime();
      return dA - dB;
    });

    const getMesTexto = (fecha: string) => {
      if (!fecha) return 'N/A';
      const parts = fecha.split('-');
      if (parts.length >= 2) {
        const meses = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
        return \`\${meses[parseInt(parts[1]) - 1]}-\${parts[0]}\`;
      }
      return fecha;
    };

    const inmsActivos = (inmueblesContribuyente.length > 0
      ? inmueblesContribuyente
      : [{ inmueble: 'Principal', tipo: 'Residencial', cant_inmuebles: 1, area: '' }]
    ).filter((i: any) => i.estado !== 'Eliminado');`;

const newContDecl = `  const imprimirEstadoDeCuenta = async (formato: 'agrupado' | 'detallada' = tipoVistaDeuda) => {
    if (!viewData) return;
    const cleanStr = (s: any) => String(s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

    const idLimpio = (viewData.Identidad || '').replace(/-/g, '').toUpperCase();
    const inmueblesContribuyente = (inmuebles || []).filter((i: any) => {
      const iid = (i.identidad || '').replace(/-/g, '').toUpperCase();
      return iid === idLimpio || iid === (viewData.Identidad || '').toUpperCase();
    });

    // Ordenar deudas cronológicamente
    const deudas = [...viewFacturasDb].sort((a: any, b: any) => {
      const dA = new Date(a.emision || '1900-01-01').getTime();
      const dB = new Date(b.emision || '1900-01-01').getTime();
      return dA - dB;
    });

    const getMesTexto = (fecha: string) => {
      if (!fecha) return 'N/A';
      const parts = fecha.split('-');
      if (parts.length >= 2) {
        const meses = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
        return \`\${meses[parseInt(parts[1]) - 1]}-\${parts[0]}\`;
      }
      return fecha;
    };

    const inmsActivos = (inmueblesContribuyente.length > 0
      ? inmueblesContribuyente
      : [{ inmueble: 'Principal', tipo: 'Residencial', cant_inmuebles: 1, area: '' }]
    ).filter((i: any) => i.estado !== 'Eliminado');`;

if (cont.includes(oldContDecl)) {
  cont = cont.replace(oldContDecl, newContDecl);
  fs.writeFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', cont, 'utf-8');
  console.log('contribuyentes corregido!');
} else {
  console.log('No se encontro oldContDecl exacto');
}

// 2. Fix src/app/(admin)/admin/caja/page.tsx
let caja = fs.readFileSync('src/app/(admin)/admin/caja/page.tsx', 'utf-8');
caja = caja.replace(/const isCondo = isCondominioFound;/g, 'const isCondo = foundUser?.isCondominio || userInms.some((i: any) => (parseInt(i.cant_inmuebles) || 1) > 1);');
fs.writeFileSync('src/app/(admin)/admin/caja/page.tsx', caja, 'utf-8');
console.log('caja corregido!');

// 3. Fix src/app/portal/(dashboard)/estado-cuenta/page.tsx
let port = fs.readFileSync('src/app/portal/(dashboard)/estado-cuenta/page.tsx', 'utf-8');
// facturasPendientes -> pendientes
port = port.replace(/facturasPendientes/g, 'pendientes');
// isCondominio -> misInmuebles.some((i: any) => (parseInt(i.cant_inmuebles) || 1) > 1)
port = port.replace(/isCondominio \?/g, 'misInmuebles.some((i: any) => (parseInt(i.cant_inmuebles) || 1) > 1) ?');
fs.writeFileSync('src/app/portal/(dashboard)/estado-cuenta/page.tsx', port, 'utf-8');
console.log('portal corregido!');
