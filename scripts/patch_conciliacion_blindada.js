const fs = require('fs');
const file = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/caja/conciliacion/page.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Cambiar ESTATUS_CONCILIAR a solo ['Aprobado', 'Rechazado']
const targetStatus = `const ESTATUS_CONCILIAR = ['Aprobado', 'Rechazado', 'Con Diferencia'];`;
const replaceStatus = `const ESTATUS_CONCILIAR = ['Aprobado', 'Rechazado'];`;
if (!content.includes(targetStatus)) {
  console.error('No se encontró targetStatus');
  process.exit(1);
}
content = content.replace(targetStatus, replaceStatus);

// 2. Modificar handleEstatusChange
const targetHandle = `  // Auto-fill monto conciliado cuando cambia estatus
  const handleEstatusChange = (val: string) => {
    setEstatus(val);
    if (val === 'Aprobado') {
      // Auto-llenar con el monto reportado
      setMontoConciliado(montoReportadoNum.toFixed(2));
    } else if (val === 'Rechazado') {
      setMontoConciliado('0.00');
    }
    // 'Con Diferencia' → el usuario ingresa manualmente el monto de diferencia
  };`;

const replaceHandle = `  // Auto-fill monto conciliado cuando cambia estatus (Automático sin manipulación)
  const handleEstatusChange = (val: string) => {
    setEstatus(val);
    if (val === 'Aprobado') {
      setMontoConciliado(montoReportadoNum.toFixed(2));
    } else if (val === 'Rechazado') {
      setMontoConciliado('0.00');
    }
  };`;
content = content.replace(targetHandle, replaceHandle);

// 3. Modificar el bloque de JSX donde está el select de estatus y el input de monto conciliado
// Queremos quitar el input editable de monto conciliado y dejarlo bloqueado/automático,
// y quitar 'Con Diferencia'
const targetJSX = `              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lc}>Estatus de Conciliaci\u00F3n</label>
                  <select
                    value={estatus}
                    onChange={e => handleEstatusChange(e.target.value)}
                    className={\`\${ic} font-semibold \${estatus === 'Aprobado' ? 'text-green-700 bg-green-50 border-green-400' : estatus === 'Rechazado' ? 'text-red-700 bg-red-50 border-red-400' : 'text-amber-700 bg-amber-50 border-amber-400'}\`}
                  >
                    {ESTATUS_CONCILIAR.map(s=><option key={s}>{s}</option>)}
                  </select>
                  {estatus === 'Con Diferencia' && (
                    <p className="text-[10px] text-amber-600 mt-1 font-medium">
                      \u2139\uFE0F Si el monto en banco supera la deuda, el excedente exacto se acreditar\u00E1 como saldo a favor.
                    </p>
                  )}
                </div>
                <div>
                  <label className={lc}>Monto Conciliado (en Banco)</label>
                  <input
                    value={montoConciliado}
                    onChange={e => setMontoConciliado(e.target.value)}
                    readOnly={estatus === 'Aprobado'}
                    className={\`\${estatus === 'Aprobado' ? icRO + ' font-bold text-green-800' : ic} \${estatus === 'Con Diferencia' ? 'border-amber-400 bg-amber-50' : ''}\`}
                    type="number"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>`;

// Busquemos en content la parte del JSX
const idxStart = content.indexOf('<label className={lc}>Estatus de Conciliaci');
console.log('JSX found at:', idxStart);
const sliceJSX = content.substring(idxStart - 60, idxStart + 900);
console.log('Snippet JSX actual:', JSON.stringify(sliceJSX));

// Reemplazo limpio y blindado
const newBlock = `              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lc}>Estatus de Conciliación</label>
                  <select
                    value={estatus}
                    onChange={e => handleEstatusChange(e.target.value)}
                    className={\`\${ic} font-bold text-sm \${estatus === 'Aprobado' ? 'text-green-700 bg-green-50 border-green-500' : 'text-red-700 bg-red-50 border-red-500'}\`}
                  >
                    {ESTATUS_CONCILIAR.map(s=><option key={s}>{s}</option>)}
                  </select>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {estatus === 'Aprobado' ? '✓ El monto conciliado se fija automáticamente al transferido.' : '⚠️ Requiere ingresar obligatoriamente el motivo del rechazo abajo.'}
                  </p>
                </div>
                <div>
                  <label className={lc}>Monto Conciliado en Banco (Automático)</label>
                  <input
                    value={montoConciliado}
                    readOnly
                    className={\`\${icRO} font-bold text-sm \${estatus === 'Aprobado' ? 'text-green-800 bg-green-50/50' : 'text-red-700 bg-red-50/50'}\`}
                    type="text"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">🔒 Monto bloqueado (auditoría automática sin manipulación manual)</p>
                </div>
              </div>`;

// Encontrar y reemplazar el bloque exacto
const blockStart = content.lastIndexOf('<div className="grid grid-cols-2 gap-4">', idxStart);
const blockEnd = content.indexOf('</div>\r\n              </div>', idxStart) + '</div>\r\n              </div>'.length;

console.log('Bloque exacto identificado:', JSON.stringify(content.substring(blockStart, blockEnd)));
content = content.substring(0, blockStart) + newBlock + content.substring(blockEnd);

// 4. Mostrar motivo de rechazo en la tabla principal cuando un pago está Rechazado
const tableStatusCell = `<td className={'px-3 py-2 text-xs '+estatusCls(pago.estado||'')}>{pago.estado || '---'}</td>`;
const newTableStatusCell = `<td className={'px-3 py-2 text-xs '+estatusCls(pago.estado||'')}>
            <div className="font-bold">{pago.estado || '---'}</div>
            {pago.estado === 'Rechazado' && (det.motivo_rechazo || det.observaciones) && (
              <div className="text-[10px] text-red-700 font-sans font-normal mt-0.5 bg-red-50 p-1 rounded border border-red-200 max-w-[200px]" title={det.motivo_rechazo || det.observaciones}>
                <span className="font-bold">Motivo:</span> {det.motivo_rechazo || det.observaciones}
              </div>
            )}
          </td>`;

if (content.includes(tableStatusCell)) {
  content = content.replace(tableStatusCell, newTableStatusCell);
  console.log('Celda de estatus en tabla actualizada con motivo de rechazo.');
} else {
  console.log('No se encontró tableStatusCell exacta, buscando alternativas...');
  const idxCell = content.indexOf("estatusCls(pago.estado");
  console.log('Snippet cell:', JSON.stringify(content.substring(idxCell - 30, idxCell + 120)));
}

// 5. Quitar bloque "Con Diferencia" del resumen del modal
const targetDiffResumen = `{estatus === 'Con Diferencia' && parseFloat(montoConciliado) > 0 && (
                  <div className="flex justify-between text-sm border-t pt-1 mt-1 text-amber-700 font-bold">
                    <span>Saldo a Favor a Acreditar</span>
                    <span>+ {fmt(parseFloat(montoConciliado))}</span>
                  </div>
                )}`;

if (content.includes(targetDiffResumen)) {
  content = content.replace(targetDiffResumen, '');
  console.log('Bloque Con Diferencia eliminado del resumen.');
}

fs.writeFileSync(file, content, 'utf8');
console.log('Conciliación actualizada exitosamente.');
