const fs = require('fs');
const file = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/caja/conciliacion/page.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Cambiar ESTATUS_CONCILIAR
content = content.replace(
  `const ESTATUS_CONCILIAR = ['Aprobado', 'Rechazado', 'Con Diferencia'];`,
  `const ESTATUS_CONCILIAR = ['Aprobado', 'Rechazado'];`
);

// 2. Modificar handleEstatusChange
content = content.replace(
  `  // Auto-fill monto conciliado cuando cambia estatus
  const handleEstatusChange = (val: string) => {
    setEstatus(val);
    if (val === 'Aprobado') {
      // Auto-llenar con el monto reportado
      setMontoConciliado(montoReportadoNum.toFixed(2));
    } else if (val === 'Rechazado') {
      setMontoConciliado('0.00');
    }
    // 'Con Diferencia' → el usuario ingresa manualmente el monto de diferencia
  };`,
  `  // Auto-fill monto conciliado cuando cambia estatus (Automático sin manipulación)
  const handleEstatusChange = (val: string) => {
    setEstatus(val);
    if (val === 'Aprobado') {
      setMontoConciliado(montoReportadoNum.toFixed(2));
    } else if (val === 'Rechazado') {
      setMontoConciliado('0.00');
    }
  };`
);

// 3. Reemplazar los dos divs: Estatus de Conciliacion y Monto Conciliado
const target2Cols = `              <div>
                <label className={lc}>Estatus de Conciliación</label>
                <select
                  value={estatus}
                  onChange={e => handleEstatusChange(e.target.value)}
                  className={\`\${ic} font-semibold \${estatus === 'Aprobado' ? 'text-green-700 bg-green-50 border-green-400' : estatus === 'Rechazado' ? 'text-red-700 bg-red-50 border-red-400' : 'text-amber-700 bg-amber-50 border-amber-400'}\`}
                >
                  {ESTATUS_CONCILIAR.map(s=><option key={s}>{s}</option>)}
                </select>
                {estatus === 'Con Diferencia' && (
                  <p className="text-[10px] text-amber-600 mt-1 font-medium">
                    ℹ️ Si el monto en banco supera la deuda, el excedente exacto se acreditará como saldo a favor.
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
              </div>`;

const new2Cols = `              <div>
                <label className={lc}>Estatus de Conciliación</label>
                <select
                  value={estatus}
                  onChange={e => handleEstatusChange(e.target.value)}
                  className={\`\${ic} font-bold text-sm \${estatus === 'Aprobado' ? 'text-green-700 bg-green-50 border-green-500' : 'text-red-700 bg-red-50 border-red-500'}\`}
                >
                  {ESTATUS_CONCILIAR.map(s=><option key={s}>{s}</option>)}
                </select>
                <p className="text-[10px] text-slate-500 mt-1">
                  {estatus === 'Aprobado' ? '✓ Conciliación directa con el monto transferido.' : '⚠️ Requiere ingresar obligatoriamente el motivo del rechazo abajo.'}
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
              </div>`;

// Normalizar saltos de línea para buscar y reemplazar
const normalizedContent = content.replace(/\r\n/g, '\n');
const normalizedTarget = target2Cols.replace(/\r\n/g, '\n');
const normalizedNew = new2Cols.replace(/\r\n/g, '\n');

if (!normalizedContent.includes(normalizedTarget)) {
  console.log('No encontró target2Cols, buscando por fragmentos...');
  const idx = normalizedContent.indexOf('label className={lc}>Estatus de Conciliaci');
  const startDiv = normalizedContent.lastIndexOf('<div>', idx);
  const endDiv = normalizedContent.indexOf('</div>', normalizedContent.indexOf('Monto Conciliado (en Banco)')) + '</div>'.length;
  console.log('StartDiv:', startDiv, 'EndDiv:', endDiv);
  console.log('Snippet encontrado:', JSON.stringify(normalizedContent.substring(startDiv, endDiv)));

  content = normalizedContent.substring(0, startDiv) + normalizedNew + normalizedContent.substring(endDiv);
} else {
  content = normalizedContent.replace(normalizedTarget, normalizedNew);
}

// 4. Mostrar motivo de rechazo en la tabla principal
const targetCell = `<td className={'px-3 py-2 text-xs '+estatusCls(pago.estado||'')}>{pago.estado || '---'}</td>`;
const newCell = `<td className={'px-3 py-2 text-xs '+estatusCls(pago.estado||'')}>
            <div className="font-bold">{pago.estado || '---'}</div>
            {pago.estado === 'Rechazado' && (det.motivo_rechazo || det.observaciones) && (
              <div className="text-[10px] text-red-700 font-sans font-normal mt-0.5 bg-red-50 p-1.5 rounded border border-red-200 max-w-[220px] shadow-sm" title={det.motivo_rechazo || det.observaciones}>
                <span className="font-bold">Motivo:</span> {det.motivo_rechazo || det.observaciones}
              </div>
            )}
          </td>`;

content = content.replace(targetCell, newCell);

// 5. Quitar bloque Con Diferencia del resumen
const targetDiff = `{estatus === 'Con Diferencia' && parseFloat(montoConciliado) > 0 && (
                  <div className="flex justify-between text-sm border-t pt-1 mt-1 text-amber-700 font-bold">
                    <span>Saldo a Favor a Acreditar</span>
                    <span>+ {fmt(parseFloat(montoConciliado))}</span>
                  </div>
                )}`;
content = content.replace(targetDiff.replace(/\r\n/g, '\n'), '');

fs.writeFileSync(file, content, 'utf8');
console.log('Página de conciliación modificada con éxito.');
