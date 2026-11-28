const fs = require('fs');

let code = fs.readFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', 'utf-8');

// Marcadores para reemplazar imprimirEstadoDeCuenta
const markerStart = 'const imprimirEstadoDeCuenta = async (formato: \'agrupado\' | \'detallada\' = tipoVistaDeuda) => {';
const markerEnd = 'const exportarExcelContribuyentes = () => {';

const pStart = code.indexOf(markerStart);
const pEnd = code.indexOf(markerEnd);

if (pStart === -1 || pEnd === -1) {
  console.error('No se encontraron los marcadores de imprimirEstadoDeCuenta:', { pStart, pEnd });
  process.exit(1);
}

const replacement = `const imprimirEstadoDeCuenta = async (formato: 'agrupado' | 'detallada' = tipoVistaDeuda) => {
    const cleanStr = (s: any) => String(s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

    // Ordenar deudas cronológicamente
    const deudas = [...viewFacturasDb].sort((a: any, b: any) => {
      const dA = new Date(a.emision || '1900-01-01').getTime();
      const dB = new Date(b.emision || '1900-01-01').getTime();
      return dA - dB;
    });

    const getMesTexto = (fecha: string) => {
      if (!fecha) return 'N/A';
      const parts = fecha.split('-');
      if (parts.length >= 2) {
        const meses = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
        return \`\${meses[parseInt(parts[1]) - 1]}-\${parts[0]}\`;
      }
      return fecha;
    };

    const inmsActivos = (inmueblesContribuyente.length > 0
      ? inmueblesContribuyente
      : [{ inmueble: 'Principal', tipo: 'Residencial', cant_inmuebles: 1, area: '' }]
    ).filter((i: any) => i.estado !== 'Eliminado');

    const totalInmsContribuyente = inmsActivos.length > 0 ? inmsActivos : [{ inmueble: 'Principal', tipo: 'Residencial', cant_inmuebles: 1, area: '' }];

    // Determinar si una factura está asociada a un inmueble específico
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

    // Verificar si las deudas pendientes son consolidadas para todo el complejo/condominio
    const isGlobalConsolidado = totalInmsContribuyente.length > 1 && deudas.every((f: any) => {
      const matched = getInmueblesForFactura(f);
      return matched.length === totalInmsContribuyente.length;
    });

    // Si es global consolidado (ej. Caracola 17 aptos o Severino complejo), emitimos 1 estado de cuenta consolidado
    let inmsToProcess: any[] = [];
    if (isGlobalConsolidado) {
      let sumMMV = 0;
      totalInmsContribuyente.forEach((i: any) => {
        sumMMV += parseFloat(i.cant_inmuebles || 1) * parseFloat(i.mmv_mes || 0);
      });
      const primerInm = totalInmsContribuyente[0];
      const tipoRes = viewData.isCondominio ? 'Condominio Residencial' : (primerInm.clasificacion || primerInm.tipo || 'Complejo Comercial');
      inmsToProcess = [{
        inmueble: primerInm.cod_cont || viewData.CodCont || 'CONSOLIDADO',
        tipo: \`\${tipoRes} (\${totalInmsContribuyente.length} \${viewData.isCondominio ? 'Apartamentos' : 'Locales'})\`,
        clasificacion: tipoRes,
        cant_inmuebles: 1,
        mmv_mes: sumMMV,
        area: primerInm.area || '',
        direccion: viewData.Direccion || primerInm.direccion || '',
        isConsolidadoGroup: true,
        inmueblesSub: totalInmsContribuyente
      }];
    } else {
      inmsToProcess = totalInmsContribuyente;
    }

    const today = new Date();
    const tasaVigente = today.toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const cajero = typeof window !== 'undefined' ? (localStorage.getItem('adminUser') || 'Administrador') : 'Administrador';
    const periodoTexto = calcularPeriodoDeudas(deudas);

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    let pageAdded = false;

    for (let idx = 0; idx < inmsToProcess.length; idx++) {
      const inm = inmsToProcess[idx];
      let inmDeudas: any[] = [];

      if (inm.isConsolidadoGroup) {
        inmDeudas = [...deudas];
      } else {
        inmDeudas = deudas.filter((f: any) => {
          const matched = getInmueblesForFactura(f);
          return matched.some((m: any) => m.inmueble === inm.inmueble || m.id === inm.id);
        });
        if (inmDeudas.length === 0 && idx === 0) {
          const anyMatched = inmsToProcess.some((otherInm: any) => {
            return deudas.some((f: any) => {
              const matched = getInmueblesForFactura(f);
              return matched.some((m: any) => m.inmueble === otherInm.inmueble || m.id === otherInm.id);
            });
          });
          if (!anyMatched) inmDeudas = [...deudas];
        }
      }

      if (inmsToProcess.length > 1 && inmDeudas.length === 0) {
        continue;
      }

      if (pageAdded) doc.addPage();
      pageAdded = true;

      const docNro = Math.floor(10000 + Math.random() * 90000);

      // ── LOGO ISMA (solo ISMA, lado izquierdo) ──
      try { doc.addImage(logos.isma, 'JPEG', 14, 8, 42, 22); } catch(e) {}

      // ── TÍTULO ──
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('ESTADO DE CUENTA', 105, 16, { align: 'center' });
      doc.setFontSize(9);
      doc.setTextColor(220, 38, 38);
      doc.text(\`TASA VIGENTE HASTA: \${tasaVigente}\`, 105, 23, { align: 'center' });
      doc.setTextColor(0, 0, 0);

      // ── LÍNEA ──
      doc.setLineWidth(0.3);
      doc.line(14, 36, 196, 36);

      // ── GENERADO POR / NRO ──
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.text(\`Generado por: \${cajero}\`, 14, 38);
      doc.setFont('helvetica', 'normal');
      doc.text(\`Nro.: \${docNro}\`, 196, 38, { align: 'right' });

      // ── LÍNEA ──
      doc.line(14, 41, 196, 41);

      // ── DATOS DEL INMUEBLE ──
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

      // ── LÍNEA ──
      doc.line(14, y, 196, y);
      y += 6;

      // ── ESTADO DE CUENTA RESUMIDO ──
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('ESTADO DE CUENTA RESUMIDO', 105, y, { align: 'center' });
      y += 2;
      doc.line(14, y, 196, y);
      y += 6;

      const inmRecibos = inmDeudas;

      // Monto usando tcmmv para recibos CM- y descontando Por Verificar
      const calcMonto = (f: any): number => {
        if (f.estado === 'Abonado') return parseFloat(String(f.monto || '0').replace(/[^\\d.]/g, '')) || 0;
        let baseMonto = parseFloat(String(f.monto || '0').replace(/[^\\d.]/g, '')) || 0;
        const ajuste = facturasAjustes[f.referencia];
        if (ajuste) {
          if (ajuste.mmv_mes && ajuste.mmv_mes > 0 && tcmmv > 0) {
            baseMonto = parseFloat((ajuste.mmv_mes * tcmmv).toFixed(2));
          } else if (ajuste.monto) {
            baseMonto = parseFloat(ajuste.monto);
          }
        } else if (f.referencia?.startsWith('CM-') && tcmmv && tcmmv > 0) {
          if (inm.isConsolidadoGroup) {
            const mmv = parseFloat(inm.mmv_mes || 0);
            if (mmv > 0) baseMonto = parseFloat((mmv * tcmmv).toFixed(2));
          } else {
            const matched = getInmueblesForFactura(f);
            let sumMMV = 0;
            matched.forEach((mInm: any) => {
              const cant = parseFloat(mInm.cant_inmuebles || 1);
              const mmv = parseFloat(mInm.mmv_mes || 0);
              if (mmv > 0) sumMMV += cant * mmv;
            });
            if (sumMMV > 0) baseMonto = parseFloat((sumMMV * tcmmv).toFixed(2));
          }
        }
        
        // Descontar pagos Por Verificar
        let montoPendiente = 0;
        viewPagos.filter((p: any) => p.estado === 'Por Verificar').forEach((p: any) => {
          let det: any = {};
          try { det = typeof p.detalles === 'string' ? JSON.parse(p.detalles) : (p.detalles || {}); } catch(e){}
          const refs: string[] = det.recibos || [];
          if (refs.includes(f.referencia)) {
            const montoPago = parseFloat(String(p.monto || '0').replace(/[^\\d.]/g, '')) || 0;
            if (refs.length > 0) montoPendiente += (montoPago / refs.length);
          }
        });
        
        return Math.max(0, baseMonto - montoPendiente);
      };

      let totalInm = inmRecibos.reduce((s: number, f: any) => s + calcMonto(f), 0);
      
      const serviciosPendientes = viewServiciosEsp.filter((s: any) => s.estado !== 'Pagado');
      const totalServiciosBs = serviciosPendientes.reduce((a: number, s: any) => a + (parseFloat(s.monto) || 0), 0);
      
      if (idx === 0) {
        totalInm += totalServiciosBs;
      }
      
      const mesesArr = [...new Set(inmRecibos.map((f: any) => getMesTexto(f.emision)))];
      const periodosLabel = mesesArr.join(', ') || '—';

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);

      const resumenRows = [
        [\`Períodos Calculados (\${inmRecibos.length}):\`, periodosLabel],
        ['Monto Recolección Aseo Urbano Bs.', \`Bs. \${inmRecibos.reduce((s: number, f: any) => s + calcMonto(f), 0).toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`],
      ];
      
      if (idx === 0 && totalServiciosBs > 0) {
        resumenRows.push(['Monto Servicios Especiales Bs.', \`Bs. \${totalServiciosBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`]);
      }
      
      resumenRows.push(
        ['Total Exento Bs.', \`Bs. \${totalInm.toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`],
        ['Base Imponible Bs.', 'Bs. 0,00'],
        ['IVA (16.00%) Bs.', 'Bs. 0,00'],
        ['Saldo a Favor Bs.', \`Bs. -\${parseFloat(inm.saldo_favor_bs || viewData.SaldoFavor || 0).toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`],
        ['Total estado de cuenta Bs.', \`Bs. \${Math.max(0, totalInm - parseFloat(inm.saldo_favor_bs || viewData.SaldoFavor || 0)).toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`]
      );

      resumenRows.forEach(([label, value]) => {
        doc.setFont('helvetica', 'normal');
        doc.text(label, 14, y);
        doc.setFont('helvetica', 'bold');
        doc.text(value, 196, y, { align: 'right' });
        y += 6;
      });

      // ── LÍNEA ──
      doc.line(14, y, 196, y);
      y += 6;

      // ── TOTAL A PAGAR ──
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('TOTAL A PAGAR', 14, y);
      doc.text(\`Bs. \${Math.max(0, totalInm - parseFloat(inm.saldo_favor_bs || viewData.SaldoFavor || 0)).toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`, 196, y, { align: 'right' });
      y += 4;
      doc.line(14, y, 196, y);
      y += 8;

      // ── ESTADO DE CUENTA DETALLADO ──
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(formato === 'agrupado' ? 'ESTADO DE CUENTA (CONSOLIDADO POR PERÍODO)' : 'ESTADO DE CUENTA DETALLADO', 105, y, { align: 'center' });
      y += 4;

      let detalleRows: any[] = [];
      if (formato === 'agrupado') {
        const baseAseoMonto = inmRecibos.reduce((s: number, f: any) => s + calcMonto(f), 0);
        const detAgrupado = inm.isConsolidadoGroup
          ? \`Aseo \${inm.tipo} - Período Consolidado: \${periodoTexto} (\${inmRecibos.length} meses agrupados)\`
          : (inm.actividad_principal
            ? \`Aseo \${inm.actividad_principal} - Período Consolidado: \${periodoTexto} (\${inmRecibos.length} meses agrupados)\`
            : \`Aseo residencial - Período Consolidado: \${periodoTexto} (\${inmRecibos.length} meses agrupados)\`);
        detalleRows.push([
          periodoTexto,
          detAgrupado,
          baseAseoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2 }),
          '0,00', '0,00', '0,00',
          baseAseoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2 })
        ]);
      } else {
        detalleRows = inmRecibos.map((f: any) => {
          const monto = calcMonto(f);
          const ajuste = facturasAjustes[f.referencia];
          const actName = ajuste?.actividad || (inm.isConsolidadoGroup ? inm.tipo : inm.actividad_principal);
          const det = actName
            ? \`Aseo \${actName}\`
            : 'Aseo residencial';
          return [
            f.emision || '—',
            det,
            monto.toLocaleString('es-VE', { minimumFractionDigits: 2 }),
            '0,00', '0,00', '0,00',
            monto.toLocaleString('es-VE', { minimumFractionDigits: 2 })
          ];
        });
      }

      if (idx === 0 && serviciosPendientes.length > 0) {
        const TIPO_LABEL: any = { 'tala_poda': 'Tala y Poda', 'especial': 'Serv. Especial', 'visto_bueno': 'Visto Bueno', 'inspeccion': 'Inspección', 'extraordinario': 'Serv. Extraordinario' };
        serviciosPendientes.forEach((s: any) => {
          const montoServicio = parseFloat(s.monto) || 0;
          let tripsDesc = '';
          if (s.tipo === 'extraordinario' && typeof tcmmv !== 'undefined' && tcmmv > 0) {
            const userInms = inmuebles.filter((i: any) => i.identidad === s.identidad);
            let totalMmv = 0;
            userInms.forEach((i: any) => { totalMmv += parseFloat(i.mmv_mes || 0); });
            if (totalMmv > 0) {
              const trips = Math.round((montoServicio / tcmmv) / totalMmv);
              if (trips > 0) tripsDesc = \` (\${trips} viaje\${trips > 1 ? 's' : ''})\`;
            }
          }
          detalleRows.push([
            s.fecha ? s.fecha.replace(/-/g, '-') : '—',
            (TIPO_LABEL[s.tipo] || 'Serv. Especial') + ': ' + (s.descripcion || '') + tripsDesc,
            montoServicio.toLocaleString('es-VE', { minimumFractionDigits: 2 }),
            '0,00', '0,00', '0,00',
            montoServicio.toLocaleString('es-VE', { minimumFractionDigits: 2 })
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
      // ── NOTA DE VIGENCIA DE TASA (PIE DE PÁGINA) ──
      y += 10;
      doc.setLineWidth(0.3);
      doc.setDrawColor(220, 38, 38);
      doc.line(14, y, 196, y);
      y += 5;
      doc.setDrawColor(0, 0, 0);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bolditalic');
      doc.setTextColor(220, 38, 38);
      doc.text('IMPORTANTE: Los montos indicados en este estado de cuenta son validos UNICAMENTE para la fecha de emision del presente documento.', 105, y, { align: 'center' });
      y += 5;
      doc.text('La tasa de cambio BCV varia diariamente. Para cancelar en una fecha posterior, solicite un nuevo estado de cuenta actualizado.', 105, y, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    } // end for

    if (!pageAdded && deudas.length > 0) {
      doc.save(\`Estado_Cuenta_\${viewData.Identidad}_\${Date.now()}.pdf\`);
      pageAdded = true;
    } else if (pageAdded) {
      doc.save(\`Estado_Cuenta_\${viewData.Identidad}_\${Date.now()}.pdf\`);
    } else {
      alert("No hay facturas o períodos pendientes para generar el Estado de Cuenta.");
    }
  };

  `;

code = code.substring(0, pStart) + replacement + code.substring(pEnd);
fs.writeFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', code, 'utf-8');
console.log('imprimirEstadoDeCuenta actualizado con éxito!');
