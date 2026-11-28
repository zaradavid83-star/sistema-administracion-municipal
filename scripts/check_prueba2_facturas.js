const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://mikjixthqdxlynhxecdr.supabase.co', 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2');

async function test() {
  const { data: facs } = await s.from('facturas').select('*').eq('identidad', 'V-987456322');
  console.log('Facturas de prueba 2:', facs);
  const { data: preregs } = await s.from('pre_registros').select('*').eq('identidad', 'V-987456322');
  console.log('Pre_registros:', preregs);
}
test();
