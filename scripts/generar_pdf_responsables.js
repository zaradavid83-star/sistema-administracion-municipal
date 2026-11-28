const PDFDocument = require('pdfkit');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

const envFile = fs.readFileSync('C:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  const k = parts[0] ? parts[0].trim() : '';
  const v = parts.slice(1).join('=').trim().replace(/^["']|["']$/g, '');
  if (k) env[k] = v;
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function generateReport() {
  console.log('Recopilando datos para el informe de responsables...');

  const { data: pagos } = await supabase
    .from('pagos_reportados')
    .select('id, identidad, monto, tipo, estado, detalles, created_at')
    .order('created_at', { ascending: false });

  const genPorCajero = {};
  const liqPorCajero = {};
  const transaccionesDetalladas = [];

  pagos.forEach(p => {
    let d = p.detalles;
    if (typeof d === 'string') try { d = JSON.parse(d); } catch(e){}
    
    const sf = parseFloat(d?.saldo_favor || d?.saldo_favor_bs || 0);
    const cajero = d?.cajero || (p.tipo === 'taquilla' ? 'Taquilla sin ID' : 'Portal Web / Directo');
    const analista = d?.analista || 'N/A';

    if (sf > 0) {
      if (!genPorCajero[cajero]) genPorCajero[cajero] = { count: 0, total: 0 };
      genPorCajero[cajero].count++;
      genPorCajero[cajero].total += sf;

      transaccionesDetalladas.push({
        tipo: 'GENERACIÓN DE SALDO',
        id: p.id,
        fecha: p.created_at,
        identidad: p.identidad,
        monto: sf,
        cajero: cajero,
        analista: analista,
        referencia: p.referencia || 'N/A'
      });
    }

    if (p.tipo === 'Saldo a Favor') {
      const m = parseFloat(p.monto) || 0;
      if (!liqPorCajero[cajero]) liqPorCajero[cajero] = { count: 0, total: 0 };
      liqPorCajero[cajero].count++;
      liqPorCajero[cajero].total += m;
    }
  });

  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: 35, bottom: 35, left: 40, right: 40 },
    bufferPages: true
  });

  const outputPath = 'C:/Users/david/Desktop/Responsables_Notas_y_Saldos_a_Favor.pdf';
  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  const primaryColor = '#0f2942';   // Azul marino
  const dangerColor = '#b91c1c';    // Rojo oscuro
  const warningColor = '#d97706';   // Ámbar
  const textDark = '#1e293b';       // Pizarra
  const textMuted = '#64748b';      // Gris
  const bgLight = '#f8fafc';        // Gris suave

  const fmtBs = (val) => 'Bs. ' + Number(val || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtDate = (d) => new Date(d).toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // HEADER
  doc.rect(40, 35, 532, 60).fill(primaryColor);
  doc.fillColor('#ffffff').fontSize(14).font('Helvetica-Bold')
     .text('INFORME FORENSE: RESPONSABILIDAD DE CAJEROS Y ANALISTAS', 55, 45);
  doc.fontSize(9.5).font('Helvetica')
     .text('AUDITORÍA DE EMISIÓN Y LIQUIDACIÓN DE SALDOS A FAVOR Y NOTAS DE CRÉDITO', 55, 63);
  doc.fontSize(7.5).fillColor('#94a3b8')
     .text('ALCALDÍA DEL MUNICIPIO SILVA - ISMA | FECHA DE CORTE: 17/11/2026', 55, 78);

  doc.y = 110;

  // RESUMEN DIRECTO
  doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold')
     .text('1. RESUMEN FORENSE: ORIGEN Y RESPONSABILIDADES');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(40, doc.y).lineTo(572, doc.y).stroke();
  doc.moveDown(0.4);

  doc.fillColor(textDark).fontSize(8.5).font('Helvetica')
     .text('El análisis de trazabilidad de los pagos registrados revela dos vertientes fundamentales sobre quién ha colocado y quién ha utilizado los saldos a favor en el sistema:');
  doc.moveDown(0.3);

  doc.roundedRect(40, doc.y, 532, 45, 4).fillAndStroke('#eff6ff', '#bfdbfe');
  doc.fillColor('#1e40af').fontSize(8).font('Helvetica-Bold').text('DICTAMEN SOBRE NOTAS DE CRÉDITO MANUALES:', 48, doc.y + 5);
  doc.fillColor(textDark).fontSize(7.5).font('Helvetica')
     .text('En la base de datos oficial (tabla documentos) únicamente existe registrada 1 Nota de Crédito manual formal: NC-66518464 emitida al Conjunto Residencial Retiro Arriba (J-312129727) por Bs. 182.038,42 en fecha 09/11/2026. El resto del saldo masivo acumulado (Bs. 3.827.640,46) no fue redactado a mano como documento suelto, sino GENERADO en tiempo real por el sistema durante la interacción de cajeros y analistas.', 48, doc.y + 16, { width: 516, align: 'justify' });

  doc.y = doc.y + 40;

  // TABLA 1: QUIÉNES GENERARON SALDO A FAVOR EN CAJA
  doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold')
     .text('2. CAJEROS QUE ASENTARON TRANSACCIONES GENERADORAS DE SALDO A FAVOR');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(40, doc.y).lineTo(572, doc.y).stroke();
  doc.moveDown(0.3);

  doc.fillColor(textDark).fontSize(8).font('Helvetica')
     .text('Se cuantifican 200 operaciones en caja donde el operador registró pagos excedentes o abonos que el sistema convirtió en saldo a favor:');
  doc.moveDown(0.4);

  // Cabecera Tabla Generadores
  let yT1 = doc.y;
  doc.rect(40, yT1, 532, 16).fill(primaryColor);
  doc.fillColor('#ffffff').fontSize(7.5).font('Helvetica-Bold');
  doc.text('USUARIO / CAJERO', 45, yT1 + 4);
  doc.text('CANTIDAD TRANSACCIONES', 230, yT1 + 4, { width: 140, align: 'center' });
  doc.text('SALDO GENERADO (BS)', 410, yT1 + 4, { width: 155, align: 'right' });

  let curYT1 = yT1 + 16;
  const listGen = Object.keys(genPorCajero).map(k => ({ name: k, ...genPorCajero[k] })).sort((a,b) => b.total - a.total);

  listGen.forEach((g, i) => {
    const isEven = i % 2 === 0;
    doc.rect(40, curYT1, 532, 13).fill(isEven ? bgLight : '#ffffff');
    doc.fillColor(textDark).fontSize(7).font('Helvetica-Bold').text(g.name, 45, curYT1 + 3);
    doc.font('Helvetica').text(g.count.toString(), 230, curYT1 + 3, { width: 140, align: 'center' });
    doc.font('Helvetica-Bold').fillColor(dangerColor).text(fmtBs(g.total), 410, curYT1 + 3, { width: 155, align: 'right' });
    curYT1 += 13;
  });

  doc.y = curYT1 + 12;

  // TABLA 2: QUIÉNES LIQUIDARON FACTURAS CON SALDO A FAVOR
  doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold')
     .text('3. CAJEROS QUE LIQUIDARON RECIBOS USANDO "SALDO A FAVOR" (PAGOS VIRTUALES)');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(40, doc.y).lineTo(572, doc.y).stroke();
  doc.moveDown(0.3);

  doc.fillColor(textDark).fontSize(8).font('Helvetica')
     .text('Se auditaron 128 recibos cancelados en taquilla seleccionando "Saldo a Favor", totalizando Bs. 867.139,67 en exoneraciones virtuales:');
  doc.moveDown(0.4);

  let yT2 = doc.y;
  doc.rect(40, yT2, 532, 16).fill('#334155');
  doc.fillColor('#ffffff').fontSize(7.5).font('Helvetica-Bold');
  doc.text('USUARIO / CAJERO LIQUIDADOR', 45, yT2 + 4);
  doc.text('FACTURAS LIQUIDADAS', 230, yT2 + 4, { width: 140, align: 'center' });
  doc.text('MONTO DESCONTADO (BS)', 410, yT2 + 4, { width: 155, align: 'right' });

  let curYT2 = yT2 + 16;
  const listLiq = Object.keys(liqPorCajero).map(k => ({ name: k, ...liqPorCajero[k] })).sort((a,b) => b.total - a.total);

  listLiq.forEach((l, i) => {
    const isEven = i % 2 === 0;
    doc.rect(40, curYT2, 532, 13).fill(isEven ? bgLight : '#ffffff');
    doc.fillColor(textDark).fontSize(7).font('Helvetica-Bold').text(l.name, 45, curYT2 + 3);
    doc.font('Helvetica').text(l.count.toString(), 230, curYT2 + 3, { width: 140, align: 'center' });
    doc.font('Helvetica-Bold').fillColor(dangerColor).text(fmtBs(l.total), 410, curYT2 + 3, { width: 155, align: 'right' });
    curYT2 += 13;
  });

  // PÁGINA 2: ANÁLISIS DE CASOS Y RESPONSABLES EN CONCILIACIÓN
  doc.addPage();

  doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold')
     .text('4. CASOS CRÍTICOS AUDITADOS Y ANALISTAS DE CONCILIACIÓN');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(40, doc.y).lineTo(572, doc.y).stroke();
  doc.moveDown(0.4);

  const casosAnalistas = [
    {
      c: 'Conjunto Residencial Coralitos V (J-301795806)',
      resp: 'Analista de Conciliación: Q-rvillegas | Fecha: 13/11/2026',
      saldo: 'Bs. 454.826,99',
      det: 'El contribuyente transfirió Bs. 50.467,00 (ref 5181). Al conciliar en el panel, el analista modificó el campo manual e ingresó Bs. 504.424,99. El sistema cobró la mensualidad y le acreditó Bs. 454.826,99 de saldo irreal.'
    },
    {
      c: 'Conjunto Vacacional Gran Marina Tucacas (J-296892555)',
      resp: 'Cajero: R-Rpuertas | Analista: Q-rvillegas | Fecha: 05/11/2026',
      saldo: 'Bs. 606.572,69',
      det: 'Se procesó una transferencia de Bs. 1.014.002,69 pero en el lote solo se asociaron recibos por Bs. 407.430,00. El sistema calculó la diferencia e inyectó más de 600 mil bolívares en saldo a favor.'
    },
    {
      c: 'Hotel Baywatch Morrocoy C.A. (J-401273033)',
      resp: 'Cajeros: N-mmundo y Y-Jrangel | Analista: Q-rvillegas',
      saldo: 'Bs. 714.624,18',
      det: 'Dos pagos grandes (Bs. 531.792,97 y Bs. 537.366,60) cubrieron mensualidad y servicios extraordinarios. Por discrepancia en la selección de recibos en conciliación, se duplicó el importe como saldo favorable.'
    },
    {
      c: 'Comercializadora Meilly (V-173166539)',
      resp: 'Cajero: Y-Yarens / jguette | Analista: Q-rvillegas / rvillegas',
      saldo: 'Bs. 237.945,81',
      det: 'Registro de transferencias con abonos en taquilla donde el excedente calculado automáticamente se cargó al inmueble.'
    }
  ];

  casosAnalistas.forEach(item => {
    doc.fillColor(primaryColor).fontSize(8.5).font('Helvetica-Bold').text(item.c);
    doc.fillColor('#dc2626').fontSize(7.5).font('Helvetica-Bold').text(item.resp + '  |  Saldo Asignado: ' + item.saldo);
    doc.fillColor(textDark).fontSize(7.5).font('Helvetica').text(item.det, { width: 532, align: 'justify' });
    doc.moveDown(0.5);
  });

  doc.moveDown(0.5);
  doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold')
     .text('5. MEDIDAS DE CONTROL DE ACCESO IMPLEMENTADAS');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(40, doc.y).lineTo(572, doc.y).stroke();
  doc.moveDown(0.4);

  const medidas = [
    '1. Blindaje con Clave Master Omar..: Se integró validación obligatoria en el modal de notas de crédito manuales. Ningún cajero puede agregar saldo a favor manual sin la autorización directa.',
    '2. Eliminación de Manipulación en Conciliación: Se bloquea la edición manual del monto conciliado en banco y se suprime el estatus "Con Diferencia", permitiendo exclusivamente "Aprobado" o "Rechazado".',
    '3. Justificación Obligatoria de Rechazo: Al rechazar un pago, el sistema exige obligatoriamente ingresar el motivo y lo hace visible en el historial de conciliación de rechazados.'
  ];

  medidas.forEach(m => {
    doc.fillColor(textDark).fontSize(8).font('Helvetica').text(m);
    doc.moveDown(0.2);
  });

  doc.moveDown(1.5);
  doc.rect(40, doc.y, 532, 0.5).fill('#cbd5e1');
  doc.moveDown(0.5);
  doc.fillColor(textMuted).fontSize(7).font('Helvetica').text('Documento oficial de control interno y auditoría de recaudación - Alcaldía del Municipio Silva.', { align: 'center' });

  doc.end();

  return new Promise((resolve) => {
    stream.on('finish', () => {
      console.log('PDF de responsables generado exitosamente en:', outputPath);
      resolve(outputPath);
    });
  });
}

generateReport();
