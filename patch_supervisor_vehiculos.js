const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', 'operador', 'supervisor-ruta', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Añadir estado tipoVehiculo
if (!content.includes('tipoVehiculo')) {
  content = content.replace(
    "const [unidad, setUnidad] = useState('');",
    "const [tipoVehiculo, setTipoVehiculo] = useState<'Compactadora' | 'Trimoto' | 'Volteo'>('Compactadora');\n  const [unidad, setUnidad] = useState('');"
  );
}

// 2. Modificar payload en handleSubmit para incluir tipo_vehiculo
content = content.replace(
  "unidad: unidad.trim(),",
  "unidad: unidad.trim(),\n        tipo_vehiculo: tipoVehiculo,"
);

// 3. Añadir el selector de tipo de vehículo en el formulario antes de Unidad
const targetFormStart = `<form onSubmit={handleSubmit} className="space-y-4">
            {/* UNIDAD / CAMIÓN */}`;

const replacementFormStart = `<form onSubmit={handleSubmit} className="space-y-4">
            {/* TIPO DE VEHÍCULO */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                Tipo de Vehículo <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'Compactadora', label: 'Compactadora', icon: '🚛' },
                  { id: 'Trimoto', label: 'Trimoto', icon: '🛺' },
                  { id: 'Volteo', label: 'Volteo', icon: '🚚' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTipoVehiculo(item.id as any);
                      if (!unidad || unidad.includes('Compactador') || unidad.includes('Trimoto') || unidad.includes('Volteo')) {
                        setUnidad(\`\${item.label} #01\`);
                      }
                    }}
                    className={\`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center gap-1 \${
                      tipoVehiculo === item.id
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 shadow-sm shadow-emerald-500/20'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                    }\`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* UNIDAD / CAMIÓN */}`;

content = content.replace(targetFormStart, replacementFormStart);

// 4. Actualizar botones de sugerencias según el tipo seleccionado
const targetButtons = `<div className="flex flex-wrap gap-1.5">
                  {UNIDADES_PREDEFINIDAS.map((u) => (`;

const replacementButtons = `<div className="flex flex-wrap gap-1.5">
                  {[
                    \`\${tipoVehiculo} #01\`,
                    \`\${tipoVehiculo} #02\`,
                    \`\${tipoVehiculo} #03\`,
                    \`\${tipoVehiculo} #04\`
                  ].map((u) => (`;

content = content.replace(targetButtons, replacementButtons);

// 5. En el listado de descargas de hoy, mostrar el badge del tipo de vehículo
content = content.replace(
  `<span className="font-bold text-white truncate">{item.unidad}</span>`,
  `<div className="flex items-center gap-1.5 truncate">
                        <span className="text-xs">{item.tipo_vehiculo === 'Trimoto' ? '🛺' : item.tipo_vehiculo === 'Volteo' ? '🚚' : '🚛'}</span>
                        <span className="font-bold text-white truncate">{item.unidad}</span>
                      </div>`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('supervisor-ruta page.tsx actualizado con tipos de vehículo exitosamente!');

