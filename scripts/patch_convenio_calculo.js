const fs = require('fs');

let code = fs.readFileSync('src/app/(admin)/admin/convenios-pago/page.tsx', 'utf8');

// Modificar handleSearch
const oldHandleSearch = `  const handleSearch = () => {
    const userInmuebles = inmuebles.filter(i => i.identidad === searchDoc || i.cod_cont === searchDoc);
    
    // Also find pending recibos
    const cleanSearchDoc = searchDoc.replace(/-/g, '').toUpperCase();
    const userFacturas = (recibos || []).filter(f => {
      const idCleanFactura = (f.identidad || '').replace(/-/g, '').toUpperCase();
      const belongsToUser = idCleanFactura === cleanSearchDoc || (userInmuebles.length > 0 && f.contribuyente === userInmuebles[0].contribuyente);
      return belongsToUser && f.estado === 'Pendiente';
    });

    if (userInmuebles.length > 0 || userFacturas.length > 0) {
      const identidad = userInmuebles.length > 0 ? userInmuebles[0].identidad : userFacturas[0].identidad;
      const contribuyente = userInmuebles.length > 0 ? userInmuebles[0].contribuyente : userFacturas[0].contribuyente;
      
      const totalMMV = userInmuebles.reduce((acc, curr) => acc + (parseFloat(curr.deuda_mmv) || parseFloat(curr.DeudaMMV) || 0), 0);
      const totalCongelada = userInmuebles.reduce((acc, curr) => acc + (parseFloat(curr.deuda_congelada_bs) || parseFloat(curr.DeudaCongelada) || 0), 0);
      const totalFacturasBs = userFacturas.reduce((acc, curr) => acc + (parseFloat(curr.monto) || 0), 0);

      setFoundUser({
        identidad,
        contribuyente,
        inmuebles: userInmuebles,
        recibos: userFacturas,
        totalMMV,
        totalCongelada,
        totalFacturasBs,
        montoACongelar: ((totalMMV * tcmmv) + totalCongelada + totalFacturasBs).toFixed(2)
      });
    } else {
      setFoundUser(null);
      alert('Contribuyente no encontrado o no tiene deuda pendiente.');
    }
  };`;

const newHandleSearch = `  const handleSearch = () => {
    const cleanSearchDoc = searchDoc.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const userInmuebles = inmuebles.filter(i => {
      const idClean = (i.identidad || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      const codClean = (i.cod_cont || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      const nomClean = (i.contribuyente || '').toUpperCase();
      return idClean === cleanSearchDoc || codClean === cleanSearchDoc || (cleanSearchDoc.length > 3 && nomClean.includes(searchDoc.toUpperCase()));
    });
    
    // Also find pending recibos
    const userFacturas = (recibos || []).filter(f => {
      const idCleanFactura = (f.identidad || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      const belongsToUser = idCleanFactura === cleanSearchDoc || (userInmuebles.length > 0 && f.contribuyente === userInmuebles[0].contribuyente);
      return belongsToUser && f.estado === 'Pendiente';
    });

    if (userInmuebles.length > 0 || userFacturas.length > 0) {
      const identidad = userInmuebles.length > 0 ? userInmuebles[0].identidad : userFacturas[0].identidad;
      const contribuyente = userInmuebles.length > 0 ? userInmuebles[0].contribuyente : userFacturas[0].contribuyente;
      
      const totalMMV = userInmuebles.reduce((acc, curr) => acc + (parseFloat(curr.deuda_mmv) || parseFloat(curr.DeudaMMV) || 0), 0);
      const totalCongelada = userInmuebles.reduce((acc, curr) => acc + (parseFloat(curr.deuda_congelada_bs) || parseFloat(curr.DeudaCongelada) || 0), 0);
      const totalFacturasBs = userFacturas.reduce((acc, curr) => acc + (parseFloat(curr.monto) || 0), 0);

      // Si el contribuyente ya tiene facturas emitidas en el sistema, la deuda real son sus facturas (+ deudas congeladas previas si las hay).
      // Si no tiene facturas emitidas, se calcula por totalMMV * tcmmv. No se suman ambas para evitar duplicidad.
      let montoReal = 0;
      if (totalFacturasBs > 0) {
        montoReal = totalFacturasBs + totalCongelada;
      } else {
        montoReal = (totalMMV * tcmmv) + totalCongelada;
      }

      setFoundUser({
        identidad,
        contribuyente,
        inmuebles: userInmuebles,
        recibos: userFacturas,
        totalMMV,
        totalCongelada,
        totalFacturasBs,
        montoACongelar: montoReal.toFixed(2)
      });
    } else {
      setFoundUser(null);
      alert('Contribuyente no encontrado o no tiene deuda pendiente.');
    }
  };`;

if (!code.includes(oldHandleSearch)) {
  console.error('No se encontro oldHandleSearch exacto');
  process.exit(1);
}

code = code.replace(oldHandleSearch, newHandleSearch);

// También actualizar la tarjeta resumen azul en el modal para que muestre claramente el desglose
const oldCard = `<div className="pt-2 mt-2 border-t border-blue-200/50">
                    <p className="text-xs text-slate-500 mb-1">Tasa BCV (TCMMV) Actual: <span className="font-semibold text-slate-700">{tcmmv} Bs</span></p>
                    <p className="flex justify-between items-center text-red-600 font-medium">
                      <span>Deuda Fluctuante a Congelar (MMV):</span>
                      <span>{foundUser.totalMMV} MMV</span>
                    </p>
                    <p className="flex justify-between items-center text-slate-600 font-medium mt-1">
                      <span>Deuda por Recibos (Recibos):</span>
                      <span>{foundUser.totalFacturasBs?.toFixed(2)} Bs</span>
                    </p>
                    <p className="flex justify-between items-center text-emerald-700 font-bold text-lg mt-1 pt-1 border-t border-blue-200/50">
                      <span>Monto Final de la Deuda (Bs):</span>
                      <span>{foundUser.montoACongelar} Bs</span>
                    </p>
                  </div>`;

const newCard = `<div className="pt-2 mt-2 border-t border-blue-200/50">
                    <p className="text-xs text-slate-500 mb-1">Tasa BCV (TCMMV) Actual: <span className="font-semibold text-slate-700">{tcmmv} Bs</span></p>
                    {foundUser.totalFacturasBs > 0 ? (
                      <p className="flex justify-between items-center text-slate-700 font-medium mt-1">
                        <span>Total Recibos Pendientes ({foundUser.recibos?.length || 0}):</span>
                        <span>{foundUser.totalFacturasBs?.toFixed(2)} Bs</span>
                      </p>
                    ) : (
                      <p className="flex justify-between items-center text-red-600 font-medium">
                        <span>Deuda Censo Inicial ({foundUser.totalMMV} MMV × {tcmmv} Bs):</span>
                        <span>{((foundUser.totalMMV || 0) * tcmmv).toFixed(2)} Bs</span>
                      </p>
                    )}
                    {foundUser.totalCongelada > 0 && (
                      <p className="flex justify-between items-center text-amber-700 font-medium mt-1">
                        <span>Deuda Congelada Previa:</span>
                        <span>{foundUser.totalCongelada?.toFixed(2)} Bs</span>
                      </p>
                    )}
                    <p className="flex justify-between items-center text-emerald-700 font-bold text-lg mt-1 pt-1 border-t border-blue-200/50">
                      <span>Monto Total a Refinanciar:</span>
                      <span>{foundUser.montoACongelar} Bs</span>
                    </p>
                  </div>`;

if (!code.includes(oldCard)) {
  console.error('No se encontro oldCard');
  process.exit(1);
}

code = code.replace(oldCard, newCard);

fs.writeFileSync('src/app/(admin)/admin/convenios-pago/page.tsx', code, 'utf8');
console.log('src/app/(admin)/admin/convenios-pago/page.tsx modificado con éxito!');
