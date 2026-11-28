const fs = require('fs');

let c = fs.readFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', 'utf8');

// 1. Add state for viewConvenios
const targetState = "const [viewFacturasDb, setViewFacturasDb] = useState<any[]>([]); // recibos frescas desde Supabase";
const replaceState = "const [viewFacturasDb, setViewFacturasDb] = useState<any[]>([]); // recibos frescas desde Supabase\n  const [viewConvenios, setViewConvenios] = useState<any[]>([]);";

// 2. Fetch convenios in useEffect
const targetFetch = `      supabase
        .from('servicios_especiales')`;
const replaceFetch = `      // Cargar convenios del contribuyente
      supabase
        .from('convenios')
        .select('*')
        .or(\`identidad.eq.\${viewData.Identidad},identidad.eq.\${(viewData.Identidad || '').replace(/-/g, '')}\`)
        .then(({ data: convData }) => setViewConvenios(convData || []));

      supabase
        .from('servicios_especiales')`;

// 3. Reset in else
const targetReset = "setViewFacturasDb([]);";
const replaceReset = "setViewFacturasDb([]);\n      setViewConvenios([]);";

c = c.replace(targetState, replaceState);
c = c.replace(targetFetch, replaceFetch);
c = c.replace(targetReset, replaceReset);

fs.writeFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', c);
console.log('Contribuyentes state patched successfully!');
