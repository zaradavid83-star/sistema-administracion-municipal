const fs = require('fs');

let caja = fs.readFileSync('src/app/(admin)/admin/caja/page.tsx', 'utf8');

// 1. Add state for condo alert banner in search
const targetState = "const [activeCondoUnidad, setActiveCondoUnidad] = useState<any>(null); // Unidad individual en proceso de pago";
const replaceState = "const [activeCondoUnidad, setActiveCondoUnidad] = useState<any>(null); // Unidad individual en proceso de pago\n  const [condoSearchNotice, setCondoSearchNotice] = useState<{ nombreCondo: string; unidad: string; titular: string; rifMatriz: string } | null>(null);";

// 2. In handleSearch, if not found as direct inmueble, check if they are in unidades_condominio
const targetNotFound = `    } else {
      alert("Contribuyente no encontrado. Puede intentar buscar por Código de Usuario.");
    }
    
    setIsSearching(false);`;

const replaceNotFound = `    } else {
      // Regla de Oro: Si no tiene inmueble independiente, verificar si es copropietario en un condominio
      try {
        const idClean = cleanFullDoc.replace(/[-.\\s]/g, '').toUpperCase();
        const idConGuion = idClean.length > 1 ? idClean.charAt(0) + '-' + idClean.slice(1) : idClean;

        const { data: uCondo } = await supabase
          .from('unidades_condominio')
          .select('id, condominio_id, numero_unidad, propietario, cedula_rif')
          .or('cedula_rif.eq.' + cleanFullDoc + ',cedula_rif.eq.' + idClean + ',cedula_rif.eq.' + idConGuion)
          .limit(1)
          .maybeSingle();

        if (uCondo && uCondo.condominio_id) {
          const { data: cMatriz } = await supabase
            .from('inmuebles')
            .select('id, contribuyente, identidad, cod_cont')
            .eq('id', uCondo.condominio_id)
            .maybeSingle();

          setCondoSearchNotice({
            nombreCondo: cMatriz?.contribuyente || 'Condominio',
            unidad: uCondo.numero_unidad,
            titular: uCondo.propietario || cleanFullDoc,
            rifMatriz: cMatriz?.identidad || ''
          });
        } else {
          setCondoSearchNotice(null);
          alert("Contribuyente no encontrado en el padrón de Aseo. Puede intentar buscar por Código de Usuario.");
        }
      } catch (errNotice) {
        setCondoSearchNotice(null);
        alert("Contribuyente no encontrado. Puede intentar buscar por Código de Usuario.");
      }
    }
    
    setIsSearching(false);`;

// Also reset condoSearchNotice at start of handleSearch
const targetSearchStart = `  const handleSearch = async () => {
    setIsSearching(true);
    setFoundUser(null);`;

const replaceSearchStart = `  const handleSearch = async () => {
    setIsSearching(true);
    setFoundUser(null);
    setCondoSearchNotice(null);`;

// 3. Banner UI in Search section
const targetSearchUI = `      </div>

      {foundUser && (`;

const replaceSearchUI = `      </div>

      {condoSearchNotice && !foundUser && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-4 shadow-sm flex items-start justify-between gap-3 animate-in fade-in">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-700 mt-0.5">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900 flex items-center gap-2">
                <span>🏢 Inmueble Pertenece a un Condominio</span>
                <span className="text-[10px] bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full font-mono">
                  Unidad: {condoSearchNotice.unidad}
                </span>
              </h4>
              <p className="text-xs text-amber-800 mt-1">
                El titular <strong className="text-amber-950">{condoSearchNotice.titular}</strong> está registrado dentro del <strong className="text-amber-950">{condoSearchNotice.nombreCondo}</strong> ({condoSearchNotice.rifMatriz}).
              </p>
              <p className="text-[11px] text-amber-700 mt-1">
                📌 En el módulo de Aseo Urbano, la facturación se emite a la Junta de Condominio matriz. Esta persona no posee inmuebles o locales independientes por fuera.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDocNumber(condoSearchNotice.rifMatriz || condoSearchNotice.nombreCondo);
              setCondoSearchNotice(null);
            }}
            className="text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1.5 rounded-lg shadow-sm whitespace-nowrap transition-colors"
          >
            Buscar Condominio Matriz →
          </button>
        </div>
      )}

      {foundUser && (`;

caja = caja.replace(targetState, replaceState);
caja = caja.replace(targetSearchStart, replaceSearchStart);
caja = caja.replace(targetNotFound, replaceNotFound);
caja = caja.replace(targetSearchUI, replaceSearchUI);

fs.writeFileSync('src/app/(admin)/admin/caja/page.tsx', caja);
console.log('Caja rule patched successfully!');
