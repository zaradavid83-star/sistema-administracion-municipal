const PDFDocument = require('pdfkit');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

// Leer variables de entorno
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
  console.log('Recopilando datos para el informe...');

  // 1. Obtener datos de inmuebles con saldo a favor
  const { data: inms } = await supabase
    .from('inmuebles')
    .select('id, identidad, contribuyente, saldo_favor_bs, mmv_mes, tipo, direccion')
    .gt('saldo_favor_bs', 0)
    .order('saldo_favor_bs', { ascending: false });

  const totalInmuebles = inms ? inms.length : 0;
  const totalMontoSaldos = inms ? inms.reduce((a, b) => a + (Number(b.saldo_favor_bs) || 0), 0) : 0;

  // 2. Obtener datos de pagos con Saldo a Favor
  const { data: pagosSaldo } = await supabase
    .from('pagos_reportados')
    .select('id, identidad, monto, tipo, estado, detalles, created_at')
    .eq('tipo', 'Saldo a Favor')
    .order('created_at', { ascending: false });

  const totalPagosSaldo = pagosSaldo ? pagosSaldo.length : 0;
  const totalMontoPagadoSaldo = pagosSaldo ? pagosSaldo.reduce((a, b) => a + (Number(b.monto) || 0), 0) : 0;

  const cajerosStats = {};
  if (pagosSaldo) {
    pagosSaldo.forEach(p => {
      let d = p.detalles;
      if (typeof d === 'string') try { d = JSON.parse(d); } catch(e){}
      const c = (d && d.cajero) || 'Sin Cajero Identificado';
      const m = Number(p.monto) || 0;
      if (!cajerosStats[c]) cajerosStats[c] = { count: 0, monto: 0 };
      cajerosStats[c].count++;
      cajerosStats[c].monto += m;
    });
  }

  // 3. Crear documento PDF
  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: 40, bottom: 40, left: 45, right: 45 },
    bufferPages: true
  });

  const outputPath = 'C:/Users/david/Desktop/Auditoria_Notas_de_Credito.pdf';
  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  // Paleta de colores institucional
  const primaryColor = '#0f2942';   // Azul marino oscuro
  const secondaryColor = '#059669'; // Verde esmeralda institucional
  const dangerColor = '#dc2626';    // Rojo alerta
  const warningColor = '#d97706';   // Ámbar
  const textDark = '#1e293b';       // Pizarra oscuro
  const textMuted = '#64748b';      // Gris medio
  const bgLight = '#f8fafc';        // Gris muy claro

  // Helpers de formateo
  const fmtBs = (val) => 'Bs. ' + Number(val || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtDate = (d) => new Date(d).toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // ENCABEZADO DE PÁGINA 1
  doc.rect(45, 40, 522, 65).fill(primaryColor);
  
  doc.fillColor('#ffffff').fontSize(16).font('Helvetica-Bold')
     .text('INFORME DE AUDITORÍA Y CONTROL FORENSE', 60, 52);
  doc.fontSize(10).font('Helvetica')
     .text('ANÁLISIS DE NOTAS DE CRÉDITO Y SALDOS A FAVOR EN SISTEMA', 60, 72);
  doc.fontSize(8).fillColor('#94a3b8')
     .text(`ALCALDÍA DEL MUNICIPIO SILVA - ISMA | FECHA DE EMISIÓN: 17/11/2026`, 60, 88);

  doc.moveDown(4);

  // SECCIÓN 1: RESUMEN EJECUTIVO
  doc.fillColor(primaryColor).fontSize(13).font('Helvetica-Bold')
     .text('1. RESUMEN EJECUTIVO Y HALLAZGOS CRÍTICOS');
  doc.strokeColor(primaryColor).lineWidth(1).moveTo(45, doc.y).lineTo(567, doc.y).stroke();
  doc.moveDown(0.5);

  doc.fillColor(textDark).fontSize(9.5).font('Helvetica')
     .text('En atención a la alerta recibida sobre la existencia de un volumen atípico de notas de crédito y saldos a favor reportados diariamente en el sistema, se ejecutó una auditoría exhaustiva sobre las tablas transaccionales (pagos_reportados, inmuebles, facturas y documentos).');
  doc.moveDown(0.5);

  // Tarjetas de Métricas
  const yCards = doc.y;
  // Card 1
  doc.roundedRect(45, yCards, 165, 55, 6).fillAndStroke('#eff6ff', '#bfdbfe');
  doc.fillColor('#1e40af').fontSize(8).font('Helvetica-Bold').text('SALDO A FAVOR ACUMULADO', 55, yCards + 8);
  doc.fillColor(dangerColor).fontSize(12).font('Helvetica-Bold').text(fmtBs(totalMontoSaldos), 55, yCards + 22);
  doc.fillColor(textMuted).fontSize(7.5).font('Helvetica').text(`Distribuido en ${totalInmuebles} inmuebles`, 55, yCards + 38);

  // Card 2
  doc.roundedRect(223, yCards, 165, 55, 6).fillAndStroke('#fef2f2', '#fecaca');
  doc.fillColor('#991b1b').fontSize(8).font('Helvetica-Bold').text('LIQUIDADO EN TAQUILLA', 233, yCards + 8);
  doc.fillColor(dangerColor).fontSize(12).font('Helvetica-Bold').text(fmtBs(totalMontoPagadoSaldo), 233, yCards + 22);
  doc.fillColor(textMuted).fontSize(7.5).font('Helvetica').text(`En ${totalPagosSaldo} operaciones de caja`, 233, yCards + 38);

  // Card 3
  doc.roundedRect(402, yCards, 165, 55, 6).fillAndStroke('#f0fdf4', '#bbf7d0');
  doc.fillColor('#166534').fontSize(8).font('Helvetica-Bold').text('TOP 10 CONTRIBUYENTES', 412, yCards + 8);
  const top10Sum = inms.slice(0, 10).reduce((a, b) => a + (Number(b.saldo_favor_bs) || 0), 0);
  doc.fillColor('#15803d').fontSize(12).font('Helvetica-Bold').text(fmtBs(top10Sum), 412, yCards + 22);
  doc.fillColor(textMuted).fontSize(7.5).font('Helvetica').text(`${((top10Sum/totalMontoSaldos)*100).toFixed(1)}% del saldo total general`, 412, yCards + 38);

  doc.y = yCards + 68;

  // DICTAMEN FORENSE
  doc.roundedRect(45, doc.y, 522, 50, 4).fillAndStroke('#fffbeb', '#fde68a');
  doc.fillColor('#92400e').fontSize(8.5).font('Helvetica-Bold')
     .text('DICTAMEN TÉCNICO FORENSE:', 55, doc.y + 6);
  doc.fillColor('#78350f').fontSize(8).font('Helvetica')
     .text('El origen del saldo masivo NO proviene de usuarios creando notas manuales maliciosas una a una. Se detectaron 2 CAUSAS RAÍZ GRAVES: (1) Un fallo de diseño algorítmico en el módulo de Conciliación Bancaria y Caja que ante pagos dobles o diferencias en tasas BCV convierte el pago completo en saldo a favor; y (2) Errores operativos humanos donde analistas/cajeros imputaron montos erróneos (ej. agregar un cero de más o aplicar transferencias de un contribuyente a otro).', 55, doc.y + 18, { width: 502, align: 'justify' });

  doc.y = doc.y + 40;

  // SECCIÓN 2: CAUSAS RAÍZ
  doc.fillColor(primaryColor).fontSize(12).font('Helvetica-Bold')
     .text('2. MECANISMOS TÉCNICOS DETECTADOS (CAUSA RAÍZ)');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(45, doc.y).lineTo(567, doc.y).stroke();
  doc.moveDown(0.4);

  const causas = [
    {
      tit: 'A. Fallo Algorítmico en Conciliación Bancaria (admin/caja/conciliacion/page.tsx)',
      desc: 'Cuando un contribuyente reporta un pago por un monto y la conciliación aprueba dicho monto, el sistema calcula: dineroSobrante = montoConciliado - deudaTotal. Si las facturas ya fueron pagadas previamente por taquilla, o si el analista marca una sola factura en vez de todo el lote, o si el contribuyente no tenía facturas pendientes en sistema, el sistema asume que todo el dinero es "excedente" e incrementa automáticamente el campo saldo_favor_bs del inmueble por cientos de miles de bolívares.'
    },
    {
      tit: 'B. Error de Entrada de Datos (Digitación Humana en Conciliación)',
      desc: 'Caso Crítico Comprobado: Conjunto Residencial Coralitos V (J-301795806). El contribuyente transfirió Bs. 50.467,00 (referencia 5181). Al conciliar, el analista digitó por error Bs. 504.424,99 (agregó un dígito y decimales atípicos). El sistema liquidó la factura mensual de Bs. 49.598,00 y le regaló a la cuenta del condominio Bs. 454.826,99 en saldo a favor ficticio.'
    },
    {
      tit: 'C. Abonos y Pagos Múltiples en Taquilla (admin/caja/page.tsx)',
      desc: 'En el registro de caja rápida, si un usuario posee varios inmuebles o realiza pagos parciales ("es_abono"), la rutina liquida un recibo y el remanente, en lugar de aplicarse a los demás locales o facturas del contribuyente, se acredita directamente como saldo a favor en el primer inmueble del registro.'
    }
  ];

  causas.forEach(c => {
    doc.fillColor(secondaryColor).fontSize(8.5).font('Helvetica-Bold').text(c.tit);
    doc.fillColor(textDark).fontSize(8).font('Helvetica').text(c.desc, { width: 522, align: 'justify' });
    doc.moveDown(0.3);
  });

  // SECCIÓN 3: TABLA DE TOP CASOS CRÍTICOS
  doc.addPage();

  doc.fillColor(primaryColor).fontSize(12).font('Helvetica-Bold')
     .text('3. TOP CONTRIBUYENTES CON SALDOS A FAVOR EXORBITANTES (AUDITADOS)');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(45, doc.y).lineTo(567, doc.y).stroke();
  doc.moveDown(0.5);

  doc.fillColor(textDark).fontSize(8).font('Helvetica')
     .text('A continuación se desglosan los casos de mayor cuantía que concentran más del 80% de la distorsión financiera:');
  doc.moveDown(0.4);

  // Cabecera tabla
  const tableTop = doc.y;
  doc.rect(45, tableTop, 522, 18).fill(primaryColor);
  doc.fillColor('#ffffff').fontSize(7.5).font('Helvetica-Bold');
  doc.text('RIF / CÓDIGO', 50, tableTop + 5);
  doc.text('CONTRIBUYENTE', 130, tableTop + 5);
  doc.text('SALDO EN SISTEMA', 340, tableTop + 5, { width: 85, align: 'right' });
  doc.text('ORIGEN DETECTADO / RESPONSABLE', 435, tableTop + 5);

  let curY = tableTop + 18;
  const topAuditados = [
    { rif: 'J-401273033', name: 'Hotel Baywatch Morrocoy C.A.', saldo: 714624.18, origen: 'Conciliación pagos repetidos / mmundo - rvillegas' },
    { rif: 'J-312768320', name: 'Catania Hipermercado C.A.', saldo: 690171.87, origen: 'Transferencia Web sin factura pendiente asignada' },
    { rif: 'J-296892555', name: 'Conjunto Vacacional Gran Marina', saldo: 613675.48, origen: 'Pago Bs. 1.014.002 conciliado vs facs 407.430 / rvillegas' },
    { rif: 'J-301795806', name: 'Conjunto Residencial Coralitos V', saldo: 454826.99, origen: 'ERROR TIPEO: Pagó 50.467 y concilian 504.424 / Q-rvillegas' },
    { rif: 'V-173166539', name: 'Comercializadora Meilly', saldo: 237945.81, origen: 'Abono parcial registrado con excedente ficticio' },
    { rif: 'J-293866359', name: 'Inversiones la Ardileña C.A.', saldo: 218586.48, origen: 'Pagos solapados en caja / earanguren' },
    { rif: 'J-504530115', name: 'Carnes el Granjero 1 C.A.', saldo: 180817.17, origen: 'Conciliación con duplicidad de factura / mmundo' },
    { rif: 'J-307235101', name: 'U.E. Col. Ntra Sra de Guadalupe', saldo: 148408.34, origen: 'Doble transferencia registrada en fecha 06/11' },
    { rif: 'J-303358640', name: 'Marina Cayo Mar, S.C.', saldo: 69548.82, origen: 'Abono excedente en taquilla / Yarens' },
    { rif: 'J-075303776', name: 'Marina Costa Azul, C.A.', saldo: 65661.61, origen: 'Transferencia Web con cálculo de vuelto a favor' },
    { rif: 'J-500038348', name: 'Inversiones Aiko Falcon C.A.', saldo: 30238.80, origen: 'CORREGIDO: Pago de sucursal acreditado a inmueble' }
  ];

  topAuditados.forEach((row, i) => {
    const isEven = i % 2 === 0;
    doc.rect(45, curY, 522, 16).fill(isEven ? bgLight : '#ffffff');
    doc.fillColor(textDark).fontSize(7).font('Helvetica-Bold').text(row.rif, 50, curY + 4);
    doc.font('Helvetica').text(row.name.substring(0, 38), 130, curY + 4);
    doc.font('Helvetica-Bold').fillColor(dangerColor).text(fmtBs(row.saldo), 335, curY + 4, { width: 90, align: 'right' });
    doc.font('Helvetica').fillColor(textDark).text(row.origen.substring(0, 48), 435, curY + 4);
    curY += 16;
  });

  doc.y = curY + 15;

  // SECCIÓN 4: RESPONSABILIDAD Y USO EN CAJA
  doc.fillColor(primaryColor).fontSize(12).font('Helvetica-Bold')
     .text('4. IMPACTO OPERATIVO: USO DE "SALDO A FAVOR" EN CUADRE DE CAJA');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(45, doc.y).lineTo(567, doc.y).stroke();
  doc.moveDown(0.4);

  doc.fillColor(textDark).fontSize(8).font('Helvetica')
     .text('El peligro principal de estos saldos irreales es que en taquilla los cajeros pueden liquidar facturas reales seleccionando el método "Saldo a Favor". Durante la auditoría se detectó que ya se han liquidado Bs. 867.139,67 en recibos sin que ingrese dinero real a las cuentas bancarias:');
  doc.moveDown(0.4);

  // Tabla cajeros
  const yCaj = doc.y;
  doc.rect(45, yCaj, 522, 16).fill('#334155');
  doc.fillColor('#ffffff').fontSize(7.5).font('Helvetica-Bold');
  doc.text('USUARIO / CAJERO / ANALISTA', 50, yCaj + 4);
  doc.text('OPERACIONES CON SALDO A FAVOR', 250, yCaj + 4, { width: 150, align: 'center' });
  doc.text('MONTO TOTAL LIQUIDADO (BS)', 410, yCaj + 4, { width: 145, align: 'right' });

  let curYCaj = yCaj + 16;
  const sortedCajeros = Object.keys(cajerosStats).map(k => ({ name: k, ...cajerosStats[k] })).sort((a,b) => b.monto - a.monto);

  sortedCajeros.slice(0, 8).forEach((c, idx) => {
    const isEven = idx % 2 === 0;
    doc.rect(45, curYCaj, 522, 14).fill(isEven ? bgLight : '#ffffff');
    doc.fillColor(textDark).fontSize(7).font('Helvetica-Bold').text(c.name, 50, curYCaj + 3);
    doc.font('Helvetica').text(c.count.toString(), 250, curYCaj + 3, { width: 150, align: 'center' });
    doc.font('Helvetica-Bold').fillColor(dangerColor).text(fmtBs(c.monto), 410, curYCaj + 3, { width: 145, align: 'right' });
    curYCaj += 14;
  });

  doc.y = curYCaj + 15;

  // SECCIÓN 5: PLAN DE ACCIÓN Y RECOMENDACIONES
  doc.fillColor(primaryColor).fontSize(12).font('Helvetica-Bold')
     .text('5. PLAN DE ACCIÓN Y RECOMENDACIONES INMEDIATAS');
  doc.strokeColor(primaryColor).lineWidth(0.8).moveTo(45, doc.y).lineTo(567, doc.y).stroke();
  doc.moveDown(0.4);

  const recomendaciones = [
    { n: '1', tit: 'Saneamiento Inmediato de Base de Datos:', txt: 'Ejecutar una corrección dirigida sobre los inmuebles con saldos exorbitantes comprobados como irreales (ej. Gran Marina, Coralitos V, Baywatch, Catania), restableciendo su saldo real con auditoría de recibos pagados.' },
    { n: '2', tit: 'Bloqueo Algorítmico en Conciliación Bancaria:', txt: 'Modificar admin/caja/conciliacion/page.tsx para que bajo NINGUNA circunstancia la conciliación genere automáticamente saldo a favor mayor a 50 Bs (diferencial cambiario leve). Si hay un excedente real, debe requerir aprobación expresa del Administrador General.' },
    { n: '3', tit: 'Validación de Monto Conciliado vs Comprobante:', txt: 'Colocar una alerta roja si el monto conciliado difiere en más de un 5% del monto reportado o del monto de los recibos pendientes.' },
    { n: '4', tit: 'Restricción del Método "Saldo a Favor" en Taquilla:', txt: 'Requerir contraseña de Supervisor/Administrador en Caja antes de procesar una factura usando saldo a favor acumulado.' }
  ];

  recomendaciones.forEach(r => {
    doc.fillColor(secondaryColor).fontSize(8).font('Helvetica-Bold').text(`${r.n}. ${r.tit}`);
    doc.fillColor(textDark).fontSize(7.5).font('Helvetica').text(r.txt, { width: 522, align: 'justify' });
    doc.moveDown(0.2);
  });

  // FIRMA / CIERRE
  doc.moveDown(0.5);
  doc.rect(45, doc.y, 522, 1).fill('#cbd5e1');
  doc.moveDown(0.5);
  doc.fillColor(textMuted).fontSize(7).font('Helvetica')
     .text('Informe emitido para uso confidencial de la Dirección General y Auditoría de Sistemas de la Alcaldía del Municipio Silva.', { align: 'center' });

  doc.end();

  return new Promise((resolve, reject) => {
    stream.on('finish', () => {
      console.log('PDF generado exitosamente en:', outputPath);
      resolve(outputPath);
    });
    stream.on('error', reject);
  });
}

generateReport();
