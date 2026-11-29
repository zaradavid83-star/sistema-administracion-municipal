/**
 * Demonio / Listener en Tiempo Real para Cheito (@Bsistemaprueba_bot)
 * Versión Sencilla, Rápida y Práctica:
 * - Mensajes cortos y directos (sin textos largos ni explicaciones innecesarias).
 * - Todo guiado con botones claros.
 */
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '9294075434:AAEn05Fy1fQay24IyTPLMIW5raVKdJWIiqQ';
const PUBLIC_APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://sistema-administracion-municipal.vercel.app';
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mikjixthqdxlynhxecdr.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const fmtBs = (n) => 'Bs. ' + Number(n || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const TIPOS_DENUNCIA_BOT = {
  DEN_POLICIA_ORDEN: {
    codigo: 'DEN_POLICIA_ORDEN',
    titulo: '🚓 Policía Municipal (Seguridad / Orden)',
    direccion_asignada: 'Policía Municipal (PM)',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    color_hex: '#2563eb',
    prioridad: 'CRÍTICA (Acción Inmediata)'
  },
  DEN_POLICIA_FUNCIONARIO: {
    codigo: 'DEN_POLICIA_FUNCIONARIO',
    titulo: '👮 Denuncia a Funcionario Policial',
    direccion_asignada: 'Policía Municipal (PM) - Inspectoría ICAP',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    color_hex: '#1d4ed8',
    prioridad: 'ALTA'
  },
  DEN_BOMBEROS: {
    codigo: 'DEN_BOMBEROS',
    titulo: '🚒 Bomberos (Emergencia / Fumigación)',
    direccion_asignada: 'Cuerpo de Bomberos SD',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    color_hex: '#ef4444',
    prioridad: 'CRÍTICA (Acción Inmediata)'
  },
  DEN_ASEO_AMBIENTE: {
    codigo: 'DEN_ASEO_AMBIENTE',
    titulo: '♻️ Aseo Urbano (Basura / Ruta)',
    direccion_asignada: 'I.A.M.A. (Ambiente y Aseo Urbano)',
    modulo_ruta: '/admin/denuncias',
    color_hex: '#10b981',
    prioridad: 'ALTA'
  },
  DEN_VIALIDAD_OBRAS: {
    codigo: 'DEN_VIALIDAD_OBRAS',
    titulo: '🛣️ Vialidad / Alumbrado / Baches',
    direccion_asignada: 'VIALSANDI / Obras y Servicios Públicos',
    modulo_ruta: '/admin/administracion/institutos',
    color_hex: '#f97316',
    prioridad: 'ALTA'
  },
  DEN_ORNATO_PODA: {
    codigo: 'DEN_ORNATO_PODA',
    titulo: '🌳 Poda / Árboles / Parques',
    direccion_asignada: 'IAMFUCOSANDI (Ornato/Poda)',
    modulo_ruta: '/admin/administracion/institutos',
    color_hex: '#22c55e',
    prioridad: 'NORMAL'
  },
  DEN_SOCIAL_INFORMAL: {
    codigo: 'DEN_SOCIAL_INFORMAL',
    titulo: '🟣 Desarrollo Social / Ayudas',
    direccion_asignada: 'Desarrollo Social',
    modulo_ruta: '/admin/administracion/desarrollo-social',
    color_hex: '#9333ea',
    prioridad: 'ALTA'
  },
  DEN_CONTROL_URBANO: {
    codigo: 'DEN_CONTROL_URBANO',
    titulo: '🏗️ Control Urbano / Construcción',
    direccion_asignada: 'Control Urbano / Auditoría Interna',
    modulo_ruta: '/admin/administracion/obras-servicios',
    color_hex: '#eab308',
    prioridad: 'ALTA'
  }
};

const ESPECIALIDADES_FUSALUD = {
  MED_GENERAL: { nombre: '🩺 Medicina General', centro: 'Centro Médico FUSALUD Central', monto: 300, hora: '08:30 AM' },
  CARDIOLOGIA: { nombre: '❤️ Cardiología', centro: 'Centro Médico FUSALUD Central', monto: 450, hora: '09:30 AM' },
  PEDIATRIA: { nombre: '👶 Pediatría (Exonerado)', centro: 'Ambulatorio FUSALUD La Esmeralda', monto: 0, hora: '10:00 AM' },
  ODONTOLOGIA: { nombre: '🦷 Odontología', centro: 'Ambulatorio FUSALUD La Esmeralda', monto: 250, hora: '10:30 AM' },
  LABORATORIO: { nombre: '🧪 Laboratorio Clínico', centro: 'Laboratorio FUSALUD Norte', monto: 320, hora: '07:30 AM' },
  GINECOLOGIA: { nombre: '👩‍⚕️ Ginecología', centro: 'Centro Médico FUSALUD Central', monto: 380, hora: '01:30 PM' },
  LAB_HEMATOLOGIA: { nombre: '🧪 Lab: Hematología Completa y Plaquetas', centro: 'Laboratorio Clínico FUSALUD Norte', monto: 180, hora: '07:00 AM' },
  LAB_PERFIL20: { nombre: '🧪 Lab: Perfil 20 Bioquímico (Glicemia/Urea/Creatinina/Colesterol)', centro: 'Laboratorio Clínico FUSALUD Norte', monto: 350, hora: '07:15 AM' },
  LAB_LIPIDICO: { nombre: '🧪 Lab: Perfil Lipídico (Colesterol Total, HDL, LDL, Triglicéridos)', centro: 'Laboratorio Clínico FUSALUD Norte', monto: 260, hora: '07:30 AM' },
  LAB_TIROIDEO: { nombre: '🧪 Lab: Perfil Tiroideo (TSH, T3 Libre, T4 Libre)', centro: 'Laboratorio Clínico FUSALUD Norte', monto: 420, hora: '07:45 AM' },
  LAB_ORINA_HECES: { nombre: '🧪 Lab: Uroanálisis (Orina) y Coproanálisis (Heces)', centro: 'Laboratorio Clínico FUSALUD Norte', monto: 150, hora: '08:00 AM' },
  LAB_VDRL_HIV: { nombre: '🧪 Lab: Serología VDRL / HIV / Certificado Salud y Vial', centro: 'Laboratorio Clínico FUSALUD Norte', monto: 220, hora: '08:15 AM' }
};

function clasificarMensajePorTexto(texto) {
  const t = (texto || '').toLowerCase();
  if (t.includes('funcionario') || t.includes('soborno') || t.includes('icap')) return TIPOS_DENUNCIA_BOT.DEN_POLICIA_FUNCIONARIO;
  if (t.includes('policia') || t.includes('policía') || t.includes('robo') || t.includes('choque') || t.includes('ruido') || t.includes('musica') || t.includes('música')) return TIPOS_DENUNCIA_BOT.DEN_POLICIA_ORDEN;
  if (t.includes('incendio') || t.includes('fuego') || t.includes('bombero') || t.includes('ambulancia') || t.includes('fumiga')) return TIPOS_DENUNCIA_BOT.DEN_BOMBEROS;
  if (t.includes('basura') || t.includes('aseo') || t.includes('camion') || t.includes('camión')) return TIPOS_DENUNCIA_BOT.DEN_ASEO_AMBIENTE;
  if (t.includes('hueco') || t.includes('bache') || t.includes('vialidad') || t.includes('semaforo') || t.includes('semáforo') || t.includes('alumbrado') || t.includes('luz')) return TIPOS_DENUNCIA_BOT.DEN_VIALIDAD_OBRAS;
  if (t.includes('poda') || t.includes('tala') || t.includes('arbol') || t.includes('árbol') || t.includes('parque')) return TIPOS_DENUNCIA_BOT.DEN_ORNATO_PODA;
  if (t.includes('construccion') || t.includes('construcción')) return TIPOS_DENUNCIA_BOT.DEN_CONTROL_URBANO;
  return TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
}

// Menú principal limpio y compacto en 2 columnas
const TECLADO_MENU_PRINCIPAL = {
  inline_keyboard: [
    [
      { text: '📄 Estado de Cuenta', callback_data: 'MENU_ESTADO_CUENTA' },
      { text: '💳 Cómo Pagar', callback_data: 'MENU_COMO_PAGAR' }
    ],
    [
      { text: '🚨 Hacer Denuncia', callback_data: 'MENU_DENUNCIAS' },
      { text: '🎫 Consultar Ticket', callback_data: 'MENU_CONSULTAR_TICKET' }
    ],
    [
      { text: '🏥 Cita Médica FUSALUD', callback_data: 'MENU_SALUD_ENCUESTA' },
      { text: '🔄 Cambiar Cédula/RIF', callback_data: 'CAMBIAR_CEDULA' }
    ]
  ]
};

// Tipos de denuncia compactos en 2 columnas
const TECLADO_TIPOS_DENUNCIA = {
  inline_keyboard: [
    [
      { text: '🚓 Policía / Orden', callback_data: 'SET_DEN:DEN_POLICIA_ORDEN' },
      { text: '👮 Funcionario Policial', callback_data: 'SET_DEN:DEN_POLICIA_FUNCIONARIO' }
    ],
    [
      { text: '🚒 Bomberos', callback_data: 'SET_DEN:DEN_BOMBEROS' },
      { text: '♻️ Aseo / Basura', callback_data: 'SET_DEN:DEN_ASEO_AMBIENTE' }
    ],
    [
      { text: '🛣️ Vialidad / Luz', callback_data: 'SET_DEN:DEN_VIALIDAD_OBRAS' },
      { text: '🌳 Poda / Parques', callback_data: 'SET_DEN:DEN_ORNATO_PODA' }
    ],
    [
      { text: '🟣 Desarrollo Social', callback_data: 'SET_DEN:DEN_SOCIAL_INFORMAL' },
      { text: '🏗️ Control Urbano', callback_data: 'SET_DEN:DEN_CONTROL_URBANO' }
    ],
    [{ text: '⬅️ Volver al Menú', callback_data: 'MENU_PRINCIPAL' }]
  ]
};

const TECLADO_FOTO_OPCIONAL = {
  inline_keyboard: [
    [{ text: '➡️ Continuar sin foto', callback_data: 'PASAR_A_UBICACION_SIN_FOTO' }],
    [{ text: '⬅️ Cancelar', callback_data: 'MENU_PRINCIPAL' }]
  ]
};

// Extrae coordenadas si el usuario pega un link de Google Maps o coordenadas "10.258, -67.955"
function extraerUbicacionDeTexto(texto) {
  const t = (texto || '').trim();
  const matchCoords = t.match(/(-?\d{1,2}\.\d{3,8})\s*[,;\s]\s*(-?\d{2,3}\.\d{3,8})/);
  if (matchCoords) {
    const lat = parseFloat(matchCoords[1]);
    const lng = parseFloat(matchCoords[2]);
    if (lat >= 8 && lat <= 12 && lng >= -72 && lng <= -60) {
      return { lat, lng, sector: `📍 Punto Seleccionado (${lat.toFixed(4)}, ${lng.toFixed(4)})` };
    }
  }
  return {
    lat: Number((10.258 + (Math.random() * 0.02 - 0.01)).toFixed(4)),
    lng: Number((-67.955 + (Math.random() * 0.015 - 0.007)).toFixed(4)),
    sector: t
  };
}

// Guarda el borrador en Supabase y muestra el botón "📍 Seleccionar Ubicación en el Mapa" (que abre el mapa en la ubicación del ciudadano para que elija el punto exacto)
async function pedirUbicacionDenuncia(chatId, sesion, userStr) {
  try {
    const { data: cfgB } = await supabase
      .from('sistema_config')
      .select('valor')
      .eq('id', 'municipal_bot_borradores_ubicacion')
      .maybeSingle();
    const borradores = (cfgB?.valor && typeof cfgB.valor === 'object') ? cfgB.valor : {};
    borradores[String(chatId)] = {
      tipo_codigo: sesion.tipo_codigo,
      mensaje: sesion.borrador_mensaje,
      foto_url: sesion.borrador_foto_url || null,
      identidad: sesion.identidad || null,
      contribuyente: sesion.contribuyente || null,
      etiqueta_usuario: sesion.contribuyente ? `${sesion.contribuyente} (${sesion.identidad})` : (userStr || `Chat-${chatId}`)
    };
    await supabase.from('sistema_config').upsert({
      id: 'municipal_bot_borradores_ubicacion',
      valor: borradores,
      updated_at: new Date().toISOString()
    });
  } catch (e) {}

  const urlSelectorMapa = `${PUBLIC_APP_URL}/seleccionar-ubicacion?chat_id=${encodeURIComponent(String(chatId))}`;

  await enviarMensajeTelegram(
    chatId,
    `📍 <b>Selecciona la ubicación de la denuncia:</b>\nToca el botón de abajo; el mapa abrirá en tu ubicación actual y desde ahí puedes mover el pin hasta el punto exacto de la denuncia:`,
    {
      inline_keyboard: [
        [{ text: '📍 Seleccionar Ubicación en el Mapa', web_app: { url: urlSelectorMapa } }],
        [{ text: '⬅️ Cancelar', callback_data: 'MENU_PRINCIPAL' }]
      ]
    }
  );
}

const TECLADO_CITAS_FUSALUD = {
  inline_keyboard: [
    [
      { text: '🩺 Medicina General', callback_data: 'SET_CITA:MED_GENERAL' },
      { text: '❤️ Cardiología', callback_data: 'SET_CITA:CARDIOLOGIA' }
    ],
    [
      { text: '👶 Pediatría', callback_data: 'SET_CITA:PEDIATRIA' },
      { text: '🦷 Odontología', callback_data: 'SET_CITA:ODONTOLOGIA' }
    ],
    [
      { text: '🧪 Laboratorio (Ver Exámenes)', callback_data: 'MENU_TIPOS_LABORATORIO' },
      { text: '👩‍⚕️ Ginecología', callback_data: 'SET_CITA:GINECOLOGIA' }
    ],
    [{ text: '📋 Ver mis Resultados de Laboratorio', callback_data: 'VER_RESULTADOS_LAB' }],
    [{ text: '⬅️ Volver al Menú', callback_data: 'MENU_PRINCIPAL' }]
  ]
};

const TECLADO_TIPOS_EXAMEN_LAB = {
  inline_keyboard: [
    [{ text: '🩸 1. Hematología Completa y Plaquetas', callback_data: 'SET_CITA:LAB_HEMATOLOGIA' }],
    [{ text: '🧪 2. Perfil 20 Bioquímico Completo', callback_data: 'SET_CITA:LAB_PERFIL20' }],
    [{ text: '🫀 3. Perfil Lipídico (Colesterol / Triglicéridos)', callback_data: 'SET_CITA:LAB_LIPIDICO' }],
    [{ text: '🦋 4. Perfil Tiroideo (TSH, T3 y T4 Libre)', callback_data: 'SET_CITA:LAB_TIROIDEO' }],
    [{ text: '🧫 5. Examen de Orina y Heces', callback_data: 'SET_CITA:LAB_ORINA_HECES' }],
    [{ text: '🪪 6. VDRL / HIV / Certificado de Salud', callback_data: 'SET_CITA:LAB_VDRL_HIV' }],
    [{ text: '⬅️ Volver a Especialidades FUSALUD', callback_data: 'MENU_SALUD_ENCUESTA' }]
  ]
};

const NOMBRES_MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

// Genera un Calendario Interactivo real en botones de Telegram para escoger el día de la cita de salud
function construirTecladoCalendarioCita(year, month) {
  const hoy = new Date();
  const hoyIso = hoy.toISOString().slice(0, 10);

  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;

  const inline_keyboard = [
    [
      { text: '◀️', callback_data: `CAL_NAV:${prevYear}-${prevMonth}` },
      { text: `📅 ${NOMBRES_MESES[month]} ${year}`, callback_data: 'CAL_IGNORE' },
      { text: '▶️', callback_data: `CAL_NAV:${nextYear}-${nextMonth}` }
    ],
    [
      { text: 'Lu', callback_data: 'CAL_IGNORE' },
      { text: 'Ma', callback_data: 'CAL_IGNORE' },
      { text: 'Mi', callback_data: 'CAL_IGNORE' },
      { text: 'Ju', callback_data: 'CAL_IGNORE' },
      { text: 'Vi', callback_data: 'CAL_IGNORE' },
      { text: 'Sá', callback_data: 'CAL_IGNORE' },
      { text: 'Do', callback_data: 'CAL_IGNORE' }
    ]
  ];

  // Primer día del mes (ajustado para que Lunes sea 0 y Domingo sea 6)
  const primerDiaSemana = (new Date(year, month, 1).getDay() + 6) % 7;
  const diasEnMes = new Date(year, month + 1, 0).getDate();

  let fila = [];
  for (let i = 0; i < primerDiaSemana; i++) {
    fila.push({ text: ' ', callback_data: 'CAL_IGNORE' });
  }

  for (let dia = 1; dia <= diasEnMes; dia++) {
    const fechaIso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    const diaSemana = (primerDiaSemana + dia - 1) % 7; // 6 = Domingo
    if (fechaIso < hoyIso || diaSemana === 6) {
      // Días pasados o domingos deshabilitados
      fila.push({ text: '·', callback_data: 'CAL_IGNORE' });
    } else {
      fila.push({ text: String(dia), callback_data: `PICK_DATE:${fechaIso}` });
    }

    if (fila.length === 7) {
      inline_keyboard.push(fila);
      fila = [];
    }
  }

  if (fila.length > 0) {
    while (fila.length < 7) {
      fila.push({ text: ' ', callback_data: 'CAL_IGNORE' });
    }
    inline_keyboard.push(fila);
  }

  inline_keyboard.push([{ text: '⬅️ Cambiar Especialidad', callback_data: 'MENU_SALUD_ENCUESTA' }]);
  return { inline_keyboard };
}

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

// 1. Mensaje inicial corto y directo
function construirMensajePedirCedulaInicial() {
  return `👋 ¡Hola! Soy <b>Cheito</b> 🤖, asistente de la Alcaldía.\n\nPor favor escribe tu <b>Cédula o RIF</b> para comenzar:`;
}

// 2. Saludo corto con el nombre de la BD + botones directos (sin saturar de texto)
function construirSaludoPersonalizadoCheito(info) {
  return `👋 ¡Hola, <b>${info.contribuyente}</b>! (<code>${info.identidad}</code>)\nSoy <b>Cheito</b> 🤖. ¿En qué te ayudo hoy?`;
}

// 3. Estado de cuenta resumido y claro
function construirDetalleEstadoCuenta(info) {
  return [
    `📄 <b>ESTADO DE CUENTA</b>`,
    `👤 <b>${info.contribuyente}</b> (<code>${info.identidad}</code>)`,
    ``,
    `🔴 <b>Deuda:</b> ${fmtBs(info.deudaTotalBs)}`,
    `🟢 <b>Saldo a Favor:</b> ${fmtBs(info.saldoFavorBs)}`,
    `💳 <b>Total a Pagar: ${fmtBs(info.netoPagarBs)}</b>`
  ].join('\n');
}

// 4. Datos de pago cortos y prácticos
function construirMensajeComoPagar(identidadSesion, netoSesion) {
  const docEj = identidadSesion || 'V-12345678';
  const montoEj = netoSesion && netoSesion > 0 ? netoSesion.toFixed(2) : '1129.50';
  return [
    `💳 <b>DATOS PARA PAGAR</b>`,
    `• <b>Banco:</b> Banesco (0134)`,
    `• <b>Cuenta:</b> <code>01340415144151031715</code>`,
    `• <b>RIF:</b> <code>G-200076739</code>`,
    ``,
    `📲 <b>Para reportar tu pago escribe:</b>`,
    `<code>PAGO ${docEj} ${montoEj} REFERENCIA BANCO</code>`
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
        tipo_mensaje: `♻️ Aseo Urbano`,
        direccion_asignada: 'I.A.M.A. (Aseo Urbano)',
        mensaje: denDb.descripcion || 'Reporte de Aseo Urbano',
        sector: denDb.direccion || 'San Diego',
        estatus: denDb.estado || 'En Revisión'
      };
    }
  }

  return { encontrado: encontrado || null };
}

function construirMensajeDetalleTicket(t) {
  const estatusActual = t.estatus || 'En Revisión';
  return [
    `🎫 <b>Ticket:</b> <code>${t.id}</code>`,
    `📊 <b>Estatus:</b> 🟢 <b>${estatusActual}</b>`,
    `🏢 <b>Atiende:</b> ${t.direccion_asignada}`,
    `📝 <b>Reporte:</b> ${t.mensaje}`
  ].join('\n');
}

async function guardarDenunciaEnSupabase({ chatId, userStr, sesionActual, tipoDenunciaObj, textoDenuncia, fotoUrl, sectorTexto, lat, lng, updateId }) {
  const updateIdStr = `TG-${updateId || Date.now().toString().slice(-5)}`;
  const { data: cfg } = await supabase.from('sistema_config').select('valor').eq('id', 'municipal_bot_telegram_tickets').maybeSingle();
  const tickets = Array.isArray(cfg?.valor) ? cfg.valor : [];

  const etiquetaUsuario = sesionActual.contribuyente
    ? `${sesionActual.contribuyente} (${sesionActual.identidad})`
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
    sector: sectorTexto || (lat ? '📍 Ubicación GPS' : 'San Diego'),
    lat: latFinal,
    lng: lngFinal,
    fecha_hora: new Date().toISOString().slice(0, 16).replace('T', ' '),
    estatus: 'Enrutado por Cheito en Tiempo Real'
  };

  await supabase.from('sistema_config').upsert({
    id: 'municipal_bot_telegram_tickets',
    valor: [nuevoTicket, ...tickets].slice(0, 120),
    updated_at: new Date().toISOString()
  });

  return nuevoTicket;
}

async function enviarConfirmacionDenunciaRegistrada(chatId, tipoObj, nuevoTicket) {
  await enviarMensajeTelegram(chatId, `📍 Ubicación registrada.`, { remove_keyboard: true });

  await enviarMensajeTelegram(
    chatId,
    [
      `✅ <b>¡Denuncia Registrada!</b>`,
      `🎫 <b>Ticket:</b> <code>${nuevoTicket.id}</code>`,
      `🏢 <b>Enviada a:</b> ${tipoObj.direccion_asignada}`,
      `${nuevoTicket.foto_url ? '📸 Foto adjunta · ' : ''}📍 Ubicación guardada`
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
    referencia_pago: esp.monto === 0 ? 'EXONERADO' : `CHEITO-${Date.now().toString().slice(-5)}`,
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
      contribuyente: 'DAVID ZARA',
      identidad: 'V-12345678',
      codigo: 'CONT-001',
      cantidadInmuebles: 2,
      deudaTotalBs: 1450.00,
      saldoFavorBs: 320.50,
      netoPagarBs: 1129.50,
      recibosPendientes: [],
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
    periodo: f.emision || 'Actual',
    monto: parseFloat(String(f.monto || '0').replace(/[^\d.]/g, '')) || 0
  }));

  const deudaFacturas = recibosPend.reduce((acc, r) => acc + r.monto, 0);
  const deudaTotalBs = deudaFacturas > 0 ? deudaFacturas : deudaInmueblesDirecta;
  const netoPagarBs = Math.max(0, deudaTotalBs - saldoFavorTotal);

  return {
    encontrado: true,
    contribuyente: titular.contribuyente || 'Contribuyente',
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
  // 1. Botones presionados
  if (u.callback_query) {
    const cb = u.callback_query;
    const chatId = cb.message?.chat?.id;
    const data = cb.data || '';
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
      await enviarMensajeTelegram(chatId, `📄 Escribe tu <b>Cédula o RIF</b>:`);
      return;
    }

    if (data === 'MENU_COMO_PAGAR') {
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_PAGO' };
      await enviarMensajeTelegram(chatId, construirMensajeComoPagar(sesion.identidad, sesion.netoPagarBs), TECLADO_MENU_PRINCIPAL);
      return;
    }

    if (data === 'MENU_DENUNCIAS') {
      await enviarMensajeTelegram(chatId, `🚨 <b>Selecciona el tipo de denuncia:</b>`, TECLADO_TIPOS_DENUNCIA);
      return;
    }

    if (data === 'MENU_CONSULTAR_TICKET') {
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_NUMERO_TICKET' };
      await enviarMensajeTelegram(chatId, `🎫 Escribe tu <b>Número de Ticket</b>:`);
      return;
    }

    if (data.startsWith('SET_DEN:')) {
      const cod = data.replace('SET_DEN:', '');
      const tipoObj = TIPOS_DENUNCIA_BOT[cod] || TIPOS_DENUNCIA_BOT.DEN_SOCIAL_INFORMAL;
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_TEXTO_DENUNCIA', tipo_codigo: cod };
      await enviarMensajeTelegram(chatId, `📌 <b>${tipoObj.titulo}</b>\n\n✍️ Escribe brevemente tu denuncia:`);
      return;
    }

    if (data === 'PASAR_A_UBICACION_SIN_FOTO' || data === 'FINALIZAR_DENUNCIA_SIN_FOTO') {
      const nuevaSesion = { ...sesion, modo: 'ESPERANDO_UBICACION_DENUNCIA', borrador_foto_url: null };
      sesionesMemoria[chatId] = nuevaSesion;
      const userStr = cb.from?.username
        ? `@${cb.from.username}`
        : [cb.from?.first_name, cb.from?.last_name].filter(Boolean).join(' ') || `Chat-${chatId}`;
      await pedirUbicacionDenuncia(chatId, nuevaSesion, userStr);
      return;
    }

    if (data === 'MENU_SALUD_ENCUESTA') {
      await enviarMensajeTelegram(chatId, `🏥 <b>Selecciona la especialidad médica o Laboratorio:</b>`, TECLADO_CITAS_FUSALUD);
      return;
    }

    if (data === 'MENU_TIPOS_LABORATORIO') {
      await enviarMensajeTelegram(
        chatId,
        `🧪 <b>LABORATORIO CLÍNICO FUSALUD</b>\nSelecciona el <b>Tipo de Examen</b> que deseas realizarte para elegir el día en el calendario:`,
        TECLADO_TIPOS_EXAMEN_LAB
      );
      return;
    }

    if (data === 'VER_RESULTADOS_LAB') {
      const { data: cfgLab } = await supabase.from('sistema_config').select('valor').eq('id', 'municipal_fusalud_examenes_lab').maybeSingle();
      const examenes = Array.isArray(cfgLab?.valor) ? cfgLab.valor : [];
      const docUsuario = (sesion.identidad || '').replace(/\D/g, '');
      const misExamenes = examenes.filter((ex) => {
        if (!docUsuario) return true;
        return String(ex.cedula_paciente || '').replace(/\D/g, '').includes(docUsuario);
      }).slice(0, 3);

      if (misExamenes.length === 0) {
        await enviarMensajeTelegram(
          chatId,
          `🧪 Aún no tienes resultados de laboratorio cargados bajo tu cédula <code>${sesion.identidad || 'actual'}</code>.`,
          TECLADO_CITAS_FUSALUD
        );
      } else {
        const bloques = misExamenes.map((ex) => {
          const vals = Object.entries(ex.resultados || {}).map(([k, v]) => `   • <b>${k}:</b> ${v}`).join('\n');
          return [
            `🧪 <b>${ex.tipo_examen}</b> (<code>${ex.id}</code>)`,
            `👤 <b>Paciente:</b> ${ex.nombre_paciente} (${ex.cedula_paciente})`,
            `👩‍🔬 <b>Realizado por:</b> ${ex.bioanalista}`,
            `📅 <b>Fecha y Hora:</b> ${ex.fecha} a las ${ex.hora}`,
            `📊 <b>Resultados:</b>\n${vals}`,
            `📝 <b>Observación:</b> ${ex.observaciones || 'Valores dentro de parámetros evaluados.'}`
          ].join('\n');
        }).join('\n━━━━━━━━━━━━━━━━━━━━━━\n');

        await enviarMensajeTelegram(chatId, `📋 <b>RESULTADOS DE LABORATORIO FUSALUD</b>\n\n${bloques}`, TECLADO_MENU_PRINCIPAL);
      }
      return;
    }

    if (data.startsWith('SET_CITA:')) {
      const espKey = data.replace('SET_CITA:', '');
      const esp = ESPECIALIDADES_FUSALUD[espKey] || ESPECIALIDADES_FUSALUD.MED_GENERAL;
      sesionesMemoria[chatId] = { ...sesion, modo: 'ESPERANDO_FECHA_CITA', especialidad_cita: espKey };
      const ahora = new Date();
      await enviarMensajeTelegram(
        chatId,
        `🏥 <b>${esp.nombre}</b> (${esp.hora})\n📍 ${esp.centro}\n\n📅 <b>Selecciona el día de tu cita en el calendario:</b>`,
        construirTecladoCalendarioCita(ahora.getFullYear(), ahora.getMonth())
      );
      return;
    }

    if (data === 'CAL_IGNORE') {
      return;
    }

    if (data.startsWith('CAL_NAV:')) {
      const [yStr, mStr] = data.replace('CAL_NAV:', '').split('-');
      const year = parseInt(yStr, 10);
      const month = parseInt(mStr, 10);
      const msgId = cb.message?.message_id;
      if (msgId) {
        await tgCall('editMessageReplyMarkup', {
          chat_id: chatId,
          message_id: msgId,
          reply_markup: construirTecladoCalendarioCita(year, month)
        });
      }
      return;
    }

    if (data.startsWith('PICK_DATE:')) {
      const fechaElegida = data.replace('PICK_DATE:', '');
      const espKey = sesion.especialidad_cita || 'MED_GENERAL';
      const userStr = cb.from?.username
        ? `@${cb.from.username}`
        : [cb.from?.first_name, cb.from?.last_name].filter(Boolean).join(' ') || `Chat-${chatId}`;

      sesionesMemoria[chatId] = {
        ...sesion,
        modo: sesion.identidad ? 'IDENTIFICADO' : 'SIN_IDENTIFICAR',
        especialidad_cita: null
      };

      const citaCreada = await guardarCitaFusaludEnSupabase({
        sesionActual: sesion,
        userStr,
        especialidadKey: espKey,
        fechaCita: fechaElegida,
        motivo: ''
      });

      await enviarMensajeTelegram(
        chatId,
        [
          `✅ <b>¡Cita Médica Agendada!</b>`,
          `🎫 <b>Código:</b> <code>${citaCreada.id}</code>`,
          `🩺 <b>Especialidad:</b> ${citaCreada.especialidad}`,
          `🏥 <b>Centro:</b> ${citaCreada.centro_salud}`,
          `📅 <b>Fecha seleccionada:</b> ${citaCreada.fecha_cita} (${citaCreada.hora})`
        ].join('\n'),
        TECLADO_MENU_PRINCIPAL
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
  const texto = (msg.text || msg.caption || (tieneUbicacionGps ? 'Ubicación GPS' : '') || (tieneFoto ? 'Foto adjunta' : '')).trim();
  if (!texto && !tieneFoto && !tieneUbicacionGps) return;

  const userStr = msg.from?.username
    ? `@${msg.from.username}`
    : [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || `Chat-${chatId}`;
  const textoUpper = texto.toUpperCase();
  const sesionActual = sesionesMemoria[chatId] || { modo: 'SIN_IDENTIFICAR' };

  // Paso Ubicación de Denuncia
  if (sesionActual.modo === 'ESPERANDO_UBICACION_DENUNCIA' || (tieneUbicacionGps && sesionActual.borrador_mensaje)) {
    if (texto.includes('No estoy en el sitio')) {
      await enviarMensajeTelegram(
        chatId,
        `✍️ <b>Escribe la dirección o sector donde ocurre el problema</b> (o pega un link de Google Maps / usa el clip 📎 → Ubicación para mover el pin en el mapa):`,
        { remove_keyboard: true }
      );
      return;
    }

    const tipoObj = TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo] || clasificarMensajePorTexto(sesionActual.borrador_mensaje || '');
    const textoDenuncia = sesionActual.borrador_mensaje || 'Denuncia ciudadana';
    const fotoUrl = sesionActual.borrador_foto_url || null;

    let lat = sesionActual.borrador_lat || null;
    let lng = sesionActual.borrador_lng || null;
    let sectorTexto = 'San Diego';

    if (tieneUbicacionGps) {
      lat = msg.location.latitude;
      lng = msg.location.longitude;
      sectorTexto = `📍 GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    } else if (!texto.includes('Omitir GPS')) {
      const extraido = extraerUbicacionDeTexto(texto);
      lat = extraido.lat;
      lng = extraido.lng;
      sectorTexto = extraido.sector;
    }

    sesionesMemoria[chatId] = {
      ...sesionActual,
      modo: sesionActual.identidad ? 'IDENTIFICADO' : 'SIN_IDENTIFICAR',
      borrador_mensaje: null,
      borrador_foto_url: null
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

    await enviarConfirmacionDenunciaRegistrada(chatId, tipoObj, nuevoTicket);
    return;
  }

  // Paso Foto Opcional de Denuncia
  if (sesionActual.modo === 'ESPERANDO_FOTO_OPCIONAL_DENUNCIA') {
    let fotoUrl = null;
    if (tieneFoto) {
      fotoUrl = await extraerFotoDeMensajeTelegram(msg);
    }

    if (tieneUbicacionGps) {
      const tipoObj = TIPOS_DENUNCIA_BOT[sesionActual.tipo_codigo] || clasificarMensajePorTexto(sesionActual.borrador_mensaje || '');
      const nuevoTicket = await guardarDenunciaEnSupabase({
        chatId,
        userStr,
        sesionActual,
        tipoDenunciaObj: tipoObj,
        textoDenuncia: sesionActual.borrador_mensaje || 'Denuncia ciudadana',
        fotoUrl: null,
        sectorTexto: `📍 GPS (${msg.location.latitude.toFixed(4)}, ${msg.location.longitude.toFixed(4)})`,
        lat: msg.location.latitude,
        lng: msg.location.longitude,
        updateId: u.update_id
      });
      sesionesMemoria[chatId] = { ...sesionActual, modo: 'IDENTIFICADO', borrador_mensaje: null };
      await enviarConfirmacionDenunciaRegistrada(chatId, tipoObj, nuevoTicket);
      return;
    }

    const nuevaSesion = {
      ...sesionActual,
      modo: 'ESPERANDO_UBICACION_DENUNCIA',
      borrador_foto_url: fotoUrl
    };
    sesionesMemoria[chatId] = nuevaSesion;

    await pedirUbicacionDenuncia(chatId, nuevaSesion, userStr);
    return;
  }

  // Paso Fecha de Cita FUSALUD
  if (sesionActual.modo === 'ESPERANDO_FECHA_CITA' || textoUpper.startsWith('CITA ')) {
    const rawTextoCita = textoUpper.startsWith('CITA ') ? texto.slice(5).trim() : texto;
    const matchFecha = rawTextoCita.match(/(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})/);
    const mananaIso = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const fechaCita = matchFecha ? matchFecha[1] : mananaIso;
    const motivo = rawTextoCita.replace(matchFecha ? matchFecha[0] : '', '').replace(/mañana/i, '').trim();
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
        `✅ <b>¡Cita Agendada!</b>`,
        `🎫 <b>Código:</b> <code>${citaCreada.id}</code>`,
        `🩺 <b>Especialidad:</b> ${citaCreada.especialidad}`,
        `🏥 <b>Centro:</b> ${citaCreada.centro_salud}`,
        `📅 <b>Fecha:</b> ${citaCreada.fecha_cita} (${citaCreada.hora})`
      ].join('\n'),
      TECLADO_MENU_PRINCIPAL
    );
    return;
  }

  const matchDoc = texto.match(/^(?:ESTADO\s+|CUENTA\s+|SALDO\s+|DEUDA\s+)?([VJGEP][-]?\d{5,10}|\d{6,10})$/i);
  const matchTicketDirecto = texto.match(/^(?:TICKET\s+)?(TG[-]\d+|DEN[-]\d+)$/i);

  // Consulta de Ticket
  if (sesionActual.modo === 'ESPERANDO_NUMERO_TICKET' || matchTicketDirecto) {
    const codigoBuscado = matchTicketDirecto ? matchTicketDirecto[1] : texto;
    sesionesMemoria[chatId] = { ...sesionActual, modo: sesionActual.identidad ? 'IDENTIFICADO' : 'SIN_IDENTIFICAR' };
    const { encontrado } = await consultarTicketDenunciaPrivado(codigoBuscado);

    if (!encontrado) {
      await enviarMensajeTelegram(
        chatId,
        `⚠️ No encontré el ticket <code>${codigoBuscado.toUpperCase()}</code>. Verifica el número e intenta de nuevo.`,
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
    await enviarMensajeTelegram(chatId, `🎫 Escribe tu <b>Número de Ticket</b>:`);
    return;
  }

  if (texto === '/cita' || textoUpper === 'CITA' || textoUpper === '5') {
    await enviarMensajeTelegram(chatId, `🏥 <b>Selecciona la especialidad médica:</b>`, TECLADO_CITAS_FUSALUD);
    return;
  }

  if ((textoUpper === 'MENU' || textoUpper === 'MENÚ' || texto === '/menu') && sesionActual.identidad) {
    const info = await consultarEstadoCuentaPorDoc(sesionActual.identidad);
    await enviarMensajeTelegram(chatId, construirSaludoPersonalizadoCheito(info), TECLADO_MENU_PRINCIPAL);
    return;
  }

  // Identificación por Cédula o RIF
  if (
    sesionActual.modo === 'ESPERANDO_IDENTIFICACION_INICIAL' ||
    sesionActual.modo === 'SIN_IDENTIFICAR' ||
    sesionActual.modo === 'ESPERANDO_CEDULA_CONSULTA' ||
    matchDoc
  ) {
    if (!matchDoc && (sesionActual.modo === 'ESPERANDO_IDENTIFICACION_INICIAL' || sesionActual.modo === 'SIN_IDENTIFICAR')) {
      await enviarMensajeTelegram(chatId, `🤖 Por favor escribe tu <b>Cédula o RIF</b> para comenzar:`);
      return;
    }

    const docExtraido = matchDoc ? matchDoc[1] : texto;
    const info = await consultarEstadoCuentaPorDoc(docExtraido);

    if (!info.encontrado) {
      await enviarMensajeTelegram(chatId, `⚠️ No encontré el documento <code>${info.identidadBuscada}</code>. Verifica e intenta de nuevo:`);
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

  if (textoUpper === 'PAGAR' || textoUpper === '2' || textoUpper === '/PAGAR') {
    await enviarMensajeTelegram(chatId, construirMensajeComoPagar(sesionActual.identidad, sesionActual.netoPagarBs), TECLADO_MENU_PRINCIPAL);
    return;
  }

  if (textoUpper.startsWith('PAGO ')) {
    const partes = texto.split(/\s+/);
    const docPago = partes[1] || sesionActual.identidad || 'V-12345678';
    const montoPago = parseFloat(partes[2] || '0') || 0;
    const refPago = partes[3] || `TG-${Date.now().toString().slice(-6)}`;
    const bancoPago = partes.slice(4).join(' ') || 'Banesco';

    await supabase.from('pagos_reportados').insert([{
      identidad: docPago.toUpperCase(),
      monto: String(montoPago),
      tipo: 'Transferencia',
      banco: bancoPago,
      referencia: refPago,
      estado: 'Por Verificar',
      detalles: JSON.stringify({
        canal: 'Bot Cheito',
        contribuyente: sesionActual.contribuyente || userStr,
        usuario_telegram: userStr,
        fecha_registro: new Date().toISOString()
      })
    }]);

    await enviarMensajeTelegram(
      chatId,
      `✅ <b>Pago Reportado</b>\n💰 ${fmtBs(montoPago)} · Ref: <code>${refPago}</code>`,
      TECLADO_MENU_PRINCIPAL
    );
    return;
  }

  if (textoUpper === '3' || textoUpper === 'DENUNCIA' || textoUpper === 'DENUNCIAS' || textoUpper === '/DENUNCIA') {
    await enviarMensajeTelegram(chatId, `🚨 <b>Selecciona el tipo de denuncia:</b>`, TECLADO_TIPOS_DENUNCIA);
    return;
  }

  // Registro de Denuncia: Paso 1 -> Paso 2 (Foto opcional) -> Paso 3 (Ubicación GPS)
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
    await pedirUbicacionDenuncia(chatId, nuevaSesion, userStr);
    return;
  }

  sesionesMemoria[chatId] = {
    ...sesionActual,
    modo: 'ESPERANDO_FOTO_OPCIONAL_DENUNCIA',
    tipo_codigo: tipoDenunciaObj.codigo,
    borrador_mensaje: texto,
    borrador_foto_url: null
  };

  await enviarMensajeTelegram(
    chatId,
    `📸 <b>¿Deseas enviar una foto del problema?</b>\nEnvíala ahora o toca <b>"Continuar sin foto"</b>:`,
    TECLADO_FOTO_OPCIONAL
  );
}

async function iniciarPolling() {
  console.log('🤖 Cheito (@Bsistemaprueba_bot) iniciado — Modo Sencillo y Práctico...');
  await tgCall('setMyName', { name: 'Cheito - Asistente Municipal' }).catch(() => {});
  await tgCall('setMyCommands', {
    commands: [
      { command: 'start', description: 'Iniciar Cheito' },
      { command: 'menu', description: 'Menú principal' },
      { command: 'denuncia', description: 'Hacer denuncia' },
      { command: 'ticket', description: 'Consultar ticket' },
      { command: 'cita', description: 'Agendar cita FUSALUD' }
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
