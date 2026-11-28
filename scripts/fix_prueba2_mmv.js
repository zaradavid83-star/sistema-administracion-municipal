const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://mikjixthqdxlynhxecdr.supabase.co', 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2');

async function fixPrueba2() {
  // Local 1: Bar-restaurant (0-50 m2 => factor 30)
  // Local 2: Hotel 1 estrella (0-50 m2 => factor 40)
  await s.from('inmuebles').update({ mmv_mes: 30, deuda_mmv: 30 }).eq('id', 773);
  await s.from('inmuebles').update({ mmv_mes: 40, deuda_mmv: 40 }).eq('id', 774);
  console.log('Inmuebles 773 y 774 actualizados con sus mmv_mes correspondientes (30 y 40 MMV).');
}
fixPrueba2();
