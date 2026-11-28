const PDFDocument = require('pdfkit');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

// Leer datos extraídos
const data = JSON.parse(fs.readFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/scripts/transacciones_por_cajero.json', 'utf8'));

const doc = new PDFDocument({
  size: 'LETTER',
  margins: { top: 30, bottom: 30, left: 35, right: 35 },
  bufferPages: true
});

const outputPath = 'C:/Users/david/Desktop/Detalle_Notas_Credito_Por_Cajero.pdf';
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

const primaryColor = '#0f2942';   // Azul marino
const secondaryColor = '#059669'; // Verde esmeralda
const dangerColor = '#b91c1c';    // Rojo
const textDark = '#1e293b';
const textMuted = '#64748b';
const bgLight = '#f8fafc';

const fmtBs = (val) => 'Bs. ' + Number(val || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = (d) => {
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: '2-digit' }) + ' ' + dt.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
  } catch(e) { return d || '---'; }
};

// ENCABEZADO
doc.rect(35, 30, 542, 55).fill(primaryColor);
doc.fillColor('#ffffff').fontSize(13).font('Helvetica-Bold')
   .text('DETALLE FORENSE DE TRANSACCIONES POR CAJERO / OPERADOR', 45, 40);
doc.fontSize(8.5).font('Helvetica')
   .text('AUDITORÍA HISTÓRICA DE GENERACIÓN Y LIQUIDACIÓN DE SALDOS A FAVOR Y NOTAS DE CRÉDITO', 45, 56);
doc.fontSize(7).fillColor('#94a3b8')
   .text('INSTITUTO SOCIALISTA MUNICIPAL PARA EL AMBIENTE (ISMA) - SILVA | FECHA: 17/11/2026', 45, 68);

doc.y = 95;

// RESUMEN GLOBAL EN CAJA
doc.fillColor(textDark).fontSize(8).font('Helvetica')
   .text('A continuación se presenta el registro individual y detallado de cada una de las operaciones registradas en el sistema donde se generó saldo a favor o donde se utilizó como medio de pago ("Saldo a Favor"), desglosado operador por operador con fecha, RIF del contribuyente, recibos cancelados y monto involucrado:');
doc.moveDown(0.5);

const cajerosKeys = Object.keys(data).sort((a,b) => data[b].length - data[a].length);

cajerosKeys.forEach((cajero, cIdx) => {
  const list = data[cajero];
  const gen = list.filter(x => x.tipo_accion === 'GENERÓ SALDO A FAVOR');
  const liq = list.filter(x => x.tipo_accion === 'LIQUIDÓ RECIBO CON SALDO');
  const sumGen = gen.reduce((a, b) => a + b.monto_saldo, 0);
  const sumLiq = liq.reduce((a, b) => a + b.monto_saldo, 0);

  // Espacio necesario para cabecera de cajero + al menos 2 filas
  if (doc.y > 680) doc.addPage();

  // Banner Cajero
  const yBanner = doc.y;
  doc.rect(35, yBanner, 542, 20).fill('#1e293b');
  doc.fillColor('#ffffff').fontSize(8.5).font('Helvetica-Bold')
     .text(`OPERADOR / CAJERO: ${cajero.toUpperCase()}`, 42, yBanner + 5);
  doc.fontSize(7.5).font('Helvetica')
     .text(`Total: ${list.length} ops  |  Generó: ${fmtBs(sumGen)} (${gen.length})  |  Liquidó: ${fmtBs(sumLiq)} (${liq.length})`, 300, yBanner + 6, { width: 270, align: 'right' });

  // Tabla header
  let yTh = yBanner + 20;
  doc.rect(35, yTh, 542, 14).fill('#334155');
  doc.fillColor('#ffffff').fontSize(6.5).font('Helvetica-Bold');
  doc.text('FECHA/HORA', 40, yTh + 4);
  doc.text('TIPO OPERACIÓN', 110, yTh + 4);
  doc.text('RIF / CONTRIBUYENTE', 210, yTh + 4);
  doc.text('MÉTODO / REF', 360, yTh + 4);
  doc.text('RECIBOS ASOCIADOS', 435, yTh + 4);
  doc.text('MONTO (BS)', 505, yTh + 4, { width: 68, align: 'right' });

  let curY = yTh + 14;

  list.forEach((t, tIdx) => {
    if (curY > 730) {
      doc.addPage();
      curY = 40;
      // Re-imprimir header
      doc.rect(35, curY, 542, 14).fill('#334155');
      doc.fillColor('#ffffff').fontSize(6.5).font('Helvetica-Bold');
      doc.text('FECHA/HORA', 40, curY + 4);
      doc.text('TIPO OPERACIÓN', 110, curY + 4);
      doc.text('RIF / CONTRIBUYENTE', 210, curY + 4);
      doc.text('MÉTODO / REF', 360, curY + 4);
      doc.text('RECIBOS ASOCIADOS', 435, curY + 4);
      doc.text('MONTO (BS)', 505, curY + 4, { width: 68, align: 'right' });
      curY += 14;
    }

    const isEven = tIdx % 2 === 0;
    doc.rect(35, curY, 542, 13).fill(isEven ? bgLight : '#ffffff');

    doc.fillColor(textDark).fontSize(6).font('Helvetica').text(fmtDate(t.fecha), 40, curY + 3);
    
    // Tipo operacion
    if (t.tipo_accion === 'LIQUIDÓ RECIBO CON SALDO') {
      doc.fillColor('#dc2626').font('Helvetica-Bold').text('LIQUIDÓ SALDO', 110, curY + 3);
    } else {
      doc.fillColor('#166534').font('Helvetica-Bold').text('GENERÓ SALDO', 110, curY + 3);
    }

    doc.fillColor(textDark).font('Helvetica').text((t.rif || '---').substring(0, 24), 210, curY + 3);
    doc.text(`${(t.metodo_pago || '').substring(0, 10)} ${t.referencia !== '---' ? '#' + t.referencia : ''}`, 360, curY + 3);
    
    const recsStr = Array.isArray(t.recibos) && t.recibos.length > 0 ? t.recibos.join(', ') : '---';
    doc.text(recsStr.substring(0, 18), 435, curY + 3);

    doc.font('Helvetica-Bold').fillColor(t.tipo_accion === 'LIQUIDÓ RECIBO CON SALDO' ? '#b91c1c' : '#15803d')
       .text(fmtBs(t.monto_saldo), 500, curY + 3, { width: 73, align: 'right' });

    curY += 13;
  });

  doc.y = curY + 10;
});

// Pie de página en todas las páginas
const totalPages = doc.bufferedPageRange().count;
for (let i = 0; i < totalPages; i++) {
  doc.switchToPage(i);
  doc.fillColor(textMuted).fontSize(6.5).font('Helvetica')
     .text(`Auditoría de Control Interno - Página ${i + 1} de ${totalPages}`, 35, 760, { width: 542, align: 'center' });
}

doc.end();

stream.on('finish', () => {
  console.log('PDF generado exitosamente en:', outputPath);
});
