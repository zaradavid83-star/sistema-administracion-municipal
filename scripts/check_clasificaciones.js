const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://mikjixthqdxlynhxecdr.supabase.co', 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2');

async function test() {
  const { data, error } = await s.from('inmuebles').select('id, identidad, contribuyente, clasificacion, actividad_principal').limit(200);
  if (error) { console.error(error); return; }
  const tipos = {};
  data.forEach(d => {
    if (d.clasificacion && d.clasificacion.startsWith('TIPO')) {
      tipos[d.clasificacion] = (tipos[d.clasificacion] || 0) + 1;
    }
  });
  console.log('Tipos:', tipos);
  const sampleTipo = data.filter(d => d.clasificacion && d.clasificacion.startsWith('TIPO')).slice(0, 5);
  console.log('Sample Tipo:', sampleTipo);
}
test();
