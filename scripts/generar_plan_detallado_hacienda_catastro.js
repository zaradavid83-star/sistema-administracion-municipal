const PDFDocument = require('pdfkit');
const fs = require('fs');

const outputPath = 'C:/Users/david/Desktop/Plan_Diseno_Modulos_Hacienda_Catastro_Silva.pdf';
const doc = new PDFDocument({
  size: 'LETTER',
  margins: { top: 35, bottom: 35, left: 40, right: 40 },
  bufferPages: true
});

const writeStream = fs.createWriteStream(outputPath);
doc.pipe(writeStream);

const C_PRIMARY = '#0f172a';    // Slate 900
const C_SECONDARY = '#047857';  // Emerald 700
const C_HACIENDA = '#1d4ed8';   // Blue 700
const C_CATASTRO = '#b45309';   // Amber 700
const C_DARK = '#1e293b';       // Slate 800
const C_MUTED = '#64748b';      // Slate 500
const C_LIGHT = '#f8fafc';      // Slate 50
const C_BORDER = '#cbd5e1';     // Slate 300
const C_LOCK = '#dc2626';       // Red 600
const C_PURPLE = '#7e22ce';     // Purple 700

function drawHeader(title, subtitle) {
  doc.rect(40, 25, 532, 48).fill(C_LIGHT);
  doc.rect(40, 25, 532, 48).stroke(C_BORDER);
  doc.rect(40, 25, 6, 48).fill(C_SECONDARY);

  doc.font('Helvetica-Bold').fontSize(11).fillColor(C_PRIMARY).text(title, 55, 34, { width: 505 });
  doc.font('Helvetica').fontSize(8).fillColor(C_MUTED).text(subtitle, 55, 48, { width: 505 });
  doc.y = 82;
}

function drawSectionTitle(text, color = C_SECONDARY) {
  doc.moveDown(0.35);
  const y = doc.y;
  doc.rect(40, y, 532, 20).fill('#f1f5f9');
  doc.rect(40, y, 4, 20).fill(color);
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(C_PRIMARY).text(text.toUpperCase(), 50, y + 5);
  doc.y = y + 25;
}

function drawCard(title, text, badge = '', borderColor = C_BORDER, tagColor = C_SECONDARY) {
  const y = doc.y;
  doc.rect(40, y, 532, 42).fill('#ffffff').stroke(borderColor);
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor(tagColor).text(title, 50, y + 5);
  if (badge) {
    doc.font('Helvetica-Bold').fontSize(7.5).fillColor(tagColor).text(`[ ${badge} ]`, 420, y + 5, { align: 'right', width: 140 });
  }
  doc.font('Helvetica').fontSize(7.5).fillColor(C_DARK).text(text, 50, y + 17, { width: 512, lineGap: 1.4 });
  doc.y = y + 47;
}

// =================== PÁGINA 1 ===================
drawHeader(
  'ALCALDÍA DEL MUNICIPIO JOSÉ LAURENCIO SILVA — TUCACAS, ESTADO FALCÓN',
  'PLAN COMPLETO DE ARQUITECTURA: MÓDULOS INDEPENDIENTES DE HACIENDA Y CATASTRO (CON FILTRADO POR CLASIFICACIÓN)'
);

doc.font('Helvetica-Bold').fontSize(12.5).fillColor(C_PRIMARY).text('ESPECIFICACIÓN TÉCNICA Y FUNCIONAL DE LOS NUEVOS MÓDULOS', { align: 'center' });
doc.font('Helvetica').fontSize(8.5).fillColor(C_MUTED).text('Aislamiento Modular + Filtros Segmentados (Residencial, Comercial, Industrial) + Bloqueo de Solvencia', { align: 'center' });
doc.moveDown(0.4);

drawSectionTitle('1. FILTROS AVANZADOS POR CLASIFICACIÓN (RESIDENCIAL, COMERCIAL, INDUSTRIAL)', C_PURPLE);

doc.font('Helvetica').fontSize(8).fillColor(C_DARK).text(
  'Es fundamental segmentar la base de contribuyentes porque cada tributo aplica a universos distintos:\n\n' +
  '• EN HACIENDA (ISAE / Patentes): Solo deben aplicar e interactuar los contribuyentes COMERCIALES e INDUSTRIALES. Los contribuyentes exclusivamente Residenciales no deben ser gravados con actividades económicas ni licencias comerciales, por lo que el sistema los filtrará y ocultará de las declaraciones de oficio y emisiones de patentes.\n\n' +
  '• EN CATASTRO (Derecho de Frente): Aplica a RESIDENCIALES, COMERCIALES e INDUSTRIALES, pero con tablas de alícuotas diferenciadas (una vivienda paga alícuota residencial base, mientras un hotel, marina o galpón tributa bajo alícuotas comercial/industrial sobre el avalúo catastral).\n\n' +
  'En todos los submódulos (Caja, Censo, Búsqueda, Reportes y Correos) se incorporará una botonera de pestañas rápidas y selector desplegable: [ Todos ] [ Residencial ] [ Comercial ] [ Industrial ].',
  { width: 532, lineGap: 2 }
);

doc.moveDown(0.4);
drawSectionTitle('2. ACCESO DESDE EL INICIO (LANDING ASEOSILVAAD) Y SEGURIDAD', C_SECONDARY);

doc.font('Helvetica').fontSize(8).fillColor(C_DARK).text(
  'En la página de inicio (https://aseosilvaad.globalrecca.com) se agregarán 2 nuevas tarjetas de acceso directo:\n\n' +
  '• Tarjeta 1: "Hacienda Municipal" -> Enlace: /hacienda/login\n' +
  '• Tarjeta 2: "Catastro Municipal" -> Enlace: /catastro/login\n\n' +
  'Credenciales maestras: Usuario: "dzara" | Contraseña: "dzara" (además del personal autorizado en la tabla trabajadores con roles asignados). Sesiones independientes aisladas (sessionStorage hacienda_auth y catastro_auth) para no interferir con las sesiones del personal de Aseo.',
  { width: 532, lineGap: 2 }
);

doc.moveDown(0.4);
drawSectionTitle('3. REGLA DE ORO: CONDICIÓN DE SOLVENCIA DE ASEO OBLIGATORIA', C_LOCK);

drawCard(
  'VALIDACIÓN DE SOLVENCIA DE ASEO URBANO (BLOQUEO DE COBRO EN HACIENDA Y CATASTRO)',
  'Antes de que un cajero en Hacienda o Catastro cobre un tributo o arancel, el sistema evaluará en tiempo real si el contribuyente tiene facturas de Aseo pendientes. Si posee deuda, la acción de cobro quedará ⛔ BLOQUEADA con alerta: "Debe cancelar primero el servicio de Aseo Urbano para poder pagar en Hacienda/Catastro".',
  'BLOQUEO OBLIGATORIO',
  '#fca5a5',
  C_LOCK
);

drawCard(
  'PANEL SUPERVISOR CON CHECKBOX DE SOLVENCIA AUTORIZADA',
  'Módulo de supervisión con semáforo tricolor (Aseo, Hacienda, Catastro). El supervisor podrá otorgar el check de solvencia autorizada en casos de convenios o excepciones justificadas con registro en la bitácora de auditoría.',
  'CHECK SUPERVISOR',
  C_BORDER,
  C_SECONDARY
);

doc.addPage();

// =================== PÁGINA 2 ===================
drawHeader(
  'ALCALDÍA DEL MUNICIPIO JOSÉ LAURENCIO SILVA — TUCACAS, ESTADO FALCÓN',
  'DETALLE DE HERRAMIENTAS Y SEGMENTACIÓN POR TIPO DE CONTRIBUYENTE'
);

drawSectionTitle('4. MÓDULO INDEPENDIENTE: HACIENDA MUNICIPAL (/hacienda)', C_HACIENDA);

drawCard(
  'A. Caja de Hacienda con Filtro por Clasificación (/hacienda/caja)',
  'Búsqueda de comercios e industrias. Bloqueo de cobro si adeuda Aseo. Cobro en Bolívares convertidos por TCMMV y emisión del Recibo Oficial de Hacienda (HAC-REC-...).',
  'Caja Comercial/Industrial',
  '#bfdbfe',
  C_HACIENDA
);

drawCard(
  'B. Censo y Padrón Comercial Filtrable (/hacienda/censo)',
  'Directorio con filtros rápidos: [Comercio General] [Hoteles / Posadas] [Marinas / Náutica] [Restaurantes / Bares] [Industrias]. Excluye inmuebles puramente residenciales.',
  'Padrón Segmentado',
  '#bfdbfe',
  C_HACIENDA
);

drawCard(
  'C. Declaración Mensual de Ingresos Brutos (/hacienda/declaraciones)',
  'Cálculo de impuesto aplicando la alícuota sobre ventas declaradas o mínimo tributable en TCMMV según el clasificador armonizado de actividades económicas.',
  'ISAE Mensual',
  '#bfdbfe',
  C_HACIENDA
);

drawCard(
  'D. Gestor de Licencias de Funcionamiento (/hacienda/licencias)',
  'Trámite, renovación y control de patentes comerciales con generación de carnet fiscal digital imprimible con código QR de verificación.',
  'Licencias con QR',
  '#bfdbfe',
  C_HACIENDA
);

drawCard(
  'E. Emisión Masiva de Correos Segmentada (/hacienda/correos)',
  'Envío de estados de cuenta y avisos de cobro filtrando por tipo: Enviar solo a Comerciales, solo a Industrias o solo a Morosos de actividades económicas.',
  'Mailing Segmentado',
  '#bfdbfe',
  C_HACIENDA
);

drawCard(
  'F. Reportes y Libros de Rentas (/hacienda/reportes)',
  'Cierre diario de caja, conciliación bancaria municipal, libro de ingresos tributarios y listado de contribuyentes omisos o con multas.',
  'Reportes y Cierre',
  '#bfdbfe',
  C_HACIENDA
);

doc.moveDown(0.4);
drawSectionTitle('5. MÓDULO INDEPENDIENTE: CATASTRO MUNICIPAL (/catastro)', C_CATASTRO);

drawCard(
  'A. Fichas Catastrales y Clasificación (/catastro/fichas)',
  'Expediente del inmueble con filtro: [Residencial (Casas / Aptos / Condominios)] [Comercial] [Industrial]. Registro de metros de terreno, construcción y linderos.',
  'Expediente por Tipo',
  '#fed7aa',
  C_CATASTRO
);

drawCard(
  'B. Avalúo Catastral y Derecho de Frente (/catastro/calculo)',
  'Calculadora de base imponible diferenciada: Aplica alícuotas residenciales a casas/condominios y alícuotas comerciales/industriales a hoteles, galpones y locales.',
  'Alícuotas Diferenciadas',
  '#fed7aa',
  C_CATASTRO
);

drawCard(
  'C. Caja de Catastro con Bloqueo de Aseo (/catastro/caja)',
  'Cobro de aranceles por cédulas catastrales, inspecciones, constancias de ocupación y derecho de frente. Emite Recibo Oficial de Catastro (CAT-REC-...).',
  'Caja Inmobiliaria',
  '#fed7aa',
  C_CATASTRO
);

drawCard(
  'D. Censo Catastral Inmobiliario (/catastro/censo)',
  'Levantamiento de campo con clasificación por uso de suelo en sectores de Tucacas (Centro, Boca de Aroa, Morrocoy, Carretera Morón-Coro).',
  'Censo Inmobiliario',
  '#fed7aa',
  C_CATASTRO
);

drawCard(
  'E. Emisión Masiva de Notificaciones Catastrales (/catastro/correos)',
  'Envío masivo de boletas de derecho de frente filtradas por uso: Notificar a todos los Residenciales o notificar a los Comercios/Industrias.',
  'Mailing Filtrable',
  '#fed7aa',
  C_CATASTRO
);

drawCard(
  'F. Reportes Catastrales (/catastro/reportes)',
  'Estadísticas de parcelas por clasificación, recaudación de derecho de frente y control de solvencias emitidas.',
  'Reportes Catastro',
  '#fed7aa',
  C_CATASTRO
);

doc.addPage();

// =================== PÁGINA 3 ===================
drawHeader(
  'ALCALDÍA DEL MUNICIPIO JOSÉ LAURENCIO SILVA — TUCACAS, ESTADO FALCÓN',
  'MATRIZ DE FILTRADO, INTEGRACIÓN Y REGLAS DE SEGURIDAD'
);

drawSectionTitle('6. MATRIZ DE APLICABILIDAD DE TRIBUTOS Y FILTRADO');

doc.font('Helvetica').fontSize(8).fillColor(C_DARK).text(
  'A continuación se define la matriz de comportamiento del sistema según la clasificación del contribuyente:\n\n' +
  '1. CONTRIBUYENTES RESIDENCIALES (Casas, Apartamentos, Condominios):\n' +
  '   • Aseo Urbano: APLICA (Tarifa residencial mensual fija en MMV).\n' +
  '   • Catastro: APLICA (Cédula catastral, avalúo y derecho de frente residencial).\n' +
  '   • Hacienda: NO APLICA (El sistema los excluye del cálculo de ISAE, patentes y licencias comerciales).\n\n' +
  '2. CONTRIBUYENTES COMERCIALES (Locales, Hoteles, Posadas, Marinas, Bodegones, Restaurantes):\n' +
  '   • Aseo Urbano: APLICA (Tarifa comercial según m² y actividad en MMV).\n' +
  '   • Catastro: APLICA (Avalúo comercial y derecho de frente comercial).\n' +
  '   • Hacienda: APLICA (Declaración mensual de ventas ISAE, licencias comerciales, publicidad y propaganda).\n\n' +
  '3. CONTRIBUYENTES INDUSTRIALES (Galpones, Astilleros, Plantas, Procesadoras):\n' +
  '   • Aseo Urbano: APLICA (Tarifa industrial mensual).\n' +
  '   • Catastro: APLICA (Avalúo de grandes superficies y construcciones industriales).\n' +
  '   • Hacienda: APLICA (Declaración ISAE industrial, licencias y tasas de fiscalización ambiental).',
  { width: 532, lineGap: 2.2 }
);

doc.moveDown(0.4);
drawSectionTitle('7. RUTAS DE ACCESO INDEPENDIENTES QUE SE CONSTRUIRÁN');

const routes = [
  { r: '/hacienda/login', d: 'Acceso seguro con usuario dzara / dzara.' },
  { r: '/hacienda/caja', d: 'Caja comercial/industrial con bloqueo de deuda de aseo.' },
  { r: '/hacienda/declaraciones', d: 'Declaración mensual ISAE con filtros comercial e industrial.' },
  { r: '/hacienda/censo', d: 'Censo con filtros rápidos (Comercial, Industrial).' },
  { r: '/hacienda/licencias', d: 'Expedición y renovación de patentes con QR.' },
  { r: '/hacienda/correos', d: 'Mailing masivo segmentado por tipo de negocio.' },
  { r: '/hacienda/reportes', d: 'Cierres de caja y libro de ingresos tributarios.' },
  { r: '/catastro/login', d: 'Acceso seguro con usuario dzara / dzara.' },
  { r: '/catastro/caja', d: 'Caja de derecho de frente y tasas con bloqueo de aseo.' },
  { r: '/catastro/fichas', d: 'Expediente catastral filtrable por Residencial / Comercial / Industrial.' },
  { r: '/catastro/calculo', d: 'Calculadora de avalúos y derecho de frente anual.' },
  { r: '/catastro/censo', d: 'Censo catastral e inspecciones de campo.' },
  { r: '/catastro/correos', d: 'Mailing masivo segmentado para propietarios.' },
  { r: '/catastro/reportes', d: 'Reportes de empadronamiento y solvencias emitidas.' },
  { r: '/admin/solvencias-control', d: 'Panel supervisor: Semáforo fiscal y switch de solvencia autorizada.' }
];

let rY = doc.y;
routes.forEach(item => {
  doc.font('Helvetica-Bold').fontSize(7.2).fillColor(C_PRIMARY).text(item.r, 50, rY);
  doc.font('Helvetica').fontSize(7.2).fillColor(C_MUTED).text(item.d, 195, rY, { width: 375 });
  rY += 12;
});
doc.y = rY + 4;

doc.moveDown(0.6);
doc.rect(40, doc.y, 532, 24).fill('#ecfdf5').stroke(C_SECONDARY);
doc.font('Helvetica-Bold').fontSize(8.5).fillColor(C_SECONDARY).text('BLINDAJE DEL SISTEMA:', 50, doc.y + 4);
doc.font('Helvetica').fontSize(7.5).fillColor(C_DARK).text('Todos los módulos nuevos son independientes y NO alterarán las tablas, facturación ni cobros del Aseo Urbano.', 50, doc.y + 14);

// Numeración de páginas
const range = doc.bufferedPageRange();
for (let i = range.start; i < range.start + range.count; i++) {
  doc.switchToPage(i);
  doc.rect(40, 755, 532, 0.5).fill(C_BORDER);
  doc.font('Helvetica').fontSize(7).fillColor(C_MUTED).text(
    `Plan de Arquitectura e Implementación: Módulos de Hacienda y Catastro — Municipio Silva | Página ${i + 1} de ${range.count}`,
    40, 760, { align: 'center', width: 532 }
  );
}

doc.end();

writeStream.on('finish', () => {
  console.log('PDF actualizado con filtros en:', outputPath);
});
