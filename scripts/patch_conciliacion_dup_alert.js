const fs = require('fs');

let rawCode = fs.readFileSync('src/app/(admin)/admin/caja/conciliacion/page.tsx', 'utf-8');
const isCRLF = rawCode.includes('\r\n');
let code = rawCode.replace(/\r\n/g, '\n');

// 1. Agregar estado y chequeo de duplicados en ModalConciliacion
const target1 = '  const [facturasParaConciliar, setFacturasParaConciliar] = useState<any[]>([]);';
const replacement1 = `  const [facturasParaConciliar, setFacturasParaConciliar] = useState<any[]>([]);
  const [pagosCoincidentes, setPagosCoincidentes] = useState<any[]>([]);
  const [buscandoCoincidencias, setBuscandoCoincidencias] = useState(false);

  // Verificar coincidencias de referencia en el sistema
  useEffect(() => {
    const refVerif = (referenciaOrigen || pago.referencia || '').trim();
    if (!refVerif) {
      setPagosCoincidentes([]);
      return;
    }
    let cancel = false;
    (async () => {
      setBuscandoCoincidencias(true);
      try {
        const { data: dups } = await supabase
          .from('pagos_reportados')
          .select('id, referencia, identidad, monto, estado, created_at, banco, tipo')
          .eq('referencia', refVerif)
          .neq('id', pago.id);
        if (!cancel) {
          setPagosCoincidentes(dups || []);
        }
      } catch (e) {
        console.error('Error buscando coincidencias de referencia:', e);
      }
      if (!cancel) setBuscandoCoincidencias(false);
    })();
    return () => { cancel = true; };
  }, [referenciaOrigen, pago.id, pago.referencia]);`;

if (code.includes(target1)) {
  code = code.replace(target1, replacement1);
  console.log('Hook de coincidencias agregado con éxito');
} else {
  console.log('No se encontro target1');
}

// 2. Insertar Banner de Alerta de Coincidencia de Referencia en el UI de ModalConciliacion
const targetUI = '{/* DATOS DEL PAGO */}';
const bannerUI = `{/* ALERTA DE COINCIDENCIA DE REFERENCIA EN OTROS PAGOS */}
            {pagosCoincidentes.length > 0 && (
              <div className="bg-red-50 border-2 border-red-500 rounded-xl p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div className="flex-1">
                    <h4 className="text-sm font-black text-red-800 uppercase tracking-wide">
                      ¡Alerta de Coincidencia de Referencia Detectada!
                    </h4>
                    <p className="text-xs text-red-700 mt-0.5 font-medium">
                      La referencia <strong className="font-mono bg-red-100 px-1 py-0.5 rounded border border-red-300">{referenciaOrigen || pago.referencia}</strong> ya fue registrada en {pagosCoincidentes.length} otro(s) pago(s) en el sistema:
                    </p>
                    <div className="mt-2 space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {pagosCoincidentes.map((dp: any, dpIdx: number) => (
                        <div key={dpIdx} className="bg-white border border-red-200 rounded p-2 text-xs flex items-center justify-between shadow-xs">
                          <div>
                            <span className="font-bold text-slate-800">{dp.identidad}</span> • <span className="text-slate-500">{dp.banco || dp.tipo}</span>
                            <span className="block text-[10px] text-slate-400">Fecha: {new Date(dp.created_at).toLocaleDateString('es-VE')}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-slate-800 block">Bs. {fmt(parseFloat(dp.monto || '0'))}</span>
                            <span className={\`text-[10px] font-bold px-1.5 py-0.5 rounded \${dp.estado === 'Aprobado' ? 'bg-emerald-100 text-emerald-800' : dp.estado === 'Rechazado' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}\`}>
                              {dp.estado}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* DATOS DEL PAGO */}`;

if (code.includes(targetUI)) {
  code = code.replace(targetUI, bannerUI);
  console.log('Banner de alerta agregado en ModalConciliacion');
} else {
  console.log('No se encontro targetUI');
}

// 3. Confirmación de seguridad en handleConciliar si hay coincidencia
const targetHandle = "    if (estatus === 'Rechazado' && !observaciones.trim()) {";
const replacementHandle = `    if (estatus === 'Aprobado' && pagosCoincidentes.length > 0) {
      const confirmDup = window.confirm(
        \`⚠️ ALERTA DE COINCIDENCIA CRÍTICA:\\n\\nLa referencia "\${referenciaOrigen || pago.referencia}" ya existe en otro pago en el sistema (\${pagosCoincidentes.length} coincidencia(s)).\\n\\n¿Está ABSOLUTAMENTE SEGURO de conciliar este pago como APROBADO?\`
      );
      if (!confirmDup) {
        setIsProcessing(false);
        return;
      }
    }

    if (estatus === 'Rechazado' && !observaciones.trim()) {`;

if (code.includes(targetHandle)) {
  code = code.replace(targetHandle, replacementHandle);
  console.log('Confirmación de seguridad agregada en handleConciliar');
} else {
  console.log('No se encontro targetHandle');
}

if (isCRLF) code = code.replace(/\n/g, '\r\n');
fs.writeFileSync('src/app/(admin)/admin/caja/conciliacion/page.tsx', code, 'utf-8');
console.log('ConciliacionPage actualizada con éxito!');
