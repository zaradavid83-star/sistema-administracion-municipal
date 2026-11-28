const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', '(admin)', 'admin', 'reportes', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Import
if (!content.includes('SupervisorRutaReportView')) {
  content = content.replace(
    "import ServiciosEspecialesReportView from './views/ServiciosEspecialesReportView';",
    "import ServiciosEspecialesReportView from './views/ServiciosEspecialesReportView';\nimport SupervisorRutaReportView from './views/SupervisorRutaReportView';"
  );
}

// 2. ActiveView type
content = content.replace(
  "| 'servicios-especiales';",
  "| 'servicios-especiales' | 'supervisor-ruta';"
);

// 3. Card en CARDS
if (!content.includes("'supervisor-ruta'")) {
  const targetCard = "{ id: 'corte' as ActiveView,          label: 'Cuadre de Caja',          emoji: '🗂️',  desc: 'Cuadre diario por cajero y forma de pago',    adminOnly: false },";
  const newCard = `{ id: 'corte' as ActiveView,          label: 'Cuadre de Caja',          emoji: '🗂️',  desc: 'Cuadre diario por cajero y forma de pago',    adminOnly: false },\n  { id: 'supervisor-ruta' as ActiveView, label: 'Supervisor de Ruta',      emoji: '🚛',  desc: 'Control de viajes, vertedero y Sala Situacional GPS', adminOnly: false },`;
  content = content.replace(targetCard, newCard);
}

// 4. Render conditional
if (!content.includes("if (activeView === 'supervisor-ruta')")) {
  content = content.replace(
    "if (activeView === 'servicios-especiales') return <ServiciosEspecialesReportView onBack={() => setActiveView(null)} />;",
    "if (activeView === 'servicios-especiales') return <ServiciosEspecialesReportView onBack={() => setActiveView(null)} />;\n  if (activeView === 'supervisor-ruta') return <SupervisorRutaReportView onBack={() => setActiveView(null)} />;"
  );
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Reportes page.tsx actualizado exitosamente!');

