const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', 'api', 'supervisor-rutas', 'route.ts');
let content = fs.readFileSync(filePath, 'utf8');

// Modificar GET para extraer tipo_vehiculo
content = content.replace(
  "viaje_dia: meta.viaje_dia || 1,",
  "viaje_dia: meta.viaje_dia || 1,\n        tipo_vehiculo: meta.tipo_vehiculo || 'Compactadora',"
);

// Modificar POST para recibir tipo_vehiculo
content = content.replace(
  "const { supervisor, unidad, chofer, ruta, toneladas, fecha, lat, lng, observaciones } = body;",
  "const { supervisor, unidad, tipo_vehiculo, chofer, ruta, toneladas, fecha, lat, lng, observaciones } = body;"
);

content = content.replace(
  "viaje_dia: proximoNumeroViaje,\n      lat: lat || null,",
  "viaje_dia: proximoNumeroViaje,\n      tipo_vehiculo: tipo_vehiculo || 'Compactadora',\n      lat: lat || null,"
);

// Modificar gpsPayload en POST
content = content.replace(
  "unidad: unidad.trim(),\n          supervisor: supervisor || 'Supervisor',",
  "unidad: unidad.trim(),\n          tipo_vehiculo: tipo_vehiculo || 'Compactadora',\n          supervisor: supervisor || 'Supervisor',"
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('API supervisor-rutas/route.ts actualizada con tipo_vehiculo!');

