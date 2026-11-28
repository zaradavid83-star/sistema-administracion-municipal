/**
 * Demonio / Listener en Tiempo Real para @Bsistemaprueba_bot
 * Escucha 24/7 los mensajes y botones presionados en Telegram (/start, Estado de Cuenta, Saldo a Favor, Cómo Pagar y Tipos de Denuncia)
 * y responde en menos de 1 segundo, guardando las denuncias en Supabase para que se vean en cada módulo del sistema.
 */
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '9294075434:AAEn05Fy1fQay24IyTPLMIW5raVKdJWIiqQ';
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mikjixthqdxlynhxecdr.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const fmtBs = (n) => 'Bs. ' + Number(n || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const TIPOS_DENUNCIA_BOT = {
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

function clasificarMensajePorTexto(texto) {
  const t = (texto || '').toLowerCase();
  if (t.includes('funcionario') || t.includes('soborno') || t.includes('abuso policial') || t.includes('icap')) return TIPOS_DENUNCIA_BOT.DEN_POLICIA_FUNCIONARIO;
  if (t.includes('policia') || t.includes('policía') || t.includes('robo') || t.includes('choque') || t.includes('patrulla') || t.includes('orden')) return TIPOS_DENUNCIA_BOT.DEN_POLICIA_ORDEN;
  if (t.includes('incendio') || t.includes('fuego') || t.includes('bombero') || t.includes('ambulancia') || t.includes('humo') || t.includes('fumiga')) return TIPOS_DENUNCIA_BOT.DEN_BOMBEROS;
  if (t.includes('basura') || t.includes('aseo') || t.includes('camion') || t.includes('camión') || t.includes('vertedero') || t.includes('escombro')) return TIPOS_DENUNCIA_BOT.DEN_ASEO_AMBIENTE;
  if (t.includes('hueco') || t.includes('bache') || t.includes('vialidad') || t.includes('semaforo') || t.includes('semáforo') || t.includes('alumbrado') || t.includes('poste')) return TIPOS_DENUNCIA_BOT.DEN_VIALIDAD_OBRAS;
  if (t.includes('poda') || t.includes('tala') || t.includes('arbol') || t.includes('árbol') || t.includes('parque') || t.includes('maleza')) return TIPOS_DENUNCIA_BOT.DEN_ORNATO_PODA;
  if (t.includes('construccion') || t.includes('construcción') || t.includes('invasión') || t.includes('auditoria')) return TIPOS_DENUNCIA_BOT.DEN_CONTROL_URBANO;
  return TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
}

const TECLADO_MENU_PRINCIPAL = {
  inline_keyboard: [
    [{ text: '📄 1. Consultar Estado de Cuenta / Saldo a Favor', callback_data: 'MENU_ESTADO_CUENTA' }],
    [{ text: '💳 2. ¿Cómo Pagar mi Deuda? / Reportar Pago', callback_data: 'MENU_COMO_PAGAR' }],
    [{ text: '🚨 3. Realizar una Denuncia (Elegir Tipo)', callback_data: 'MENU_DENUNCIAS' }],
    [{ text: '🏥 4. Agendar Cita Salud (FUSALUD) / Encuestas', callback_data: 'MENU_SALUD_ENCUESTA' }]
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
    [{ text: '⬅️ Volver al Menú Principal', callback_data: 'MENU_PRINCIPAL' }]
  ]
};

async function tgCall(method, body) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return await res.json();
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

async function enviarMensajeTelegram(chatId, text, replyMarkup) {
  const payload = { chat_id: chatId, text, parse_mode: 'HTML' };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return tgCall('sendMessage', payload);
}

function construirMensajeMenuPrincipal(nombre) {
  return [
    `🏛️ <b>ALCALDÍA DE SAN DIEGO — ASISTENTE VIRTUAL (@Bsistemaprueba_bot)</b>`,
    `¡Hola <b>${nombre}</b>! 👋 Bienvenido al Sistema Integral Municipal.`,
    ``,
    `🧭 <b>¿QUÉ DESEA GESTIONAR HOY?</b>`,
    `<i>Toque cualquiera de los botones de abajo o escriba directamente:</i>`,
    ``,
    `1️⃣ <b>Consultar Estado de Cuenta, Deuda y Saldo a Favor:</b>`,
    `   👉 Si es para consulta, toque el botón 1 o escriba su <b>Cédula o RIF</b> (Ej: <code>V-12345678</code> o <code>J-299141879</code>).`,
    ``,
    `2️⃣ <b>¿Cómo Pagar mi Deuda o Reportar un Pago?:</b>`,
    `   👉 Si es para pagar, toque el botón 2 o escriba <code>PAGAR</code> (o reporte su transferencia con: <code>PAGO V-12345678 1129.50 987654 Banesco</code>).`,
    ``,
    `3️⃣ <b>Realizar una Denuncia según su Tipo:</b>`,
    `   👉 Si es para denuncias, toque el botón 3 para elegir el <b>Tipo de Denuncia</b> (Policía, Funcionario, Bomberos, Aseo, Vialidad, Ornato, Social o Control Urbano).`
  ].join('\n');
}

function construirMensajeComoPagar() {
  return [
    `💳 <b>¿CÓMO PAGAR SU DEUDA O APLICAR SU SALDO A FAVOR?</b>`,
    ``,
    `🏦 <b>1. Cuentas Recaudadoras Oficiales:</b>`,
    `• <b>Banco:</b> BANESCO (0134)`,
    `• <b>Cuenta Corriente:</b> <code>01340415144151031715</code>`,
    `• <b>Titular:</b> Instituto Municipal / Alcaldía`,
    `• <b>RIF:</b> <code>G-200076739</code>`,
    ``,
    `✳️ <b>2. ¿Cómo funciona su Saldo a Favor?:</b>`,
    `Si usted realizó un pago por un monto superior a su recibo, el excedente queda abonado automáticamente en su cuenta como <b>Saldo a Favor (Bs.)</b> y se descuenta de su deuda.`,
    ``,
    `📲 <b>3. Reportar su Pago directamente por aquí (Bot Telegram):</b>`,
    `Envíe un mensaje con la palabra <b>PAGO</b> seguida de su RIF/Cédula, Monto, Referencia y Banco. Ejemplo:`,
    `<code>PAGO V-12345678 1129.50 884920 Banesco</code>`
  ].join('\n');
}

async function consultarEstadoCuentaPorDoc(docInput) {
  const limpio = docInput.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const soloNum = limpio.replace(/\D/g, '');
  const letra = /^[A-Z]/.test(limpio) ? limpio.charAt(0) : 'V';
  const idSinGuion = `${letra}${soloNum}`;
  const idConGuion = `${letra}-${soloNum}`;

  if (idSinGuion === 'V12345678' || soloNum === '12345678') {
    return {
      encontrado: true,
      contribuyente: 'CONTRIBUYENTE DE PRUEBA MUNICIPAL',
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

  inms.forEach((i) => {
    saldoFavorTotal += parseFloat(String(i.saldo_favor_bs || '0').replace(/[^\d.]/g, '')) || 0;
    deudaInmueblesDirecta += parseFloat(String(i.deuda_congelada_bs || i.saldo || '0').replace(/[^\d.]/g, '')) || 0;
  });

  const recibosPend = (facts || []).map((f) => ({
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

const sesionesMemoria = {};
let lastOffset = 0;

async function procesarUpdate(u) {
  // 1. Callback query (Botón presionado)
  if (u.callback_query) {
    const cb = u.callback_query;
    const chatId = cb.message?.chat?.id;
    const data = cb.data || '';
    const nombre = cb.from?.first_name || 'Contribuyente';
    await tgCall('answerCallbackQuery', { callback_query_id: cb.id });
    if (!chatId) return;

    if (data === 'MENU_PRINCIPAL') {
      sesionesMemoria[chatId] = { modo: 'IDLE' };
      await enviarMensajeTelegram(chatId, construirMensajeMenuPrincipal(nombre), TECLADO_MENU_PRINCIPAL);
    } else if (data === 'MENU_ESTADO_CUENTA') {
      sesionesMemoria[chatId] = { modo: 'ESPERANDO_CEDULA' };
      await enviarMensajeTelegram(
        chatId,
        [
          `📄 <b>CONSULTA DE ESTADO DE CUENTA, DEUDA Y SALDO A FAVOR</b>`,
          ``,
          `Por favor, escriba a continuación su número de <b>Cédula o RIF</b>:`,
          `• Ejemplo prueba con deuda y saldo a favor: <code>V-12345678</code>`,
          `• Ejemplo condominio real: <code>J-299141879</code> o <code>J-315073862</code>`
        ].join('\n')
      );
    } else if (data === 'MENU_COMO_PAGAR') {
      sesionesMemoria[chatId] = { modo: 'ESPERANDO_PAGO' };
      await enviarMensajeTelegram(chatId, construirMensajeComoPagar(), TECLADO_MENU_PRINCIPAL);
    } else if (data === 'MENU_DENUNCIAS') {
      await enviarMensajeTelegram(
        chatId,
        `🚨 <b>CENTRAL DE DENUNCIAS POR TIPO Y DIRECCIÓN MUNICIPAL</b>\n\nSeleccione el <b>Tipo de Denuncia</b> que desea realizar:`,
        TECLADO_TIPOS_DENUNCIA
      );
    } else if (data.startsWith('SET_DEN:')) {
      const cod = data.replace('SET_DEN:', '');
      const tipoObj = TIPOS_DENUNCIA_BOT[cod] || TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
      sesionesMemoria[chatId] = { modo: 'ESPERANDO_TEXTO_DENUNCIA', tipo_codigo: cod };
      await enviarMensajeTelegram(
        chatId,
        [
          `📌 <b>Tipo seleccionado:</b> ${tipoObj.titulo}`,
          `🏢 <b>Dirección receptora:</b> ${tipoObj.direccion_asignada}`,
          ``,
          `✍️ <b>Instrucción:</b> ${tipoObj.instruccion}`,
          `<i>Escriba ahora los detalles de su denuncia en el siguiente mensaje:</i>`
        ].join('\n')
      );
    } else if (data === 'MENU_SALUD_ENCUESTA') {
      await enviarMensajeTelegram(
        chatId,
        `🏥 <b>CITAS MÉDICAS FUSALUD Y ENCUESTAS</b>\n\n• Para cita médica escriba: <code>CITA [Especialidad] [Nombre]</code>\n• Para opinar en encuestas escriba: <code>ENCUESTA [Su opinión]</code>`,
        TECLADO_MENU_PRINCIPAL
      );
    }
    return;
  }

  // 2. Mensaje de texto
  const msg = u.message || u.edited_message;
  if (!msg || !msg.chat?.id) return;

  const chatId = msg.chat.id;
  const texto = (msg.text || msg.caption || (msg.location ? 'Ubicación GPS enviada' : '')).trim();
  if (!texto) return;

  const userStr = msg.from?.username
    ? `@${msg.from.username}`
    : [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || `Chat-${chatId}`;
  const nombreCorto = msg.from?.first_name || 'Vecino';
  const textoUpper = texto.toUpperCase();
  const sesionActual = sesionesMemoria[chatId] || { modo: 'IDLE' };

  if (texto.startsWith('/start') || textoUpper === 'HOLA' || textoUpper === 'MENU' || textoUpper === 'MENÚ' || texto === '/menu') {
    sesionesMemoria[chatId] = { modo: 'IDLE' };
    await enviarMensajeTelegram(chatId, construirMensajeMenuPrincipal(nombreCorto), TECLADO_MENU_PRINCIPAL);
    return;
  }

  if (textoUpper === 'PAGAR' || textoUpper === '2' || textoUpper === '/PAGAR' || textoUpper.includes('COMO PAGAR') || textoUpper.includes('CÓMO PAGAR')) {
    await enviarMensajeTelegram(chatId, construirMensajeComoPagar(), TECLADO_MENU_PRINCIPAL);
    return;
  }

  if (textoUpper.startsWith('PAGO ')) {
    const partes = texto.split(/\s+/);
    const docPago = partes[1] || 'V-12345678';
    const montoPago = parseFloat(partes[2] || '0') || 0;
    const refPago = partes[3] || `TG-${Date.now().toString().slice(-6)}`;
    const bancoPago = partes.slice(4).join(' ') || 'Banesco (Vía Bot Telegram)';

    await supabase.from('pagos_reportados').insert([{
      identidad: docPago.toUpperCase(),
      monto: String(montoPago),
      tipo: 'Transferencia',
      banco: bancoPago,
      referencia: refPago,
      estado: 'Por Verificar',
      detalles: JSON.stringify({ canal: 'Bot Telegram @Bsistemaprueba_bot', usuario_telegram: userStr, fecha_registro: new Date().toISOString() })
    }]);

    await enviarMensajeTelegram(
      chatId,
      [
        `✅ <b>¡PAGO REPORTADO CON ÉXITO EN EL SISTEMA!</b>`,
        `👤 <b>Documento:</b> <code>${docPago.toUpperCase()}</code>`,
        `💰 <b>Monto:</b> ${fmtBs(montoPago)}`,
        `🔢 <b>Referencia:</b> <code>${refPago}</code> (${bancoPago})`,
        `⏳ <b>Estatus:</b> En Conciliación Bancaria en Caja Municipal`
      ].join('\n'),
      TECLADO_MENU_PRINCIPAL
    );
    return;
  }

  const matchDoc = texto.match(/^(?:ESTADO\s+|CUENTA\s+|SALDO\s+|DEUDA\s+)?([VJGEP][-]?\d{5,10}|\d{6,10})$/i);
  if (sesionActual.modo === 'ESPERANDO_CEDULA' || matchDoc) {
    const docExtraido = matchDoc ? matchDoc[1] : texto;
    sesionesMemoria[chatId] = { modo: 'IDLE' };
    const info = await consultarEstadoCuentaPorDoc(docExtraido);

    if (!info.encontrado) {
      await enviarMensajeTelegram(
        chatId,
        `⚠️ <b>No encontramos inmuebles con el documento:</b> <code>${info.identidadBuscada}</code>\n\n💡 <i>Pruebe escribiendo:</i> <code>V-12345678</code> o <code>J-299141879</code>`,
        TECLADO_MENU_PRINCIPAL
      );
    } else {
      const listaRecibos = (info.recibosPendientes || []).length > 0
        ? info.recibosPendientes.map((r) => `   • <code>${r.referencia}</code> (${r.periodo}): <b>${fmtBs(r.monto)}</b>`).join('\n')
        : `   • <i>No posee recibos pendientes.</i>`;

      await enviarMensajeTelegram(
        chatId,
        [
          `📄 <b>ESTADO DE CUENTA OFICIAL — ALCALDÍA DE SAN DIEGO</b>`,
          `━━━━━━━━━━━━━━━━━━━━━━`,
          `👤 <b>Contribuyente:</b> ${info.contribuyente}`,
          `🆔 <b>Documento:</b> <code>${info.identidad}</code> | <b>Código:</b> <code>${info.codigo}</code>`,
          `🏢 <b>Inmuebles Asociados:</b> ${info.cantidadInmuebles}`,
          ``,
          `💰 <b>RESUMEN FINANCIERO:</b>`,
          `🔴 <b>Deuda Total Pendiente:</b> ${fmtBs(info.deudaTotalBs)}`,
          `🟢 <b>Saldo a Favor Disponible:</b> ${fmtBs(info.saldoFavorBs)}`,
          `━━━━━━━━━━━━━━━━━━━━━━`,
          `💳 <b>NETO A PAGAR (Deuda - Saldo a Favor): ${fmtBs(info.netoPagarBs)}</b>`,
          ``,
          `📋 <b>Detalle de Recibos Pendientes:</b>`,
          listaRecibos
        ].join('\n'),
        TECLADO_MENU_PRINCIPAL
      );
    }
    return;
  }

  if (textoUpper === '3' || textoUpper === 'DENUNCIA' || textoUpper === 'DENUNCIAS' || textoUpper === '/DENUNCIA') {
    await enviarMensajeTelegram(
      chatId,
      `🚨 <b>Seleccione el Tipo de Denuncia</b> que desea registrar:`,
      TECLADO_TIPOS_DENUNCIA
    );
    return;
  }

  // Registrar denuncia tipificada en Supabase
  const tipoDenunciaObj =
    sesionActual.modo === 'ESPERANDO_TEXTO_DENUNCIA' && sesionActual.tipo_codigo && TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo]
      ? TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo]
      : clasificarMensajePorTexto(texto);

  sesionesMemoria[chatId] = { modo: 'IDLE' };
  const lat = msg.location?.latitude || Number((10.258 + (Math.random() * 0.025 - 0.012)).toFixed(4));
  const lng = msg.location?.longitude || Number((-67.955 + (Math.random() * 0.018 - 0.009)).toFixed(4));
  const updateIdStr = `TG-${u.update_id}`;

  const { data: cfg } = await supabase.from('sistema_config').select('valor').eq('id', 'municipal_bot_telegram_tickets').maybeSingle();
  const tickets = Array.isArray(cfg?.valor) ? cfg.valor : [];

  const nuevoTicket = {
    id: updateIdStr,
    chat_id: chatId,
    usuario_telegram: userStr,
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
    fecha_hora: new Date().toISOString().slice(0, 16).replace('T', ' '),
    estatus: 'Enrutado en Tiempo Real'
  };

  await supabase.from('sistema_config').upsert({
    id: 'municipal_bot_telegram_tickets',
    valor: [nuevoTicket, ...tickets].slice(0, 120),
    updated_at: new Date().toISOString()
  });

  await enviarMensajeTelegram(
    chatId,
    [
      `✅ <b>¡DENUNCIA REGISTRADA Y ENRUTADA EN TIEMPO REAL!</b>`,
      `━━━━━━━━━━━━━━━━━━━━━━`,
      `🎫 <b>N° de Ticket:</b> <code>${updateIdStr}</code>`,
      `📂 <b>Tipo de Denuncia:</b> ${tipoDenunciaObj.titulo}`,
      `🏢 <b>Dirección Asignada:</b> ${tipoDenunciaObj.direccion_asignada}`,
      `🚨 <b>Prioridad:</b> ${tipoDenunciaObj.prioridad}`,
      `📍 <b>Punto en el Mapa Master:</b> ${lat}, ${lng}`,
      ``,
      `<i>Su denuncia ya aparece en el Mapa Master del Alcalde y en el módulo de <b>${tipoDenunciaObj.direccion_asignada}</b>.</i>`
    ].join('\n'),
    TECLADO_MENU_PRINCIPAL
  );
}

async function iniciarPolling() {
  console.log('🤖 Listener en Vivo de @Bsistemaprueba_bot iniciado...');
  // Registrar comandos del menú lateral de Telegram
  await tgCall('setMyCommands', {
    commands: [
      { command: 'start', description: 'Abrir Menú Principal de la Alcaldía' },
      { command: 'pagar', description: 'Ver cuentas para pagar y cómo reportar pago' },
      { command: 'denuncia', description: 'Elegir Tipo de Denuncia por Dirección' }
    ]
  });

  while (true) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?offset=${lastOffset}&timeout=15`).then(r => r.json());
      if (res?.ok && Array.isArray(res.result)) {
        for (const u of res.result) {
          lastOffset = u.update_id + 1;
          await procesarUpdate(u);
        }
      }
    } catch (e) {
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}

iniciarPolling();
