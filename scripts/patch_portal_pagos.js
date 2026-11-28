const fs = require('fs');

let code = fs.readFileSync('src/app/portal/(dashboard)/pagos/page.tsx', 'utf8');

// 1. Agregar iconos AlertTriangle, Info si no están
code = code.replace(
  "import { CreditCard, FileText, Upload, Send, Building, CheckSquare, AlertCircle, CheckCircle2, MapPin, ArrowRightLeft } from 'lucide-react';",
  "import { CreditCard, FileText, Upload, Send, Building, CheckSquare, AlertCircle, CheckCircle2, MapPin, ArrowRightLeft, AlertTriangle, Info } from 'lucide-react';"
);

// 2. Extraer datos del recibo para orden cronológico
const oldMapRecibo = `        return {
          id: f.id,
          dbId: f.id,
          concepto: \`Recibo \${f.referencia} - \${f.emision}\`,
          monto: finalMonto,
          seleccionado: false,
          tipo: 'recibo'
        };`;

const newMapRecibo = `        // Extraer identificador de inmueble de la referencia si existe (ej. CM-I-000651-...)
        const refParts = (f.referencia || '').split('-');
        const inmuebleRef = refParts.length >= 3 ? \`\${refParts[1]}-\${refParts[2]}\` : '';

        return {
          id: f.id,
          dbId: f.id,
          referencia: f.referencia,
          emision: f.emision || '',
          inmuebleRef,
          concepto: \`Recibo \${f.referencia} - \${f.emision}\`,
          monto: finalMonto,
          seleccionado: false,
          tipo: 'recibo'
        };`;

if (code.includes(oldMapRecibo)) {
  code = code.replace(oldMapRecibo, newMapRecibo);
  console.log('Replaced mapRecibo successfully');
} else {
  console.log('Warning: oldMapRecibo not found');
}

// 3. Modificar toggleDeuda para validar orden cronológico
const oldToggle = `  const toggleDeuda = (id: string | number) => {
    setDeudas(deudas.map(d => d.id === id ? { ...d, seleccionado: !d.seleccionado } : d));
  };`;

const newToggle = `  const toggleDeuda = (id: string | number) => {
    const target = deudas.find(d => d.id === id);
    if (!target) return;

    if (!target.seleccionado) {
      // Validar orden cronológico: si es recibo, no permitir saltarse recibos anteriores más antiguos del mismo inmueble
      if (target.tipo === 'recibo') {
        const facturasMismoInmueble = deudas
          .filter(d => d.tipo === 'recibo' && (!target.inmuebleRef || d.inmuebleRef === target.inmuebleRef))
          .sort((a, b) => (a.emision || '').localeCompare(b.emision || ''));

        const targetIdx = facturasMismoInmueble.findIndex(d => d.id === target.id);
        if (targetIdx > 0) {
          const anterioresPendientes = facturasMismoInmueble.slice(0, targetIdx);
          const faltaAnterior = anterioresPendientes.some(d => !d.seleccionado);
          if (faltaAnterior) {
            alert('¡Debe seleccionar los recibos en orden cronológico! Cancele primero los meses más antiguos.');
            return;
          }
        }
      }
      setDeudas(deudas.map(d => d.id === id ? { ...d, seleccionado: true } : d));
    } else {
      // Al desmarcar un recibo, desmarcar también los posteriores más recientes del mismo inmueble
      if (target.tipo === 'recibo') {
        const facturasMismoInmueble = deudas
          .filter(d => d.tipo === 'recibo' && (!target.inmuebleRef || d.inmuebleRef === target.inmuebleRef))
          .sort((a, b) => (a.emision || '').localeCompare(b.emision || ''));

        const targetIdx = facturasMismoInmueble.findIndex(d => d.id === target.id);
        const posteriores = targetIdx >= 0 ? facturasMismoInmueble.slice(targetIdx).map(d => d.id) : [id];
        setDeudas(deudas.map(d => posteriores.includes(d.id) ? { ...d, seleccionado: false } : d));
      } else {
        setDeudas(deudas.map(d => d.id === id ? { ...d, seleccionado: false } : d));
      }
    }
  };`;

if (code.includes(oldToggle)) {
  code = code.replace(oldToggle, newToggle);
  console.log('Replaced toggleDeuda successfully');
} else {
  console.log('Warning: oldToggle not found');
}

// 4. Modificar el cálculo del monto y permitir edición manual
const oldMontoEffect = `  const montoTotal = deudas.filter(d => d.seleccionado).reduce((acc, curr) => acc + curr.monto, 0);
  const hasUnselectedDebts = deudas.some(d => !d.seleccionado);

  useEffect(() => {
    setFormData(prev => ({ ...prev, monto: montoTotal > 0 ? formatBs(montoTotal) : '' }));
  }, [montoTotal]);`;

const newMontoEffect = `  const montoTotal = deudas.filter(d => d.seleccionado).reduce((acc, curr) => acc + curr.monto, 0);
  const hasUnselectedDebts = deudas.some(d => !d.seleccionado);

  useEffect(() => {
    setFormData(prev => ({ ...prev, monto: montoTotal > 0 ? formatBs(montoTotal) : '' }));
  }, [montoTotal]);

  // Manejo de monto editable y cálculo de diferencia respecto al monto de las deudas seleccionadas
  const montoIngresadoNum = (() => {
    if (!formData.monto) return 0;
    const clean = formData.monto.replace(/\\./g, '').replace(',', '.').replace(/[^0-9.]/g, '');
    return parseFloat(clean) || 0;
  })();

  const diferenciaMonto = montoIngresadoNum - montoTotal;`;

if (code.includes(oldMontoEffect)) {
  code = code.replace(oldMontoEffect, newMontoEffect);
  console.log('Replaced montoEffect successfully');
} else {
  console.log('Warning: oldMontoEffect not found');
}

// 5. Quitar bloqueo de 'hasUnselectedDebts' en el botón y mensaje
const oldButton = `                {/* Solo transferencia disponible en línea */}
                {hasUnselectedDebts && deudas.length > 0 && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-xs flex items-start gap-2 mb-3">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>Debe seleccionar <strong>TODAS</strong> las deudas pendientes para poder reportar el pago por Transferencia.</div>
                  </div>
                )}
                <button
                  type="button"
                  disabled={montoTotal === 0 || hasUnselectedDebts}
                  onClick={() => setMetodo('transferencia')}
                  className={\`w-full p-4 rounded-lg border-2 text-left transition-all flex items-start gap-3 disabled:opacity-40 disabled:cursor-not-allowed \${
                    metodo === 'transferencia'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }\`}
                >`;

const newButton = `                <button
                  type="button"
                  disabled={montoTotal === 0}
                  onClick={() => setMetodo('transferencia')}
                  className={\`w-full p-4 rounded-lg border-2 text-left transition-all flex items-start gap-3 disabled:opacity-40 disabled:cursor-not-allowed \${
                    metodo === 'transferencia'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }\`}
                >`;

if (code.includes(oldButton)) {
  code = code.replace(oldButton, newButton);
  console.log('Replaced button restriction successfully');
} else {
  console.log('Warning: oldButton not found');
}

// 6. Hacer editable el campo de Monto Transferido y mostrar alerta de saldo por arriba / saldo por abajo
const oldMontoInput = `                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">Monto Transferido (Bs) <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">Bs.</span>
                        <input 
                          type="text"
                          value={formData.monto}
                          placeholder="0.00"
                          className="w-full border border-slate-200 bg-slate-50 rounded pl-9 pr-3 py-2 text-sm text-slate-700 outline-none font-mono cursor-not-allowed font-bold"
                          readOnly
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 block">Calculado automáticamente.</span>
                    </div>`;

const newMontoInput = `                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-xs font-semibold text-slate-600">Monto Transferido (Bs) <span className="text-red-500">*</span></label>
                        {montoTotal > 0 && formData.monto !== formatBs(montoTotal) && (
                          <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, monto: formatBs(montoTotal) }))}
                            className="text-[10px] text-blue-600 hover:text-blue-800 font-medium underline"
                          >
                            Restablecer monto exacto
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">Bs.</span>
                        <input 
                          type="text"
                          value={formData.monto}
                          placeholder="0.00"
                          onChange={(e) => setFormData(prev => ({ ...prev, monto: e.target.value }))}
                          className="w-full border border-slate-300 bg-white rounded pl-9 pr-3 py-2 text-sm text-slate-800 outline-none font-mono focus:border-blue-500 font-bold shadow-sm"
                          required
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 block">
                        Monto sugerido por recibos seleccionados: <strong>Bs. {formatBs(montoTotal)}</strong>. Puede ajustarlo según su comprobante bancario.
                      </span>

                      {/* Alerta de saldo por arriba o saldo por abajo */}
                      {montoTotal > 0 && montoIngresadoNum > 0 && Math.abs(diferenciaMonto) > 0.01 && (
                        <div className={\`mt-2 p-2.5 rounded-lg border text-xs flex items-start gap-2 \${
                          diferenciaMonto > 0.01 
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
                            : 'bg-amber-50 border-amber-300 text-amber-800'
                        }\`}>
                          {diferenciaMonto > 0.01 ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <div>
                                <strong className="block font-semibold">Saldo por arriba (+Bs. {formatBs(diferenciaMonto)})</strong>
                                El monto transferido supera el total de los recibos seleccionados. La diferencia de <strong>Bs. {formatBs(diferenciaMonto)}</strong> quedará como saldo a favor en su cuenta al ser conciliado.
                              </div>
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <div>
                                <strong className="block font-semibold">Saldo por abajo (-Bs. {formatBs(Math.abs(diferenciaMonto))})</strong>
                                El monto colocado es menor al total de los recibos. Faltan <strong>Bs. {formatBs(Math.abs(diferenciaMonto))}</strong> para cubrir la totalidad de lo seleccionado. Se registrará como abono parcial.
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>`;

if (code.includes(oldMontoInput)) {
  code = code.replace(oldMontoInput, newMontoInput);
  console.log('Replaced montoInput successfully');
} else {
  console.log('Warning: oldMontoInput not found');
}

// 7. En handleSubmit, enviar montoIngresadoNum o montoTotal
const oldSubmitMonto = `          monto: montoTotal,`;
const newSubmitMonto = `          monto: montoIngresadoNum > 0 ? montoIngresadoNum : montoTotal,`;

if (code.includes(oldSubmitMonto)) {
  code = code.replace(oldSubmitMonto, newSubmitMonto);
  console.log('Replaced submitMonto successfully');
} else {
  console.log('Warning: oldSubmitMonto not found');
}

fs.writeFileSync('src/app/portal/(dashboard)/pagos/page.tsx', code, 'utf8');
console.log('File written successfully');
