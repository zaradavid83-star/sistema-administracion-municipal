const fs = require('fs');
const file = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/lib/pdfPlanillaEspecial.ts';
let content = fs.readFileSync(file, 'utf8');

// 1. Interfaz PlanillaData
// Aseguramos que soporte viajesExtras directo o en parametros
if (!content.includes('viajesExtras?:')) {
  content = content.replace(
    'referencia?: string;',
    'referencia?: string;\n  viajesExtras?: number | string;'
  );
}

// 2. Extracción de viajes e inserción en la tabla de Especificaciones Técnicas
const targetBodyBlock = `    body: [
      ['Categoría del Servicio:', String(tipoLabel)],
      ['Descripción Detallada:', String(servicio.descripcion || 'Sin descripción')],
      ['Estatus Actual del Trámite:', String(servicio.estado || 'Liquidado / Registrado')],
      ['Observaciones Técnicas:', String(servicio.notas || 'Cumple con los requisitos establecidos en la ordenanza municipal.')]
    ],`;

const replacementBodyBlock = `    body: (() => {
      // Detección de viajes extras (desde parametros, propiedad directa o en la descripción/notas)
      let numViajes = servicio.viajesExtras || servicio.parametros?.viajes || null;
      if (!numViajes) {
        const textToSearch = \`\${servicio.descripcion || ''} \${servicio.notas || ''}\`;
        const match = textToSearch.match(/(\\d+)\\s*viaje/i);
        if (match) numViajes = match[1];
        else if (servicio.tipo === 'extraordinario') numViajes = 1;
      }

      const rows: any[] = [
        ['Categoría del Servicio:', String(tipoLabel)],
      ];

      if (numViajes) {
        rows.push(['Cantidad de Viajes Extras:', \`\${numViajes} \${Number(numViajes) === 1 ? 'viaje extraordinario' : 'viajes extraordinarios'}\`]);
      }

      rows.push(['Descripción Detallada:', String(servicio.descripcion || 'Sin descripción')]);
      rows.push(['Estatus Actual del Trámite:', String(servicio.estado || 'Liquidado / Registrado')]);
      rows.push(['Observaciones Técnicas:', String(servicio.notas || 'Cumple con los requisitos establecidos en la ordenanza municipal.')]);

      return rows;
    })(),`;

if (content.includes(targetBodyBlock)) {
  content = content.replace(targetBodyBlock, replacementBodyBlock);
  console.log('Successfully replaced body block in pdfPlanillaEspecial.ts');
} else {
  console.log('targetBodyBlock not found');
}

// 3. Soporte previewOnly para no descargar y retornar el datauristring
const targetSave = `  // 8. GUARDAR / DESCARGAR
  doc.save(\`Planilla_\${String(servicio.tipo)}_\${String(numPlanilla)}.pdf\`);
}`;

const replacementSave = `  // 8. GUARDAR / DESCARGAR O PREVIEW
  if (options?.previewOnly) {
    return doc.output('datauristring');
  }
  doc.save(\`Planilla_\${String(servicio.tipo)}_\${String(numPlanilla)}.pdf\`);
}`;

if (content.includes(targetSave)) {
  content = content.replace(targetSave, replacementSave);
  console.log('Successfully added previewOnly support in pdfPlanillaEspecial.ts');
} else {
  console.log('targetSave not found');
}

fs.writeFileSync(file, content, 'utf8');
console.log('pdfPlanillaEspecial.ts updated successfully.');

