const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://mikjixthqdxlynhxecdr.supabase.co', 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2');

async function test() {
  const { data } = await s.from('inmuebles').select('*').in('id', [773, 774]);
  console.log(JSON.stringify(data, null, 2));
}
test();
