const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Modificar estilos de cuadrícula para soportar 5 o 6 tarjetas
content = content.replace(
  ".cards-grid-4 { grid-template-columns: repeat(4, minmax(200px, 280px)); }",
  `.cards-grid-5 { grid-template-columns: repeat(auto-fit, minmax(220px, 280px)); max-width: 1200px; }\n        .cards-grid-4 { grid-template-columns: repeat(auto-fit, minmax(220px, 280px)); }`
);

content = content.replace(
  "cards-grid-4,\n          .cards-grid-3,",
  "cards-grid-5,\n          .cards-grid-4,\n          .cards-grid-3,"
);

// 2. Modificar la clase dinámica de cards-grid
content = content.replace(
  "<div className={`cards-grid ${showContribuyente && showWorkers ? 'cards-grid-4' : showWorkers ? 'cards-grid-3' : 'cards-grid-1'}`}>",
  "<div className={`cards-grid ${showWorkers ? 'cards-grid-5' : 'cards-grid-1'}`}>"
);

// 3. Añadir la tarjeta de Supervisor de Ruta en page.tsx
const supervisorCard = `            {showWorkers && (
              <Link href="/operador/supervisor-ruta" className="card">
                <div className="icon-bubble">
                  <svg width="34" height="34" fill="none" viewBox="0 0 24 24" stroke="#B8CD29" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25V4.5a1.5 1.5 0 00-1.5-1.5h-7.5a1.5 1.5 0 00-1.5 1.5v12.75" />
                  </svg>
                </div>
                <h3 className="card-title"><b style={{ fontWeight:800 }}>Supervisor</b>{' '}<span style={{ fontWeight:400 }}>de Ruta</span></h3>
                <p className="card-desc">Control de viajes por día, pesaje de toneladas en vertedero y monitoreo GPS en vivo.</p>
                <DotRow label="Ingresar Móvil" />
              </Link>
            )}
`;

if (!content.includes('Supervisor de Ruta') && !content.includes('/operador/supervisor-ruta')) {
  content = content.replace(
    '<Link href="/presidencia/login" className="card">',
    `${supervisorCard}\n            <Link href="/presidencia/login" className="card">`
  );
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('src/app/page.tsx actualizado con la tarjeta de Supervisor de Ruta en el home de Global Rec!');

