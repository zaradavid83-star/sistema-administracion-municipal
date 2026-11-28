const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', '(admin)', 'admin', 'contribuyentes', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Añadir función handleEliminarSaldoFavorContribuyente
const deleteFunction = `
  const handleEliminarSaldoFavorContribuyente = async (row: any) => {
    const saldoActual = parseFloat(row.SaldoFavor || '0') || 0;
    if (saldoActual <= 0) return alert("El contribuyente no posee saldo a favor.");

    const password = window.prompt(
      \`¿Estás seguro de ELIMINAR/ANULAR el Saldo a Favor de Bs. \${saldoActual.toLocaleString('es-VE', {minimumFractionDigits:2, maximumFractionDigits:2})} del contribuyente \${row.Contribuyente} (\${row.Identidad})?\\n\\nEsta acción pondrá su saldo a favor en Bs. 0,00.\\n\\nIngrese la contraseña maestra para confirmar:\`
    );
    if (password !== 'Omar..') {
      if (password !== null) alert("Contraseña incorrecta. Acción cancelada.");
      return;
    }

    try {
      // 1. Resetear saldo_favor_bs a 0 en la base de datos para los inmuebles de este contribuyente
      const { data: userInms } = await supabase
        .from('inmuebles')
        .select('id, saldo_favor_bs')
        .eq('identidad', row.Identidad);

      if (userInms && userInms.length > 0) {
        for (const inm of userInms) {
          await supabase.from('inmuebles').update({ saldo_favor_bs: 0 }).eq('id', inm.id);
        }
      }

      // 2. Anular notas de crédito vigentes
      await supabase
        .from('documentos')
        .update({ estado: 'Anulada' })
        .eq('identidad', row.Identidad)
        .eq('tipo', 'Nota de Credito')
        .eq('estado', 'Vigente');

      await addAuditLog('ELIMINAR_SALDO_FAVOR', \`Eliminó saldo a favor de Bs. \${saldoActual} para \${row.Identidad}\`);

      // 3. Actualizar estado local
      setViewData((prev: any) => prev ? { ...prev, SaldoFavor: 0 } : null);
      alert("Saldo a favor / Nota de crédito eliminado exitosamente.");
      if (typeof window !== 'undefined') window.location.reload();
    } catch (e: any) {
      alert("Error eliminando saldo a favor: " + e.message);
    }
  };
`;

if (!content.includes('handleEliminarSaldoFavorContribuyente')) {
  content = content.replace('const handleDeleteFactura = async (recibo: any) => {', `${deleteFunction}\n  const handleDeleteFactura = async (recibo: any) => {`);
}

// 2. Modificar la tarjeta de Saldo a Favor en el modal de detalles
const targetCard = `<div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 col-span-1">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1 block">Saldo a Favor</span>
                  <p className="text-lg font-black text-emerald-700">Bs. {viewData.SaldoFavor ? Number(viewData.SaldoFavor).toLocaleString('es-VE', {minimumFractionDigits:2, maximumFractionDigits:2}) : '0,00'}</p>
                </div>`;

const replacementCard = `<div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 col-span-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1 block">Saldo a Favor</span>
                    <p className="text-lg font-black text-emerald-700">Bs. {viewData.SaldoFavor ? Number(viewData.SaldoFavor).toLocaleString('es-VE', {minimumFractionDigits:2, maximumFractionDigits:2}) : '0,00'}</p>
                  </div>
                  {parseFloat(viewData.SaldoFavor || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => handleEliminarSaldoFavorContribuyente(viewData)}
                      className="mt-2 inline-flex items-center justify-center gap-1 text-[10px] font-bold text-red-600 bg-white hover:bg-red-50 border border-red-200 px-2 py-1 rounded shadow-xs transition-colors"
                      title="Eliminar Saldo a Favor / Nota de Crédito (Requiere Clave Omar..)"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                      Eliminar Saldo a Favor
                    </button>
                  )}
                </div>`;

content = content.replace(targetCard, replacementCard);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Parche de eliminación de saldo a favor aplicado a contribuyentes/page.tsx exitosamente!');

