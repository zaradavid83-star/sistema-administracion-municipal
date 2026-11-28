const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testTables() {
  const tables = [
    'rutas',
    'rutas_camiones',
    'viajes',
    'vertederos',
    'descargas',
    'actividades',
    'auditoria',
    'documentos',
    'trabajadores',
    'sistema_config',
    'servicios_especiales',
    'denuncias',
    'buzon',
    'jornadas'
  ];

  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*').limit(1);
    if (!error) {
      console.log(`Tabla [${t}] EXISTE. Campos:`, data && data[0] ? Object.keys(data[0]) : 'vacía');
    }
  }
}

testTables().catch(console.error);

