const fs = require('fs');

let rawCode = fs.readFileSync('src/app/(admin)/admin/caja/conciliacion/page.tsx', 'utf-8');
const isCRLF = rawCode.includes('\r\n');
let code = rawCode.replace(/\r\n/g, '\n');

// 1. Mejorar ModalComprobante para soportar vista completa, descarga directa de base64 y abrir en nueva pestaña vía blob/data URL
const oldModalComprobanteStart = 'function ModalComprobante({ pago, onClose }: { pago: Pago; onClose: () => void }) {';
const oldModalComprobanteEnd = '// ─── MODAL ESTADO DE CUENTA ──────────────────────────────';

const pStart = code.indexOf(oldModalComprobanteStart);
const pEnd = code.indexOf(oldModalComprobanteEnd);

if (pStart === -1 || pEnd === -1) {
  console.error('No se encontraron marcadores de ModalComprobante:', { pStart, pEnd });
  process.exit(1);
}

const newModalComprobante = `function ModalComprobante({ pago, onClose }: { pago: Pago; onClose: () => void }) {
  const det = parseDetalles(pago.detalles);
  const [archivos, setArchivos] = useState<{ name: string; url: string; isB64?: boolean }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const urls: { name: string; url: string; isB64?: boolean }[] = [];
      if (det.comprobante_url) {
        urls.push({ name: det.comprobante_nombre || 'comprobante.jpg', url: det.comprobante_url, isB64: false });
      }
      // 2. Fallback: comprobante_b64 (base64 guardado cuando Storage no disponible)
      if (det.comprobante_b64) {
        // Aseguramos formato data URL si no lo tiene
        let b64Str = String(det.comprobante_b64).trim();
        if (!b64Str.startsWith('data:')) {
          b64Str = \`data:image/jpeg;base64,\${b64Str}\`;
        }
        urls.push({ name: det.comprobante_nombre || \`comprobante_\${pago.referencia || 'pago'}.jpg\`, url: b64Str, isB64: true });
      }
      try {
        const { data: files } = await supabase.storage
          .from('comprobantes').list('pagos/' + pago.id, { limit: 20 });
        if (files && files.length > 0) {
          for (const f of files) {
            const { data: sd } = await supabase.storage.from('comprobantes')
              .createSignedUrl('pagos/' + pago.id + '/' + f.name, 3600);
            if (sd?.signedUrl) urls.push({ name: f.name, url: sd.signedUrl, isB64: false });
          }
        }
      } catch { /* sin storage */ }
      setArchivos(urls);
      setLoading(false);
    })();
  }, [pago.id, pago.referencia, det.comprobante_b64, det.comprobante_url]);

  const label = (det.cod_inmueble || pago.cod_inmueble || '') + '-' + (pago.contribuyente || pago.identidad || '');

  const isImg = (url: string) => url.startsWith('data:image') || /\\.(jpg|jpeg|png|gif|webp|bmp)(\\?|$)/i.test(url);

  const handleDescargar = (arch: { name: string; url: string; isB64?: boolean }) => {
    try {
      if (arch.isB64 || arch.url.startsWith('data:')) {
        const a = document.createElement('a');
        a.href = arch.url;
        a.download = arch.name || \`comprobante_\${pago.referencia || 'pago'}.jpg\`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        window.open(arch.url, '_blank');
      }
    } catch (e) {
      console.error('Error al descargar comprobante:', e);
    }
  };

  const handleNuevaPestana = (arch: { name: string; url: string; isB64?: boolean }) => {
    try {
      if (arch.isB64 || arch.url.startsWith('data:')) {
        const win = window.open('');
        if (win) {
          win.document.write(\`<html><head><title>\${arch.name}</title></head><body style="margin:0;background:#0f172a;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="\${arch.url}" style="max-width:100%;max-height:100vh;object-contain:contain;box-shadow:0 10px 25px rgba(0,0,0,0.5);border-radius:8px;"/></body></html>\`);
        }
      } else {
        window.open(arch.url, '_blank');
      }
    } catch(e) {
      console.error('Error abriendo en nueva pestaña:', e);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0 bg-slate-50 rounded-t-xl">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-800 uppercase tracking-wide">Comprobante de Pago — Ref: {pago.referencia || 'S/N'}</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/60 transition-colors"><X size={20} /></button>
        </div>
        <div className="overflow-y-auto flex-1 p-6">
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-0.5">Monto Reportado</p>
              <p className="text-base font-black text-slate-800">
                Bs. {parseFloat(String(pago.monto || '0').replace(/[^0-9.]/g, '')).toLocaleString('es-VE', {minimumFractionDigits:2, maximumFractionDigits:2})}
              </p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-0.5">Banco / Origen</p>
              <p className="text-sm font-bold text-slate-800 truncate">{pago.banco || 'Bancarizado'}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-0.5">Tasa Utilizada</p>
              <p className="text-base font-black text-slate-800">
                {det.tasa_bcv ? 'Bs. ' + Number(det.tasa_bcv).toFixed(2) : '---'}
              </p>
            </div>
          </div>
          
          <h3 className="text-xs font-bold text-slate-700 uppercase mb-3 flex items-center gap-1.5">
            <span>📎 Documentos Adjuntos ({label})</span>
          </h3>

          {loading ? (
            <div className="text-center py-12 text-slate-400 animate-pulse">Cargando comprobantes...</div>
          ) : archivos.length === 0 ? (
            <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-lg">
              <p className="mt-2 font-medium">No hay comprobante adjunto para este pago.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {archivos.map((arch, i) => (
                <div key={i} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 border-b border-slate-200">
                    <span className="text-xs font-mono font-semibold text-slate-700 truncate max-w-[280px]" title={arch.name}>{arch.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDescargar(arch)}
                        className="flex items-center gap-1 text-blue-700 hover:text-blue-900 bg-white hover:bg-blue-50 border border-blue-200 px-2.5 py-1 rounded text-xs font-bold shadow-sm transition-colors"
                      >
                        <Download size={13} /> Descargar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNuevaPestana(arch)}
                        className="flex items-center gap-1 text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 px-2.5 py-1 rounded text-xs font-semibold shadow-sm transition-colors"
                      >
                        <Eye size={13} /> Nueva pestaña
                      </button>
                    </div>
                  </div>
                  {isImg(arch.url) ? (
                    <div className="bg-slate-950 flex items-center justify-center p-3 min-h-[300px] overflow-auto">
                      <img
                        src={arch.url}
                        alt="Comprobante"
                        className="max-w-full max-h-[600px] object-contain rounded shadow-2xl border border-slate-800"
                      />
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-600 bg-slate-50">
                      <p className="text-sm font-medium mb-3">Archivo PDF o documento adjunto.</p>
                      <button
                        type="button"
                        onClick={() => handleNuevaPestana(arch)}
                        className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 shadow-md transition-all"
                      >
                        <Eye size={15} /> Ver documento
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex justify-end px-6 py-3.5 border-t border-slate-200 shrink-0 bg-slate-50 rounded-b-xl">
          <button onClick={onClose} className="px-5 py-2 border border-slate-300 text-slate-700 hover:bg-white rounded-lg font-bold text-sm flex items-center gap-2 shadow-sm transition-colors">
            <X size={15} /> Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

`;

code = code.substring(0, pStart) + newModalComprobante + code.substring(pEnd);
if (isCRLF) code = code.replace(/\n/g, '\r\n');
fs.writeFileSync('src/app/(admin)/admin/caja/conciliacion/page.tsx', code, 'utf-8');
console.log('ModalComprobante actualizado con éxito!');
