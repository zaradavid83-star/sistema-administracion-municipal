const fs = require('fs');
const landingPath = 'C:/Users/david/Desktop/tucacas/global_green_tucacas/src/app/page.tsx';
let c = fs.readFileSync(landingPath, 'utf8').replace(/\r\n/g, '\n');

// 1. Modificar grid class
const oldGridClass = '<div className={`cards-grid ${showWorkers ? \'cards-grid-5\' : \'cards-grid-1\'}`}>';
const newGridClass = '<div className={`cards-grid ${showWorkers ? \'cards-grid-7\' : \'cards-grid-1\'}`}>';

// 2. Modificar CSS para incluir cards-grid-7
const oldCssGrid = '.cards-grid-5 { grid-template-columns: repeat(auto-fit, minmax(220px, 280px)); max-width: 1200px; }';
const newCssGrid = `.cards-grid-7 { grid-template-columns: repeat(auto-fit, minmax(220px, 270px)); max-width: 1400px; }
        .cards-grid-5 { grid-template-columns: repeat(auto-fit, minmax(220px, 280px)); max-width: 1200px; }`;

// 3. Tarjetas nuevas de Hacienda y Catastro
const presidenciaTarget = `            {showWorkers && (
              <Link href="/presidencia/login" className="card">
                <div className="icon-bubble">
                  <svg width="34" height="34" fill="none" viewBox="0 0 24 24" stroke="#B8CD29" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                  </svg>
                </div>
                <h3 className="card-title"><b style={{ fontWeight:800 }}>Presidencia</b>{' '}<span style={{ fontWeight:400 }}>Ejecutiva</span></h3>
                <p className="card-desc">Panel ejecutivo en tiempo real. Consulta la recaudación del instituto desde cualquier dispositivo.</p>
                <DotRow label="Ingresar" />
              </Link>
            )}`;

const newCards = presidenciaTarget + `

            {showWorkers && (
              <Link href="/hacienda/login" className="card" style={{ border: '1px solid rgba(56, 189, 248, 0.4)' }}>
                <div className="icon-bubble" style={{ background: 'rgba(2, 132, 199, 0.25)', border: '1px solid rgba(56, 189, 248, 0.4)' }}>
                  <svg width="34" height="34" fill="none" viewBox="0 0 24 24" stroke="#38bdf8" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
                  </svg>
                </div>
                <h3 className="card-title"><b style={{ fontWeight:800, color: '#38bdf8' }}>Hacienda</b>{' '}<span style={{ fontWeight:400 }}>Municipal</span></h3>
                <p className="card-desc">Gestión de actividades económicas (ISAE), patentes, tasas administrativas y libros de rentas.</p>
                <DotRow label="Ingresar a Hacienda" />
              </Link>
            )}

            {showWorkers && (
              <Link href="/catastro/login" className="card" style={{ border: '1px solid rgba(249, 115, 22, 0.4)' }}>
                <div className="icon-bubble" style={{ background: 'rgba(234, 88, 12, 0.25)', border: '1px solid rgba(249, 115, 22, 0.4)' }}>
                  <svg width="34" height="34" fill="none" viewBox="0 0 24 24" stroke="#fb923c" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
                  </svg>
                </div>
                <h3 className="card-title"><b style={{ fontWeight:800, color: '#fb923c' }}>Catastro</b>{' '}<span style={{ fontWeight:400 }}>Municipal</span></h3>
                <p className="card-desc">Fichas catastrales, avalúo de terrenos, cálculo del derecho de frente y empadronamiento de inmuebles.</p>
                <DotRow label="Ingresar a Catastro" />
              </Link>
            )}`;

console.log('Includes oldGridClass:', c.includes(oldGridClass));
console.log('Includes oldCssGrid:', c.includes(oldCssGrid));
console.log('Includes presidenciaTarget:', c.includes(presidenciaTarget));

if (c.includes(oldGridClass) && c.includes(oldCssGrid) && c.includes(presidenciaTarget)) {
  c = c.replace(oldGridClass, newGridClass);
  c = c.replace(oldCssGrid, newCssGrid);
  c = c.replace(presidenciaTarget, newCards);
  fs.writeFileSync(landingPath, c, 'utf8');
  console.log('Landing page updated successfully with 2 cards!');
}
