const fs = require('fs');
const file = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/scripts/plantilla_informe.html';
let html = fs.readFileSync(file, 'utf8');

// Modificar o agregar una Conclusión Pericial Contundente antes de las firmas
const conclusionBlock = `  <!-- SECCIÓN 6: CONCLUSIÓN PERICIAL DEFINITIVA -->
  <div class="section-title">6. Conclusión Pericial Definitiva: Certificación del Sistema e Imputación de Responsabilidad</div>
  
  <div class="callout" style="background-color: #f8fafc; border: 1.5px solid #0a2540; border-left: 5px solid #0a2540; padding: 14px 16px; margin-bottom: 14px;">
    <div style="font-weight: 800; color: #0a2540; text-transform: uppercase; font-size: 10.5px; margin-bottom: 6px; letter-spacing: 0.3px;">
      DICTAMEN CONCLUSIVO DE AUDITORÍA FORENSE DE SISTEMAS
    </div>
    <div style="font-size: 10px; line-height: 1.55; color: #1e293b; text-align: justify;">
      <strong>1. Certificación de Integridad y Robustez del Sistema:</strong> La Unidad de Auditoría certifica de manera categórica que la plataforma tecnológica y el motor de base de datos se encuentran en <strong>óptimo y perfecto estado operativo</strong>. Las fórmulas matemáticas, la lógica de cálculo de tarifas, la conversión de tasas oficiales del Banco Central de Venezuela (BCV), la emisión de facturación y el registro contable operan con estricta exactitud, veracidad y apego a la normativa tributaria. El sistema informático no genera saldos anómalos de manera autónoma ni presenta errores en sus algoritmos contables.
      <br><br>
      <strong>2. Causa Raíz Exclusiva: Negligencia e Impericia en el Área de Conciliación Bancaria:</strong> Queda fehacientemente determinado que la totalidad de las distorsiones, inconsistencias y saldos ficticios auditados <strong>tienen su origen único, directo y exclusivo en la deficiente actuación humana del personal asignado a la Conciliación Bancaria</strong>. La vulnerabilidad no fue del sistema, sino de la mala praxis de los analistas de conciliación, quienes incurrieron en:
      <ul style="margin: 6px 0 6px 18px; padding: 0;">
        <li><strong>Transcripciones arbitrarias e injustificadas:</strong> Digitación manual de montos incongruentes con los comprobantes bancarios reales (agregando dígitos de forma inexcusable, como el caso crítico de Coralitos V).</li>
        <li><strong>Omisión inexcusable en la vinculación de facturas:</strong> Aprobación de pagos globales asociando únicamente recibos parciales, provocando que el saldo remanente fuese acreditado indebidamente al contribuyente.</li>
        <li><strong>Falta de cotejo y verificación contra estados de cuenta bancarios:</strong> Omisión del deber inexcusable de validar el ingreso real y efectivo de los fondos en las cuentas recaudadoras institucionales previo a la aprobación en sistema.</li>
      </ul>
      <strong>3. Deslinde Institucional:</strong> El personal de caja en taquilla actuó de buena fe procesando lo que el sistema reflejaba como saldo disponible producto de la conciliación previa. La responsabilidad administrativa, pericial y operativa por la distorsión de los saldos a favor recae de forma plena, directa y privativa sobre la <strong>Unidad de Conciliación Bancaria y los analistas responsables de la validación de dichos pagos</strong>.
    </div>
  </div>`;

// Reemplazar o insertar antes de las firmas
if (html.includes('<!-- FIRMAS Y SELLOS -->')) {
  // Ajustar la seccion de protocolo si existe
  if (html.includes('6. Protocolo Operativo de Conciliación y Cierre Pericial')) {
    html = html.replace(
      '<div class="section-title">6. Protocolo Operativo de Conciliación y Cierre Pericial</div>',
      '<div class="section-title">5. Protocolo Operativo de Conciliación Bancaria</div>'
    );
  }
  
  html = html.replace('<!-- FIRMAS Y SELLOS -->', conclusionBlock + '\n\n  <!-- FIRMAS Y SELLOS -->');
}

fs.writeFileSync(file, html, 'utf8');
console.log('Conclusión tajante y profesional agregada exitosamente.');
