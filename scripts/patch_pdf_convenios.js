const fs = require('fs');

let c = fs.readFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', 'utf8');

// Buscamos donde se calcula totalServiciosBs y agregamos el cálculo de cuotas de convenios
const targetServicios = `      const serviciosPendientes = viewServiciosEsp.filter((s: any) => s.estado !== 'Pagado');
      const totalServiciosBs = serviciosPendientes.reduce((a: number, s: any) => a + (parseFloat(s.monto) || 0), 0);
      
      if (idx === 0) {
        totalInm += totalServiciosBs;
      }`;

const replaceServicios = `      const serviciosPendientes = viewServiciosEsp.filter((s: any) => s.estado !== 'Pagado');
      const totalServiciosBs = serviciosPendientes.reduce((a: number, s: any) => a + (parseFloat(s.monto) || 0), 0);

      // Calcular cuotas de convenios pendientes
      const cuotasConvenioPendientes: any[] = [];
      let totalCuotasConvenioBs = 0;
      if (idx === 0 && viewConvenios && viewConvenios.length > 0) {
        const pagosConv = viewPagos || [];
        const cuotasPagadasSet = new Set<string>();

        pagosConv.forEach((p: any) => {
          let det: any = {};
          try { det = typeof p.detalles === 'string' ? JSON.parse(p.detalles) : (p.detalles || {}); } catch(e){}
          if (p.estado === 'Aprobado' || p.estado === 'Conciliado') {
            if (det.cuotas && Array.isArray(det.cuotas)) {
              det.cuotas.forEach((cq: any) => {
                cuotasPagadasSet.add(\`\${cq.convId}_\${cq.cuotaId}\`);
              });
            }
          }
        });

        viewConvenios.forEach((conv: any) => {
          const isContado = conv.frecuencia === 'Única' || conv.cuotas === '1' || conv.cuotas === 1;
          const totalBs = parseFloat(String(conv.monto_total || '0').replace(/[^\\d.]/g, '')) || 0;
          const nCuotas = isContado ? 1 : (conv.cuotas === 'N/A' || !conv.cuotas ? 1 : (parseInt(String(conv.cuotas)) || 1));
          const startDate = new Date(conv.inicio || conv.created_at || new Date());

          let cuotaInicialPactada = 0;
          if (conv.documento_url && conv.documento_url.startsWith('meta:')) {
            try {
              const meta = JSON.parse(conv.documento_url.slice(5));
              if (meta.pago_inicial) cuotaInicialPactada = parseFloat(meta.pago_inicial) || 0;
            } catch(e){}
          }

          let pagoInicialCobradoReal = false;
          let pagoInicialPagado = 0;
          pagosConv.forEach((p: any) => {
            let det: any = {};
            try { det = typeof p.detalles === 'string' ? JSON.parse(p.detalles) : (p.detalles || {}); } catch(e){}
            const isThisConv = det.convenio_numero === conv.numero || (p.referencia && p.referencia.includes(conv.numero));
            const isIni = (det.cuota_pagada && det.cuota_pagada.includes('Inicial')) || (det.concepto && det.concepto.toLowerCase().includes('inicial'));
            if (isThisConv && isIni) {
              pagoInicialPagado = parseFloat(p.monto || '0') || 0;
              pagoInicialCobradoReal = true;
            }
          });

          const montoInicial = pagoInicialCobradoReal ? pagoInicialPagado : (cuotaInicialPactada > 0 ? cuotaInicialPactada : (nCuotas > 1 ? (totalBs * 0.25) : totalBs));
          const cuotasMensualesCount = nCuotas;
          const montoCuotaRestante = (montoInicial > 0)
            ? Math.max(0, (totalBs - montoInicial) / cuotasMensualesCount)
            : (totalBs / cuotasMensualesCount);

          if (conv.frecuencia !== 'Única') {
            const keyIni1 = \`\${conv.id}_0\`;
            const keyIni2 = \`\${conv.numero}_0\`;
            if (!cuotasPagadasSet.has(keyIni1) && !cuotasPagadasSet.has(keyIni2)) {
              cuotasConvenioPendientes.push({
                convNum: conv.numero,
                cuotaLabel: 'Cuota Inicial',
                fecha: startDate.toISOString().slice(0, 10),
                monto: montoInicial
              });
              totalCuotasConvenioBs += montoInicial;
            }
          }

          for (let m = 1; m <= cuotasMensualesCount; m++) {
            const key1 = \`\${conv.id}_\${m}\`;
            const key2 = \`\${conv.numero}_\${m}\`;
            if (!cuotasPagadasSet.has(key1) && !cuotasPagadasSet.has(key2)) {
              const dueDate = new Date(startDate);
              dueDate.setMonth(dueDate.getMonth() + m);
              const mEsta = (conv.frecuencia === 'Única') ? totalBs : montoCuotaRestante;
              const lbl = (conv.frecuencia === 'Única') ? 'Pago Único de Contado' : \`Cuota \${m} de \${cuotasMensualesCount}\`;
              cuotasConvenioPendientes.push({
                convNum: conv.numero,
                cuotaLabel: lbl,
                fecha: dueDate.toISOString().slice(0, 10),
                monto: mEsta
              });
              totalCuotasConvenioBs += mEsta;
            }
          }
        });
      }

      if (idx === 0) {
        totalInm += totalServiciosBs + totalCuotasConvenioBs;
      }`;

// En resumenRows agregamos la fila de Cuotas de Convenio
const targetResumenConvenio = `      if (idx === 0 && totalServiciosBs > 0) {
        resumenRows.push(['Monto Servicios Especiales Bs.', \`Bs. \${totalServiciosBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`]);
      }`;

const replaceResumenConvenio = `      if (idx === 0 && totalServiciosBs > 0) {
        resumenRows.push(['Monto Servicios Especiales Bs.', \`Bs. \${totalServiciosBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`]);
      }
      if (idx === 0 && totalCuotasConvenioBs > 0) {
        resumenRows.push([\`Cuotas Convenio de Pago (\${cuotasConvenioPendientes.length}) Bs.\`, \`Bs. \${totalCuotasConvenioBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}\`]);
      }`;

// En detalleRows agregamos las cuotas de convenio
const targetDetalleServicios = `      if (idx === 0 && serviciosPendientes.length > 0) {`;

const replaceDetalleServicios = `      if (idx === 0 && cuotasConvenioPendientes.length > 0) {
        cuotasConvenioPendientes.forEach((cq: any) => {
          detalleRows.push([
            cq.fecha || '—',
            \`Convenio \${cq.convNum} - \${cq.cuotaLabel}\`,
            cq.monto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
            '0,00', '0,00', '0,00',
            cq.monto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
          ]);
        });
      }

      if (idx === 0 && serviciosPendientes.length > 0) {`;

c = c.replace(targetServicios, replaceServicios);
c = c.replace(targetResumenConvenio, replaceResumenConvenio);
c = c.replace(targetDetalleServicios, replaceDetalleServicios);

fs.writeFileSync('src/app/(admin)/admin/contribuyentes/page.tsx', c);
console.log('PDF Estado de Cuenta with Convenios patched successfully!');
