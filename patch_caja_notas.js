const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', '(admin)', 'admin', 'caja', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Añadir Trash2 a los imports de lucide-react si no está
if (!content.includes('Trash2')) {
  content = content.replace(
    "import { TreePine, Search, CreditCard, Landmark, CheckCircle, XCircle, FileText, Handshake, Calendar as CalendarIcon, Wrench, ShieldCheck, ClipboardCheck, FlaskConical, Printer, X, RefreshCw } from 'lucide-react';",
    "import { TreePine, Search, CreditCard, Landmark, CheckCircle, XCircle, FileText, Handshake, Calendar as CalendarIcon, Wrench, ShieldCheck, ClipboardCheck, FlaskConical, Printer, X, RefreshCw, Trash2 } from 'lucide-react';"
  );
}

// 2. Función handleDeleteNotaCredito y handleEliminarSaldoFavor
const deleteFunctions = `
  const handleDeleteNotaCredito = async (nota: any) => {
    let montoNum = 0;
    try {
      const details = typeof nota.detalles === 'string' ? JSON.parse(nota.detalles) : (nota.detalles || {});
      montoNum = parseFloat(details.monto || '0') || 0;
    } catch(e){}
    if (montoNum === 0 && nota.documento) {
      const match = String(nota.documento).match(/Bs\\.?\\s*([\\d.,]+)/i);
      if (match) {
        montoNum = parseFloat(match[1].replace(/\\./g, '').replace(',', '.')) || 0;
      }
    }

    const password = window.prompt(
      \`¿Estás seguro de eliminar la Nota de Crédito \${nota.documento || ('#' + nota.id)} por Bs. \${montoNum > 0 ? formatBs(montoNum) : '0,00'}?\\n\\nIngrese la contraseña maestra para confirmar:\`
    );
    if (password !== 'Omar..') {
      if (password !== null) alert("Contraseña incorrecta. Acción cancelada.");
      return;
    }

    try {
      const { error } = await supabase.from('documentos').delete().eq('id', nota.id);
      if (error) throw error;

      // Si tiene identidad y monto, deducir de saldo_favor_bs en inmuebles
      if (nota.identidad && montoNum > 0) {
        const { data: userInms } = await supabase
          .from('inmuebles')
          .select('id, saldo_favor_bs')
          .eq('identidad', nota.identidad);
        if (userInms && userInms.length > 0) {
          const currentSaldo = parseFloat(userInms[0].saldo_favor_bs || '0') || 0;
          const newSaldo = Math.max(0, currentSaldo - montoNum);
          await supabase.from('inmuebles').update({ saldo_favor_bs: newSaldo }).eq('id', userInms[0].id);
        }
      }

      await logAudit('Eliminación de Nota de Crédito', {
        nota_id: nota.id,
        identidad: nota.identidad,
        contribuyente: nota.contribuyente,
        monto_bs: montoNum,
        documento: nota.documento
      });

      alert("Nota de crédito eliminada exitosamente.");
      fetchNotasCredito();
      if (foundUser) handleSearch();
    } catch (e: any) {
      alert("Error eliminando nota de crédito: " + e.message);
    }
  };

  const handleEliminarSaldoFavor = async (user: any) => {
    const saldoActual = parseFloat(user.SaldoFavor || '0') || 0;
    if (saldoActual <= 0) return alert("El contribuyente no posee saldo a favor.");

    const password = window.prompt(
      \`¿Estás seguro de ELIMINAR/ANULAR el Saldo a Favor de Bs. \${formatBs(saldoActual)} del contribuyente \${user.Contribuyente} (\${user.Identidad})?\\n\\nEsta acción pondrá su saldo a favor en Bs. 0,00.\\n\\nIngrese la contraseña maestra para confirmar:\`
    );
    if (password !== 'Omar..') {
      if (password !== null) alert("Contraseña incorrecta. Acción cancelada.");
      return;
    }

    try {
      // 1. Resetear saldo_favor_bs a 0 en todos los inmuebles de este contribuyente
      const { data: userInms } = await supabase
        .from('inmuebles')
        .select('id, saldo_favor_bs')
        .eq('identidad', user.Identidad);

      if (userInms && userInms.length > 0) {
        for (const inm of userInms) {
          await supabase.from('inmuebles').update({ saldo_favor_bs: 0 }).eq('id', inm.id);
        }
      }

      // 2. Anular o marcar notas de crédito vigentes asociadas
      await supabase
        .from('documentos')
        .update({ estado: 'Anulada' })
        .eq('identidad', user.Identidad)
        .eq('tipo', 'Nota de Credito')
        .eq('estado', 'Vigente');

      await logAudit('Eliminación Total de Saldo a Favor', {
        identidad: user.Identidad,
        contribuyente: user.Contribuyente,
        monto_eliminado_bs: saldoActual
      });

      alert("Saldo a favor eliminado exitosamente.");
      handleSearch();
      fetchNotasCredito();
    } catch (e: any) {
      alert("Error eliminando saldo a favor: " + e.message);
    }
  };
`;

// Insertar las funciones antes de "const generarExcelNotasCredito"
if (!content.includes('handleDeleteNotaCredito')) {
  content = content.replace('const generarExcelNotasCredito = async () => {', `${deleteFunctions}\n  const generarExcelNotasCredito = async () => {`);
}

// 3. Añadir columna Acción en la tabla de Notas de Crédito
// Encabezado:
content = content.replace(
  `<th className="px-4 py-3 text-center">Estado</th>
                </tr>`,
  `<th className="px-4 py-3 text-center">Estado</th>
                  <th className="px-4 py-3 text-center">Acción</th>
                </tr>`
);

// Fila de datos en tabla de notas de crédito:
const targetRow = `<td className="px-4 py-3 text-center">
                        <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-1 rounded text-xs font-semibold">{n.estado}</span>
                      </td>
                    </tr>`;

const replacementRow = `<td className="px-4 py-3 text-center">
                        <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-1 rounded text-xs font-semibold">{n.estado}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteNotaCredito(n)}
                          className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 px-2.5 py-1 rounded transition-colors font-semibold"
                          title="Eliminar Nota de Crédito"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Eliminar
                        </button>
                      </td>
                    </tr>`;

content = content.replace(targetRow, replacementRow);

// Actualizar colSpan en filas vacías o loading (de 6 a 7)
content = content.replace(/colSpan=\{6\}/g, 'colSpan={7}');

// 4. Añadir botón de Eliminar Saldo a Favor en el cuadro verde de Saldo a Favor en Caja
const targetSaldoCard = `{foundUser.SaldoFavor > 0 && (
              <div className="bg-emerald-100 border-2 border-emerald-500 p-4 rounded-xl flex flex-col items-center justify-center min-w-[200px]">
                <span className="text-emerald-700 font-bold text-sm uppercase">Saldo a Favor</span>
                <span className="text-2xl font-black text-emerald-600">Bs. {formatBs(foundUser.SaldoFavor)}</span>
                <label className="text-[10px] flex items-center gap-1 mt-2 text-emerald-800 cursor-pointer">
                  <input type="checkbox" checked={useSaldoFavor} onChange={e => setUseSaldoFavor(e.target.checked)} />
                  Aplicar en este pago
                </label>
              </div>
            )}`;

const replacementSaldoCard = `{foundUser.SaldoFavor > 0 && (
              <div className="bg-emerald-100 border-2 border-emerald-500 p-4 rounded-xl flex flex-col items-center justify-center min-w-[200px]">
                <span className="text-emerald-700 font-bold text-sm uppercase">Saldo a Favor</span>
                <span className="text-2xl font-black text-emerald-600">Bs. {formatBs(foundUser.SaldoFavor)}</span>
                <label className="text-[10px] flex items-center gap-1 mt-2 text-emerald-800 cursor-pointer">
                  <input type="checkbox" checked={useSaldoFavor} onChange={e => setUseSaldoFavor(e.target.checked)} />
                  Aplicar en este pago
                </label>
                <button
                  type="button"
                  onClick={() => handleEliminarSaldoFavor(foundUser)}
                  className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:text-red-800 bg-white hover:bg-red-50 border border-red-200 px-2 py-0.5 rounded shadow-xs transition-colors"
                  title="Eliminar Saldo a Favor / Nota de Crédito (Requiere Clave Omar..)"
                >
                  <Trash2 className="w-3 h-3 text-red-500" />
                  Eliminar Saldo a Favor
                </button>
              </div>
            )}`;

content = content.replace(targetSaldoCard, replacementSaldoCard);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Parche de eliminación de notas de crédito aplicado a caja/page.tsx exitosamente!');

