const fs = require('fs');
const file = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/(admin)/admin/caja/page.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Agregar estados de notaManualPassword y notaAuthError
const stateTarget = `  const [notaManualMonto, setNotaManualMonto] = useState('');\r\n  const [notaManualRef, setNotaManualRef] = useState('');`;
const stateReplacement = `  const [notaManualMonto, setNotaManualMonto] = useState('');\r\n  const [notaManualRef, setNotaManualRef] = useState('');\r\n  const [notaManualPassword, setNotaManualPassword] = useState('');\r\n  const [notaAuthError, setNotaAuthError] = useState('');`;

if (!content.includes(stateTarget)) {
  console.error('No se encontró stateTarget');
  process.exit(1);
}
content = content.replace(stateTarget, stateReplacement);

// 2. Modificar handleCrearNotaManual para validar contraseña maestra 'Omar..'
const fnTarget = `  const handleCrearNotaManual = async () => {\r\n    if (!notaManualMonto || parseFloat(notaManualMonto) <= 0) return alert('Ingrese un monto válido');\r\n    if (!notaManualRef) return alert('Ingrese la referencia origen');\r\n    if (!foundUser) return;`;

const fnAlt = content.substring(content.indexOf('const handleCrearNotaManual = async () => {'), content.indexOf('const handleCrearNotaManual = async () => {') + 300);
console.log('Fn original:', JSON.stringify(fnAlt));

// Reemplazar la validación en handleCrearNotaManual
const fnSearch = `  const handleCrearNotaManual = async () => {`;
const fnIndex = content.indexOf(fnSearch);
const endTry = content.indexOf('await supabase.from(\'documentos\').insert', fnIndex);
const fnHeader = content.substring(fnIndex, endTry);

const newFnHeader = `  const handleCrearNotaManual = async () => {\r\n    setNotaAuthError('');\r\n    if (!notaManualMonto || parseFloat(notaManualMonto) <= 0) return alert('Ingrese un monto válido');\r\n    if (!notaManualRef.trim()) return alert('Ingrese la referencia o motivo origen');\r\n    if (!notaManualPassword) {\r\n      setNotaAuthError('Debe ingresar la clave master para autorizar');\r\n      return;\r\n    }\r\n    if (notaManualPassword !== 'Omar..') {\r\n      setNotaAuthError('Clave master incorrecta. No autorizado.');\r\n      return;\r\n    }\r\n    if (!foundUser) return;\r\n    \r\n    try {\r\n      const cajeroUser = (typeof window !== 'undefined' ? localStorage.getItem('adminUser') : null) || 'Caja';\r\n      await logAudit('Creación de Nota de Crédito Manual', {\r\n        identidad: foundUser.Identidad,\r\n        contribuyente: foundUser.Contribuyente,\r\n        monto: parseFloat(notaManualMonto),\r\n        motivo: notaManualRef.trim(),\r\n        autorizado_por: 'Clave Master Omar..',\r\n        cajero: cajeroUser\r\n      });\r\n`;

content = content.substring(0, fnIndex) + newFnHeader + content.substring(endTry);

// 3. Resetear contraseña al cerrar y limpiar
const resetTarget = `        setIsNotaModalOpen(false);\r\n        setNotaManualMonto('');\r\n        setNotaManualRef('');`;
const resetReplacement = `        setIsNotaModalOpen(false);\r\n        setNotaManualMonto('');\r\n        setNotaManualRef('');\r\n        setNotaManualPassword('');\r\n        setNotaAuthError('');`;

content = content.replace(resetTarget, resetReplacement);

// 4. Modificar el Modal en JSX para agregar el campo de Clave Master
const modalTarget = `              <div className="p-6 space-y-4">\r\n                <div>\r\n                  <label className="block text-xs font-bold text-slate-700 mb-1">Monto (Bs)</label>\r\n                  <input \r\n                    type="number" step="0.01" \r\n                    value={notaManualMonto} onChange={e => setNotaManualMonto(e.target.value)}\r\n                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"\r\n                    placeholder="Ej. 1000.00"\r\n                  />\r\n                </div>\r\n                <div>\r\n                  <label className="block text-xs font-bold text-slate-700 mb-1">Motivo / Referencia Origen</label>\r\n                  <input \r\n                    type="text" \r\n                    value={notaManualRef} onChange={e => setNotaManualRef(e.target.value)}\r\n                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"\r\n                    placeholder="Ej. Transferencia no facturada #12345678"\r\n                  />\r\n                </div>\r\n              </div>`;

const modalReplacement = `              <div className="p-6 space-y-4">\r\n                {notaAuthError && (\r\n                  <div className="p-2.5 bg-red-50 text-red-700 text-xs font-bold rounded border border-red-200 text-center">\r\n                    ⚠️ {notaAuthError}\r\n                  </div>\r\n                )}\r\n                <div>\r\n                  <label className="block text-xs font-bold text-slate-700 mb-1">Monto (Bs) *</label>\r\n                  <input \r\n                    type="number" step="0.01" \r\n                    value={notaManualMonto} onChange={e => setNotaManualMonto(e.target.value)}\r\n                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-800"\r\n                    placeholder="Ej. 1000.00"\r\n                  />\r\n                </div>\r\n                <div>\r\n                  <label className="block text-xs font-bold text-slate-700 mb-1">Motivo / Referencia Origen *</label>\r\n                  <input \r\n                    type="text" \r\n                    value={notaManualRef} onChange={e => setNotaManualRef(e.target.value)}\r\n                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"\r\n                    placeholder="Ej. Transferencia no facturada #12345678"\r\n                  />\r\n                </div>\r\n                <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">\r\n                  <label className="block text-xs font-bold text-amber-900 mb-1">🔒 Clave Master de Autorización (Omar..) *</label>\r\n                  <input \r\n                    type="password" \r\n                    value={notaManualPassword} onChange={e => { setNotaManualPassword(e.target.value); setNotaAuthError(''); }}\r\n                    className="w-full border border-amber-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none bg-white font-mono"\r\n                    placeholder="Ingrese la clave master"\r\n                  />\r\n                  <p className="text-[10px] text-amber-700 mt-1">Se requiere la clave master para asentar cualquier nota de crédito o saldo a favor manual.</p>\r\n                </div>\r\n              </div>`;

if (!content.includes(modalTarget)) {
  console.log('Buscando modal...');
  const idxM = content.indexOf('Generar Nota de Cr');
  console.log('Snippet modal:', JSON.stringify(content.substring(idxM, idxM + 700)));
} else {
  content = content.replace(modalTarget, modalReplacement);
}

fs.writeFileSync(file, content, 'utf8');
console.log('Archivo modificado exitosamente.');
