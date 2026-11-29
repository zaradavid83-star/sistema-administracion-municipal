import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '9294075434:AAEn05Fy1fQay24IyTPLMIW5raVKdJWIiqQ';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mikjixthqdxlynhxecdr.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

const fmtBs = (n?: number) =>
  'Bs. ' + Number(n || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Catálogo estructurado de Tipos de Denuncia -> Dirección Destino + Color en Mapa + Módulo donde se ve
export const TIPOS_DENUNCIA_BOT: Record<
  string,
  {
    codigo: string;
    titulo: string;
    direccion_asignada: string;
    modulo_ruta: string;
    color_hex: string;
    prioridad: 'CRÍTICA (Acción Inmediata)' | 'ALTA' | 'NORMAL';
    instruccion: string;
  }
> = {
  DEN_POLICIA_ORDEN: {
    codigo: 'DEN_POLICIA_ORDEN',
    titulo: '🚓 Policía Municipal: Seguridad, Orden Público o Tránsito',
    direccion_asignada: 'Policía Municipal (PM)',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    color_hex: '#2563eb',
    prioridad: 'CRÍTICA (Acción Inmediata)',
    instruccion: 'Describa el incidente de seguridad, choque vial o alteración del orden público e indique el sector.'
  },
  DEN_POLICIA_FUNCIONARIO: {
    codigo: 'DEN_POLICIA_FUNCIONARIO',
    titulo: '👮 Policía Municipal: Denuncia contra Funcionario Policial (ICAP)',
    direccion_asignada: 'Policía Municipal (PM) - Inspectoría ICAP',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    color_hex: '#1d4ed8',
    prioridad: 'ALTA',
    instruccion: 'Indique número de patrulla/placa o nombre del funcionario involucrado, lugar y detalle de la actuación irregular.'
  },
  DEN_BOMBEROS: {
    codigo: 'DEN_BOMBEROS',
    titulo: '🚒 Cuerpo de Bomberos: Incendio, Emergencia, Riesgo o Fumigación',
    direccion_asignada: 'Cuerpo de Bomberos SD',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    color_hex: '#ef4444',
    prioridad: 'CRÍTICA (Acción Inmediata)',
    instruccion: 'Indique la dirección exacta de la emergencia, incendio, árbol caído de riesgo o solicitud de fumigación.'
  },
  DEN_ASEO_AMBIENTE: {
    codigo: 'DEN_ASEO_AMBIENTE',
    titulo: '♻️ Aseo Urbano / I.A.M.A.: Acumulación de Basura, Ruta o Quema Ilegal',
    direccion_asignada: 'I.A.M.A. (Ambiente y Aseo Urbano)',
    modulo_ruta: '/admin/denuncias',
    color_hex: '#10b981',
    prioridad: 'ALTA',
    instruccion: 'Indique la calle/comunidad donde no pasó el camión recolector o donde existe un bote/quema ilegal de desechos.'
  },
  DEN_VIALIDAD_OBRAS: {
    codigo: 'DEN_VIALIDAD_OBRAS',
    titulo: '🛣️ Vialidad y Servicios: Bote de Agua, Baches, Semáforos o Alumbrado',
    direccion_asignada: 'VIALSANDI / Obras y Servicios Públicos',
    modulo_ruta: '/admin/administracion/institutos',
    color_hex: '#f97316',
    prioridad: 'ALTA',
    instruccion: 'Indique la avenida o calle con baches, falla de semáforo o postes de alumbrado público apagados.'
  },
  DEN_ORNATO_PODA: {
    codigo: 'DEN_ORNATO_PODA',
    titulo: '🌳 Conservación Urbana (IAMFUCOSANDI): Tala, Poda o Áreas Verdes',
    direccion_asignada: 'IAMFUCOSANDI (Ornato/Poda)',
    modulo_ruta: '/admin/administracion/institutos',
    color_hex: '#22c55e',
    prioridad: 'NORMAL',
    instruccion: 'Indique el parque, plaza o árbol que requiere poda preventiva, desmalezado o visto bueno.'
  },
  DEN_SOCIAL_INFORMAL: {
    codigo: 'DEN_SOCIAL_INFORMAL',
    titulo: '🟣 Desarrollo Social: Problemática Comunitaria, Ayuda o Comercio Informal',
    direccion_asignada: 'Desarrollo Social',
    modulo_ruta: '/admin/administracion/desarrollo-social',
    color_hex: '#9333ea',
    prioridad: 'ALTA',
    instruccion: 'Describa la problemática comunitaria, solicitud de ayuda social o ubicación de comercio informal no permitido.'
  },
  DEN_CONTROL_URBANO: {
    codigo: 'DEN_CONTROL_URBANO',
    titulo: '🏗️ Control Urbano / Auditoría: Construcción Ilegal o Irregularidad',
    direccion_asignada: 'Control Urbano / Auditoría Interna',
    modulo_ruta: '/admin/administracion/obras-servicios',
    color_hex: '#eab308',
    prioridad: 'ALTA',
    instruccion: 'Indique la ubicación de la construcción sin permiso municipal o la irregularidad administrativa a fiscalizar.'
  }
};

export function clasificarMensajePorTexto(texto: string) {
  const t = (texto || '').toLowerCase();
  if (t.includes('funcionario') || t.includes('soborno') || t.includes('abuso policial') || t.includes('icap')) {
    return TIPOS_DENUNCIA_BOT.DEN_POLICIA_FUNCIONARIO;
  }
  if (t.includes('policia') || t.includes('policía') || t.includes('robo') || t.includes('choque') || t.includes('patrulla') || t.includes('orden')) {
    return TIPOS_DENUNCIA_BOT.DEN_POLICIA_ORDEN;
  }
  if (t.includes('incendio') || t.includes('fuego') || t.includes('bombero') || t.includes('ambulancia') || t.includes('humo') || t.includes('fumiga')) {
    return TIPOS_DENUNCIA_BOT.DEN_BOMBEROS;
  }
  if (t.includes('basura') || t.includes('aseo') || t.includes('camion') || t.includes('camión') || t.includes('vertedero') || t.includes('escombro')) {
    return TIPOS_DENUNCIA_BOT.DEN_ASEO_AMBIENTE;
  }
  if (t.includes('hueco') || t.includes('bache') || t.includes('vialidad') || t.includes('semaforo') || t.includes('semáforo') || t.includes('alumbrado') || t.includes('poste')) {
    return TIPOS_DENUNCIA_BOT.DEN_VIALIDAD_OBRAS;
  }
  if (t.includes('poda') || t.includes('tala') || t.includes('arbol') || t.includes('árbol') || t.includes('parque') || t.includes('maleza')) {
    return TIPOS_DENUNCIA_BOT.DEN_ORNATO_PODA;
  }
  if (t.includes('construccion ilegal') || t.includes('construcción ilegal') || t.includes('invasión') || t.includes('auditoria')) {
    return TIPOS_DENUNCIA_BOT.DEN_CONTROL_URBANO;
  }
  return TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
}

const TECLADO_MENU_PRINCIPAL = {
  inline_keyboard: [
    [{ text: '📄 1. Ver mi Estado de Cuenta / Saldo a Favor', callback_data: 'MENU_ESTADO_CUENTA' }],
    [{ text: '💳 2. ¿Cómo Pagar mi Deuda? / Reportar Pago', callback_data: 'MENU_COMO_PAGAR' }],
    [{ text: '🚨 3. Realizar una Denuncia (Elegir Tipo)', callback_data: 'MENU_DENUNCIAS' }],
    [{ text: '🎫 4. Consultar Estatus de Ticket de Denuncia', callback_data: 'MENU_CONSULTAR_TICKET' }],
    [{ text: '🏥 5. Agendar Cita Salud (FUSALUD) / Encuestas', callback_data: 'MENU_SALUD_ENCUESTA' }],
    [{ text: '🔄 Cambiar de Cédula / RIF', callback_data: 'CAMBIAR_CEDULA' }]
  ]
};

const TECLADO_TIPOS_DENUNCIA = {
  inline_keyboard: [
    [{ text: '🚓 Policía: Seguridad / Orden / Tránsito', callback_data: 'SET_DEN:DEN_POLICIA_ORDEN' }],
    [{ text: '👮 Policía: Denuncia contra Funcionario', callback_data: 'SET_DEN:DEN_POLICIA_FUNCIONARIO' }],
    [{ text: '🚒 Bomberos: Incendio / Emergencia / Fumigación', callback_data: 'SET_DEN:DEN_BOMBEROS' }],
    [{ text: '♻️ Aseo Urbano: Basura / Camión / Vertedero', callback_data: 'SET_DEN:DEN_ASEO_AMBIENTE' }],
    [{ text: '🛣️ Vialidad y Servicios: Baches / Semáforo / Luz', callback_data: 'SET_DEN:DEN_VIALIDAD_OBRAS' }],
    [{ text: '🌳 Ornato (IAMFUCOSANDI): Tala / Poda / Parques', callback_data: 'SET_DEN:DEN_ORNATO_PODA' }],
    [{ text: '🟣 Desarrollo Social: Ayudas / Comercio Informal', callback_data: 'SET_DEN:DEN_SOCIAL_INFORMAL' }],
    [{ text: '🏗️ Control Urbano: Construcción Ilegal', callback_data: 'SET_DEN:DEN_CONTROL_URBANO' }],
    [{ text: '🎫 Consultar Estatus de un Ticket Existente', callback_data: 'MENU_CONSULTAR_TICKET' }],
    [{ text: '⬅️ Volver con Cheito al Menú Principal', callback_data: 'MENU_PRINCIPAL' }]
  ]
};

async function enviarMensajeTelegram(chatId: string | number, text: string, replyMarkup?: any) {
  try {
    const payload: any = {
      chat_id: chatId,
      text,
      parse_mode: 'HTML'
    };
    if (replyMarkup) payload.reply_markup = replyMarkup;

    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  } catch (e: any) {
    return { ok: false, error: e.message };
  }
}

export async function consultarEstadoCuentaPorDoc(docInput: string) {
  const limpio = docInput.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const soloNum = limpio.replace(/\D/g, '');
  const letra = /^[A-Z]/.test(limpio) ? limpio.charAt(0) : 'V';
  const idSinGuion = `${letra}${soloNum}`;
  const idConGuion = `${letra}-${soloNum}`;

  if (idSinGuion === 'V12345678' || soloNum === '12345678') {
    return {
      encontrado: true,
      contribuyente: 'DAVID ZARA (CONTRIBUYENTE MUNICIPAL)',
      identidad: 'V-12345678',
      codigo: 'CONT-DEMO-001',
      cantidadInmuebles: 2,
      deudaTotalBs: 1450.00,
      saldoFavorBs: 320.50,
      netoPagarBs: 1129.50,
      recibosPendientes: [
        { referencia: 'REC-2026-10', periodo: 'Octubre 2026', monto: 725.00 },
        { referencia: 'REC-2026-11', periodo: 'Noviembre 2026', monto: 725.00 }
      ],
      pagosEnVerificacion: 0
    };
  }

  const orQuery = `identidad.eq.${idConGuion},identidad.eq.${idSinGuion},identidad.eq.${soloNum},identidad.ilike.%${soloNum}%`;

  const [{ data: inms }, { data: facts }, { data: pagosVerif }] = await Promise.all([
    supabase.from('inmuebles').select('*').or(orQuery).limit(20),
    supabase.from('facturas').select('*').or(orQuery).in('estado', ['Pendiente', 'Abonado']).limit(30),
    supabase.from('pagos_reportados').select('id, monto, referencia').or(orQuery).eq('estado', 'Por Verificar')
  ]);

  if (!inms || inms.length === 0) {
    return { encontrado: false, identidadBuscada: idConGuion };
  }

  const titular = inms[0];
  let saldoFavorTotal = 0;
  let deudaInmueblesDirecta = 0;

  inms.forEach((i: any) => {
    saldoFavorTotal += parseFloat(String(i.saldo_favor_bs || '0').replace(/[^\d.]/g, '')) || 0;
    deudaInmueblesDirecta += parseFloat(String(i.deuda_congelada_bs || i.saldo || '0').replace(/[^\d.]/g, '')) || 0;
  });

  const recibosPend = (facts || []).map((f: any) => ({
    referencia: f.referencia || `REC-${f.id}`,
    periodo: f.emision || 'Período Actual',
    monto: parseFloat(String(f.monto || '0').replace(/[^\d.]/g, '')) || 0
  }));

  const deudaFacturas = recibosPend.reduce((acc, r) => acc + r.monto, 0);
  const deudaTotalBs = deudaFacturas > 0 ? deudaFacturas : deudaInmueblesDirecta;
  const netoPagarBs = Math.max(0, deudaTotalBs - saldoFavorTotal);

  return {
    encontrado: true,
    contribuyente: titular.contribuyente || 'Contribuyente Municipal',
    identidad: titular.identidad || idConGuion,
    codigo: titular.cod_cont || `C-${titular.id}`,
    cantidadInmuebles: inms.length,
    deudaTotalBs,
    saldoFavorBs: saldoFavorTotal,
    netoPagarBs,
    recibosPendientes: recibosPend.slice(0, 5),
    pagosEnVerificacion: (pagosVerif || []).length
  };
}

function construirMensajePedirCedulaInicial() {
  return [
    `🤖 <b>¡Hola! Soy CHEITO, tu Asistente Virtual de la Alcaldía.</b>`,
    ``,
    `Para atenderte de forma personalizada y buscarte en nuestra base de datos municipal, por favor escríbeme tu número de <b>Cédula o RIF</b>:`,
    ``,
    `💡 <i>Ejemplos que puedes escribir:</i>`,
    `• <code>V-12345678</code>`,
    `• <code>J-299141879</code> (Condominio Palma Marina)`,
    `• <code>J-315073862</code> (Condominio Buonaventura Suites)`
  ].join('\n');
}

function construirSaludoPersonalizadoCheito(info: any) {
  return [
    `🎉 ¡Hola, <b>${info.contribuyente}</b>! (<code>${info.identidad}</code>)`,
    `Qué gusto saludarte. Soy <b>Cheito</b> 🤖, tu Asistente Virtual Municipal.`,
    ``,
    `Te explico todo lo que puedo hacer por ti desde aquí:`,
    ``,
    `1️⃣ <b>Consultar tu Estado de Cuenta, Deuda y Saldo a Favor:</b>`,
    `   👉 Si es para consulta, toca el botón <b>"📄 1. Ver mi Estado de Cuenta"</b> y te mostraré al instante tus recibos pendientes, tu deuda total y tu saldo a favor disponible.`,
    ``,
    `2️⃣ <b>¿Cómo Pagar tu Deuda o Reportar un Pago?:</b>`,
    `   👉 Si es para pagar, toca el botón <b>"💳 2. ¿Cómo Pagar mi Deuda?"</b> para darte las cuentas oficiales o registrar tu transferencia bancaria directamente por aquí.`,
    ``,
    `3️⃣ <b>Realizar una Denuncia según el Tipo de Denuncia:</b>`,
    `   👉 Si es para denuncias, toca el botón <b>"🚨 3. Realizar una Denuncia"</b>, elige el tipo (Policía, Funcionario, Bomberos, Aseo Urbano, Vialidad, Ornato, Desarrollo Social o Control Urbano) y te generaré un <b>N° de Ticket</b> enviándola al módulo de esa dirección y al Mapa Master del Alcalde.`,
    ``,
    `4️⃣ <b>Consultar cómo va tu Denuncia por Número de Ticket:</b>`,
    `   👉 Si quieres saber cómo va tu denuncia, toca el botón <b>"🎫 4. Consultar Estatus de Ticket"</b>, indícame tu número de ticket (Ej: <code>TG-204</code>) y te diré en qué estatus se encuentra y qué dirección la está atendiendo.`,
    ``,
    `5️⃣ <b>Citas Médicas FUSALUD y Encuestas Municipales:</b>`,
    `   👉 Toca el botón 5 para agendar atención médica o participar en encuestas ciudadanas.`,
    ``,
    `👇 <i>Selecciona una opción en los botones de abajo:</i>`
  ].join('\n');
}

function construirMensajeDetalleTicket(t: any) {
  const estatusActual = t.estatus || 'Enrutado por Cheito en Tiempo Real';
  const respuesta = t.respuesta_oficial || `Ticket asignado a la mesa operativa de ${t.direccion_asignada}. Inspector / unidad en seguimiento.`;
  return [
    `🎫 <b>ESTATUS DE TU DENUNCIA — CONSULTA CON CHEITO</b>`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `🔢 <b>Número de Ticket:</b> <code>${t.id}</code>`,
    `📊 <b>Estatus Actual:</b> 🟢 <b>${estatusActual.toUpperCase()}</b>`,
    `📂 <b>Tipo de Denuncia:</b> ${t.tipo_mensaje}`,
    `🏢 <b>Dirección Responsable:</b> ${t.direccion_asignada}`,
    `🚨 <b>Nivel de Prioridad:</b> ${t.prioridad || 'ALTA'}`,
    `📅 <b>Fecha de Registro:</b> ${t.fecha_hora || 'Reciente'}`,
    `📍 <b>Ubicación / Sector:</b> ${t.sector || 'Municipio San Diego'}`,
    ``,
    `📝 <b>Detalle reportado:</b>`,
    `<i>"${t.mensaje}"</i>`,
    ``,
    `🏛️ <b>Reporte de Avance Municipal:</b>`,
    `👉 ${respuesta}`
  ].join('\n');
}

function construirDetalleEstadoCuenta(info: any) {
  const listaRecibos = (info.recibosPendientes || []).length > 0
    ? info.recibosPendientes.map((r: any) => `   • <code>${r.referencia}</code> (${r.periodo}): <b>${fmtBs(r.monto)}</b>`).join('\n')
    : `   • <i>No posee recibos pendientes. ¡Estás solvente!</i>`;

  return [
    `📄 <b>ESTADO DE CUENTA OFICIAL — CHEITO ALCALDÍA</b>`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `👤 <b>Contribuyente (BD):</b> ${info.contribuyente}`,
    `🆔 <b>Documento:</b> <code>${info.identidad}</code> | <b>Código:</b> <code>${info.codigo}</code>`,
    `🏢 <b>Inmuebles Asociados:</b> ${info.cantidadInmuebles}`,
    ``,
    `💰 <b>RESUMEN FINANCIERO:</b>`,
    `🔴 <b>Deuda Total Pendiente:</b> ${fmtBs(info.deudaTotalBs)}`,
    `🟢 <b>Saldo a Favor Disponible:</b> ${fmtBs(info.saldoFavorBs)}`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `💳 <b>NETO A PAGAR (Deuda - Saldo a Favor): ${fmtBs(info.netoPagarBs)}</b>`,
    ...(info.pagosEnVerificacion ? [`⏳ <i>Pagos en verificación en Caja: ${info.pagosEnVerificacion}</i>`] : []),
    ``,
    `📋 <b>Detalle de Recibos Pendientes:</b>`,
    listaRecibos,
    ``,
    `👉 <i>Si deseas ver las cuentas bancarias o reportar tu pago, toca el botón <b>"💳 2. ¿Cómo Pagar mi Deuda?"</b> aquí abajo.</i>`
  ].join('\n');
}

function construirMensajeComoPagar(identidadSesion?: string, netoSesion?: number) {
  const docEj = identidadSesion || 'V-12345678';
  const montoEj = netoSesion && netoSesion > 0 ? netoSesion.toFixed(2) : '1129.50';
  return [
    `💳 <b>CHEITO TE EXPLICA: ¿CÓMO PAGAR TU DEUDA O USAR TU SALDO A FAVOR?</b>`,
    ``,
    `🏦 <b>1. Cuentas Recaudadoras Oficiales:</b>`,
    `• <b>Banco:</b> BANESCO (0134)`,
    `• <b>Cuenta Corriente:</b> <code>01340415144151031715</code>`,
    `• <b>Titular:</b> Instituto Municipal / Alcaldía`,
    `• <b>RIF:</b> <code>G-200076739</code>`,
    ``,
    `✳️ <b>2. ¿Cómo funciona tu Saldo a Favor?:</b>`,
    `Si realizaste un pago por un monto superior a tu recibo, el excedente queda abonado automáticamente en tu cuenta como <b>Saldo a Favor (Bs.)</b> y se descuenta de tu deuda.`,
    ``,
    `📲 <b>3. Reporta tu Pago directamente conmigo (Cheito):</b>`,
    `Envíame un mensaje con la palabra <b>PAGO</b> seguida de tu RIF/Cédula, Monto, Referencia y Banco. Ejemplo para tu cuenta:`,
    `<code>PAGO ${docEj} ${montoEj} 884920 Banesco</code>`
  ].join('\n');
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action') || 'sync';

    if (action === 'estadoCuenta') {
      const doc = url.searchParams.get('doc') || 'V-12345678';
      const info = await consultarEstadoCuentaPorDoc(doc);
      return NextResponse.json({
        ok: true,
        estadoCuenta: info,
        saludoCheito: info.encontrado ? construirSaludoPersonalizadoCheito(info) : null
      });
    }

    if (action === 'consultarTicket') {
      const ticketParam = (url.searchParams.get('ticket') || '').trim().toUpperCase();
      if (!ticketParam) {
        return NextResponse.json({ ok: true, encontrado: false, ticket: null });
      }
      const soloDig = ticketParam.replace(/\D/g, '');
      const { data: cfgT } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_bot_telegram_tickets')
        .maybeSingle();
      const listaT: any[] = Array.isArray(cfgT?.valor) ? cfgT.valor : [];
      const hallado = listaT.find((t) => {
        const idT = String(t.id || '').toUpperCase();
        return idT === ticketParam || (soloDig.length >= 2 && (idT === `TG-${soloDig}` || idT === `DEN-${soloDig}`));
      });
      return NextResponse.json({
        ok: true,
        encontrado: Boolean(hallado),
        ticket: hallado || null
      });
    }

    const meRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getMe`).then(r => r.json()).catch(() => ({}));
    if (action === 'info') {
      return NextResponse.json({
        ok: true,
        botName: 'Cheito - Asistente Municipal',
        bot: meRes.result,
        botLink: 'https://t.me/Bsistemaprueba_bot'
      });
    }

    const updatesRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?limit=40`).then(r => r.json());
    const updates = Array.isArray(updatesRes?.result) ? updatesRes.result : [];

    const [{ data: cfgTickets }, { data: cfgSesiones }] = await Promise.all([
      supabase.from('sistema_config').select('valor').eq('id', 'municipal_bot_telegram_tickets').maybeSingle(),
      supabase.from('sistema_config').select('valor').eq('id', 'municipal_bot_telegram_sesiones').maybeSingle()
    ]);

    let tickets: any[] = Array.isArray(cfgTickets?.valor) ? cfgTickets.valor : [];
    const sesiones: Record<string, any> = (cfgSesiones?.valor && typeof cfgSesiones.valor === 'object' && !Array.isArray(cfgSesiones.valor))
      ? cfgSesiones.valor
      : {};
    const procesadosIds: string[] = Array.isArray(sesiones._procesados) ? sesiones._procesados : [];

    let nuevosProcesados = 0;

    for (const u of updates) {
      const uidKey = String(u.update_id);
      if (procesadosIds.includes(uidKey)) continue;
      procesadosIds.push(uidKey);

      if (u.callback_query) {
        const cb = u.callback_query;
        const chatId = cb.message?.chat?.id;
        const data = cb.data || '';
        if (!chatId) continue;

        const sesion = sesiones[chatId] || {};

        if (data === 'CAMBIAR_CEDULA') {
          sesiones[chatId] = { modo: 'ESPERANDO_IDENTIFICACION_INICIAL' };
          await enviarMensajeTelegram(chatId, construirMensajePedirCedulaInicial());
        } else if (data === 'MENU_PRINCIPAL') {
          if (!sesion.identidad) {
            sesiones[chatId] = { modo: 'ESPERANDO_IDENTIFICACION_INICIAL' };
            await enviarMensajeTelegram(chatId, construirMensajePedirCedulaInicial());
          } else {
            sesiones[chatId] = { ...sesion, modo: 'IDENTIFICADO' };
            const info = await consultarEstadoCuentaPorDoc(sesion.identidad);
            await enviarMensajeTelegram(chatId, construirSaludoPersonalizadoCheito(info), TECLADO_MENU_PRINCIPAL);
          }
        } else if (data === 'MENU_ESTADO_CUENTA') {
          if (sesion.identidad) {
            const info = await consultarEstadoCuentaPorDoc(sesion.identidad);
            if (info.encontrado) {
              await enviarMensajeTelegram(chatId, construirDetalleEstadoCuenta(info), TECLADO_MENU_PRINCIPAL);
              continue;
            }
          }
          sesiones[chatId] = { ...sesion, modo: 'ESPERANDO_CEDULA_CONSULTA' };
          await enviarMensajeTelegram(
            chatId,
            `📄 <b>CONSULTA DE ESTADO DE CUENTA CON CHEITO</b>\n\nPor favor, escríbeme tu número de <b>Cédula o RIF</b> (Ej: <code>V-12345678</code> o <code>J-299141879</code>):`
          );
        } else if (data === 'MENU_COMO_PAGAR') {
          sesiones[chatId] = { ...sesion, modo: 'ESPERANDO_PAGO' };
          await enviarMensajeTelegram(chatId, construirMensajeComoPagar(sesion.identidad, sesion.netoPagarBs), TECLADO_MENU_PRINCIPAL);
        } else if (data === 'MENU_DENUNCIAS') {
          await enviarMensajeTelegram(
            chatId,
            `🚨 <b>CENTRAL DE DENUNCIAS DE CHEITO POR TIPO Y DIRECCIÓN</b>\n\nSeleccione el <b>Tipo de Denuncia</b> que desea realizar:`,
            TECLADO_TIPOS_DENUNCIA
          );
        } else if (data === 'MENU_CONSULTAR_TICKET') {
          sesiones[chatId] = { ...sesion, modo: 'ESPERANDO_NUMERO_TICKET' };
          const listaGuia = tickets
            .slice(0, 4)
            .map((t: any) => `• <code>${t.id}</code> — ${t.direccion_asignada} (<b>${t.estatus || 'Enrutado'}</b>)`)
            .join('\n');
          await enviarMensajeTelegram(
            chatId,
            [
              `🎫 <b>CONSULTA DE ESTATUS DE DENUNCIA CON CHEITO</b>`,
              ``,
              `Por favor, escríbeme el <b>Número de Ticket</b> de tu denuncia para decirte cómo va y qué dirección la está atendiendo (Ejemplo: <code>TG-201</code>):`,
              ...(listaGuia ? [``, `📋 <i>Tickets recientes registrados:</i>`, listaGuia] : [])
            ].join('\n')
          );
        } else if (data.startsWith('SET_DEN:')) {
          const cod = data.replace('SET_DEN:', '');
          const tipoObj = TIPOS_DENUNCIA_BOT[cod] || TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
          sesiones[chatId] = { ...sesion, modo: 'ESPERANDO_TEXTO_DENUNCIA', tipo_codigo: cod };
          await enviarMensajeTelegram(
            chatId,
            [
              `📌 <b>Ha seleccionado:</b> ${tipoObj.titulo}`,
              `🏢 <b>Será enviado a:</b> ${tipoObj.direccion_asignada}`,
              ``,
              `✍️ <b>Instrucción de Cheito:</b> ${tipoObj.instruccion}`,
              `<i>Escriba su denuncia en el siguiente mensaje:</i>`
            ].join('\n')
          );
        } else if (data === 'MENU_SALUD_ENCUESTA') {
          await enviarMensajeTelegram(
            chatId,
            `🏥 <b>CITAS MÉDICAS FUSALUD Y ENCUESTAS CON CHEITO</b>\n\n• Para solicitar una <b>Cita Médica en FUSALUD</b> escriba: <code>CITA [Especialidad] [Motivo]</code>\n• Para participar en las <b>Encuestas Municipales</b> escriba: <code>ENCUESTA [Su opinión]</code>`,
            TECLADO_MENU_PRINCIPAL
          );
        }
        continue;
      }

      const msg = u.message || u.edited_message;
      if (!msg || !msg.chat?.id) continue;

      const chatId = msg.chat.id;
      const texto = (msg.text || msg.caption || (msg.location ? 'Ubicación GPS enviada' : '')).trim();
      if (!texto) continue;

      const userStr = msg.from?.username
        ? `@${msg.from.username}`
        : [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || `Chat-${chatId}`;
      const textoUpper = texto.toUpperCase();
      const sesionActual = sesiones[chatId] || { modo: 'SIN_IDENTIFICAR' };
      const matchDoc = texto.match(/^(?:ESTADO\s+|CUENTA\s+|SALDO\s+|DEUDA\s+)?([VJGEP][-]?\d{5,10}|\d{6,10})$/i);
      const matchTicketDirecto = texto.match(/^(?:TICKET\s+)?(TG[-]\d+|DEN[-]\d+)$/i);

      if (sesionActual.modo === 'ESPERANDO_NUMERO_TICKET' || matchTicketDirecto) {
        const codBuscado = (matchTicketDirecto ? matchTicketDirecto[1] : texto).trim().toUpperCase();
        const soloDig = codBuscado.replace(/\D/g, '');
        sesiones[chatId] = { ...sesionActual, modo: sesionActual.identidad ? 'IDENTIFICADO' : 'SIN_IDENTIFICAR' };

        const hallado = tickets.find((t: any) => {
          const idT = String(t.id || '').toUpperCase();
          return idT === codBuscado || idT === `TG-${soloDig}` || (soloDig.length >= 2 && idT.endsWith(soloDig));
        });

        if (!hallado) {
          const guia = tickets.slice(0, 4).map((t: any) => `• <code>${t.id}</code> (${t.direccion_asignada})`).join('\n');
          await enviarMensajeTelegram(
            chatId,
            `⚠️ Hola, soy <b>Cheito</b>. No encontré ninguna denuncia con el número de ticket <code>${codBuscado}</code>.\n\n${guia ? `💡 <i>Tickets activos:</i>\n${guia}` : ''}`,
            TECLADO_MENU_PRINCIPAL
          );
        } else {
          await enviarMensajeTelegram(chatId, construirMensajeDetalleTicket(hallado), TECLADO_MENU_PRINCIPAL);
        }
        continue;
      }

      if (texto === '/ticket' || textoUpper === 'TICKET' || textoUpper === '4') {
        sesiones[chatId] = { ...sesionActual, modo: 'ESPERANDO_NUMERO_TICKET' };
        const guia = tickets.slice(0, 4).map((t: any) => `• <code>${t.id}</code> — ${t.direccion_asignada} (<b>${t.estatus || 'Enrutado'}</b>)`).join('\n');
        await enviarMensajeTelegram(
          chatId,
          `🎫 <b>CONSULTA DE ESTATUS DE DENUNCIA CON CHEITO</b>\n\nPor favor escríbeme el <b>Número de Ticket</b> de tu denuncia para informarte cómo va (Ej: <code>TG-201</code>):\n\n${guia ? `📋 <i>Tickets recientes:</i>\n${guia}` : ''}`
        );
        continue;
      }

      if (texto.startsWith('/start') || textoUpper === 'HOLA' || textoUpper === 'CHEITO') {
        sesiones[chatId] = { modo: 'ESPERANDO_IDENTIFICACION_INICIAL' };
        await enviarMensajeTelegram(chatId, construirMensajePedirCedulaInicial());
        continue;
      }

      if (
        sesionActual.modo === 'ESPERANDO_IDENTIFICACION_INICIAL' ||
        sesionActual.modo === 'SIN_IDENTIFICAR' ||
        sesionActual.modo === 'ESPERANDO_CEDULA_CONSULTA' ||
        matchDoc
      ) {
        if (!matchDoc && (sesionActual.modo === 'ESPERANDO_IDENTIFICACION_INICIAL' || sesionActual.modo === 'SIN_IDENTIFICAR')) {
          await enviarMensajeTelegram(
            chatId,
            `🤖 Soy <b>Cheito</b>. Antes de continuar, por favor escríbeme tu número de <b>Cédula o RIF</b> (por ejemplo: <code>V-12345678</code> o <code>J-299141879</code>) para buscarte en la base de datos y saludarte por tu nombre:`
          );
          continue;
        }

        const docExtraido = matchDoc ? matchDoc[1] : texto;
        const info = await consultarEstadoCuentaPorDoc(docExtraido);

        if (!info.encontrado) {
          await enviarMensajeTelegram(
            chatId,
            `⚠️ Hola, soy <b>Cheito</b>. No encontré inmuebles registrados bajo el documento <code>${info.identidadBuscada}</code>.\n\nPrueba escribiendo: <code>V-12345678</code> o <code>J-299141879</code>`
          );
          continue;
        }

        const veniaDeConsulta = sesionActual.modo === 'ESPERANDO_CEDULA_CONSULTA';
        sesiones[chatId] = {
          modo: 'IDENTIFICADO',
          identidad: info.identidad,
          contribuyente: info.contribuyente,
          codigo: info.codigo,
          netoPagarBs: info.netoPagarBs
        };

        if (veniaDeConsulta) {
          await enviarMensajeTelegram(chatId, construirDetalleEstadoCuenta(info), TECLADO_MENU_PRINCIPAL);
        } else {
          await enviarMensajeTelegram(chatId, construirSaludoPersonalizadoCheito(info), TECLADO_MENU_PRINCIPAL);
        }
        continue;
      }

      if (textoUpper === 'PAGAR' || textoUpper === '2' || textoUpper === '/PAGAR' || textoUpper.includes('COMO PAGAR') || textoUpper.includes('CÓMO PAGAR')) {
        await enviarMensajeTelegram(chatId, construirMensajeComoPagar(sesionActual.identidad, sesionActual.netoPagarBs), TECLADO_MENU_PRINCIPAL);
        continue;
      }

      if (textoUpper.startsWith('PAGO ')) {
        const partes = texto.split(/\s+/);
        const docPago = partes[1] || sesionActual.identidad || 'V-12345678';
        const montoPago = parseFloat(partes[2] || '0') || 0;
        const refPago = partes[3] || `TG-${Date.now().toString().slice(-6)}`;
        const bancoPago = partes.slice(4).join(' ') || 'Banesco (Vía Bot Cheito)';

        await supabase.from('pagos_reportados').insert([{
          identidad: docPago.toUpperCase(),
          monto: String(montoPago),
          tipo: 'Transferencia',
          banco: bancoPago,
          referencia: refPago,
          estado: 'Por Verificar',
          detalles: JSON.stringify({
            canal: 'Bot Cheito @Bsistemaprueba_bot',
            contribuyente: sesionActual.contribuyente || userStr,
            usuario_telegram: userStr,
            fecha_registro: new Date().toISOString()
          })
        }]);

        await enviarMensajeTelegram(
          chatId,
          [
            `✅ <b>¡CHEITO REGISTRÓ TU PAGO CON ÉXITO!</b>`,
            `👤 <b>Contribuyente:</b> ${sesionActual.contribuyente || userStr} (<code>${docPago.toUpperCase()}</code>)`,
            `💰 <b>Monto Reportado:</b> ${fmtBs(montoPago)}`,
            `🔢 <b>Referencia:</b> <code>${refPago}</code> (${bancoPago})`,
            `⏳ <b>Estatus:</b> En Conciliación Bancaria (Caja Municipal)`
          ].join('\n'),
          TECLADO_MENU_PRINCIPAL
        );
        continue;
      }

      if (textoUpper === '3' || textoUpper === 'DENUNCIA' || textoUpper === 'DENUNCIAS' || textoUpper === '/DENUNCIA') {
        await enviarMensajeTelegram(
          chatId,
          `🚨 <b>Seleccione el Tipo de Denuncia</b> que desea registrar con Cheito:`,
          TECLADO_TIPOS_DENUNCIA
        );
        continue;
      }

      const tipoDenunciaObj =
        sesionActual.modo === 'ESPERANDO_TEXTO_DENUNCIA' && sesionActual.tipo_codigo && TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo]
          ? TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo]
          : clasificarMensajePorTexto(texto);

      sesiones[chatId] = { ...sesionActual, modo: 'IDENTIFICADO' };

      const lat = msg.location?.latitude || Number((10.258 + (Math.random() * 0.025 - 0.012)).toFixed(4));
      const lng = msg.location?.longitude || Number((-67.955 + (Math.random() * 0.018 - 0.009)).toFixed(4));
      const updateIdStr = `TG-${u.update_id}`;

      const etiquetaUsuario = sesionActual.contribuyente
        ? `${sesionActual.contribuyente} (${sesionActual.identidad}) · ${userStr}`
        : userStr;

      const nuevoTicket = {
        id: updateIdStr,
        chat_id: chatId,
        usuario_telegram: etiquetaUsuario,
        identidad_contribuyente: sesionActual.identidad || null,
        nombre_contribuyente: sesionActual.contribuyente || null,
        tipo_codigo: tipoDenunciaObj.codigo,
        tipo_mensaje: tipoDenunciaObj.titulo,
        direccion_asignada: tipoDenunciaObj.direccion_asignada,
        modulo_ruta: tipoDenunciaObj.modulo_ruta,
        color_hex: tipoDenunciaObj.color_hex,
        prioridad: tipoDenunciaObj.prioridad,
        mensaje: texto,
        sector: msg.location ? 'Coordenada GPS Ciudadano' : 'Municipio San Diego',
        lat,
        lng,
        fecha_hora: new Date((msg.date || Date.now() / 1000) * 1000).toISOString().slice(0, 16).replace('T', ' '),
        estatus: 'Enrutado por Cheito en Tiempo Real'
      };

      tickets = [nuevoTicket, ...tickets];
      nuevosProcesados++;

      await enviarMensajeTelegram(
        chatId,
        [
          `✅ <b>¡CHEITO REGISTRÓ Y ENRUTÓ TU DENUNCIA EN TIEMPO REAL!</b>`,
          `━━━━━━━━━━━━━━━━━━━━━━`,
          `👤 <b>Contribuyente:</b> ${sesionActual.contribuyente || userStr}`,
          `🎫 <b>N° de Ticket:</b> <code>${updateIdStr}</code>`,
          `📂 <b>Tipo de Denuncia:</b> ${tipoDenunciaObj.titulo}`,
          `🏢 <b>Dirección Asignada:</b> ${tipoDenunciaObj.direccion_asignada}`,
          `🚨 <b>Prioridad:</b> ${tipoDenunciaObj.prioridad}`,
          `📍 <b>Punto en el Mapa Master:</b> ${lat}, ${lng}`,
          ``,
          `<i>Su denuncia ya se generó en el Mapa Master del Alcalde y en la bandeja de <b>${tipoDenunciaObj.direccion_asignada}</b>.</i>`
        ].join('\n'),
        TECLADO_MENU_PRINCIPAL
      );
    }

    sesiones._procesados = procesadosIds.slice(-150);
    await Promise.all([
      supabase.from('sistema_config').upsert({
        id: 'municipal_bot_telegram_sesiones',
        valor: sesiones,
        updated_at: new Date().toISOString()
      }),
      ...(nuevosProcesados > 0
        ? [
            supabase.from('sistema_config').upsert({
              id: 'municipal_bot_telegram_tickets',
              valor: tickets.slice(0, 120),
              updated_at: new Date().toISOString()
            })
          ]
        : [])
    ]);

    return NextResponse.json({
      ok: true,
      botName: 'Cheito - Asistente Municipal',
      bot: meRes?.result,
      botLink: 'https://t.me/Bsistemaprueba_bot',
      nuevosProcesados,
      totalTickets: tickets.length,
      tickets
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.action === 'crearDenunciaTipificada') {
      const tipoObj = TIPOS_DENUNCIA_BOT[body.tipo_codigo] || TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
      const { data: cfg } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_bot_telegram_tickets')
        .maybeSingle();
      const tickets: any[] = Array.isArray(cfg?.valor) ? cfg.valor : [];

      const nuevo = {
        id: `TG-${Date.now().toString().slice(-5)}`,
        usuario_telegram: body.usuario_telegram || '@ciudadano_sandiego',
        tipo_codigo: tipoObj.codigo,
        tipo_mensaje: tipoObj.titulo,
        direccion_asignada: tipoObj.direccion_asignada,
        modulo_ruta: tipoObj.modulo_ruta,
        color_hex: tipoObj.color_hex,
        prioridad: tipoObj.prioridad,
        mensaje: body.mensaje,
        foto_url: body.foto_url || null,
        sector: body.sector || 'Municipio San Diego',
        lat: Number(body.lat) || 10.2585,
        lng: Number(body.lng) || -67.9545,
        fecha_hora: new Date().toISOString().slice(0, 16).replace('T', ' '),
        estatus: 'En Revisión Operativa por Dirección'
      };

      const actualizados = [nuevo, ...tickets];
      await supabase.from('sistema_config').upsert({
        id: 'municipal_bot_telegram_tickets',
        valor: actualizados.slice(0, 120),
        updated_at: new Date().toISOString()
      });

      return NextResponse.json({ ok: true, ticket: nuevo, tickets: actualizados });
    }

    if (body.action === 'actualizarEstatusTicket' && body.id) {
      const { data: cfg } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_bot_telegram_tickets')
        .maybeSingle();
      const tickets: any[] = Array.isArray(cfg?.valor) ? cfg.valor : [];
      let ticketModificado: any = null;

      const actualizados = tickets.map((t) => {
        if (String(t.id).toUpperCase() === String(body.id).toUpperCase()) {
          ticketModificado = {
            ...t,
            estatus: body.estatus || t.estatus,
            respuesta_oficial: body.respuesta_oficial || t.respuesta_oficial
          };
          return ticketModificado;
        }
        return t;
      });

      await supabase.from('sistema_config').upsert({
        id: 'municipal_bot_telegram_tickets',
        valor: actualizados,
        updated_at: new Date().toISOString()
      });

      // Si el ticket tiene chat_id de Telegram, Cheito le notifica al ciudadano el cambio de estatus automáticamente
      if (ticketModificado?.chat_id) {
        await enviarMensajeTelegram(
          ticketModificado.chat_id,
          [
            `🔔 <b>¡CHEITO TE INFORMA UNA ACTUALIZACIÓN DE TU DENUNCIA!</b>`,
            ``,
            construirMensajeDetalleTicket(ticketModificado)
          ].join('\n'),
          TECLADO_MENU_PRINCIPAL
        );
      }

      return NextResponse.json({ ok: true, ticket: ticketModificado, tickets: actualizados });
    }

    if (body.action === 'sendMessage' && body.chat_id && body.text) {
      const r = await enviarMensajeTelegram(body.chat_id, body.text, TECLADO_MENU_PRINCIPAL);
      return NextResponse.json(r);
    }

    if (body.action === 'broadcastSurvey' && body.titulo) {
      const { data: cfg } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_bot_telegram_tickets')
        .maybeSingle();
      const tickets: any[] = Array.isArray(cfg?.valor) ? cfg.valor : [];
      const chatIds = Array.from(new Set(tickets.map(t => t.chat_id).filter(Boolean)));
      let enviados = 0;
      for (const cid of chatIds) {
        const res = await enviarMensajeTelegram(
          cid,
          [
            `📊 <b>ENCUESTA MUNICIPAL DE CHEITO — ALCALDÍA DE SAN DIEGO</b>`,
            `<b>${body.titulo}</b>`,
            `Categoría: ${body.categoria || 'Gestión Municipal'}`,
            ``,
            `Responde a este mensaje con tu opinión o calificación para registrarla con tu punto en el mapa estadístico.`
          ].join('\n')
        );
        if (res?.ok) enviados++;
      }
      return NextResponse.json({ ok: true, enviados, totalChats: chatIds.length });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
