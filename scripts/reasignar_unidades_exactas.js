const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  const k = parts[0] ? parts[0].trim() : '';
  const v = parts.slice(1).join('=').trim().replace(/^["']|["']$/g, '');
  if (k) env[k] = v;
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function reasignar() {
  console.log('Iniciando reasignación limpia de unidades cruzadas...');

  // 1. Obtener Morrocoy Plaza en inmuebles y en condominios
  const { data: morroInm } = await supabase.from('inmuebles').select('id, contribuyente, identidad').ilike('contribuyente', '%Morrocoy Plaza%').maybeSingle();
  const { data: morroCondo } = await supabase.from('condominios').select('id, nombre, identidad').ilike('nombre', '%Morrocoy Plaza%').maybeSingle();

  // 2. Obtener Giovanna Suites en inmuebles y en condominios
  const { data: gioInm } = await supabase.from('inmuebles').select('id, contribuyente, identidad').ilike('contribuyente', '%Giovanna%').maybeSingle();
  const { data: gioCondo } = await supabase.from('condominios').select('id, nombre, identidad').ilike('nombre', '%Giovanna%').maybeSingle();

  console.log('Morrocoy Plaza:', { morroInm, morroCondo });
  console.log('Giovanna Suites:', { gioInm, gioCondo });

  // 3. Reubicar las unidades con numero_unidad tipo LOCAL (Local F-01, P-26, etc.) hacia Morrocoy Plaza
  if (morroInm || morroCondo) {
    const targetMorroId = morroCondo?.id || morroInm?.id;
    const { data: locales } = await supabase
      .from('unidades_condominio')
      .select('id, numero_unidad, propietario, cedula_rif')
      .ilike('numero_unidad', '%LOCAL%');

    console.log('Locales detectados para mover a Morrocoy Plaza:', locales?.length);
    if (locales && locales.length > 0) {
      for (const loc of locales) {
        await supabase
          .from('unidades_condominio')
          .update({ condominio_id: targetMorroId })
          .eq('id', loc.id);
      }
      console.log('✓ Locales comerciales reubicados con éxito en Morrocoy Plaza.');
    }
  }

  // 4. Crear o limpiar unidades de Giovanna Suites con sus verdaderos apartamentos (Apto 1-01, 1-04, etc.)
  const targetGioId = gioCondo?.id || gioInm?.id;
  if (targetGioId) {
    // Propietarios reales de Giovanna Suites verificados del SISAP
    const aptosGiovanna = [
      { num: 'Apartamento 1-01', prop: 'JOSE ANTONIO TEIXEIRA', rif: 'V16300898' },
      { num: 'Apartamento 1-04', prop: 'ROSA JANETT HERNANDEZ DE BLANCO', rif: 'V9387420' },
      { num: 'Apartamento 1-06', prop: 'ISABEL CRISTINA CHIQUINQUIRA', rif: 'V20294527' },
      { num: 'Apartamento 2-07', prop: 'PEDRO JOSE MUNDARAIN HERNANDEZ', rif: 'V3136921' },
      { num: 'Apartamento 3-05', prop: 'ANA GABRIELA GARCIA VARGAS', rif: 'V14216859' },
      { num: 'Apartamento 5-05', prop: 'FANNY VIRGINIA PEREZ DE URBANO', rif: 'V6187128' },
      { num: 'Apartamento 5-07', prop: 'ANGELO MARTIGNONI', rif: 'E7989148' }
    ];

    // Verificar cuántas unidades tiene actualmente
    const { data: unitsG } = await supabase.from('unidades_condominio').select('id, numero_unidad').eq('condominio_id', targetGioId);
    console.log('Unidades actuales en Giovanna:', unitsG?.length);

    // Asignar los propietarios reales en las unidades de Giovanna
    for (const apt of aptosGiovanna) {
      const existing = (unitsG || []).find(u => u.numero_unidad === apt.num || u.numero_unidad.replace(/\s+/g, '') === apt.num.replace(/\s+/g, ''));
      if (existing) {
        await supabase
          .from('unidades_condominio')
          .update({
            propietario: apt.prop,
            cedula_rif: apt.rif,
            estado: 'Solvente'
          })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('unidades_condominio')
          .insert([{
            condominio_id: targetGioId,
            numero_unidad: apt.num,
            propietario: apt.prop,
            cedula_rif: apt.rif,
            estado: 'Solvente',
            ocupacion: 'Ocupada',
            activo: true
          }]);
      }
    }
    console.log('✓ Apartamentos de Giovanna Suites asignados con sus verdaderos propietarios.');
  }

  console.log('Reasignación concluida sin alterar tablas de facturas ni de inmuebles.');
}

reasignar();
