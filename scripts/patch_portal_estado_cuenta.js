const fs = require('fs');

let rawCode = fs.readFileSync('src/app/portal/(dashboard)/estado-cuenta/page.tsx', 'utf-8');
const isCRLF = rawCode.includes('\r\n');
let code = rawCode.replace(/\r\n/g, '\n');

// Marcadores para el loop inmsToProcess en handleDownloadPDF
const markerStart = '// === Generate one PDF per inmueble ===';
const markerEnd = 'const fileName = `Estado_Cuenta_${viewData.Identidad}_${codInm}_${Date.now()}.pdf`;';

const pStart = code.indexOf(markerStart);
const pEnd = code.indexOf(markerEnd);

if (pStart === -1 || pEnd === -1) {
  console.error('No se encontraron los marcadores en portal estado-cuenta:', { pStart, pEnd });
  process.exit(1);
}

const endBlock = 'doc.save(fileName);\n    });';
const pEndFull = code.indexOf(endBlock, pEnd);

if (pEndFull === -1) {
  console.error('No se encontró endBlock');
  process.exit(1);
}

const replacement = `// === Generate one PDF per inmueble / Consolidado ===
    const cleanStr = (s: any) => String(s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const inmsActivos = (misInmuebles.length > 0 ? misInmuebles : [{ inmueble: 'Principal', tipo: 'Residencial', cant_inmuebles: 1 }])
      .filter((i: any) => i.estado !== 'Eliminado');

    const totalInmsContribuyente = inmsActivos.length > 0 ? inmsActivos : [{ inmueble: 'Principal', tipo: 'Residencial', cant_inmuebles: 1 }];

    const getInmueblesForFactura = (f: any): any[] => {
      if (!f.referencia || totalInmsContribuyente.length <= 1) return totalInmsContribuyente;
      const refClean = cleanStr(f.referencia);
      const specific = totalInmsContribuyente.filter((inm: any) => {
        const inmClean = cleanStr(inm.inmueble || (inm as any).Inmueble);
        return inmClean && inmClean.length > 2 && refClean.includes(inmClean);
      });
      if (specific.length > 0) return specific;
      return totalInmsContribuyente;
    };

    const isGlobalConsolidado = totalInmsContribuyente.length > 1 && facturasPendientes.every((f: any) => {
      const matched = getInmueblesForFactura(f);
      return matched.length === totalInmsContribuyente.length;
    });

    let inmsToProcess: any[] = [];
    if (isGlobalConsolidado) {
      let sumMMV = 0;
      totalInmsContribuyente.forEach((i: any) => {
        sumMMV += parseFloat(i.cant_inmuebles || 1) * parseFloat(i.mmv_mes || 0);
      });
      const primerInm = totalInmsContribuyente[0];
      const tipoRes = isCondominio ? 'Condominio Residencial' : (primerInm.clasificacion || primerInm.tipo || 'Complejo Comercial');
      inmsToProcess = [{
        inmueble: primerInm.cod_cont || myContribuyente?.CodCont || 'CONSOLIDADO',
        tipo: \`\${tipoRes} (\${totalInmsContribuyente.length} \${isCondominio ? 'Apartamentos' : 'Locales'})\`,
        clasificacion: tipoRes,
        cant_inmuebles: 1,
        mmv_mes: sumMMV,
        area: primerInm.area || '',
        direccion: viewData.Direccion || primerInm.direccion || '',
        isConsolidadoGroup: true
      }];
    } else {
      inmsToProcess = totalInmsContribuyente;
    }

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    let pageAdded = false;

    inmsToProcess.forEach((inm: any, idx: number) => {
      let inmRecibos: any[] = [];
      if (inm.isConsolidadoGroup) {
        inmRecibos = [...facturasPendientes];
      } else {
        inmRecibos = facturasPendientes.filter((f: any) => {
          const matched = getInmueblesForFactura(f);
          return matched.some((m: any) => m.inmueble === inm.inmueble || m.id === inm.id);
        });
        if (inmRecibos.length === 0 && idx === 0) {
          const anyMatched = inmsToProcess.some((otherInm: any) => {
            return facturasPendientes.some((f: any) => {
              const matched = getInmueblesForFactura(f);
              return matched.some((m: any) => m.inmueble === otherInm.inmueble || m.id === otherInm.id);
            });
          });
          if (!anyMatched) inmRecibos = [...facturasPendientes];
        }
      }

      if (inmsToProcess.length > 1 && inmRecibos.length === 0) {
        return;
      }

      if (pageAdded) doc.addPage();
      pageAdded = true;
      const today = new Date();
      const tasaVigente = today.toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const docNro = Math.floor(10000 + Math.random() * 90000);

      // ── LOGOS ──
      try { doc.addImage(logos.isma, 'JPEG', 14, 8, 38, 20); } catch(e) {}

      // ── TITLE ──
      doc.setFontSize(19);
      doc.setFont('helvetica', 'bold');
      doc.text('ESTADO DE CUENTA', 105, 15, { align: 'center' });

      // ── PERÍODO DESTACADO ──
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      doc.text(\`PERÍODO: \${periodoTexto}\`, 105, 21, { align: 'center' });

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(220, 38, 38);
      doc.text(\`TASA VIGENTE HASTA: \${tasaVigente}\`, 105, 26, { align: 'center' });
      doc.setTextColor(0, 0, 0);

      // ── HORIZONTAL LINE ──
      doc.setLineWidth(0.3);
      doc.line(14, 30, 196, 30);

      // ── GENERATED BY + NUMBER ──
      const cajeroGuardado = typeof window !== 'undefined' ? localStorage.getItem('portal_user') || viewData.Contribuyente : viewData.Contribuyente;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.text(\`Generado por: \${cajeroGuardado}\`, 14, 38);
      doc.setFont('helvetica', 'normal');
      doc.text(\`Nro.: \${docNro}\`, 196, 38, { align: 'right' });

      // ── LINE ──
      doc.line(14, 41, 196, 41);

      // ── INMUEBLE INFO ROW ──
      const uso = inm.clasificacion || inm.tipo || 'Residencial';
      const area = inm.area ? \`\${inm.area} Mt2\` : '—';
      const codInm = inm.inmueble || 'Principal';

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('Código:', 14, 47);
      doc.setFont('helvetica', 'bold');
      doc.text(codInm, 30, 47);
      doc.setFont('helvetica', 'normal');
      doc.text('Uso:', 65, 47);
      doc.setFont('helvetica', 'bold');
      doc.text(uso, 76, 47);
      doc.setFont('helvetica', 'normal');
      doc.text('Área Operativa:', 115, 47);
      doc.setFont('helvetica', 'bold');
      doc.text(area, 142, 47);
      doc.setFont('helvetica', 'normal');
      doc.text('Identidad:', 162, 47);
      doc.setFont('helvetica', 'bold');
      doc.text(viewData.Identidad, 180, 47);

      // ── NOMBRE / RAZÓN SOCIAL ──
      doc.setFont('helvetica', 'normal');
      doc.text('Nombre o Razón Social:', 14, 54);
      doc.setFont('helvetica', 'bold');
      doc.text(viewData.Contribuyente || '', 62, 54);

      // ── DIRECCIÓN ──
      doc.setFont('helvetica', 'normal');
      const dirInm = inm.direccion || viewData.Direccion || '';
      const splitDir = doc.splitTextToSize(\`Dirección Inmueble: \${dirInm}\`, 182);
      doc.text(splitDir, 14, 60);

      let y = 60 + splitDir.length * 5 + 4;

      // ── LINE ──
      doc.line(14, y, 196, y);
      y += 6;

      // ── RESUMEN BOX ──
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('ESTADO DE CUENTA RESUMIDO', 105, y, { align: 'center' });
      y += 2;
      doc.line(14, y, 196, y);
      y += 6;

      // Filtrar por período seleccionado si modo es rango
      if (modo === 'rango') {
        inmRecibos = inmRecibos.filter((f: any) => {
          const ym = getFacturaYearMonth(f);
          const fKey = ym.year * 100 + ym.month;
          const startKey = anio * 100 + desdeMes;
          const endKey = anio * 100 + hastaMes;
          return fKey >= startKey && fKey <= endKey;
        });
      }

      const calcMonto = (f: any): number => {
        if (f.estado === 'Abonado') return parseFloat(String(f.monto || '0').replace(/[^\\d.]/g, '')) || 0;
        if (f.referencia?.startsWith('CM-') && tasaBcv && tasaBcv > 0) {
          if (inm.isConsolidadoGroup) {
            const mmv = parseFloat(inm.mmv_mes || 0);
            if (mmv > 0) return parseFloat((mmv * tasaBcv).toFixed(2));
          } else {
            const matched = getInmueblesForFactura(f);
            let sumMMV = 0;
            matched.forEach((mInm: any) => {
              const cant = parseFloat(mInm.cant_inmuebles || 1);
              const mmv = parseFloat(mInm.mmv_mes || 0);
              if (mmv > 0) sumMMV += cant * mmv;
            });
            if (sumMMV > 0) return parseFloat((sumMMV * tasaBcv).toFixed(2));
          }
        }
        return parseFloat(String(f.monto || '0').replace(/[^\\d.]/g, '')) || 0;
      };

      let totalInm = inmRecibos.reduce((s: number, f: any) => s + calcMonto(f), 0);
      if (idx === 0) totalInm += totalServiciosBs;

      const mesesArr = [...new Set(inmRecibos.map((f: any) => mesLabel(f.emision).toUpperCase()))];
      const periodosLabel = mesesArr.join(', ') || '—';

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);

      const baseAseo = inmRecibos.reduce((s: number, f: any) => s + calcMonto(f), 0);
      const resumenRows = [
        ['Período Liquidado:', periodoTexto],
        [\`Períodos Calculados (\${inmRecibos.length}):\`, periodosLabel],
        ['Monto Recolección Aseo Urbano Bs.', \`Bs. \${baseAseo.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`]
      ];
      if (idx === 0 && totalServiciosBs > 0) {
        resumenRows.push(['Monto Servicios Especiales Bs.', \`Bs. \${totalServiciosBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`]);
      }
      resumenRows.push(
        ['Total Exento Bs.', \`Bs. \${totalInm.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`],
        ['Base Imponible Bs.', 'Bs. 0,00'],
        ['IVA (16.00%) Bs.', 'Bs. 0,00'],
        ['Saldo a Favor Bs.', \`Bs. -\${parseFloat(inm.saldo_favor_bs || myContribuyente?.SaldoFavor || 0).toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`],
        ['Total estado de cuenta Bs.', \`Bs. \${Math.max(0, totalInm - parseFloat(inm.saldo_favor_bs || myContribuyente?.SaldoFavor || 0)).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`]
      );

      resumenRows.forEach(([label, value]) => {
        doc.setFont('helvetica', 'normal');
        doc.text(label, 14, y);
        doc.setFont('helvetica', 'bold');
        doc.text(value, 196, y, { align: 'right' });
        y += 6;
      });

      // ── LINE ──
      doc.line(14, y, 196, y);
      y += 6;

      // ── TOTAL A PAGAR ──
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('TOTAL A PAGAR', 14, y);
      doc.text(\`Bs. \${Math.max(0, totalInm - parseFloat(inm.saldo_favor_bs || myContribuyente?.SaldoFavor || 0)).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`, 196, y, { align: 'right' });
      y += 4;
      doc.line(14, y, 196, y);
      y += 8;

      // ── DETALLADO TABLE ──
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('ESTADO DE CUENTA DETALLADO', 105, y, { align: 'center' });
      y += 4;

      const detalleRows: any[] = [];
      inmRecibos.forEach((f: any) => {
        const monto = calcMonto(f);
        const actName = inm.isConsolidadoGroup ? inm.tipo : (inm.actividad_principal || (inm.tipo ? \`Aseo \${inm.tipo}\` : 'Aseo residencial'));
        detalleRows.push([
          f.emision || '—',
          actName,
          monto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          '0,00', '0,00', '0,00',
          monto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        ]);
      });

      if (idx === 0 && serviciosPendientes.length > 0) {
        const TIPO_LABEL: any = { 'tala_poda': 'Tala y Poda', 'especial': 'Serv. Especial', 'visto_bueno': 'Visto Bueno', 'inspeccion': 'Inspección', 'extraordinario': 'Serv. Extraordinario' };
        serviciosPendientes.forEach((s: any) => {
          const montoS = parseFloat(s.monto) || 0;
          let tripsDesc = '';
          if (s.tipo === 'extraordinario' && typeof tasaBcv !== 'undefined' && tasaBcv > 0) {
            let totalMmv = 0;
            totalInmsContribuyente.forEach((i: any) => { totalMmv += parseFloat(i.mmv_mes || 0); });
            if (totalMmv > 0) {
              const trips = Math.round((montoS / tasaBcv) / totalMmv);
              if (trips > 0) tripsDesc = \` (\${trips} viaje\${trips > 1 ? 's' : ''})\`;
            }
          }
          detalleRows.push([
            s.fecha ? s.fecha.replace(/-/g, '-') : '—',
            \`\${TIPO_LABEL[s.tipo] || 'Serv. Especial'}: \${s.descripcion || ''}\${tripsDesc}\`,
            montoS.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
            '0,00', '0,00', '0,00',
            montoS.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
          ]);
        });
      }

      try {
        autoTable(doc, {
          startY: y,
          head: [['PERIODO', 'DETALLE', 'RECOLECCIÓN', 'INT REC', 'MULTA', 'IVA', 'TOTAL BS']],
          body: detalleRows,
          theme: 'grid',
          headStyles: {
            fillColor: [255, 255, 255], textColor: [0, 0, 0],
            fontStyle: 'bold', lineColor: [0, 0, 0], lineWidth: 0.3, halign: 'center'
          },
          styles: { fontSize: 8, cellPadding: 2 },
          columnStyles: {
            0: { cellWidth: 25 },
            1: { cellWidth: 48 },
            2: { halign: 'right' },
            3: { halign: 'right' },
            4: { halign: 'right' },
            5: { halign: 'right' },
            6: { halign: 'right', fontStyle: 'bold' }
          }
        });
        y = (doc as any).lastAutoTable.finalY + 8;
      } catch(e) {}

      // ── INFORMACIÓN DE PAGO ──
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('INFORMACIÓN PARA PAGOS Y TRANSFERENCIAS', 105, y, { align: 'center' });
      y += 4;
      doc.line(14, y, 196, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.text('Banco:  BANESCO (0134)', 14, y);
      y += 5;
      doc.text('Cta:    01340415144151031715', 14, y);
      y += 6;
      doc.setFont('helvetica', 'italic');
      doc.text('Pagos a nombre de: INST SOC MUN PARA EL AMBIENTE R.I.F.: G-200076739', 14, y);

      // ── PIE DE PÁGINA: NOTA DE VIGENCIA DE TASA ──
      y += 10;
      doc.setLineWidth(0.3);
      doc.setDrawColor(220, 38, 38);
      doc.line(14, y, 196, y);
      y += 5;
      doc.setDrawColor(0, 0, 0);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bolditalic');
      doc.setTextColor(220, 38, 38);
      doc.text('IMPORTANTE: Los montos indicados en este estado de cuenta son válidos ÚNICAMENTE para la fecha de emisión del presente documento.', 105, y, { align: 'center' });
      y += 5;
      doc.text('La tasa de cambio BCV varía diariamente. Para cancelar en una fecha posterior, solicite un nuevo estado de cuenta actualizado.', 105, y, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);

      const fileName = \`Estado_Cuenta_\${viewData.Identidad}_\${codInm}_\${Date.now()}.pdf\`;
      doc.save(fileName);
    });`;

code = code.substring(0, pStart) + replacement + code.substring(pEndFull + endBlock.length);
if (isCRLF) code = code.replace(/\n/g, '\r\n');
fs.writeFileSync('src/app/portal/(dashboard)/estado-cuenta/page.tsx', code, 'utf-8');
console.log('portal/(dashboard)/estado-cuenta actualizado con éxito!');
