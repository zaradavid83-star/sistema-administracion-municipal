const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://mikjixthqdxlynhxecdr.supabase.co', 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2');

async function test() {
  const { data, error } = await s.from('pre_registros').select('*').order('id', { ascending: false }).limit(5);
  if (error) {
    console.error(error);
  } else {
    console.log(JSON.stringify(data, null, 2));
  }
}
test();
