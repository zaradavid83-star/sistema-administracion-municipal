const PDFDocument = require('pdfkit');
const fs = require('fs');

async function generateHumanErrorsReport() {
  console.log('Compilando informe pericial enfocado exclusivamente en errores humanos...');

  const outputPath = 'C:/Users/david/Desktop/Informe_Tecnico_Errores_Humanos_Auditoria.pdf';
  
  // Tamaño CARTA con márgenes bien holgados para garantizar cero cortes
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

  const drawSectionHeader = (num, title) => {
    if (doc.y > 660) doc.addPage();
    doc.moveDown(0.6);
    const y = doc.y;
    doc.rect(45, y, 522, 22).fill(cNavy);
    doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold')
       .text(`${num}. ${title.toUpperCase()}`, 55, y + 6);
    doc.y = y + 28;
  };

  const checkPageBreak = (neededHeight) => {
    if (doc.y + neededHeight > 720) {
      doc.addPage();
    }
  };

  // ==========================================
  // PÁGINA 1: PORTADA EJECUTIVA Y ANTECEDENTES
  // ==========================================
  doc.rect(45, 40, 522, 70).fill(cNavy);
  doc.fillColor('#ffffff').fontSize(14).font('Helvetica-Bold')
     .text('INFORME TÉCNICO FORENSE DE AUDITORÍA INTERNA', 60, 52);
  doc.fontSize(9.5).font('Helvetica')
     .text('DETERMINACIÓN DE ERRORES HUMANOS OPERATIVOS, RESPONSABLES Y CONSECUENCIAS', 60, 70);
  doc.fontSize(8).fillColor('#94a3b8')
     .text('ALCALDÍA DEL MUNICIPIO SILVA - ISMA | DIRECCIÓN DE AUDITORÍA Y CONTROL | FECHA: 17/11/2026', 60, 88);

  doc.y = 125;

  // FICHA TÉCNICA
  doc.roundedRect(45, doc.y, 522, 60, 4).fillAndStroke(cLight, cBorder);
  const yFicha = doc.y + 8;
  doc.fillColor(cNavy).fontSize(8.5).font('Helvetica-Bold').text('EXPEDIENTE:', 55, yFicha);
  doc.fillColor(cDark).font('Helvetica').text('AUD-ISMA-2026-EH01', 130, yFicha);
  doc.fillColor(cNavy).font('Helvetica-Bold').text('OBJETO:', 320, yFicha);
  doc.fillColor(cDark).font('Helvetica').text('Auditoría forense sobre errores humanos en notas y saldos', 370, yFicha);

  doc.fillColor(cNavy).font('Helvetica-Bold').text('FECHA AUDITORÍA:', 55, yFicha + 15);
  doc.fillColor(cDark).font('Helvetica').text('17 de Noviembre de 2026', 150, yFicha + 15);
  doc.fillColor(cNavy).font('Helvetica-Bold').text('RESPONSABILIDAD:', 320, yFicha + 15);
  doc.fillColor(cRed).font('Helvetica-Bold').text('Errores Operativos de Cajeros y Analistas', 425, yFicha + 15);

  doc.fillColor(cNavy).font('Helvetica-Bold').text('ALCANCE:', 55, yFicha + 30);
  doc.fillColor(cDark).font('Helvetica').text('248 inmuebles auditados, 1.005 transacciones bancarias, 328 operaciones de caja.', 115, yFicha + 30);

  doc.y = yFicha + 48;

  // SECCIÓN 1: RESUMEN EJECUTIVO
  drawSectionHeader(1, 'Dictamen de Auditoría y Resumen Ejecutivo');

  doc.fillColor(cDark).fontSize(8.5).font('Helvetica')
     .text('En atención a las inconsistencias detectadas en la emisión de notas de crédito y la acumulación de saldos a favor atípicos en los balances de recaudación, se practicó una auditoría pericial exhaustiva sobre el historial de transacciones bancarias, recibos cancelados y registros de auditoría. El análisis forense concluye que la distorsión financiera obedece de manera determinante a:', { width: 522, align: 'justify' });
  doc.moveDown(0.4);

  // Tarjetas de Métricas de Impacto
  const yMetrics = doc.y;
  doc.roundedRect(45, yMetrics, 165, 50, 4).fillAndStroke(cRedBg, cRedBorder);
  doc.fillColor(cRed).fontSize(7.5).font('Helvetica-Bold').text('SALDOS FICTICIOS GENERADOS', 53, yMetrics + 6);
  doc.fontSize(12).text(fmtBs(3827640.46), 53, yMetrics + 19);
  doc.fillColor(cMuted).fontSize(7).font('Helvetica').text('Acumulados en 248 inmuebles', 53, yMetrics + 36);

  doc.roundedRect(223, yMetrics, 165, 50, 4).fillAndStroke('#eff6ff', '#bfdbfe');
  doc.fillColor(cBlue).fontSize(7.5).font('Helvetica-Bold').text('RECIBOS LIQUIDADOS SIN PAGO', 231, yMetrics + 6);
  doc.fontSize(12).fillColor(cRed).text(fmtBs(867139.67), 231, yMetrics + 19);
  doc.fillColor(cMuted).fontSize(7).font('Helvetica').text('128 recibos reales cobrados con saldo', 231, yMetrics + 36);

  doc.roundedRect(402, yMetrics, 165, 50, 4).fillAndStroke(cAmberBg, '#fde68a');
  doc.fillColor(cAmber).fontSize(7.5).font('Helvetica-Bold').text('CONCENTRACIÓN DE ERRORES', 410, yMetrics + 6);
  doc.fontSize(12).fillColor(cAmber).text('85.1 %', 410, yMetrics + 19);
  doc.fillColor(cMuted).fontSize(7).font('Helvetica').text('Bs. 3.259.056,32 en 10 expedientes clave', 410, yMetrics + 36);

  doc.y = yMetrics + 58;

  doc.roundedRect(45, doc.y, 522, 45, 4).fillAndStroke(cRedBg, cRedBorder);
  doc.fillColor(cRed).fontSize(8).font('Helvetica-Bold').text('DICTAMEN SOBRE ERRORES HUMANOS OPERATIVOS:', 55, doc.y + 6);
  doc.fillColor(cDark).fontSize(7.5).font('Helvetica')
     .text('La auditoría descarta la existencia de manipulación externa o fallas fortuitas. Las diferencias patrimoniales fueron provocadas exclusivamente por ERRORES HUMANOS DE OPERACIÓN: negligencia al transcribir montos bancarios (tipeo incorrecto), omisión al vincular la totalidad de las facturas del contribuyente en conciliación, y la aplicación indebida de saldos virtuales por parte de cajeros en taquilla para liquidar recibos reales.', 55, doc.y + 18, { width: 502, align: 'justify' });

  doc.y = doc.y + 40;

  // SECCIÓN 2: TIPOLOGÍA DE ERRORES HUMANOS
  drawSectionHeader(2, 'Tipología y Mecánica de los Errores Humanos Identificados');

  const tiposErrores = [
    {
      tipo: '1. ERROR HUMANO DE TRANSCRIPCIÓN Y TIPEO (DIGITACIÓN ERRADA DE MONTOS)',
      quien: 'Analistas en módulo de Conciliación Bancaria',
      mecanismo: 'El analista transcribió manualmente una cifra equivocada, introduciendo dígitos adicionales o alterando el importe transferido respecto al comprobante bancario emitido por la institución financiera.',
      gravedad: 'CRÍTICA (Generación directa de saldo fantasma millonario)'
    },
    {
      tipo: '2. ERROR HUMANO DE SELECCIÓN PARCIAL Y OMISIÓN DE FACTURAS',
      quien: 'Cajeros de Taquilla y Analistas de Conciliación',
      mecanismo: 'A pesar de que el contribuyente canceló el monto total de su deuda (múltiples meses o servicios especiales), el operador seleccionó únicamente un recibo en lugar de la totalidad. El importe no imputado quedó flotante y se acreditó indebidamente a favor del cliente.',
      gravedad: 'MUY GRAVE (Distorsión contable de la deuda real)'
    },
    {
      tipo: '3. ERROR HUMANO DE COBRO IRREGULAR MEDIANTE "SALDO A FAVOR" EN TAQUILLA',
      quien: 'Cajeros en Módulo de Caja',
      mecanismo: 'Los cajeros liquidaron recibos vigentes seleccionando como medio de cobro "Saldo a Favor", sin constatar que el contribuyente hubiese cancelado ese dinero en banco ni solicitar verificación previa a la Administración.',
      gravedad: 'DAÑO PATRIMONIAL DIRECTO (Recibos extinguidos sin ingreso financiero)'
    }
  ];

  tiposErrores.forEach(err => {
    checkPageBreak(55);
    doc.fillColor(cNavy).fontSize(8).font('Helvetica-Bold').text(err.tipo);
    doc.fillColor(cRed).fontSize(7.5).font('Helvetica-Bold').text(`Responsable del Rol: ${err.quien}  |  Severidad: ${err.gravedad}`);
    doc.fillColor(cDark).fontSize(7.5).font('Helvetica').text(err.mecanismo, { width: 522, align: 'justify' });
    doc.moveDown(0.35);
  });

  // ==========================================
  // PÁGINA 2: AUDITORÍA CASO POR CASO (QUIÉN LO HIZO Y CONSECUENCIAS)
  // ==========================================
  doc.addPage();
  drawSectionHeader(3, 'Expedientes Individualizados: Responsables, Hechos y Consecuencias');

  doc.fillColor(cDark).fontSize(8).font('Helvetica')
     .text('Se documentan a continuación los casos individuales auditados donde quedó plenamente demostrada la actuación humana errónea:');
  doc.moveDown(0.4);

  const expedientesAuditados = [
    {
      nombre: 'EXPEDIENTE 1: CONJUNTO RESIDENCIAL CORALITOS V (RIF: J-301795806)',
      responsable: 'Operador Responsable: Analista Q-rvillegas | Fecha: 13/11/2026 16:23',
      tipoError: 'Error Humano de Tipeo / Transcripción (Agregó un dígito de más)',
      hechos: 'El contribuyente transfirió exactamente Bs. 50.467,00 (Comprobante Banesco Ref: 5181 adjunto) para pagar su mensualidad de Noviembre de Bs. 49.598,00. El analista Q-rvillegas, por descuido al digitar en el formulario, introdujo la cifra de Bs. 504.424,99.',
      consecuencia: 'Se cobró el mes de Bs. 49.598,00 y se acreditó un Saldo a Favor indebido de Bs. 454.826,99 a favor del condominio. Consecuencia: El contribuyente quedó con saldo suficiente para no pagar aseo durante más de 9 meses.'
    },
    {
      nombre: 'EXPEDIENTE 2: CONJUNTO VACACIONAL GRAN MARINA TUCACAS (RIF: J-296892555)',
      responsable: 'Operadores Responsables: Cajero R-Rpuertas | Analista Q-rvillegas | Fecha: 05/11/2026',
      tipoError: 'Omisión Humana en la Selección de Facturas al Conciliar',
      hechos: 'El contribuyente transfirió Bs. 1.014.002,69 para liquidar su deuda acumulada. El operador en pantalla solo tildó facturas por Bs. 407.430,00, omitiendo marcar las demás facturas pendientes que el cliente pretendía cancelar.',
      consecuencia: 'El dinero restante no asignado (Bs. 606.572,69) fue imputado como saldo a favor en cuenta. Consecuencia: Disponibilidad ficticia de más de seiscientos mil bolívares en manos del contribuyente.'
    },
    {
      nombre: 'EXPEDIENTE 3: HOTEL BAYWATCH MORROCOY C.A. (RIF: J-401273033)',
      responsable: 'Operadores Responsables: Cajeros N-mmundo y Y-Jrangel | Analista Q-rvillegas',
      tipoError: 'Duplicidad Operativa y Error al Imputar Pagos de Servicios Extraordinarios',
      hechos: 'El establecimiento realizó dos transferencias (Bs. 531.792,97 el 22/10 y Bs. 537.366,60 el 12/11) correspondientes al servicio ordinario y 2 viajes extraordinarios de compactadora. Los operadores no asociaron correctamente las órdenes de servicio.',
      consecuencia: 'Los pagos fueron cobrados pero a su vez acreditados en paralelo como saldo favorable, generando Bs. 714.624,18 en saldos irreales. Consecuencia: Pérdida de control del cobro real del servicio especial prestado.'
    },
    {
      nombre: 'EXPEDIENTE 4: CATANIA HIPERMERCADO C.A. (RIF: J-312768320)',
      responsable: 'Operadores Responsables: Cajero L-jmonroy | Analistas rvillegas / Q-rvillegas',
      tipoError: 'Omisión de Vinculación y Creación de Saldo No Justificado',
      hechos: 'Se procesaron transferencias de Bs. 683.788,61 y Bs. 1.385.132,00. El personal no enlazó la totalidad de los conceptos facturados en el periodo.',
      consecuencia: 'Se generó un saldo a favor en cuenta de Bs. 690.171,87. Consecuencia: Uno de los mayores contribuyentes comerciales del municipio quedó exonerado de facto por varios meses venideros.'
    },
    {
      nombre: 'EXPEDIENTE 5: COMERCIALIZADORA MEILLY (RIF: V-173166539)',
      responsable: 'Operadores Responsables: Cajeros jguette y Y-Yarens | Analista Q-rvillegas',
      tipoError: 'Mala Clasificación de Operación de Abono',
      hechos: 'El cajero tildó la opción de "es_abono" sin realizar el prorrateo respectivo entre los locales del contribuyente.',
      consecuencia: 'Se acreditó un saldo a favor de Bs. 237.945,81 en lugar de extinguir la deuda pendiente.'
    }
  ];

  expedientesAuditados.forEach(exp => {
    checkPageBreak(85);
    doc.roundedRect(45, doc.y, 522, 16, 2).fill('#f1f5f9');
    doc.fillColor(cNavy).fontSize(7.5).font('Helvetica-Bold').text(exp.nombre, 52, doc.y + 4);
    doc.y += 18;

    doc.fillColor(cRed).fontSize(7).font('Helvetica-Bold').text(exp.responsable);
    doc.fillColor(cAmber).font('Helvetica-Bold').text(`Tipo de Fallo: ${exp.tipoError}`);
    doc.fillColor(cDark).font('Helvetica').text(`Hechos: ${exp.hechos}`, { width: 522, align: 'justify' });
    doc.fillColor(cRed).font('Helvetica-Bold').text(`Consecuencia: `, { continued: true });
    doc.fillColor(cDark).font('Helvetica').text(exp.consecuencia, { width: 522, align: 'justify' });
    doc.moveDown(0.4);
  });

  // ==========================================
  // PÁGINA 3: IMPACTO EN TAQUILLA (LIQUIDACIONES)
  // ==========================================
  doc.addPage();
  drawSectionHeader(4, 'Responsabilidad por Liquidación Indebida de Facturas en Taquilla');

  doc.fillColor(cDark).fontSize(8.5).font('Helvetica')
     .text('La mayor consecuencia económica ocurrió en taquilla, donde los cajeros utilizaron estos saldos irreales para cancelar facturas ordinarias vigentes seleccionando el método "Saldo a Favor". Esto ocasionó que se emitieran recibos de solvencia y cancelación a contribuyentes sin que ingresara dinero a las cuentas bancarias de la institución:');
  doc.moveDown(0.4);

  // Tabla detallada de cajeros liquidadores
  const tableTop = doc.y;
  doc.rect(45, tableTop, 522, 16).fill(cNavy);
  doc.fillColor('#ffffff').fontSize(7).font('Helvetica-Bold');
  doc.text('OPERADOR / CAJERO', 50, tableTop + 5);
  doc.text('RECIBOS CANCELADOS', 210, tableTop + 5, { width: 110, align: 'center' });
  doc.text('TOTAL EXONERADO (BS)', 340, tableTop + 5, { width: 100, align: 'right' });
  doc.text('CALIFICACIÓN DE RESPONSABILIDAD', 460, tableTop + 5);

  let curY = tableTop + 16;
  const liquidadoresDetalle = [
    { name: 'Y-Yarens (Yarens)', count: 35, monto: 291691.58, resp: 'Mayor volumen de recibos liquidados con saldo' },
    { name: 'dzara (Administración)', count: 2, monto: 218376.88, resp: 'Liquidación de montos altos en cuentas específicas' },
    { name: 'E-earanguren', count: 34, monto: 150234.50, resp: 'Uso reiterado de saldo a favor como pago' },
    { name: 'jmonroy (L-jmonroy)', count: 2, monto: 56525.33, resp: 'Cancelación de recibos comerciales' },
    { name: 'omar', count: 1, monto: 46134.00, resp: 'Operación puntual en caja' },
    { name: 'J-jguette (jguette)', count: 20, monto: 17480.05, resp: 'Múltiples operaciones en taquilla' },
    { name: 'R-Rpuertas', count: 5, monto: 16086.02, resp: 'Cancelación de recibos residenciales' },
    { name: 'Y-Jrangel', count: 7, monto: 15998.55, resp: 'Cobro de facturas con saldo' },
    { name: 'ARojas', count: 2, monto: 15195.55, resp: 'Liquidación en ventanilla' },
    { name: 'mmedina (Z-mmedina)', count: 2, monto: 18377.84, resp: 'Aplicación en cuentas comerciales' },
    { name: 'mmundo (N-mmundo)', count: 16, monto: 16378.92, resp: 'Recepción recurrente en caja' }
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

  // SECCIÓN 5: RECOMENDACIONES DISCIPLINARIAS
  drawSectionHeader(5, 'Recomendaciones Disciplinarias y Administrativas');

  const recomendaciones = [
    {
      tit: '1. Notificación Formal y Apertura de Descargos:',
      desc: 'Citar y exigir explicación por escrito a los analistas de conciliación (con énfasis en el analista Q-rvillegas por la transcripción errónea de Coralitos V y Gran Marina) para determinar si las alteraciones numéricas fueron producto de negligencia grave o impericia inexcusable.'
    },
    {
      tit: '2. Restricción Operativa del Método "Saldo a Favor" en Caja:',
      desc: 'Instruir formalmente a la taquilla que queda terminantemente prohibido liquidar facturas utilizando saldo a favor sin una orden escrita y firmada por la Dirección de Recaudación.'
    },
    {
      tit: '3. Anulación Administrativa de los Saldos Ficticios en los 10 Inmuebles:',
      desc: 'Emitir resolución administrativa para revertir y corregir los saldos irreales detectados en los 10 expedientes principales, restituyendo los importes reales adeudados por los contribuyentes.'
    },
    {
      tit: '4. Exigencia de Clave Master para Operaciones de Crédito:',
      desc: 'Habiéndose implementado la restricción de seguridad, se ratifica que ninguna nota de crédito manual podrá ser asentada por el personal de caja sin colocar la clave master de autorización autorizada por la superioridad.'
    }
  ];

  recomendaciones.forEach(r => {
    checkPageBreak(40);
    doc.fillColor(cNavy).fontSize(7.5).font('Helvetica-Bold').text(r.tit);
    doc.fillColor(cDark).fontSize(7.2).font('Helvetica').text(r.desc, { width: 522, align: 'justify' });
    doc.moveDown(0.3);
  });

  // ==========================================
  // PÁGINA 4: PROTOCOLO DE CONCILIACIÓN Y CIERRE INSTITUCIONAL
  // ==========================================
  doc.addPage();
  drawSectionHeader(6, 'Protocolo de Conciliación Bancaria y Cierre Pericial');

  doc.fillColor(cDark).fontSize(8.5).font('Helvetica')
     .text('A los fines de que no se repitan estos incidentes operativos humanos, se deja constancia de las siguientes directrices y firmas periciales:');
  doc.moveDown(0.4);

  const directrices = [
    '• Automatización y Bloqueo de Montos: Los analistas de conciliación bancaria ya no podrán ingresar ni modificar números manualmente. El monto a conciliar es tomado de forma estricta y automática del valor reportado.',
    '• Prohibición del Estatus "Con Diferencia": Las únicas decisiones operativas permitidas son "Aprobado" o "Rechazado", cerrando la vía de escape mediante la cual se aprobaban transferencias con discrepancias.',
    '• Justificación Obligatoria de Rechazos: Todo rechazo de pago exige obligatoriamente dejar asentado el motivo por escrito para conocimiento público del contribuyente y fiscalización interna.',
    '• Auditoría Diaria de Arqueo: Todo cierre de caja diario debe confrontar los recibos pagados con el extracto bancario oficial, eliminando el cuadre ficticio basado en saldos a favor.'
  ];

  directrices.forEach(d => {
    doc.fillColor(cDark).fontSize(7.5).font('Helvetica').text(d, { width: 522, align: 'justify' });
    doc.moveDown(0.25);
  });

  // FIRMAS Y SELLOS
  doc.y = 590;
  doc.rect(45, doc.y, 522, 0.8).fill(cBorder);
  doc.y += 18;

  const yFirmas = doc.y;
  doc.fillColor(cNavy).fontSize(7.5).font('Helvetica-Bold');
  doc.text('AUDITORÍA DE CONTROL INTERNO', 70, yFirmas, { align: 'center', width: 180 });
  doc.text('DIRECCIÓN GENERAL DE RECAUDACIÓN', 340, yFirmas, { align: 'center', width: 180 });

  doc.fillColor(cMuted).fontSize(6.5).font('Helvetica');
  doc.text('Unidad de Auditoría Forense y Datos', 70, yFirmas + 10, { align: 'center', width: 180 });
  doc.text('Instituto Socialista Municipal para el Ambiente', 340, yFirmas + 10, { align: 'center', width: 180 });

  doc.text('Certificación: VALIDADO', 70, yFirmas + 35, { align: 'center', width: 180 });
  doc.text('Firma y Sello de Recepción', 340, yFirmas + 35, { align: 'center', width: 180 });

  // Pie de página en todas las páginas
  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    doc.fillColor(cMuted).fontSize(7).font('Helvetica')
       .text(`Informe Técnico Forense - Errores Humanos Operativos | Página ${i + 1} de ${totalPages}`, 45, 755, { width: 522, align: 'center' });
  }

  doc.end();

  return new Promise((resolve) => {
    stream.on('finish', () => {
      console.log('PDF actualizado exitosamente en:', outputPath);
      resolve(outputPath);
    });
  });
}

generateHumanErrorsReport();
