const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testCreate() {
  const { data: d1, error: e1 } = await supabase.from('supervisor_viajes').insert([{
    supervisor: 'test',
    ruta: 'Ruta 1',
    unidad: 'Camion 01',
    chofer: 'Juan',
    toneladas: 12.5,
    viaje_numero: 1,
    fecha: '2026-11-14',
    lat: 10.795,
    lng: -68.318,
    detalles: {}
  }]).select();

  console.log('Insert supervisor_viajes:', { d1, e1 });
}

testCreate().catch(console.error);

