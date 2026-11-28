const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', '(admin)', 'admin', 'trabajadores', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Añadir permiso ver_supervisor_ruta a defaultPermissions
content = content.replace(
  "precindencia: false,",
  "precindencia: false,\n  supervisor_ruta: false,"
);

// 2. Añadir en handleRoleChange la opción para 'Supervisor de Ruta'
if (!content.includes("role === 'Supervisor de Ruta'")) {
  const roleCode = `    } else if (role === 'Supervisor de Ruta') {
      Object.keys(newPerms).forEach(k => newPerms[k as keyof typeof newPerms] = false);
      newPerms.supervisor_ruta = true;
      newPerms.ver_reportes = true;`;
  content = content.replace("} else if (role === 'Supervisor') {", `${roleCode}\n    } else if (role === 'Supervisor') {`);
}

// 3. Añadir <option value="Supervisor de Ruta"> en el select de rol
if (!content.includes('<option value="Supervisor de Ruta">')) {
  content = content.replace(
    '<option value="Supervisor">Supervisor</option>',
    '<option value="Supervisor">Supervisor</option>\n                    <option value="Supervisor de Ruta">Supervisor de Ruta</option>'
  );
}

// 4. Añadir en permisosList
if (!content.includes("key: 'supervisor_ruta'")) {
  content = content.replace(
    "{ key: 'precindencia', label: 'Módulo de Precindencia', desc: 'Permite acceder al módulo de precindencia.' },",
    "{ key: 'precindencia', label: 'Módulo de Precindencia', desc: 'Permite acceder al módulo de precindencia.' },\n    { key: 'supervisor_ruta', label: 'Supervisor de Ruta', desc: 'Permite registrar descargas en vertedero y emitir GPS.' },"
  );
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('trabajadores/page.tsx actualizado con el rol Supervisor de Ruta!');

