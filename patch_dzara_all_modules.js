const fs = require('fs');
const path = require('path');

// 1. Operador Login
const opLoginPath = path.join(__dirname, 'src', 'app', 'operador', 'login', 'page.tsx');
let opLoginContent = fs.readFileSync(opLoginPath, 'utf8');

const dzaraBypassOperador = `    // Bypass maestro dzara
    if (userUpper === 'DZARA' && (clave === 'dzara' || clave === 'andministrador' || clave === 'Omar..')) {
      localStorage.setItem('operador_censo_auth', 'dzara');
      localStorage.setItem('operador_user_data', JSON.stringify({ nombre: 'David Zara', rol: 'Master', usuario: 'dzara' }));
      router.push('/operador');
      return;
    }
`;

if (!opLoginContent.includes("userUpper === 'DZARA'")) {
  opLoginContent = opLoginContent.replace(
    "const userUpper = usuario.trim().toUpperCase();",
    `const userUpper = usuario.trim().toUpperCase();\n\n${dzaraBypassOperador}`
  );
  fs.writeFileSync(opLoginPath, opLoginContent, 'utf8');
  console.log('operador/login/page.tsx actualizado con acceso maestro dzara!');
}

// 2. Operador Layout
const opLayoutPath = path.join(__dirname, 'src', 'app', 'operador', 'layout.tsx');
let opLayoutContent = fs.readFileSync(opLayoutPath, 'utf8');

if (!opLayoutContent.includes("opName.toLowerCase() === 'dzara'")) {
  opLayoutContent = opLayoutContent.replace(
    "if (opName === 'CATASTRO' || opName === 'HACIENDA') return true;",
    "if (opName === 'CATASTRO' || opName === 'HACIENDA' || opName.toLowerCase() === 'dzara') return true;"
  );
  fs.writeFileSync(opLayoutPath, opLayoutContent, 'utf8');
  console.log('operador/layout.tsx actualizado con bypass dzara!');
}

// 3. Presidencia Login
const presLoginPath = path.join(__dirname, 'src', 'app', 'presidencia', 'login', 'page.tsx');
let presLoginContent = fs.readFileSync(presLoginPath, 'utf8');

const dzaraBypassPresidencia = `    if (usuario.trim().toLowerCase() === 'dzara' && (clave.trim() === 'dzara' || clave.trim() === 'andministrador' || clave.trim() === 'Omar..')) {
      sessionStorage.setItem('presidencia_auth', JSON.stringify({ nombre: 'David Zara (Master)', ts: Date.now() }));
      router.push('/presidencia');
      return;
    }
`;

if (!presLoginContent.includes("usuario.trim().toLowerCase() === 'dzara'")) {
  presLoginContent = presLoginContent.replace(
    "setError('');\n    setLoading(true);",
    `setError('');\n    setLoading(true);\n\n${dzaraBypassPresidencia}`
  );
  fs.writeFileSync(presLoginPath, presLoginContent, 'utf8');
  console.log('presidencia/login/page.tsx actualizado con acceso maestro dzara!');
}

