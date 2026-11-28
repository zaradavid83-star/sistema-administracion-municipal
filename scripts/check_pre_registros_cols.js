const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://mikjixthqdxlynhxecdr.supabase.co', 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2');

async function test() {
  const { data, error } = await s.from('pre_registros').select('*').limit(1);
  if (error) {
    console.error('Error pre_registros:', error);
  } else if (data && data.length > 0) {
    console.log('Columnas pre_registros:', Object.keys(data[0]));
  } else {
    console.log('pre_registros está vacía o sin registros');
  }
}
test();
