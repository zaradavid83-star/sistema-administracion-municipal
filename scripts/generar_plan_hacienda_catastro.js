const PDFDocument = require('pdfkit');
const fs = require('fs');

const outputPath = 'C:/Users/david/Desktop/Plan_Diseno_Modulos_Hacienda_Catastro_Silva.pdf';
const doc = new PDFDocument({
  size: 'LETTER',
  margins: { top: 40, bottom: 40, left: 45, right: 45 },
  bufferPages: true
});

const writeStream = fs.createWriteStream(outputPath);
doc.pipe(writeStream);

// Paleta de colores institucional
const C_PRIMARY = '#0f172a';    // Slate 900
const C_SECONDARY = '#047857';  // Emerald 700
const C_ACCENT = '#0284c7';     // Sky 600
const C_DARK = '#1e293b';       // Slate 800
const C_MUTED = '#64748b';      // Slate 500
const C_LIGHT = '#f8fafc';      // Slate 50
const C_BORDER = '#cbd5e1';     // Slate 300
const C_WARN = '#b45309';       // Amber 700

function drawHeader(title, subtitle) {
  doc.rect(45, 30, 522, 50).fill(C_LIGHT);
  doc.rect(45, 30, 522, 50).stroke(C_BORDER);
  doc.rect(45, 30, 6, 50).fill(C_SECONDARY);

  doc.font('Helvetica-Bold').fontSize(12).fillColor(C_PRIMARY).text(title, 60, 40, { width: 490 });
  doc.font('Helvetica').fontSize(8.5).fillColor(C_MUTED).text(subtitle, 60, 56, { width: 490 });
  doc.y = 95;
}

function drawSectionTitle(text, icon = '■') {
  doc.moveDown(0.6);
  const y = doc.y;
  doc.rect(45, y, 522, 22).fill('#f1f5f9');
  doc.rect(45, y, 4, 22).fill(C_SECONDARY);
  doc.font('Helvetica-Bold').fontSize(10).fillColor(C_PRIMARY).text(`${icon}  ${text.toUpperCase()}`, 56, y + 6);
  doc.y = y + 28;
}

function drawCard(title, text, badge = '') {
  const y = doc.y;
  doc.rect(45, y, 522, 48).fill('#ffffff').stroke(C_BORDER);
  doc.font('Helvetica-Bold').fontSize(9).fillColor(C_SECONDARY).text(title, 55, y + 6);
  if (badge) {
    doc.font('Helvetica-Bold').fontSize(7.5).fillColor(C_WARN).text(`[ ${badge} ]`, 420, y + 6, { align: 'right', width: 135 });
  }
  doc.font('Helvetica').fontSize(8).fillColor(C_DARK).text(text, 55, y + 20, { width: 500, lineGap: 1.5 });
  doc.y = y + 54;
}

// =================== PÁGINA 1 ===================
drawHeader(
  'ALCALDÍA DEL MUNICIPIO JOSÉ LAURENCIO SILVA — TUCACAS, ESTADO FALCÓN',
  'PLAN DIRECTOR DE DISEÑO E INTEGRACIÓN TÉCNICA: MÓDULOS DE HACIENDA Y CATASTRO MUNICIPAL'
);

doc.font('Helvetica-Bold').fontSize(14).fillColor(C_PRIMARY).text('PROPUESTA DE ARQUITECTURA TÉCNICA Y NORMATIVA', { align: 'center' });
doc.font('Helvetica').fontSize(9).fillColor(C_MUTED).text('Adecuación Integral según Ley Orgánica de Coordinación y Armonización Tributaria (LOCAPTEM)', { align: 'center' });
doc.moveDown(0.8);

drawSectionTitle('1. MARCO JURÍDICO REGULATORIO Y COMPETENCIAS');

doc.font('Helvetica').fontSize(8.5).fillColor(C_DARK).text(
  'El marco impositivo del Municipio Silva se fundamenta en la Constitución de la República Bolivariana de Venezuela (Art. 168 y 179), la Ley Orgánica del Poder Público Municipal (LOPPM), y de forma estricta en la Ley Orgánica de Coordinación y Armonización de las Potestades Tributarias de los Estados y Municipios (LOCAPTEM), publicada en Gaceta Oficial N° 6.755 Extraordinario.\n\n' +
  'Bajo esta ley, todos los tributos municipales deben calcularse tomando como unidad de cuenta el Tipo de Cambio de la Moneda de Mayor Valor publicado por el BCV (TCMMV - Euro Oficial), prohibiendo expresamente tributos indexados al dólar o al Petro, y fijando topes máximos en alícuotas y tasas catastrales.',
  { width: 522, lineGap: 2 }
);

doc.moveDown(0.6);
drawSectionTitle('2. DIRECCIÓN DE CATASTRO MUNICIPAL: ACTIVIDADES Y TASAS');

drawCard(
  'A. Cédula y Ficha Catastral (Inscripción y Actualización)',
  'Registro inmobiliario físico, jurídico y económico de los inmuebles urbanos y rurales. Generación del Código Catastral Único Nacional (Estado, Municipio, Parroquia, Ámbito, Sector, Manzana, Parcela, Subparcela, Nivel y Unidad).',
  'Tasa Adm. máx. 0.05 a 0.20 TCMMV'
);

drawCard(
  'B. Avalúo Catastral y Planta de Valores de la Tierra',
  'Determinación del Valor Venal Catastral del inmueble conforme a la tabla de valores de terreno y tipologías de construcción. Es la base imponible sobre la cual se calcula el Impuesto de Inmuebles Urbanos (Derecho de Frente).',
  'Tope Legal LOCAPTEM'
);

drawCard(
  'C. Constancia de Zonificación, Ocupación y Variables Urbanas',
  'Certificación de uso de suelo (Residencial, Comercial, Turístico/Hotelero o Industrial), expedición de solvencias catastrales para trámites notariales, permisos de remodelación y delimitación perimetral en Morrocoy.',
  'Inspección Técnica Catastral'
);

drawCard(
  'D. Impuesto sobre Inmuebles Urbanos (Derecho de Frente Anual)',
  'Tributo directo sobre la propiedad o posesión inmobiliaria en Silva. Se liquida de forma anual o trimestral según la fórmula: Base Imponible (Valor Catastral Avaliado) × Alícuota Municipal (0.10% a 0.50% según uso y zona).',
  'Liquidación Recurrente'
);

doc.addPage();

// =================== PÁGINA 2 ===================
drawHeader(
  'ALCALDÍA DEL MUNICIPIO JOSÉ LAURENCIO SILVA — TUCACAS, ESTADO FALCÓN',
  'PLAN DIRECTOR DE DISEÑO E INTEGRACIÓN TÉCNICA: MÓDULOS DE HACIENDA Y CATASTRO MUNICIPAL'
);

drawSectionTitle('3. DIRECCIÓN DE HACIENDA Y ADMINISTRACIÓN TRIBUTARIA: RAMOS Y COBROS');

doc.font('Helvetica').fontSize(8.5).fillColor(C_DARK).text(
  'La Dirección de Hacienda Municipal (SAT / Rentas Municipales) centraliza la recaudación de los tributos de mayor impacto en Silva, una jurisdicción con alta dinámica comercial, hotelera, náutica y vacacional en Morrocoy:',
  { width: 522, lineGap: 2 }
);
doc.moveDown(0.5);

drawCard(
  '1. Impuesto sobre Actividades Económicas (ISAE - Industria, Comercio y Servicios)',
  'Grava los ingresos brutos devengados por actividades comerciales, turísticas, industriales o de servicios en Silva. Se declara mensualmente con base en el Clasificador Armonizado Nacional de Actividades Económicas (Alícuotas entre 0.5% y 3.0% máximo, con Mínimo Tributable fijado en TCMMV).',
  'Mensual obligatorio'
);

drawCard(
  '2. Licencia de Actividades Económicas (Solicitud, Renovación y Visto Bueno)',
  'Tasa administrativa para otorgar la habilitación de funcionamiento a comercios, hoteles, bodegones, marinerías y restaurantes. Requiere solvencia previa de Catastro, Ingeniería Municipal, Aseo Urbano y Bomberos.',
  'Tasa única / Anual'
);

drawCard(
  '3. Impuesto sobre Vehículos (Patente de Rodamiento Vehicular)',
  'Tributo sobre vehículos automotores terrestres particulares, turísticos, de carga y transporte público domiciliados en el Municipio Silva. Liquidado anualmente en cuotas armónicas según tipo de vehículo.',
  'Patente de Vehículos'
);

drawCard(
  '4. Impuesto de Propaganda y Publicidad Comercial',
  'Grava avisos luminosos, vallas, toldos, rotulaciones y pendones publicitarios en espacios públicos o visibles desde vías públicas en Silva y la Carretera Nacional Morón-Coro.',
  'Base por m² / Anual'
);

drawCard(
  '5. Espectáculos Públicos, Juegos y Apuestas Lícitas',
  'Control impositivo sobre eventos musicales, deportivos, festivales de temporada turística (Carnavales, Semana Santa, vacaciones) y salas recreativas en Tucacas y Chichiriviche.',
  'Por evento o porcentaje de taquilla'
);

doc.moveDown(0.6);
drawSectionTitle('4. ARQUITECTURA DE INTEGRACIÓN Y ESTRUCTURA DE DATOS PROPUESTA');

doc.font('Helvetica').fontSize(8).fillColor(C_DARK).text(
  'Para evitar islas de información y duplicidad de registros, el diseño se acoplará directamente al ecosistema actual (Supabase + Next.js + Caja Unificada):\n\n' +
  '• Padrón Único de Contribuyentes: Vinculación 1 a N entre el contribuyente (RIF/Cédula) y sus Inmuebles Catastrales, Licencias Comerciales y Flota Vehicular.\n' +
  '• Integración Automática con Caja: Toda liquidación generada (Cédula Catastral, Avalúo, ISAE, Publicidad, Multas) emitirá un recibo con código fiscal que se cobrará directamente en el módulo central de Caja (/admin/caja) o se conciliará por portal web.\n' +
  '• Solvencia Unificada Automatizada: El sistema validará que un usuario esté solvente en Aseo, Catastro y Hacienda antes de emitir o renovar Licencias de Funcionamiento.',
  { width: 522, lineGap: 2.5 }
);

doc.addPage();

// =================== PÁGINA 3 ===================
drawHeader(
  'ALCALDÍA DEL MUNICIPIO JOSÉ LAURENCIO SILVA — TUCACAS, ESTADO FALCÓN',
  'PLAN DIRECTOR DE DISEÑO E INTEGRACIÓN TÉCNICA: MÓDULOS DE HACIENDA Y CATASTRO MUNICIPAL'
);

drawSectionTitle('5. DESGLOSE DE MÓDULOS Y VISTAS A CONSTRUIR');

const modules = [
  {
    code: 'MOD-CAT-01',
    name: 'Gestión Catastral y Expedientes Digitales',
    desc: 'Empadronamiento de parcelas, registro de linderos, poligonales, metraje de terreno y construcción, zonificación y carga de planos en PDF/imágenes.'
  },
  {
    code: 'MOD-CAT-02',
    name: 'Calculadora de Avalúo y Planta de Valores',
    desc: 'Matriz parametrizable de valores por sector (Tucacas Centro, Carretera Morón-Coro, Boca de Aroa, Conjuntos de Marina, etc.) para cálculo automático del Derecho de Frente.'
  },
  {
    code: 'MOD-HAC-01',
    name: 'Portal de Declaración de Ingresos Brutos (ISAE)',
    desc: 'Módulo donde el contribuyente o el fiscal registra las ventas del mes, calcula automáticamente el impuesto según clasificador armonizado y emite la preliquidación.'
  },
  {
    code: 'MOD-HAC-02',
    name: 'Gestor de Licencias de Actividades Económicas',
    desc: 'Trámite digital de emisión, renovación, suspensión y fiscalización de patentes comerciales, con checklist de requisitos y código QR de validación fiscal.'
  },
  {
    code: 'MOD-HAC-03',
    name: 'Tasas Administrativas y Servicios Municipales',
    desc: 'Módulo de liquidación rápida de aranceles (constancias, certificaciones, vistos buenos, inspecciones y permisos temporales) indexadas a TCMMV.'
  },
  {
    code: 'MOD-AUD-01',
    name: 'Libro de Rentas y Fiscalización Tributaria',
    desc: 'Auditoría en tiempo real, detección de omisos/morosos, control de retenciones municipales y reportes consolidados para el Director de Hacienda y Alcalde.'
  }
];

let modY = doc.y;
modules.forEach(m => {
  doc.rect(45, modY, 522, 38).fill(C_LIGHT).stroke(C_BORDER);
  doc.rect(45, modY, 4, 38).fill(C_ACCENT);
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor(C_PRIMARY).text(`${m.code}: ${m.name}`, 56, modY + 5);
  doc.font('Helvetica').fontSize(7.5).fillColor(C_MUTED).text(m.desc, 56, modY + 18, { width: 495, lineGap: 1.5 });
  modY += 44;
});
doc.y = modY + 10;

drawSectionTitle('6. PLAN DE TRABAJO POR FASES (HOJA DE RUTA)');

doc.font('Helvetica').fontSize(8).fillColor(C_DARK).text(
  'FASE 1 (Validación y Estructura): Aprobación de este plan técnico y revisión del Clasificador de Actividades vigente y tabla de valores catastrales de Silva.\n\n' +
  'FASE 2 (Base de Datos): Creación de tablas maestras normalizadas en Supabase (catastro_fichas, hacienda_clasificador, hacienda_declaraciones, licencias_comerciales, tasas_administrativas).\n\n' +
  'FASE 3 (Interfaces de Usuario): Maquetación de pantallas administrativas bajo los estándares de diseño del sistema actual, con validaciones en tiempo real y buscador RIF.\n\n' +
  'FASE 4 (Conexión a Caja y Portal): Enlace bidireccional con el módulo de Caja, generación de recibos con QR y visualización de solvencias en el portal web del contribuyente.\n\n' +
  'FASE 5 (Pruebas y Despliegue): Carga de datos de prueba, verificación de cálculos en TCMMV oficial y puesta en producción.',
  { width: 522, lineGap: 2.5 }
);

doc.moveDown(1);
doc.rect(45, doc.y, 522, 28).fill('#ecfdf5').stroke(C_SECONDARY);
doc.font('Helvetica-Bold').fontSize(8.5).fillColor(C_SECONDARY).text('NOTA DE COMPROMISO:', 55, doc.y + 6);
doc.font('Helvetica').fontSize(8).fillColor(C_DARK).text('No se aplicará ninguna modificación ni creación de código en el sistema hasta contar con tu revisión y aprobación de este plan.', 55, doc.y + 16);

// Pie de página en todas las páginas
const range = doc.bufferedPageRange();
for (let i = range.start; i < range.start + range.count; i++) {
  doc.switchToPage(i);
  doc.rect(45, 750, 522, 0.5).fill(C_BORDER);
  doc.font('Helvetica').fontSize(7.5).fillColor(C_MUTED).text(
    `Plan de Diseño Técnico — Módulos de Hacienda y Catastro (Municipio Silva) | Página ${i + 1} de ${range.count}`,
    45, 755, { align: 'center', width: 522 }
  );
}

doc.end();

writeStream.on('finish', () => {
  console.log('PDF generado exitosamente en:', outputPath);
});
