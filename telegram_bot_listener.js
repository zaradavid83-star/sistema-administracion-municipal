/**
 * Demonio / Listener en Tiempo Real para Cheito (@Bsistemaprueba_bot)
 * Flujo oficial de Cheito:
 * 1) Al hablarle al bot (/start, Hola, o si no se ha identificado), Cheito se presenta y solicita el número de Cédula o RIF.
 * 2) Al recibir la Cédula o RIF, Cheito busca al contribuyente en la base de datos de Supabase (tabla inmuebles),
 *    lo saluda por su nombre real registrado en la base de datos y después le explica todo lo que hace:
 *    - 1. Consultar Estado de Cuenta, Deuda y Saldo a Favor
 *    - 2. Cómo pagar su deuda o reportar transferencia
 *    - 3. Realizar denuncias según el Tipo de Denuncia -> Paso 1: Descripción -> Paso 2: Foto Opcional -> Paso 3: Compartir Ubicación GPS del sitio de la problemática
 *    - 4. Consultar Estatus de Denuncia ingresando manualmente el Número de Ticket (privado)
 *    - 5. Agendar Cita Médica en FUSALUD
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
    instruccion: 'Describa el incidente de seguridad, choque vial o alteración del orden público.'
  },
  DEN_POLICIA_FUNCIONARIO: {
    codigo: 'DEN_POLICIA_FUNCIONARIO',
    titulo: '👮 Policía Municipal: Denuncia contra Funcionario Policial (ICAP)',
    direccion_asignada: 'Policía Municipal (PM) - Inspectoría ICAP',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    color_hex: '#1d4ed8',
    prioridad: 'ALTA',
    instruccion: 'Indique número de patrulla/placa o nombre del funcionario involucrado y detalle de la actuación irregular.'
  },
  DEN_BOMBEROS: {
    codigo: 'DEN_BOMBEROS',
    titulo: '🚒 Cuerpo de Bomberos: Incendio, Emergencia, Riesgo o Fumigación',
    direccion_asignada: 'Cuerpo de Bomberos SD',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    color_hex: '#ef4444',
    prioridad: 'CRÍTICA (Acción Inmediata)',
    instruccion: 'Describa la emergencia, incendio, árbol caído de riesgo o solicitud de fumigación.'
  },
  DEN_ASEO_AMBIENTE: {
    codigo: 'DEN_ASEO_AMBIENTE',
    titulo: '♻️ Aseo Urbano / I.A.M.A.: Acumulación de Basura, Ruta o Quema Ilegal',
    direccion_asignada: 'I.A.M.A. (Ambiente y Aseo Urbano)',
    modulo_ruta: '/admin/denuncias',
    color_hex: '#10b981',
    prioridad: 'ALTA',
    instruccion: 'Describa el problema de recolección de basura, camión recolector o bote/quema ilegal de desechos.'
  },
  DEN_VIALIDAD_OBRAS: {
    codigo: 'DEN_VIALIDAD_OBRAS',
    titulo: '🛣️ Vialidad y Servicios: Bote de Agua, Baches, Semáforos o Alumbrado',
    direccion_asignada: 'VIALSANDI / Obras y Servicios Públicos',
    modulo_ruta: '/admin/administracion/institutos',
    color_hex: '#f97316',
    prioridad: 'ALTA',
    instruccion: 'Describa la falla de baches, bote de agua, semáforo o postes de alumbrado público apagados.'
  },
  DEN_ORNATO_PODA: {
    codigo: 'DEN_ORNATO_PODA',
    titulo: '🌳 Conservación Urbana (IAMFUCOSANDI): Tala, Poda o Áreas Verdes',
    direccion_asignada: 'IAMFUCOSANDI (Ornato/Poda)',
    modulo_ruta: '/admin/administracion/institutos',
    color_hex: '#22c55e',
    prioridad: 'NORMAL',
    instruccion: 'Describa el parque, plaza o árbol que requiere poda preventiva, desmalezado o visto bueno.'
  },
  DEN_SOCIAL_INFORMAL: {
    codigo: 'DEN_SOCIAL_INFORMAL',
    titulo: '🟣 Desarrollo Social: Problemática Comunitaria, Ayuda o Comercio Informal',
    direccion_asignada: 'Desarrollo Social',
    modulo_ruta: '/admin/administracion/desarrollo-social',
    color_hex: '#9333ea',
    prioridad: 'ALTA',
    instruccion: 'Describa la problemática comunitaria, solicitud de ayuda social o comercio informal no permitido.'
  },
  DEN_CONTROL_URBANO: {
    codigo: 'DEN_CONTROL_URBANO',
    titulo: '🏗️ Control Urbano / Auditoría: Construcción Ilegal o Irregularidad',
    direccion_asignada: 'Control Urbano / Auditoría Interna',
    modulo_ruta: '/admin/administracion/obras-servicios',
    color_hex: '#eab308',
    prioridad: 'ALTA',
    instruccion: 'Describa la construcción sin permiso municipal o la irregularidad administrativa a fiscalizar.'
  }
};

const ESPECIALIDADES_FUSALUD = {
  MED_GENERAL: { nombre: '🩺 Medicina Interna / Consulta General', centro: 'Centro Médico Integral FUSALUD (Sede Central)', monto: 300, hora: '08:30 AM' },
  CARDIOLOGIA: { nombre: '❤️ Cardiología y Electrocardiograma', centro: 'Centro Médico Integral FUSALUD (Sede Central)', monto: 450, hora: '09:30 AM' },
  PEDIATRIA: { nombre: '👶 Pediatría y Control Niño Sano', centro: 'Ambulatorio Pediátrico y Odontológico La Esmeralda', monto: 0, hora: '10:00 AM' },
  ODONTOLOGIA: { nombre: '🦷 Odontología General y Preventiva', centro: 'Ambulatorio Pediátrico y Odontológico La Esmeralda', monto: 250, hora: '10:30 AM' },
  LABORATORIO: { nombre: '🧪 Laboratorio Clínico / Perfil 20 y Vial', centro: 'Laboratorio Clínico y Farmacia Comunitaria FUSALUD Norte', monto: 320, hora: '07:30 AM' },
  GINECOLOGIA: { nombre: '👩‍⚕️ Ginecología y Control Prenatal', centro: 'Centro Médico Integral FUSALUD (Sede Central)', monto: 380, hora: '01:30 PM' }
};

function clasificarMensajePorTexto(texto) {
  const t = (texto || '').toLowerCase();
  if (t.includes('funcionario') || t.includes('soborno') || t.includes('abuso policial') || t.includes('icap')) return TIPOS_DENUNCIA_BOT.DEN_POLICIA_FUNCIONARIO;
  if (t.includes('policia') || t.includes('policía') || t.includes('robo') || t.includes('choque') || t.includes('patrulla') || t.includes('orden') || t.includes('ruido') || t.includes('musica') || t.includes('música')) return TIPOS_DENUNCIA_BOT.DEN_POLICIA_ORDEN;
  if (t.includes('incendio') || t.includes('fuego') || t.includes('bombero') || t.includes('ambulancia') || t.includes('humo') || t.includes('fumiga')) return TIPOS_DENUNCIA_BOT.DEN_BOMBEROS;
  if (t.includes('basura') || t.includes('aseo') || t.includes('camion') || t.includes('camión') || t.includes('vertedero') || t.includes('escombro')) return TIPOS_DENUNCIA_BOT.DEN_ASEO_AMBIENTE;
  if (t.includes('hueco') || t.includes('bache') || t.includes('vialidad') || t.includes('semaforo') || t.includes('semáforo') || t.includes('alumbrado') || t.includes('poste')) return TIPOS_DENUNCIA_BOT.DEN_VIALIDAD_OBRAS;
  if (t.includes('poda') || t.includes('tala') || t.includes('arbol') || t.includes('árbol') || t.includes('parque') || t.includes('maleza')) return TIPOS_DENUNCIA_BOT.DEN_ORNATO_PODA;
  if (t.includes('construccion') || t.includes('construcción') || t.includes('invasión') || t.includes('auditoria')) return TIPOS_DENUNCIA_BOT.DEN_CONTROL_URBANO;
  return TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
}

const TECLADO_MENU_PRINCIPAL = {
  inline_keyboard: [
    [{ text: '📄 1. Ver mi Estado de Cuenta / Saldo a Favor', callback_data: 'MENU_ESTADO_CUENTA' }],
    [{ text: '💳 2. ¿Cómo Pagar mi Deuda? / Reportar Pago', callback_data: 'MENU_COMO_PAGAR' }],
    [{ text: '🚨 3. Realizar Denuncia (Con Foto y Ubicación GPS)', callback_data: 'MENU_DENUNCIAS' }],
    [{ text: '🎫 4. Consultar Estatus de Ticket de Denuncia', callback_data: 'MENU_CONSULTAR_TICKET' }],
    [{ text: '🏥 5. Agendar Cita Médica en FUSALUD', callback_data: 'MENU_SALUD_ENCUESTA' }],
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

const TECLADO_FOTO_OPCIONAL = {
  inline_keyboard: [
    [{ text: '➡️ Continuar SIN Foto (Pasar a Ubicación GPS)', callback_data: 'PASAR_A_UBICACION_SIN_FOTO' }],
    [{ text: '⬅️ Cancelar y Volver al Menú Principal', callback_data: 'MENU_PRINCIPAL' }]
  ]
};

// Teclado nativo de Telegram con botón "📍 Compartir mi Ubicación GPS Actual"
const TECLADO_PEDIR_UBICACION_GPS = {
  keyboard: [
    [{ text: '📍 Compartir mi Ubicación GPS Actual', request_location: true }],
    [{ text: '⏭️ Omitir GPS / Escribir Sector Manualmente' }]
  ],
  resize_keyboard: true,
  one_time_keyboard: true
};

const TECLADO_CITAS_FUSALUD = {
  inline_keyboard: [
    [{ text: '🩺 Medicina Interna / Consulta General', callback_data: 'SET_CITA:MED_GENERAL' }],
    [{ text: '❤️ Cardiología y Electrocardiograma', callback_data: 'SET_CITA:CARDIOLOGIA' }],
    [{ text: '👶 Pediatría y Control Niño Sano (Exonerado)', callback_data: 'SET_CITA:PEDIATRIA' }],
    [{ text: '🦷 Odontología General y Preventiva', callback_data: 'SET_CITA:ODONTOLOGIA' }],
    [{ text: '🧪 Laboratorio Clínico / Certificado Vial', callback_data: 'SET_CITA:LABORATORIO' }],
    [{ text: '👩‍⚕️ Ginecología y Control Prenatal', callback_data: 'SET_CITA:GINECOLOGIA' }],
    [{ text: '⬅️ Volver con Cheito al Menú Principal', callback_data: 'MENU_PRINCIPAL' }]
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

async function extraerFotoDeMensajeTelegram(msg) {
  try {
    let fileId = null;
    if (Array.isArray(msg.photo) && msg.photo.length > 0) {
      const chosen = msg.photo.length > 1 ? msg.photo[msg.photo.length - 2] : msg.photo[0];
      fileId = chosen.file_id;
    } else if (msg.document && msg.document.mime_type && msg.document.mime_type.startsWith('image/')) {
      fileId = msg.document.file_id;
    }
    if (!fileId) return null;

    const fileRes = await tgCall('getFile', { file_id: fileId });
    const filePath = fileRes?.result?.file_path;
    if (!filePath) return null;

    const downloadUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`;
    const imgResp = await fetch(downloadUrl);
    if (!imgResp.ok) return downloadUrl;
    const arrayBuffer = await imgResp.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const ext = filePath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    return `data:${ext};base64,${base64}`;
  } catch (e) {
    return null;
  }
}

function construirMensajePedirCedulaInicial() {
  return [
    `🤖 <b>¡Hola! Soy CHEITO, tu Asistente Virtual de la Alcaldía.</b>`,
    ``,
    `Para atenderte de forma personalizada y buscarte en nuestra base de datos municipal, por favor escríbeme tu número de <b>Cédula o RIF</b>:`,
    ``,
    `💡 <i>Por ejemplo:</i> <code>V-12345678</code> o <code>J-299141879</code>`
  ].join('\n');
}

function construirSaludoPersonalizadoCheito(info) {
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
    `3️⃣ <b>Realizar una Denuncia con Foto Opcional y Ubicación GPS:</b>`,
    `   👉 Si es para denuncias, toca el botón <b>"🚨 3. Realizar Denuncia"</b>, elige el tipo, escribe tu reporte, adjunta una <b>foto opcional</b> y <b>comparte tu ubicación GPS</b> para saber exactamente dónde está la problemática y mostrarla en el Mapa Master del Alcalde.`,
    ``,
    `4️⃣ <b>Consultar cómo va tu Denuncia por Número de Ticket:</b>`,
    `   👉 Si quieres saber cómo va tu denuncia, toca el botón <b>"🎫 4. Consultar Estatus de Ticket"</b> e ingresa únicamente tu código confidencial de ticket.`,
    ``,
    `5️⃣ <b>Agendar Cita Médica en FUSALUD:</b>`,
    `   👉 Toca el botón <b>"🏥 5. Agendar Cita Médica en FUSALUD"</b> para elegir la especialidad, fecha y asignar tu cita médica inmediatamente en el sistema.`,
    ``,
    `👇 <i>Selecciona una opción en los botones de abajo:</i>`
  ].join('\n');
}

function construirMensajePedirUbicacionGps(sesion) {
  return [
    `📍 <b>PASO FINAL DE LA DENUNCIA: ¿DÓNDE ES LA PROBLEMÁTICA? (UBICACIÓN GPS)</b>`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `📝 <b>Denuncia:</b> <i>"${sesion.borrador_mensaje || 'Reporte ciudadano'}"</i>`,
    `📸 <b>Foto:</b> ${sesion.borrador_foto_url ? '✅ Foto cargada con éxito' : 'Sin foto'}`,
    ``,
    `Para ubicar el punto exacto en el <b>Mapa Master del Alcalde</b> y enviar a la cuadrilla o patrulla al lugar correcto, tienes 3 opciones:`,
    `1️⃣ Toca el botón de abajo <b>"📍 Compartir mi Ubicación GPS Actual"</b> (o usa el clip 📎 → <b>Ubicación</b> de Telegram para marcar otro punto en el mapa).`,
    `2️⃣ O escríbeme directamente la <b>dirección / sector / urbanización</b> donde ocurre la problemática.`
  ].join('\n');
}

function construirDetalleEstadoCuenta(info) {
  const listaRecibos = (info.recibosPendientes || []).length > 0
    ? info.recibosPendientes.map((r) => `   • <code>${r.referencia}</code> (${r.periodo}): <b>${fmtBs(r.monto)}</b>`).join('\n')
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

function construirMensajeComoPagar(identidadSesion, netoSesion) {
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

async function consultarTicketDenunciaPrivado(codigoInput) {
  const limpio = (codigoInput || '').trim().toUpperCase().replace(/^TICKET\s+/i, '').trim();
  if (!limpio) return { encontrado: null };

  const { data: cfg } = await supabase
    .from('sistema_config')
    .select('valor')
    .eq('id', 'municipal_bot_telegram_tickets')
    .maybeSingle();
  const tickets = Array.isArray(cfg?.valor) ? cfg.valor : [];
  const soloDigitos = limpio.replace(/\D/g, '');

  let encontrado = tickets.find((t) => {
    const idTicket = String(t.id || '').toUpperCase();
    return (
      idTicket === limpio ||
      (soloDigitos.length >= 2 && (idTicket === `TG-${soloDigitos}` || idTicket === `DEN-${soloDigitos}`))
    );
  });

  if (!encontrado && soloDigitos) {
    const { data: denDb } = await supabase
      .from('denuncias')
      .select('*')
      .eq('id', Number(soloDigitos))
      .maybeSingle();
    if (denDb) {
      encontrado = {
        id: `DEN-${denDb.id}`,
        tipo_mensaje: `♻️ Aseo Urbano: ${denDb.tipo || 'Denuncia Ciudadana'}`,
        direccion_asignada: 'I.A.M.A. (Ambiente y Aseo Urbano)',
        prioridad: 'ALTA',
        mensaje: denDb.descripcion || 'Reporte de Aseo Urbano',
        sector: denDb.direccion || 'Municipio San Diego',
        fecha_hora: (denDb.created_at || '').slice(0, 16).replace('T', ' '),
        estatus: denDb.estado || 'En Revisión por Cuadrilla',
        respuesta_oficial: denDb.respuesta || 'Asignado a unidad recolectora e inspector de ruta.'
      };
    }
  }

  return { encontrado: encontrado || null };
}

function construirMensajeDetalleTicket(t) {
  const estatusActual = t.estatus || 'En Revisión Operativa por Dirección';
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
    `📍 <b>Ubicación / Sector:</b> ${t.sector || 'Municipio San Diego'} (${t.lat || '10.258'}, ${t.lng || '-67.955'})`,
    `📸 <b>Evidencia Fotográfica:</b> ${t.foto_url ? '✅ Adjunta en el expediente del sistema' : 'Sin foto adjunta'}`,
    ``,
    `📝 <b>Detalle reportado:</b>`,
    `<i>"${t.mensaje}"</i>`,
    ``,
    `🏛️ <b>Reporte de Avance Municipal:</b>`,
    `👉 ${respuesta}`
  ].join('\n');
}

async function guardarDenunciaEnSupabase({ chatId, userStr, sesionActual, tipoDenunciaObj, textoDenuncia, fotoUrl, sectorTexto, lat, lng, updateId }) {
  const updateIdStr = `TG-${updateId || Date.now().toString().slice(-5)}`;
  const { data: cfg } = await supabase.from('sistema_config').select('valor').eq('id', 'municipal_bot_telegram_tickets').maybeSingle();
  const tickets = Array.isArray(cfg?.valor) ? cfg.valor : [];

  const etiquetaUsuario = sesionActual.contribuyente
    ? `${sesionActual.contribuyente} (${sesionActual.identidad}) · ${userStr}`
    : userStr;

  const latFinal = lat ? Number(Number(lat).toFixed(5)) : Number((10.258 + (Math.random() * 0.025 - 0.012)).toFixed(4));
  const lngFinal = lng ? Number(Number(lng).toFixed(5)) : Number((-67.955 + (Math.random() * 0.018 - 0.009)).toFixed(4));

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
    mensaje: textoDenuncia,
    foto_url: fotoUrl || null,
    sector: sectorTexto || (lat ? '📍 Ubicación GPS Compartida por Ciudadano' : 'Municipio San Diego'),
    lat: latFinal,
    lng: lngFinal,
    fecha_hora: new Date().toISOString().slice(0, 16).replace('T', ' '),
    estatus: 'En Revisión Operativa por Dirección'
  };

  await supabase.from('sistema_config').upsert({
    id: 'municipal_bot_telegram_tickets',
    valor: [nuevoTicket, ...tickets].slice(0, 120),
    updated_at: new Date().toISOString()
  });

  return nuevoTicket;
}

async function enviarConfirmacionDenunciaRegistrada(chatId, sesion, userStr, tipoObj, nuevoTicket, compartioGps) {
  // Primero quitamos el teclado de ubicación si quedó abierto
  await enviarMensajeTelegram(
    chatId,
    `📍 <i>Ubicación registrada en el Mapa Master: ${nuevoTicket.sector} (${nuevoTicket.lat}, ${nuevoTicket.lng})</i>`,
    { remove_keyboard: true }
  );

  await enviarMensajeTelegram(
    chatId,
    [
      `✅ <b>¡CHEITO REGISTRÓ Y GEORREFERENCIÓ TU DENUNCIA EN TIEMPO REAL!</b>`,
      `━━━━━━━━━━━━━━━━━━━━━━`,
      `👤 <b>Contribuyente:</b> ${sesion.contribuyente || userStr} ${sesion.identidad ? `(<code>${sesion.identidad}</code>)` : ''}`,
      `🎫 <b>N° de Ticket (Guárdalo para consultar cómo va):</b> <code>${nuevoTicket.id}</code>`,
      `📂 <b>Tipo de Denuncia:</b> ${tipoObj.titulo}`,
      `🏢 <b>Dirección Asignada:</b> ${tipoObj.direccion_asignada}`,
      `🚨 <b>Prioridad:</b> ${tipoObj.prioridad}`,
      `📸 <b>Evidencia Fotográfica:</b> ${nuevoTicket.foto_url ? '✅ Foto guardada y clicable en el sistema' : 'Sin foto adjunta'}`,
      `📍 <b>Ubicación de la Problemática:</b> ${nuevoTicket.sector} (GPS: <code>${nuevoTicket.lat}, ${nuevoTicket.lng}</code>)${compartioGps ? ' ✅ <b>GPS Exacto del Ciudadano</b>' : ''}`,
      ``,
      `💡 <i>Guarda tu número de ticket <code>${nuevoTicket.id}</code> para consultar su estatus en el botón <b>"🎫 4. Consultar Estatus de Ticket"</b>.</i>`
    ].join('\n'),
    TECLADO_MENU_PRINCIPAL
  );
}

async function guardarCitaFusaludEnSupabase({ sesionActual, userStr, especialidadKey, fechaCita, motivo }) {
  const esp = ESPECIALIDADES_FUSALUD[especialidadKey] || ESPECIALIDADES_FUSALUD.MED_GENERAL;
  const { data: cfg } = await supabase.from('sistema_config').select('valor').eq('id', 'municipal_fusalud_citas').maybeSingle();
  const citasActuales = Array.isArray(cfg?.valor) ? cfg.valor : [];

  const nuevaCita = {
    id: `CIT-${Date.now().toString().slice(-4)}`,
    paciente: sesionActual.contribuyente || userStr,
    cedula: sesionActual.identidad || 'V-12345678',
    especialidad: `${esp.nombre.replace(/^[^\wÁÉÍÓÚÑ]+/, '')}${motivo ? ` (${motivo})` : ''}`,
    centro_salud: esp.centro,
    canal_reserva: 'Bot de Telegram',
    fecha_cita: fechaCita,
    hora: esp.hora,
    monto_consulta_bs: esp.monto,
    referencia_pago: esp.monto === 0 ? 'EXONERADO-BOT-CHEITO' : `CHEITO-${Date.now().toString().slice(-5)}`,
    estado_pago: esp.monto === 0 ? 'Exonerado Social' : 'Pendiente de Pago'
  };

  await supabase.from('sistema_config').upsert({
    id: 'municipal_fusalud_citas',
    valor: [nuevaCita, ...citasActuales].slice(0, 100),
    updated_at: new Date().toISOString()
  });

  return nuevaCita;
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
    const userStr = cb.from?.username
      ? `@${cb.from.username}`
      : [cb.from?.first_name, cb.from?.last_name].filter(Boolean).join(' ') || `Chat-${chatId}`;
    await tgCall('answerCallbackQuery', { callback_query_id: cb.id });
    if (!chatId) return;

    const sesion = sesionesMemoria[chatId] || {};

    if (data === 'CAMBIAR_CEDULA') {
      sesionesMemoria[chatId] = { modo: 'ESPERANDO_IDENTIFICACION_INICIAL' };
      await enviarMensajeTelegram(chatId, construirMensajePedirCedulaInicial());
      return;
    }

    if (data === 'MENU_PRINCIPAL') {
      if (!sesion.identidad) {
        sesionesMemoria[chatId] = { modo: 'ESPERANDO_IDENTIFICACION_INICIAL' };
        await enviarMensajeTelegram(chatId, construirMensajePedirCedulaInicial());
      } else {
        sesionesMemoria[chatId] = { ...sesion, modo: 'IDENTIFICADO' };
        const info = await consultarEstadoCuentaPorDoc(sesion.identidad);
        await enviarMensajeTelegram(chatId, construirSaludoPersonalizadoCheito(info), TECLADO_MENU_PRINCIPAL);
      }
      return;
    }

    if (data === 'MENU_ESTADO_CUENTA') {
      if (sesion.identidad) {
        const info = await consultarEstadoCuentaPorDoc(sesion.identidad);
        if (info.encontrado) {
          await enviarMensajeTelegram(chatId, construirDetalleEstadoCuenta(info), TECLADO_MENU_PRINCIPAL);
          return;
        }
      }
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_CEDULA_CONSULTA' };
      await enviarMensajeTelegram(
        chatId,
        `📄 <b>CONSULTA DE ESTADO DE CUENTA CON CHEITO</b>\n\nPor favor, escríbeme tu número de <b>Cédula o RIF</b> (Ej: <code>V-12345678</code> o <code>J-299141879</code>):`
      );
      return;
    }

    if (data === 'MENU_COMO_PAGAR') {
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_PAGO' };
      await enviarMensajeTelegram(chatId, construirMensajeComoPagar(sesion.identidad, sesion.netoPagarBs), TECLADO_MENU_PRINCIPAL);
      return;
    }

    if (data === 'MENU_DENUNCIAS') {
      await enviarMensajeTelegram(
        chatId,
        `🚨 <b>CENTRAL DE DENUNCIAS DE CHEITO POR TIPO Y DIRECCIÓN</b>\n\n${sesion.contribuyente ? `Estimado(a) <b>${sesion.contribuyente}</b>, selecciona` : 'Selecciona'} el <b>Tipo de Denuncia</b> para enviarla directamente al departamento que la atenderá:`,
        TECLADO_TIPOS_DENUNCIA
      );
      return;
    }

    if (data === 'MENU_CONSULTAR_TICKET') {
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_NUMERO_TICKET' };
      await enviarMensajeTelegram(
        chatId,
        [
          `🎫 <b>CONSULTA PRIVADA DE ESTATUS DE DENUNCIA</b>`,
          ``,
          `Por seguridad y privacidad, ingresa exactamente el <b>Número de Ticket</b> que te entregó Cheito al momento de registrar tu denuncia:`,
          `<i>(Escríbelo en tu siguiente mensaje)</i>`
        ].join('\n')
      );
      return;
    }

    if (data.startsWith('SET_DEN:')) {
      const cod = data.replace('SET_DEN:', '');
      const tipoObj = TIPOS_DENUNCIA_BOT[cod] || TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_TEXTO_DENUNCIA', tipo_codigo: cod };
      await enviarMensajeTelegram(
        chatId,
        [
          `📌 <b>Tipo seleccionado:</b> ${tipoObj.titulo}`,
          `🏢 <b>Dirección receptora:</b> ${tipoObj.direccion_asignada}`,
          ``,
          `✍️ <b>Paso 1 de 3 — Descripción:</b> ${tipoObj.instruccion}`,
          `<i>(Luego te pediré una Foto Opcional y la Ubicación GPS de la problemática)</i>`
        ].join('\n')
      );
      return;
    }

    // Si el ciudadano eligió continuar sin foto -> pasamos al Paso 3: pedir la Ubicación GPS
    if (data === 'PASAR_A_UBICACION_SIN_FOTO' || data === 'FINALIZAR_DENUNCIA_SIN_FOTO') {
      const nuevaSesion = {
        ...sesion,
        modo: 'ESPERANDO_UBICACION_DENUNCIA',
        borrador_foto_url: null
      };
      sesionesMemoria[chatId] = nuevaSesion;
      await enviarMensajeTelegram(chatId, construirMensajePedirUbicacionGps(nuevaSesion), TECLADO_PEDIR_UBICACION_GPS);
      return;
    }

    if (data === 'MENU_SALUD_ENCUESTA') {
      await enviarMensajeTelegram(
        chatId,
        [
          `🏥 <b>AGENDAR CITA MÉDICA EN FUSALUD CON CHEITO</b>`,
          ``,
          `Paciente: <b>${sesion.contribuyente || userStr}</b> (${sesion.identidad || 'Pendiente CI'})`,
          `Selecciona a continuación la <b>Especialidad Médica o Servicio de FUSALUD</b> que deseas agendar:`
        ].join('\n'),
        TECLADO_CITAS_FUSALUD
      );
      return;
    }

    if (data.startsWith('SET_CITA:')) {
      const espKey = data.replace('SET_CITA:', '');
      const esp = ESPECIALIDADES_FUSALUD[espKey] || ESPECIALIDADES_FUSALUD.MED_GENERAL;
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_FECHA_CITA', especialidad_cita: espKey };
      const manana = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      await enviarMensajeTelegram(
        chatId,
        [
          `🏥 <b>Especialidad seleccionada:</b> ${esp.nombre}`,
          `📍 <b>Centro FUSALUD:</b> ${esp.centro}`,
          `⏰ <b>Turno / Hora:</b> ${esp.hora}`,
          `💰 <b>Arancel Social:</b> ${esp.monto === 0 ? 'EXONERADO (Gratis)' : fmtBs(esp.monto)}`,
          ``,
          `📅 <b>Último paso:</b> Escríbeme la <b>Fecha deseada</b> para tu cita y el motivo breve (o escribe <code>MAÑANA</code>).`,
          `<i>Ejemplo:</i> <code>${manana} Control de tensión</code>`
        ].join('\n')
      );
      return;
    }
    return;
  }

  // 2. Mensaje de texto, foto o ubicación GPS
  const msg = u.message || u.edited_message;
  if (!msg || !msg.chat?.id) return;

  const chatId = msg.chat.id;
  const tieneFoto = Boolean((Array.isArray(msg.photo) && msg.photo.length > 0) || (msg.document && msg.document.mime_type && msg.document.mime_type.startsWith('image/')));
  const tieneUbicacionGps = Boolean(msg.location && typeof msg.location.latitude === 'number');
  const texto = (msg.text || msg.caption || (tieneUbicacionGps ? 'Ubicación GPS compartida' : '') || (tieneFoto ? 'Evidencia fotográfica adjunta' : '')).trim();
  if (!texto && !tieneFoto && !tieneUbicacionGps) return;

  const userStr = msg.from?.username
    ? `@${msg.from.username}`
    : [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || `Chat-${chatId}`;
  const textoUpper = texto.toUpperCase();
  const sesionActual = sesionesMemoria[chatId] || { modo: 'SIN_IDENTIFICAR' };

  // PASO 3 DE LA DENUNCIA: ESPERANDO_UBICACION_DENUNCIA (El ciudadano comparte su Ubicación GPS o escribe el sector)
  if (sesionActual.modo === 'ESPERANDO_UBICACION_DENUNCIA' || (tieneUbicacionGps && sesionActual.borrador_mensaje)) {
    const tipoObj = TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo] || clasificarMensajePorTexto(sesionActual.borrador_mensaje || '');
    const textoDenuncia = sesionActual.borrador_mensaje || 'Denuncia ciudadana registrada vía Bot Cheito';
    const fotoUrl = sesionActual.borrador_foto_url || null;

    let lat = sesionActual.borrador_lat || null;
    let lng = sesionActual.borrador_lng || null;
    let sectorTexto = 'Municipio San Diego';

    if (tieneUbicacionGps) {
      lat = msg.location.latitude;
      lng = msg.location.longitude;
      sectorTexto = `📍 Coordenada GPS Exacta del Ciudadano (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    } else if (texto.includes('Omitir GPS')) {
      sectorTexto = 'Municipio San Diego (Casco Central)';
    } else {
      sectorTexto = texto;
    }

    sesionesMemoria[chatId] = {
      ...sesionActual,
      modo: sesionActual.identidad ? 'IDENTIFICADO' : 'SIN_IDENTIFICAR',
      borrador_mensaje: null,
      borrador_foto_url: null,
      borrador_lat: null,
      borrador_lng: null
    };

    const nuevoTicket = await guardarDenunciaEnSupabase({
      chatId,
      userStr,
      sesionActual,
      tipoDenunciaObj: tipoObj,
      textoDenuncia,
      fotoUrl,
      sectorTexto,
      lat,
      lng,
      updateId: u.update_id
    });

    await enviarConfirmacionDenunciaRegistrada(chatId, sesionActual, userStr, tipoObj, nuevoTicket, tieneUbicacionGps);
    return;
  }

  // PASO 2 DE LA DENUNCIA: ESPERANDO_FOTO_OPCIONAL_DENUNCIA -> Recibe la foto y pasa al Paso 3 (Ubicación GPS)
  if (sesionActual.modo === 'ESPERANDO_FOTO_OPCIONAL_DENUNCIA') {
    let fotoUrl = null;
    if (tieneFoto) {
      fotoUrl = await extraerFotoDeMensajeTelegram(msg);
    }

    // Si en este paso el ciudadano mandó directamente su ubicación GPS en vez de foto, guardamos de una vez
    if (tieneUbicacionGps) {
      const tipoObj = TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo] || clasificarMensajePorTexto(sesionActual.borrador_mensaje || '');
      const nuevoTicket = await guardarDenunciaEnSupabase({
        chatId,
        userStr,
        sesionActual,
        tipoDenunciaObj: tipoObj,
        textoDenuncia: sesionActual.borrador_mensaje || 'Denuncia ciudadana',
        fotoUrl: null,
        sectorTexto: `📍 Coordenada GPS Exacta del Ciudadano (${msg.location.latitude.toFixed(5)}, ${msg.location.longitude.toFixed(5)})`,
        lat: msg.location.latitude,
        lng: msg.location.longitude,
        updateId: u.update_id
      });
      sesionesMemoria[chatId] = { ...sesionActual, modo: 'IDENTIFICADO', borrador_mensaje: null };
      await enviarConfirmacionDenunciaRegistrada(chatId, sesionActual, userStr, tipoObj, nuevoTicket, true);
      return;
    }

    const nuevaSesion = {
      ...sesionActual,
      modo: 'ESPERANDO_UBICACION_DENUNCIA',
      borrador_foto_url: fotoUrl
    };
    sesionesMemoria[chatId] = nuevaSesion;

    await enviarMensajeTelegram(chatId, construirMensajePedirUbicacionGps(nuevaSesion), TECLADO_PEDIR_UBICACION_GPS);
    return;
  }

  // Si está agendando una Cita Médica en FUSALUD
  if (sesionActual.modo === 'ESPERANDO_FECHA_CITA' || textoUpper.startsWith('CITA ')) {
    const rawTextoCita = textoUpper.startsWith('CITA ') ? texto.slice(5).trim() : texto;
    const matchFecha = rawTextoCita.match(/(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})/);
    const mananaIso = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const fechaCita = matchFecha ? matchFecha[1] : mananaIso;
    const motivo = rawTextoCita.replace(matchFecha ? matchFecha[0] : '', '').replace(/mañana/i, '').trim() || 'Consulta programada vía Cheito';
    const espKey = sesionActual.especialidad_cita || 'MED_GENERAL';

    sesionesMemoria[chatId] = { ...sesionActual, modo: sesionActual.identidad ? 'IDENTIFICADO' : 'SIN_IDENTIFICAR', especialidad_cita: null };
    const citaCreada = await guardarCitaFusaludEnSupabase({
      sesionActual,
      userStr,
      especialidadKey: espKey,
      fechaCita,
      motivo
    });

    await enviarMensajeTelegram(
      chatId,
      [
        `✅ <b>¡CITA MÉDICA FUSALUD AGENDADA CON ÉXITO POR CHEITO!</b>`,
        `━━━━━━━━━━━━━━━━━━━━━━`,
        `🎫 <b>Código de Cita:</b> <code>${citaCreada.id}</code>`,
        `👤 <b>Paciente:</b> ${citaCreada.paciente} (<code>${citaCreada.cedula}</code>)`,
        `🩺 <b>Especialidad:</b> ${citaCreada.especialidad}`,
        `🏥 <b>Centro de Salud:</b> ${citaCreada.centro_salud}`,
        `📅 <b>Fecha y Hora:</b> ${citaCreada.fecha_cita} a las ${citaCreada.hora}`,
        `💰 <b>Monto Consulta:</b> ${citaCreada.monto_consulta_bs === 0 ? 'EXONERADO SOCIAL (Bs. 0,00)' : fmtBs(citaCreada.monto_consulta_bs)}`,
        `📌 <b>Estatus en Sistema FUSALUD:</b> ${citaCreada.estado_pago}`,
        ``,
        `<i>Tu cita ya aparece registrada en el módulo de Fundaciones → FUSALUD del sistema municipal.</i>`
      ].join('\n'),
      TECLADO_MENU_PRINCIPAL
    );
    return;
  }

  const matchDoc = texto.match(/^(?:ESTADO\s+|CUENTA\s+|SALDO\s+|DEUDA\s+)?([VJGEP][-]?\d{5,10}|\d{6,10})$/i);
  const matchTicketDirecto = texto.match(/^(?:TICKET\s+)?(TG[-]\d+|DEN[-]\d+)$/i);

  // Consulta privada de número de ticket
  if (sesionActual.modo === 'ESPERANDO_NUMERO_TICKET' || matchTicketDirecto) {
    const codigoBuscado = matchTicketDirecto ? matchTicketDirecto[1] : texto;
    sesionesMemoria[chatId] = { ...sesionActual, modo: sesionActual.identidad ? 'IDENTIFICADO' : 'SIN_IDENTIFICAR' };
    const { encontrado } = await consultarTicketDenunciaPrivado(codigoBuscado);

    if (!encontrado) {
      await enviarMensajeTelegram(
        chatId,
        [
          `⚠️ Hola, soy <b>Cheito</b>. No encontré ninguna denuncia bajo el número de ticket <code>${codigoBuscado.toUpperCase()}</code>.`,
          ``,
          `Por favor verifica el código exacto que recibiste al registrar tu denuncia e inténtalo de nuevo tocando <b>"🎫 4. Consultar Estatus de Ticket"</b>.`
        ].join('\n'),
        TECLADO_MENU_PRINCIPAL
      );
    } else {
      await enviarMensajeTelegram(chatId, construirMensajeDetalleTicket(encontrado), TECLADO_MENU_PRINCIPAL);
    }
    return;
  }

  if (texto.startsWith('/start') || textoUpper === 'HOLA' || textoUpper === 'CHEITO' || textoUpper === 'BUENOS DIAS' || textoUpper === 'BUENAS TARDES' || textoUpper === 'BUENAS NOCHES') {
    sesionesMemoria[chatId] = { modo: 'ESPERANDO_IDENTIFICACION_INICIAL' };
    await enviarMensajeTelegram(chatId, construirMensajePedirCedulaInicial());
    return;
  }

  if (texto === '/ticket' || textoUpper === 'TICKET' || textoUpper === '4') {
    sesionesMemoria[chatId] = { ...sesionActual, modo: 'ESPERANDO_NUMERO_TICKET' };
    await enviarMensajeTelegram(
      chatId,
      [
        `🎫 <b>CONSULTA PRIVADA DE ESTATUS DE DENUNCIA</b>`,
        ``,
        `Por favor escríbeme el <b>Número de Ticket</b> exacto de tu denuncia para informarte cómo va:`
      ].join('\n')
    );
    return;
  }

  if (texto === '/cita' || textoUpper === 'CITA' || textoUpper === '5') {
    await enviarMensajeTelegram(
      chatId,
      `🏥 <b>AGENDAR CITA MÉDICA EN FUSALUD CON CHEITO</b>\n\nSelecciona la especialidad médica para tu cita:`,
      TECLADO_CITAS_FUSALUD
    );
    return;
  }

  if ((textoUpper === 'MENU' || textoUpper === 'MENÚ' || texto === '/menu') && sesionActual.identidad) {
    const info = await consultarEstadoCuentaPorDoc(sesionActual.identidad);
    await enviarMensajeTelegram(chatId, construirSaludoPersonalizadoCheito(info), TECLADO_MENU_PRINCIPAL);
    return;
  }

  // Paso 2: Si el usuario envía su Cédula o RIF
  if (
    sesionActual.modo === 'ESPERANDO_IDENTIFICACION_INICIAL' ||
    sesionActual.modo === 'SIN_IDENTIFICAR' ||
    sesionActual.modo === 'ESPERANDO_CEDULA_CONSULTA' ||
    matchDoc
  ) {
    if (!matchDoc && (sesionActual.modo === 'ESPERANDO_IDENTIFICACION_INICIAL' || sesionActual.modo === 'SIN_IDENTIFICAR')) {
      await enviarMensajeTelegram(
        chatId,
        [
          `🤖 Soy <b>Cheito</b>. Antes de continuar, necesito identificarte en la base de datos de la Alcaldía.`,
          ``,
          `Por favor escríbeme tu número de <b>Cédula o RIF</b> (por ejemplo: <code>V-12345678</code> o <code>J-299141879</code>):`
        ].join('\n')
      );
      return;
    }

    const docExtraido = matchDoc ? matchDoc[1] : texto;
    const info = await consultarEstadoCuentaPorDoc(docExtraido);

    if (!info.encontrado) {
      await enviarMensajeTelegram(
        chatId,
        [
          `⚠️ Hola, soy <b>Cheito</b>. Busqué el documento <code>${info.identidadBuscada}</code> en la base de datos municipal pero no encontré inmuebles registrados con ese número.`,
          ``,
          `Por favor verifica e intenta de nuevo (por ejemplo: <code>V-12345678</code> o <code>J-299141879</code>):`
        ].join('\n')
      );
      return;
    }

    const veniaDeConsultaDirecta = sesionActual.modo === 'ESPERANDO_CEDULA_CONSULTA';
    sesionesMemoria[chatId] = {
      modo: 'IDENTIFICADO',
      identidad: info.identidad,
      contribuyente: info.contribuyente,
      codigo: info.codigo,
      netoPagarBs: info.netoPagarBs
    };

    if (veniaDeConsultaDirecta) {
      await enviarMensajeTelegram(chatId, construirDetalleEstadoCuenta(info), TECLADO_MENU_PRINCIPAL);
    } else {
      await enviarMensajeTelegram(chatId, construirSaludoPersonalizadoCheito(info), TECLADO_MENU_PRINCIPAL);
    }
    return;
  }

  if (textoUpper === '1' || textoUpper === 'ESTADO' || textoUpper === 'CUENTA' || textoUpper === 'SALDO') {
    const info = await consultarEstadoCuentaPorDoc(sesionActual.identidad || 'V-12345678');
    await enviarMensajeTelegram(chatId, construirDetalleEstadoCuenta(info), TECLADO_MENU_PRINCIPAL);
    return;
  }

  if (textoUpper === 'PAGAR' || textoUpper === '2' || textoUpper === '/PAGAR' || textoUpper.includes('COMO PAGAR') || textoUpper.includes('CÓMO PAGAR')) {
    await enviarMensajeTelegram(chatId, construirMensajeComoPagar(sesionActual.identidad, sesionActual.netoPagarBs), TECLADO_MENU_PRINCIPAL);
    return;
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
        `💰 <b>Monto:</b> ${fmtBs(montoPago)}`,
        `🔢 <b>Referencia:</b> <code>${refPago}</code> (${bancoPago})`,
        `⏳ <b>Estatus:</b> En Conciliación Bancaria en Caja Municipal`
      ].join('\n'),
      TECLADO_MENU_PRINCIPAL
    );
    return;
  }

  if (textoUpper === '3' || textoUpper === 'DENUNCIA' || textoUpper === 'DENUNCIAS' || textoUpper === '/DENUNCIA') {
    await enviarMensajeTelegram(
      chatId,
      `🚨 <b>Selecciona el Tipo de Denuncia</b> que deseas registrar con Cheito:`,
      TECLADO_TIPOS_DENUNCIA
    );
    return;
  }

  // PASO 1 DE LA DENUNCIA: Recibe la descripción (y si ya adjuntó foto en el mismo mensaje, pasa directo a pedir la Ubicación GPS)
  const tipoDenunciaObj =
    sesionActual.modo === 'ESPERANDO_TEXTO_DENUNCIA' && sesionActual.tipo_codigo && TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo]
      ? TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo]
      : clasificarMensajePorTexto(texto);

  if (tieneFoto) {
    const fotoUrl = await extraerFotoDeMensajeTelegram(msg);
    const nuevaSesion = {
      ...sesionActual,
      modo: 'ESPERANDO_UBICACION_DENUNCIA',
      tipo_codigo: tipoDenunciaObj.codigo,
      borrador_mensaje: texto,
      borrador_foto_url: fotoUrl
    };
    sesionesMemoria[chatId] = nuevaSesion;
    await enviarMensajeTelegram(chatId, construirMensajePedirUbicacionGps(nuevaSesion), TECLADO_PEDIR_UBICACION_GPS);
    return;
  }

  // Si solo envió el texto, pasamos al Paso 2: Foto Opcional (y después irá al Paso 3: Ubicación GPS)
  sesionesMemoria[chatId] = {
    ...sesionActual,
    modo: 'ESPERANDO_FOTO_OPCIONAL_DENUNCIA',
    tipo_codigo: tipoDenunciaObj.codigo,
    borrador_mensaje: texto,
    borrador_foto_url: null,
    borrador_lat: msg.location?.latitude || null,
    borrador_lng: msg.location?.longitude || null
  };

  await enviarMensajeTelegram(
    chatId,
    [
      `📸 <b>PASO 2 DE 3 — ¿DESEAS ADJUNTAR UNA FOTO A TU DENUNCIA? (OPCIONAL)</b>`,
      `━━━━━━━━━━━━━━━━━━━━━━`,
      `📝 <b>Detalle recibido:</b> <i>"${texto}"</i>`,
      `🏢 <b>Se enviará a:</b> ${tipoDenunciaObj.direccion_asignada}`,
      ``,
      `👉 <b>Si tienes una foto:</b> Envíala ahora mismo como imagen aquí en el chat (luego te pediré la <b>Ubicación GPS</b>).`,
      `👉 <b>Si NO deseas montar foto:</b> Toca el botón de abajo para pasar a compartir la <b>Ubicación GPS de la problemática</b>:`
    ].join('\n'),
    TECLADO_FOTO_OPCIONAL
  );
}

async function iniciarPolling() {
  console.log('🤖 Cheito (@Bsistemaprueba_bot) iniciado en Tiempo Real (Con Citas FUSALUD, Ticket Privado, Fotos y Ubicación GPS)...');
  await tgCall('setMyName', { name: 'Cheito - Asistente Municipal' }).catch(() => {});
  await tgCall('setMyDescription', {
    description: '¡Hola! Soy Cheito 🤖, tu Asistente Virtual de la Alcaldía. Presiona Iniciar, indícame tu Cédula o RIF para saludarte por tu nombre y gestionar tu Estado de Cuenta, Pagos, Denuncias con Foto y Ubicación GPS, Tickets y Citas FUSALUD.'
  }).catch(() => {});
  await tgCall('setMyCommands', {
    commands: [
      { command: 'start', description: 'Iniciar conversación con Cheito (Ingresar Cédula/RIF)' },
      { command: 'menu', description: 'Ver menú principal de Cheito' },
      { command: 'denuncia', description: 'Realizar denuncia con foto opcional y ubicación GPS' },
      { command: 'ticket', description: 'Consultar cómo va mi denuncia por N° de Ticket' },
      { command: 'cita', description: 'Agendar Cita Médica en FUSALUD' },
      { command: 'pagar', description: 'Ver cuentas para pagar y cómo reportar pago' }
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
