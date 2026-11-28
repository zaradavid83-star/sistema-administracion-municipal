const fs = require("fs");
const zlib = require("zlib");
const { createClient } = require("@supabase/supabase-js");

const envContent = fs.readFileSync("c:/Users/david/Desktop/tucacas/global_green_tucacas/.env.local", "utf8");
let supabaseUrl = "";
let supabaseKey = "";
envContent.split("\n").forEach(line => {
  if (line.startsWith("NEXT_PUBLIC_SUPABASE_URL=")) supabaseUrl = line.split("=")[1].trim();
  if (line.startsWith("NEXT_PUBLIC_SUPABASE_ANON_KEY=")) supabaseKey = line.split("=")[1].trim();
});
const supabase = createClient(supabaseUrl, supabaseKey);

function normalize(s) {
  if (!s) return "";
  return s.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

async function runImport() {
  console.log("Iniciando carga de propietarios en condominios...");

  // 1. Obtener condominios registrados en inmuebles
  const { data: allInms } = await supabase.from("inmuebles").select("id, cod_cont, identidad, contribuyente, cant_inmuebles, clasificacion");
  const condoList = allInms.filter(c => {
    const norm = normalize(c.contribuyente || "");
    const clas = (c.clasificacion || "").toUpperCase();
    return norm.includes("CONDOMINIO") || norm.includes("RESIDENC") || norm.includes("CONJUNTO") || norm.includes("EDIFICIO") || clas.includes("TIPO C") || clas.includes("TIPO D");
  });

  console.log(`Condominios en Aseo: ${condoList.length}`);

  // 2. Extraer recibos del SISAP
  const pdfBuf = fs.readFileSync("C:/Users/david/Desktop/relacion_ingresos_diarios_04112026-0916.pdf");
  let pos = 0;
  let fullDecodedText = "";
  while (true) {
    const streamStart = pdfBuf.indexOf("stream", pos);
    if (streamStart === -1) break;
    let dataStart = streamStart + 6;
    if (pdfBuf[dataStart] === 0x0d && pdfBuf[dataStart+1] === 0x0a) dataStart += 2;
    else if (pdfBuf[dataStart] === 0x0a) dataStart += 1;
    
    const streamEnd = pdfBuf.indexOf("endstream", dataStart);
    if (streamEnd === -1) break;
    
    const slice = pdfBuf.slice(dataStart, streamEnd);
    try {
      fullDecodedText += "\n" + zlib.inflateSync(slice).toString("latin1").replace(/\x00/g, "");
    } catch(e) {}
    pos = streamEnd + 9;
  }

  const tjRegex = /\(([^)]*)\)\s*Tj/g;
  let match;
  const tokens = [];
  while ((match = tjRegex.exec(fullDecodedText)) !== null) {
    tokens.push(match[1]);
  }

  const pdfRecords = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i].trim();
    if (/^\d{8}$/.test(t) && i + 3 < tokens.length) {
      const comp = t;
      const fecha = tokens[i+1].trim();
      const monto = tokens[i+2].trim();
      const contribRaw = tokens[i+3].trim();
      
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(fecha)) {
        let dir = (i + 4 < tokens.length) ? tokens[i+4].trim() : "";
        if (i + 5 < tokens.length && !/^\d{8}$/.test(tokens[i+5].trim())) dir += " " + tokens[i+5].trim();
        let concepto = (i + 6 < tokens.length && !/^\d{8}$/.test(tokens[i+6].trim())) ? tokens[i+6].trim() : "";
        if (i + 7 < tokens.length && !/^\d{8}$/.test(tokens[i+7].trim())) concepto += " " + tokens[i+7].trim();

        const rifMatch = contribRaw.match(/^([VJEGPvjegp]-?\d{5,10})\s+(.*)$/);
        let rif = "";
        let nombre = contribRaw;
        if (rifMatch) {
          rif = rifMatch[1].toUpperCase().replace(/-/g, "");
          nombre = rifMatch[2].trim();
        } else {
          const altMatch = contribRaw.match(/^([VJEGPvjegp]\d+)\s*(.*)$/);
          if (altMatch) {
            rif = altMatch[1].toUpperCase();
            nombre = altMatch[2].trim();
          }
        }

        let aptoDetectado = "";
        const aptoMatch = (dir + " " + concepto).match(/(?:APARTAMENTO|APTO|VILLA|LOCAL|PH)\s*([A-Za-z0-9\-]+)/i);
        if (aptoMatch) {
          aptoDetectado = aptoMatch[0].trim();
        }

        if (rif && aptoDetectado) {
          pdfRecords.push({ comp, rif, nombre, dir, concepto, aptoDetectado });
        }
      }
    }
  }

  const IGNORE = new Set(["CONDOMINIO", "RESIDENCIAS", "RESIDENCIA", "CONJUNTO", "RESIDENCIAL", "EDIFICIO", "SUITES", "SILVA", "TUCACAS", "FALCON", "CALLE", "AVENIDA", "SECTOR", "CARRETERA", "MORON", "CORO"]);
  
  // Cruce de condominios
  let totalAsignados = 0;
  for (const condo of condoList) {
    const rawTokens = normalize(condo.contribuyente).split(" ").filter(w => w.length >= 4 && !IGNORE.has(w));
    if (rawTokens.length === 0) continue;

    const cantMax = parseInt(condo.cant_inmuebles, 10) || 0;
    if (cantMax <= 0) continue;

    // Buscar si ya tiene unidades en unidades_condominio
    const { data: existingUnits } = await supabase.from("unidades_condominio").select("id, numero_unidad, propietario, cedula_rif").eq("condominio_id", condo.id);
    let unitsInDb = existingUnits || [];

    // Buscar en SISAP propietarios de este condominio
    const matchesCondo = pdfRecords.filter(p => {
      const fullText = normalize(p.dir + " " + p.concepto);
      return rawTokens.every(tok => fullText.includes(tok));
    });

    if (matchesCondo.length === 0) continue;

    // Deduplicar propietarios en este condominio
    const uniqueProps = [];
    matchesCondo.forEach(m => {
      if (!uniqueProps.some(x => x.rif === m.rif || x.aptoDetectado === m.aptoDetectado)) {
        uniqueProps.push(m);
      }
    });

    // Respetar estrictamente cantMax: no crear de más
    const propsToAssign = uniqueProps.slice(0, cantMax);

    // Si no tiene unidades en la tabla, crearlas hasta el límite cantMax
    if (unitsInDb.length === 0) {
      const rowsToInsert = [];
      for (let i = 0; i < cantMax; i++) {
        const prop = propsToAssign[i];
        rowsToInsert.push({
          condominio_id: condo.id,
          numero_unidad: prop ? prop.aptoDetectado : `Unidad ${i + 1}`,
          propietario: prop ? prop.nombre : 'No asignado',
          cedula_rif: prop ? prop.rif : null,
          estado: prop ? 'Solvente' : 'Pendiente',
          ocupacion: 'Ocupada',
          activo: true
        });
      }
      const { data: inserted, error: insErr } = await supabase.from("unidades_condominio").insert(rowsToInsert).select();
      if (!insErr && inserted) {
        totalAsignados += propsToAssign.length;
        console.log(`✓ Condominio [ID: ${condo.id}] "${condo.contribuyente}": Creadas ${rowsToInsert.length} unidades (con ${propsToAssign.length} propietarios asignados).`);
      }
    } else {
      // Si ya tiene unidades creadas con "No asignado", actualizar las existentes con los propietarios del SISAP
      let updatedCount = 0;
      for (let i = 0; i < unitsInDb.length && i < propsToAssign.length; i++) {
        const prop = propsToAssign[i];
        const unit = unitsInDb[i];
        if (!unit.cedula_rif || unit.propietario === 'No asignado') {
          await supabase.from("unidades_condominio").update({
            numero_unidad: prop.aptoDetectado,
            propietario: prop.nombre,
            cedula_rif: prop.rif,
            estado: 'Solvente'
          }).eq("id", unit.id);
          updatedCount++;
        }
      }
      totalAsignados += updatedCount;
      if (updatedCount > 0) {
        console.log(`✓ Condominio [ID: ${condo.id}] "${condo.contribuyente}": Actualizadas ${updatedCount} unidades existentes con datos del SISAP.`);
      }
    }
  }

  console.log(`\n================ FINALIZADO ================`);
  console.log(`Total propietarios individuales asignados a condominios en Aseo: ${totalAsignados}`);
}

runImport().catch(console.error);
