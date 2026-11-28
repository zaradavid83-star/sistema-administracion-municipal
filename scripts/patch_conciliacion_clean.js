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
  `  // Auto-fill monto conciliado cuando cambia estatus\r\n  const handleEstatusChange = (val: string) => {\r\n    setEstatus(val);\r\n    if (val === 'Aprobado') {\r\n      // Auto-llenar con el monto reportado\r\n      setMontoConciliado(montoReportadoNum.toFixed(2));\r\n    } else if (val === 'Rechazado') {\r\n      setMontoConciliado('0.00');\r\n    }\r\n    // 'Con Diferencia' → el usuario ingresa manualmente el monto de diferencia\r\n  };`,
  `  // Auto-fill monto conciliado cuando cambia estatus (Automático sin manipulación)\r\n  const handleEstatusChange = (val: string) => {\r\n    setEstatus(val);\r\n    if (val === 'Aprobado') {\r\n      setMontoConciliado(montoReportadoNum.toFixed(2));\r\n    } else if (val === 'Rechazado') {\r\n      setMontoConciliado('0.00');\r\n    }\r\n  };`
);

// 3. Reemplazar exactamente el bloque del JSX del modal
const targetModalInputs = `              <div className="grid grid-cols-2 gap-4">\r\n                <div>\r\n                  <label className={lc}>Estatus de Conciliación</label>\r\n                  <select\r\n                    value={estatus}\r\n                    onChange={e => handleEstatusChange(e.target.value)}\r\n                    className={\`\${ic} font-semibold \${estatus === 'Aprobado' ? 'text-green-700 bg-green-50 border-green-400' : estatus === 'Rechazado' ? 'text-red-700 bg-red-50 border-red-400' : 'text-amber-700 bg-amber-50 border-amber-400'}\`}\r\n                  >\r\n                    {ESTATUS_CONCILIAR.map(s=><option key={s}>{s}</option>)}\r\n                  </select>\r\n                  {estatus === 'Con Diferencia' && (\r\n                    <p className="text-[10px] text-amber-600 mt-1 font-medium">\r\n                      ℹ️ Si el monto en banco supera la deuda, el excedente exacto se acreditará como saldo a favor.\r\n                    </p>\r\n                  )}\r\n                </div>\r\n                <div>\r\n                  <label className={lc}>Monto Conciliado (en Banco)</label>\r\n                  <input\r\n                    value={montoConciliado}\r\n                    onChange={e => setMontoConciliado(e.target.value)}\r\n                    readOnly={estatus === 'Aprobado'}\r\n                    className={\`\${estatus === 'Aprobado' ? icRO + ' font-bold text-green-800' : ic} \${estatus === 'Con Diferencia' ? 'border-amber-400 bg-amber-50' : ''}\`}\r\n                    type="number"\r\n                    step="0.01"\r\n                    min="0"\r\n                  />\r\n                </div>\r\n              </div>`;

const newModalInputs = `              <div className="grid grid-cols-2 gap-4">\r\n                <div>\r\n                  <label className={lc}>Estatus de Conciliación</label>\r\n                  <select\r\n                    value={estatus}\r\n                    onChange={e => handleEstatusChange(e.target.value)}\r\n                    className={\`\${ic} font-bold text-sm \${estatus === 'Aprobado' ? 'text-green-700 bg-green-50 border-green-500' : 'text-red-700 bg-red-50 border-red-500'}\`}\r\n                  >\r\n                    {ESTATUS_CONCILIAR.map(s=><option key={s}>{s}</option>)}\r\n                  </select>\r\n                  <p className="text-[10px] text-slate-500 mt-1">\r\n                    {estatus === 'Aprobado' ? '✓ Conciliación directa con el monto transferido.' : '⚠️ Requiere obligatoriamente ingresar el motivo del rechazo abajo.'}\r\n                  </p>\r\n                </div>\r\n                <div>\r\n                  <label className={lc}>Monto Conciliado en Banco (Automático)</label>\r\n                  <input\r\n                    value={montoConciliado}\r\n                    readOnly\r\n                    className={\`\${icRO} font-bold text-sm \${estatus === 'Aprobado' ? 'text-green-800 bg-green-50/50' : 'text-red-700 bg-red-50/50'}\`}\r\n                    type="text"\r\n                  />\r\n                  <p className="text-[10px] text-slate-400 mt-1">🔒 Monto fijado por sistema (sin manipulación manual)</p>\r\n                </div>\r\n              </div>`;

if (!content.includes(targetModalInputs)) {
  console.log('TargetModalInputs no coincidió directo con \\r\\n, probando normalizado...');
  const idx = content.indexOf('label className={lc}>Estatus de Conciliaci');
  const start = content.lastIndexOf('<div className="grid grid-cols-2 gap-4">', idx);
  const end = content.indexOf('</div>', content.indexOf('Monto Conciliado (en Banco)')) + '</div>\r\n              </div>'.length;
  console.log('Snippet encontrado:', JSON.stringify(content.substring(start, end)));
  content = content.substring(0, start) + newModalInputs + content.substring(end);
} else {
  content = content.replace(targetModalInputs, newModalInputs);
}

// 4. Mostrar motivo de rechazo en la tabla principal
const targetCell = `<td className={'px-3 py-2 text-xs '+estatusCls(pago.estado||'')}>{pago.estado || '---'}</td>`;
const newCell = `<td className={'px-3 py-2 text-xs '+estatusCls(pago.estado||'')}>\r\n            <div className="font-bold">{pago.estado || '---'}</div>\r\n            {pago.estado === 'Rechazado' && (det.motivo_rechazo || det.observaciones) && (\r\n              <div className="text-[10px] text-red-700 font-sans font-normal mt-0.5 bg-red-50 p-1.5 rounded border border-red-200 max-w-[220px] shadow-sm" title={det.motivo_rechazo || det.observaciones}>\r\n                <span className="font-bold">Motivo:</span> {det.motivo_rechazo || det.observaciones}\r\n              </div>\r\n            )}\r\n          </td>`;

if (content.includes(targetCell)) {
  content = content.replace(targetCell, newCell);
}

// 5. Quitar bloque Con Diferencia del resumen
const targetDiff = `                {estatus === 'Con Diferencia' && parseFloat(montoConciliado) > 0 && (\r\n                  <div className="flex justify-between text-sm border-t pt-1 mt-1 text-amber-700 font-bold">\r\n                    <span>Saldo a Favor a Acreditar</span>\r\n                    <span>+ {fmt(parseFloat(montoConciliado))}</span>\r\n                  </div>\r\n                )}`;

if (content.includes(targetDiff)) {
  content = content.replace(targetDiff, '');
}

fs.writeFileSync(file, content, 'utf8');
console.log('Página de conciliación modificada con éxito.');
