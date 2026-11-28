const fs = require('fs');
const file = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/scripts/plantilla_informe.html';
let html = fs.readFileSync(file, 'utf8');

// 1. Cambiar título de sección 4
html = html.replace(
  '<div class="section-title">4. Responsabilidad por Liquidación Indebida de Facturas en Taquilla</div>',
  '<div class="section-title">4. Registro Operativo de Facturas Liquidadas con Saldo a Favor en Taquilla</div>'
);

// 2. Modificar el texto antes de la tabla agregando la Nota Aclaratoria
const targetP = `<p style="margin-top: 0; font-size: 10px; text-align: justify;">
    La mayor consecuencia económica ocurrió en taquilla, donde el personal de caja utilizó estos saldos irreales para cancelar facturas ordinarias vigentes seleccionando el método "Saldo a Favor". Esto ocasionó que se emitieran recibos de solvencia y cancelación a contribuyentes sin que ingresara dinero a las cuentas bancarias de la institución:
  </p>`;

const newCallout = `<div class="callout" style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #166534; margin-bottom: 12px;">
    <div style="font-weight: 800; color: #166534; text-transform: uppercase; font-size: 9.5px; margin-bottom: 4px;">
      NOTA ACLARATORIA INSTITUCIONAL SOBRE EL PERSONAL DE TAQUILLA
    </div>
    <div style="font-size: 9.5px; line-height: 1.5; color: #1e293b; text-align: justify;">
      <strong>Actuación de Buena Fe y Ausencia de Responsabilidad de los Cajeros:</strong> Se deja constancia expresa de que el personal de caja y taquilla <strong>hizo uso de estos montos porque figuraban disponibles y visibles en el sistema</strong> al momento de atender a los contribuyentes. El uso de dichos saldos por parte de los cajeros fue realizado conforme al procedimiento estándar y de manera correcta dentro de sus funciones de ventanilla, ya que no forma parte de las responsabilidades ni facultades del cajero verificar o auditar el origen contable de un saldo a favor preexistente.
      <br><br>
      Las notas de crédito y saldos a favor reflejados en pantalla pueden obedecer a <strong>diferenciales cambiarios legítimos (ajustes de tasa BCV entre la emisión y el pago) o a deficiencias en la conciliación bancaria previa</strong>. Por tanto, los valores presentados en este cuadro son de carácter meramente informativo del flujo de taquilla, <strong>exonerando de cualquier responsabilidad administrativa, disciplinaria o patrimonial a los cajeros</strong> que procesaron dichos recibos.
    </div>
  </div>
  <p style="margin-top: 0; font-size: 10px; text-align: justify;">
    A continuación se detallan los recibos en los cuales el sistema aplicó saldo a favor como forma de pago durante la atención presencial en taquilla:
  </p>`;

if (html.includes(targetP)) {
  html = html.replace(targetP, newCallout);
} else {
  console.log('TargetP exacto no encontrado con salto de línea estándar, buscando fragmento...');
  const idxStart = html.indexOf('La mayor consecuencia económica ocurrió en taquilla');
  const pStart = html.lastIndexOf('<p', idxStart);
  const pEnd = html.indexOf('</p>', idxStart) + 4;
  html = html.substring(0, pStart) + newCallout + html.substring(pEnd);
}

// 3. Cambiar en la tabla la cabecera y calificaciones
html = html.replace('<th>Calificación de Responsabilidad</th>', '<th>Concepto Operativo en Ventanilla</th>');
html = html.replace('Mayor volumen de recibos liquidados con saldo', 'Atención en taquilla aplicando saldo visible');
html = html.replace('Uso reiterado de saldo a favor como pago', 'Cobro de recibos con saldo disponible');
html = html.replace('Múltiples operaciones en taquilla', 'Cobro de recibos con saldo disponible');
html = html.replace('Recepción recurrente en caja', 'Cobro de recibos con saldo disponible');
html = html.replace('Cancelación de recibos residenciales', 'Atención residencial con saldo en sistema');
html = html.replace('Cobro de facturas con saldo', 'Cobro de recibos con saldo disponible');
html = html.replace('Liquidación en ventanilla', 'Cobro de recibos con saldo disponible');
html = html.replace('Aplicación en cuentas comerciales', 'Atención comercial con saldo en sistema');
html = html.replace('Operación puntual en caja', 'Cobro puntual con saldo en sistema');

// 4. En la tipología de errores (sección 2), ajustar el punto 3
html = html.replace(
  '3. ERROR HUMANO DE COBRO IRREGULAR MEDIANTE "SALDO A FAVOR" EN TAQUILLA',
  '3. APLICACIÓN DE SALDOS A FAVOR DISPONIBLES EN SISTEMA EN TAQUILLA'
);
html = html.replace(
  'Los cajeros liquidaron recibos vigentes seleccionando como medio de cobro "Saldo a Favor", sin constatar que el contribuyente hubiese cancelado ese dinero en banco ni solicitar autorización previa.',
  'Los cajeros procesaron recibos aplicando el saldo a favor que el sistema les mostraba como disponible para el contribuyente (originado por conciliaciones previas o diferencial cambiario). Se aclara que los cajeros actuaron dentro de sus funciones de atención, ya que no les compete auditar el origen del saldo emitido.'
);
html = html.replace('Severidad: Daño Patrimonial Directo.', 'Severidad: Flujo Operativo Normal (Origen en Conciliación).');

// 5. En las recomendaciones (sección 5), ajustar el punto 2
html = html.replace(
  '<div class="rec-title">2. Restricción Operativa del Método "Saldo a Favor" en Caja</div>\n    Instruir formalmente a la taquilla que queda terminantemente prohibido liquidar facturas utilizando saldo a favor sin una orden escrita y firmada por la Dirección de Recaudación.',
  '<div class="rec-title">2. Regulación Operativa del Método "Saldo a Favor" en Caja</div>\n    Establecer que los saldos a favor requieran validación previa de la Dirección antes de su aplicación en ventanilla, liberando al cajero de la carga de verificar el origen del saldo y protegiendo su labor operativa.'
);

fs.writeFileSync(file, html, 'utf8');
console.log('Plantilla HTML actualizada exitosamente.');
