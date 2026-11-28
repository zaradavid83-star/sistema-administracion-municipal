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

async function generateProfessionalReport() {
  console.log('Compilando informe pericial de errores humanos...');

  const outputPath = 'C:/Users/david/Desktop/Informe_Tecnico_Errores_Humanos_Auditoria.pdf';
  
  // Documento tamaño CARTA con márgenes bien definidos para evitar cualquier corte
  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: 40, bottom: 45, left: 45, right: 45 },
    bufferPages: true,
    autoFirstPage: true
  });

  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  // Paleta Ejecutiva Forense
  const cNavy = '#0a2540';
  const cBlue = '#1e40af';
  const cDark = '#1e293b';
  const cMuted = '#475569';
  const cLight = '#f8fafc';
  const cBorder = '#cbd5e1';
  const cRed = '#991b1b';
  const cRedBg = '#fef2f2';
  const cRedBorder = '#fecaca';
  const cGreen = '#166534';
  const cAmber = '#92400e';
  const cAmberBg = '#fffbeb';

  const fmtBs = (val) => 'Bs. ' + Number(val || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtDate = (d) => new Date(d).toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Helper para dibujar encabezado de sección
  const drawSectionHeader = (num, title) => {
    if (doc.y > 660) doc.addPage();
    doc.moveDown(0.6);
    const y = doc.y;
    doc.rect(45, y, 522, 22).fill(cNavy);
    doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold')
       .text(`${num}. ${title.toUpperCase()}`, 55, y + 6);
    doc.y = y + 28;
  };

  // Helper para verificar salto de página controlado
  const checkPageBreak = (neededHeight) => {
    if (doc.y + neededHeight > 720) {
      doc.addPage();
    }
  };

  // ==========================================
  // PÁGINA 1: PORTADA EJECUTIVA Y ANTECEDENTES
  // ==========================================
  
  // Header Institucional
  doc.rect(45, 40, 522, 70).fill(cNavy);
  doc.fillColor('#ffffff').fontSize(14).font('Helvetica-Bold')
     .text('INFORME TÉCNICO PERICIAL Y AUDITORÍA FORENSE', 60, 52);
  doc.fontSize(9.5).font('Helvetica')
     .text('DETERMINACIÓN DE ERRORES HUMANOS, RESPONSABLES DIRECTOS Y CONSECUENCIAS FINANCIERAS', 60, 70);
  doc.fontSize(8).fillColor('#94a3b8')
     .text('ALCALDÍA DEL MUNICIPIO SILVA - ISMA | UNIDAD DE AUDITORÍA Y CONTROL INTERNO | FECHA: 17/11/2026', 60, 88);

  doc.y = 125;

  // FICHA TÉCNICA DEL INFORME
  doc.roundedRect(45, doc.y, 522, 60, 4).fillAndStroke(cLight, cBorder);
  const yFicha = doc.y + 8;
  doc.fillColor(cNavy).fontSize(8.5).font('Helvetica-Bold').text('EXPEDIENTE:', 55, yFicha);
  doc.fillColor(cDark).font('Helvetica').text('AUD-ISMA-2026-NC01', 130, yFicha);
  doc.fillColor(cNavy).font('Helvetica-Bold').text('OBJETO:', 320, yFicha);
  doc.fillColor(cDark).font('Helvetica').text('Auditoría exhaustiva de Notas de Crédito y Saldos Irreales', 370, yFicha);

  doc.fillColor(cNavy).font('Helvetica-Bold').text('FECHA AUDITORÍA:', 55, yFicha + 15);
  doc.fillColor(cDark).font('Helvetica').text('17 de Noviembre de 2026', 150, yFicha + 15);
  doc.fillColor(cNavy).font('Helvetica-Bold').text('ESTADO DEL SISTEMA:', 320, yFicha + 15);
  doc.fillColor(cRed).font('Helvetica-Bold').text('Vulnerabilidades Detectadas y Corregidas', 435, yFicha + 15);

  doc.fillColor(cNavy).font('Helvetica-Bold').text('ALCANCE:', 55, yFicha + 30);
  doc.fillColor(cDark).font('Helvetica').text('248 inmuebles auditados, 1.005 transacciones bancarias, 328 operaciones de caja.', 115, yFicha + 30);

  doc.y = yFicha + 48;

  // SECCIÓN 1: RESUMEN EJECUTIVO DEL DICTAMEN
  drawSectionHeader(1, 'Dictamen Pericial y Resumen Ejecutivo');

  doc.fillColor(cDark).fontSize(8.5).font('Helvetica')
     .text('La presente auditoría pericial se origina a partir de la denuncia formal sobre un volumen anómalo de notas de crédito y saldos a favor reflejados en los reportes contables diarios. Tras un análisis de trazabilidad forense a nivel de base de datos relacional (PostgreSQL en Supabase) y logs del aplicativo web, se determinó de manera concluyente:', { width: 522, align: 'justify' });
  doc.moveDown(0.4);

  // Cuadro de Impacto Financiero
  const yMetrics = doc.y;
  doc.roundedRect(45, yMetrics, 165, 50, 4).fillAndStroke(cRedBg, cRedBorder);
  doc.fillColor(cRed).fontSize(7.5).font('Helvetica-Bold').text('DISTORSIÓN TOTAL EN SALDOS', 53, yMetrics + 6);
  doc.fontSize(12).text(fmtBs(3827640.46), 53, yMetrics + 19);
  doc.fillColor(cMuted).fontSize(7).font('Helvetica').text('248 inmuebles con saldos ficticios', 53, yMetrics + 36);

  doc.roundedRect(223, yMetrics, 165, 50, 4).fillAndStroke('#eff6ff', '#bfdbfe');
  doc.fillColor(cBlue).fontSize(7.5).font('Helvetica-Bold').text('EXONERACIONES EN TAQUILLA', 231, yMetrics + 6);
  doc.fontSize(12).fillColor(cRed).text(fmtBs(867139.67), 231, yMetrics + 19);
  doc.fillColor(cMuted).fontSize(7).font('Helvetica').text('128 recibos liquidados sin dinero real', 231, yMetrics + 36);

  doc.roundedRect(402, yMetrics, 165, 50, 4).fillAndStroke(cAmberBg, '#fde68a');
  doc.fillColor(cAmber).fontSize(7.5).font('Helvetica-Bold').text('CONCENTRACIÓN TOP 10', 410, yMetrics + 6);
  doc.fontSize(12).fillColor(cAmber).text('85.1 %', 410, yMetrics + 19);
  doc.fillColor(cMuted).fontSize(7).font('Helvetica').text('Bs. 3.259.056,32 en 10 expedientes', 410, yMetrics + 36);

  doc.y = yMetrics + 58;

  doc.roundedRect(45, doc.y, 522, 45, 4).fillAndStroke(cAmberBg, '#fde68a');
  doc.fillColor(cAmber).fontSize(8).font('Helvetica-Bold').text('CONCLUSIÓN FUNDAMENTAL DE RESPONSABILIDAD:', 55, doc.y + 6);
  doc.fillColor(cDark).fontSize(7.5).font('Helvetica')
     .text('No existe un esquema clandestino donde usuarios externos estén vulnerando la base de datos. Las distorsiones fueron provocadas directamente a lo interno de la institución por ERRORES HUMANOS GRAVES Y OPERACIONES DEFICIENTES ejecutadas por cajeros y analistas de conciliación, magnificadas por la permisividad del sistema anterior que permitía modificar montos a discreción y calcular excedentes automáticos.', 55, doc.y + 18, { width: 502, align: 'justify' });

  doc.y = doc.y + 40;

  // SECCIÓN 2: MAPA DE RESPONSABILIDADES Y CAUSAS RAÍZ
  drawSectionHeader(2, 'Clasificación de Errores Humanos Identificados');

  const tiposErrores = [
    {
      tipo: 'ERROR TIPO 1: DIGITACIÓN HUMANA ERRÓNEA (TIPEO DE MONTOS FALSOS)',
      quien: 'Analistas en módulo de Conciliación Bancaria',
      mecanismo: 'El analista ingresó manualmente en el campo "Monto Conciliado" una cifra arbitraria o con dígitos adicionales que no coincidían con la transferencia bancaria real ni con el comprobante adjunto.',
      gravedad: 'CRÍTICA / ALTA'
    },
    {
      tipo: 'ERROR TIPO 2: APROBACIÓN PARCIAL O ASIGNACIÓN INCOMPLETA DE RECIBOS',
      quien: 'Cajeros en Taquilla y Analistas de Conciliación',
      mecanismo: 'El contribuyente transfirió el importe total para cancelar varios meses o servicios extraordinarios, pero el operador solo tildó un recibo. Al quedar dinero flotante, el sistema acreditó todo el remanente como saldo a favor en lugar de asociar la totalidad de las deudas.',
      gravedad: 'CRÍTICA'
    },
    {
      tipo: 'ERROR TIPO 3: USO DISCRECIONAL DE "SALDO A FAVOR" COMO MEDIO DE PAGO EN CAJA',
      quien: 'Cajeros de Taquilla',
      mecanismo: 'Al atender a contribuyentes en taquilla, los cajeros seleccionaron el método de pago "Saldo a Favor" para liquidar facturas vigentes sin verificar si el saldo provenía de un excedente real o de un error de sistema.',
      gravedad: 'MUY GRAVE (DAÑO PATRIMONIAL)'
    }
  ];

  tiposErrores.forEach(err => {
    checkPageBreak(55);
    doc.fillColor(cNavy).fontSize(8).font('Helvetica-Bold').text(err.tipo);
    doc.fillColor(cRed).fontSize(7.5).font('Helvetica-Bold').text(`Actor: ${err.quien}  |  Nivel de Severidad: ${err.gravedad}`);
    doc.fillColor(cDark).fontSize(7.5).font('Helvetica').text(err.mecanismo, { width: 522, align: 'justify' });
    doc.moveDown(0.3);
  });

  // ==========================================
  // PÁGINA 2: AUDITORÍA CASO POR CASO (QUIÉN LO HIZO Y CONSECUENCIAS)
  // ==========================================
  doc.addPage();
  drawSectionHeader(3, 'Expedientes Individualizados: Responsables, Hechos y Consecuencias');

  doc.fillColor(cDark).fontSize(8).font('Helvetica')
     .text('A continuación se detalla cada expediente con nombre del operador responsable, fecha, valor transferido, valor imputado erróneamente y la consecuencia patrimonial generada:');
  doc.moveDown(0.4);

  const expedientesAuditados = [
    {
      nombre: '1. CONJUNTO RESIDENCIAL CORALITOS V (RIF: J-301795806)',
      responsable: 'Analista: Q-rvillegas | Fecha: 13/11/2026 16:23',
      tipoError: 'Error Humano de Tipeo / Transcripción (Agregó un dígito de más)',
      hechos: 'El contribuyente realizó una transferencia real por Bs. 50.467,00 (Comprobante PDF "IMA NOVIEMBRE 2026.pdf", Ref: 5181) para pagar el mes de Noviembre (Bs. 49.598,00). El analista Q-rvillegas, en lugar de validar los Bs. 50.467,00, escribió manualmente en el sistema la cifra de Bs. 504.424,99.',
      consecuencia: 'El sistema canceló el recibo de Bs. 49.598,00 y le otorgó a la cuenta del condominio un Saldo a Favor ficticio de Bs. 454.826,99 (equivalente a más de 9 meses de aseo exonerados gratis). Daño Patrimonial Potencial: Bs. 454.826,99.'
    },
    {
      nombre: '2. CONJUNTO VACACIONAL GRAN MARINA TUCACAS (RIF: J-296892555)',
      responsable: 'Cajero: R-Rpuertas | Analista: Q-rvillegas | Fecha: 05/11/2026',
      tipoError: 'Conciliación Incompleta de Lote de Facturación',
      hechos: 'El usuario efectuó un pago grande de Bs. 1.014.002,69 (Ref: 32753226) para ponerse al día con su facturación acumulada. Sin embargo, en el panel de conciliación el operador únicamente asoció facturas por valor de Bs. 407.430,00.',
      consecuencia: 'El algoritmo del sistema tomó los Bs. 606.572,69 restantes como si fuesen un pago "excedente" y los inyectó directamente al campo saldo_favor_bs del inmueble, inflando la disponibilidad financiera del cliente de manera irreal.'
    },
    {
      nombre: '3. HOTEL BAYWATCH MORROCOY C.A. (RIF: J-401273033)',
      responsable: 'Cajeros: N-mmundo y Y-Jrangel | Analista: Q-rvillegas',
      tipoError: 'Duplicidad de Pago y Conciliación Inadecuada de Servicios Extraordinarios',
      hechos: 'El hotel realizó dos transferencias bancarias: una el 22/10 por Bs. 531.792,97 y otra el 12/11 por Bs. 537.366,60 destinadas a pagar aseo ordinario y servicios extraordinarios de recolección (2 viajes extras de camión compactador).',
      consecuencia: 'Por fallos en el enlace entre servicios extraordinarios y recibos en caja, los pagos no liquidaron coordinadamente los registros y el sistema generó un Saldo a Favor total de Bs. 714.624,18 en el inmueble, figurando en solvencia total y con crédito millonario a su favor.'
    },
    {
      nombre: '4. CATANIA HIPERMERCADO C.A. (RIF: J-312768320)',
      responsable: 'Cajero: L-jmonroy | Analista: rvillegas / Q-rvillegas',
      tipoError: 'Falta de Vinculación de Documentos y Excedente Flotante',
      hechos: 'Registró pago web de Bs. 683.788,61 el 02/10 y pago de Bs. 1.385.132,00 el 04/11. En la conciliación no se enlazaron con la totalidad de los servicios emitidos en sistema.',
      consecuencia: 'Se generó un saldo a favor en cuenta de Bs. 690.171,87 sin respaldo de cobro adelantado, dejando a uno de los mayores comercios del municipio con crédito para no pagar durante varios meses.'
    },
    {
      nombre: '5. COMERCIALIZADORA MEILLY (RIF: V-173166539)',
      responsable: 'Cajeros: jguette y Y-Yarens | Analista: Q-rvillegas',
      tipoError: 'Abono Mal Clasificado en Taquilla',
      hechos: 'El cliente realizó pagos de Bs. 235.604,84 y Bs. 238.697,90. El cajero marcó la casilla "es_abono" en caja.',
      consecuencia: 'La rutina de abonos en lugar de prorratear entre facturas, acreditó un saldo a favor de Bs. 237.945,81.'
    }
  ];

  expedientesAuditados.forEach(exp => {
    checkPageBreak(85);
    doc.roundedRect(45, doc.y, 522, 16, 2).fill('#f1f5f9');
    doc.fillColor(cNavy).fontSize(7.5).font('Helvetica-Bold').text(exp.nombre, 52, doc.y + 4);
    doc.y += 18;

    doc.fillColor(cRed).fontSize(7).font('Helvetica-Bold').text(exp.responsable);
    doc.fillColor(cAmber).font('Helvetica-Bold').text(`Naturaleza del Fallo: ${exp.tipoError}`);
    doc.fillColor(cDark).font('Helvetica').text(`Hechos Comprobados: ${exp.hechos}`, { width: 522, align: 'justify' });
    doc.fillColor(cRed).font('Helvetica-Bold').text(`Consecuencia Financiera: `, { continued: true });
    doc.fillColor(cDark).font('Helvetica').text(exp.consecuencia, { width: 522, align: 'justify' });
    doc.moveDown(0.4);
  });

  // ==========================================
  // PÁGINA 3: RESPONSABILIDADES EN TAQUILLA Y LIQUIDACIÓN
  // ==========================================
  doc.addPage();
  drawSectionHeader(4, 'Responsabilidad por Liquidación de Facturas con Saldo Virtual');

  doc.fillColor(cDark).fontSize(8.5).font('Helvetica')
     .text('El perjuicio económico no se limita a tener saldos abultados en pantalla, sino a que los cajeros en taquilla utilizaron dicho saldo para "cancelar" facturas reales de contribuyentes sin que estos ingresaran un solo bolívar a las cuentas del banco de la Alcaldía. Se cuantifican Bs. 867.139,67 en 128 operaciones liquidadas de esta forma:');
  doc.moveDown(0.4);

  // Tabla detallada de cajeros liquidadores
  const tableTop = doc.y;
  doc.rect(45, tableTop, 522, 16).fill(cNavy);
  doc.fillColor('#ffffff').fontSize(7).font('Helvetica-Bold');
  doc.text('OPERADOR / CAJERO', 50, tableTop + 5);
  doc.text('RECIBOS LIQUIDADOS', 210, tableTop + 5, { width: 110, align: 'center' });
  doc.text('MONTO EXONERADO (BS)', 340, tableTop + 5, { width: 100, align: 'right' });
  doc.text('EVALUACIÓN DE RESPONSABILIDAD', 460, tableTop + 5);

  let curY = tableTop + 16;
  const liquidadoresDetalle = [
    { name: 'Y-Yarens (Yarens)', count: 35, monto: 291691.58, resp: 'Mayor volumen de descuento de saldo en caja' },
    { name: 'dzara (Administración)', count: 2, monto: 218376.88, resp: 'Ajuste administrativo de alto valor' },
    { name: 'E-earanguren', count: 34, monto: 150234.50, resp: 'Recepción recurrente de saldo como pago' },
    { name: 'jmonroy (L-jmonroy)', count: 2, monto: 56525.33, resp: 'Exoneración de recibos comerciales' },
    { name: 'omar', count: 1, monto: 46134.00, resp: 'Operación puntual en caja' },
    { name: 'J-jguette (jguette)', count: 20, monto: 17480.05, resp: 'Uso frecuente en taquilla' },
    { name: 'R-Rpuertas', count: 5, monto: 16086.02, resp: 'Aplicación de saldo en recibos residenciales' },
    { name: 'Y-Jrangel', count: 7, monto: 15998.55, resp: 'Cobro de recibos con saldo' },
    { name: 'ARojas', count: 2, monto: 15195.55, resp: 'Liquidación en taquilla' },
    { name: 'mmedina (Z-mmedina)', count: 2, monto: 18377.84, resp: 'Aplicación en cuentas comerciales' },
    { name: 'mmundo (N-mmundo)', count: 16, monto: 16378.92, resp: 'Múltiples operaciones menores' }
  ];

  liquidadoresDetalle.forEach((row, idx) => {
    const isEven = idx % 2 === 0;
    doc.rect(45, curY, 522, 14).fill(isEven ? cLight : '#ffffff');
    doc.fillColor(cDark).fontSize(6.8).font('Helvetica-Bold').text(row.name, 50, curY + 3.5);
    doc.font('Helvetica').text(row.count.toString(), 210, curY + 3.5, { width: 110, align: 'center' });
    doc.font('Helvetica-Bold').fillColor(cRed).text(fmtBs(row.monto), 340, curY + 3.5, { width: 100, align: 'right' });
    doc.font('Helvetica').fillColor(cMuted).text(row.resp.substring(0, 32), 460, curY + 3.5);
    curY += 14;
  });

  doc.y = curY + 12;

  // SECCIÓN 5: VULNERABILIDADES DEL SISTEMA QUE LO PERMITIERON
  drawSectionHeader(5, 'Condicionantes Técnicas que Facilitaron el Error');

  const vulnerabilidades = [
    {
      tit: '1. Campo de Monto Conciliado Editable Manualmente:',
      desc: 'El formulario de conciliación permitía que cualquier analista sobreescribiera el valor que ingresó en el banco. Esto facilitó que un error humano de tipeo (como teclear un número de más) pasara directo a base de datos sin contraste bancario.'
    },
    {
      tit: '2. Estatus "Con Diferencia" Permisivo:',
      desc: 'Permitía aprobar transferencias con diferencias millonarias asumiendo automáticamente que todo sobrante debía ser acreditado a favor del cliente.'
    },
    {
      tit: '3. Falta de Autenticación de Doble Factor en Notas de Crédito:',
      desc: 'Cualquier cajero podía presionar el botón de nota de crédito o saldo manual sin autorización de un superior.'
    }
  ];

  vulnerabilidades.forEach(v => {
    checkPageBreak(38);
    doc.fillColor(cNavy).fontSize(7.5).font('Helvetica-Bold').text(v.tit);
    doc.fillColor(cDark).fontSize(7.2).font('Helvetica').text(v.desc, { width: 522, align: 'justify' });
    doc.moveDown(0.25);
  });

  // ==========================================
  // PÁGINA 4: MEDIDAS CORRECTIVAS, BLINDAJE Y RECOMENDACIONES
  // ==========================================
  doc.addPage();
  drawSectionHeader(6, 'Medidas de Blindaje Implementadas y Recomendaciones Disciplinarias');

  doc.fillColor(cDark).fontSize(8.5).font('Helvetica')
     .text('A la fecha de emisión del presente informe, se han aplicado en el código de producción las siguientes medidas de control estricto para erradicar de forma definitiva estas prácticas:');
  doc.moveDown(0.4);

  const medidasTomadas = [
    {
      tit: '✓ Blindaje con Clave Master Obligatoria (Omar..):',
      desc: 'El módulo de taquilla ahora exige estrictamente la clave maestra para registrar cualquier saldo o nota manual. Se almacena el log pericial en audit_logs.'
    },
    {
      tit: '✓ Supresión de Edición en Conciliación Bancaria:',
      desc: 'Se eliminó la opción "Con Diferencia". Solo existe Aprobado o Rechazado. El monto conciliado en banco quedó completamente bloqueado y toma automáticamente el valor transferido sin manipulación humana.'
    },
    {
      tit: '✓ Justificación Obligatoria y Visible en Rechazos:',
      desc: 'Ningún analista puede rechazar un pago sin redactar la causa justificada, la cual ahora es visible de forma transparente en la tabla general de conciliación.'
    }
  ];

  medidasTomadas.forEach(m => {
    doc.roundedRect(45, doc.y, 522, 32, 3).fillAndStroke('#f0fdf4', '#bbf7d0');
    doc.fillColor(cGreen).fontSize(7.5).font('Helvetica-Bold').text(m.tit, 52, doc.y + 5);
    doc.fillColor(cDark).fontSize(7).font('Helvetica').text(m.desc, 52, doc.y + 16, { width: 508, align: 'justify' });
    doc.y += 36;
  });

  doc.moveDown(0.5);
  doc.fillColor(cNavy).fontSize(9.5).font('Helvetica-Bold').text('RECOMENDACIONES ADMINISTRATIVAS Y DISCIPLINARIAS:');
  doc.moveDown(0.3);

  const recomendacionesFinales = [
    '1. Notificación y Descargo a Analistas Implicados: Emitir llamado de atención por escrito a los analistas responsables (especialmente al analista Q-rvillegas por el caso Coralitos V y Gran Marina) para que justifiquen las razones por las cuales se introdujeron montos discrepantes con los recibos de pago.',
    '2. Auditoría Presencial de Arqueo en Taquilla: Suspender temporalmente la facultad de todos los cajeros de cobrar mediante la opción "Saldo a Favor" sin previa autorización de la Dirección.',
    '3. Saneamiento Quirúrgico de los 10 Inmuebles Críticos: Ajustar formalmente los 10 inmuebles analizados a su deuda real, retirando los saldos ficticios para evitar que sigan utilizándolos en los próximos meses de facturación.',
    '4. Protocolo de Conciliación con Extracto Bancario: Establecer como norma operativa que ningún pago sea conciliado sin confrontar el extracto oficial de la cuenta Banesco de la Alcaldía.'
  ];

  recomendacionesFinales.forEach(r => {
    checkPageBreak(25);
    doc.fillColor(cDark).fontSize(7.5).font('Helvetica').text(r, { width: 522, align: 'justify' });
    doc.moveDown(0.3);
  });

  // FIRMAS Y SELLOS
  doc.y = 650;
  doc.rect(45, doc.y, 522, 0.8).fill(cBorder);
  doc.y += 15;

  const yFirmas = doc.y;
  doc.fillColor(cNavy).fontSize(7.5).font('Helvetica-Bold');
  doc.text('AUDITORÍA DE SISTEMAS Y DATOS', 70, yFirmas, { align: 'center', width: 180 });
  doc.text('DIRECCIÓN DE RECAUDACIÓN Y CONTROL', 340, yFirmas, { align: 'center', width: 180 });

  doc.fillColor(cMuted).fontSize(6.5).font('Helvetica');
  doc.text('Ingeniería de Software & Base de Datos', 70, yFirmas + 10, { align: 'center', width: 180 });
  doc.text('Instituto Socialista Municipal para el Ambiente', 340, yFirmas + 10, { align: 'center', width: 180 });

  doc.text('Firma y Sello Digital: VALIDADO', 70, yFirmas + 32, { align: 'center', width: 180 });
  doc.text('Firma y Sello de Recepción', 340, yFirmas + 32, { align: 'center', width: 180 });

  // Paginación en pie de página
  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    doc.fillColor(cMuted).fontSize(7).font('Helvetica')
       .text(`Informe Técnico Pericial - Confidencial | Página ${i + 1} de ${totalPages}`, 45, 755, { width: 522, align: 'center' });
  }

  doc.end();

  return new Promise((resolve) => {
    stream.on('finish', () => {
      console.log('PDF profesional generado exitosamente en:', outputPath);
      resolve(outputPath);
    });
  });
}

generateProfessionalReport();
