import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '9294075434:AAEn05Fy1fQay24IyTPLMIW5raVKdJWIiqQ';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mikjixthqdxlynhxecdr.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

function clasificarMensaje(texto: string) {
  const t = (texto || '').toLowerCase();
  if (t.includes('incendio') || t.includes('fuego') || t.includes('bombero') || t.includes('ambulancia') || t.includes('humo') || t.includes('fumiga')) {
    return {
      direccion_asignada: 'Cuerpo de Bomberos SD',
      color_hex: '#ef4444',
      prioridad: 'CRÍTICA (Acción Inmediata)',
      tipo_mensaje: 'Emergencia / Solicitud Bomberos'
    };
  }
  if (t.includes('policia') || t.includes('policía') || t.includes('patrulla') || t.includes('robo') || t.includes('choque') || t.includes('funcionario') || t.includes('denuncia')) {
    return {
      direccion_asignada: 'Policía Municipal (PM)',
      color_hex: '#2563eb',
      prioridad: 'CRÍTICA (Acción Inmediata)',
      tipo_mensaje: 'Seguridad / Denuncia Policial'
    };
  }
  if (t.includes('encuesta') || t.includes('voto') || t.includes('opino') || t.includes('califico')) {
    return {
      direccion_asignada: 'Desarrollo Social',
      color_hex: '#9333ea',
      prioridad: 'NORMAL',
      tipo_mensaje: 'Respuesta de Encuesta Comunitaria'
    };
  }
  if (t.includes('ayuda') || t.includes('visita') || t.includes('comunidad') || t.includes('informal') || t.includes('ambulante') || t.includes('social')) {
    return {
      direccion_asignada: 'Desarrollo Social',
      color_hex: '#9333ea',
      prioridad: 'ALTA',
      tipo_mensaje: 'Solicitud / Buzón Desarrollo Social'
    };
  }
  if (t.includes('hueco') || t.includes('bache') || t.includes('vialidad') || t.includes('semaforo') || t.includes('semáforo') || t.includes('calle')) {
    return {
      direccion_asignada: 'VIALSANDI (Vialidad)',
      color_hex: '#f59e0b',
      prioridad: 'ALTA',
      tipo_mensaje: 'Problema de Servicios / Vialidad'
    };
  }
  if (t.includes('poda') || t.includes('tala') || t.includes('arbol') || t.includes('árbol') || t.includes('parque')) {
    return {
      direccion_asignada: 'IAMFUCOSANDI (Ornato/Poda)',
      color_hex: '#10b981',
      prioridad: 'NORMAL',
      tipo_mensaje: 'Ornato / Áreas Verdes'
    };
  }
  if (t.includes('salud') || t.includes('cita') || t.includes('medico') || t.includes('médico')) {
    return {
      direccion_asignada: 'FUSALUD (Citas Médicas)',
      color_hex: '#e11d48',
      prioridad: 'NORMAL',
      tipo_mensaje: 'Solicitud de Cita / Salud'
    };
  }
  return {
    direccion_asignada: 'Desarrollo Social',
    color_hex: '#9333ea',
    prioridad: 'NORMAL',
    tipo_mensaje: 'Solicitud General Ciudadana'
  };
}

async function enviarMensajeTelegram(chatId: string | number, text: string) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML'
      })
    });
    return await res.json();
  } catch (e: any) {
    return { ok: false, error: e.message };
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action') || 'sync';

    // 1. Info del bot @Bsistemaprueba_bot
    const meRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getMe`).then(r => r.json());

    if (action === 'info') {
      return NextResponse.json({
        ok: true,
        bot: meRes.result,
        botLink: 'https://t.me/Bsistemaprueba_bot'
      });
    }

    // 2. Sincronizar mensajes reales enviados a @Bsistemaprueba_bot via getUpdates
    const updatesRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?limit=30`).then(r => r.json());
    const updates = Array.isArray(updatesRes?.result) ? updatesRes.result : [];

    const { data: cfg } = await supabase
      .from('sistema_config')
      .select('valor')
      .eq('id', 'municipal_bot_telegram_tickets')
      .maybeSingle();

    let tickets: any[] = Array.isArray(cfg?.valor) ? cfg.valor : [];
    let nuevosProcesados = 0;

    for (const u of updates) {
      const msg = u.message || u.edited_message;
      if (!msg) continue;
      const updateIdStr = `TG-LIVE-${u.update_id}`;
      if (tickets.some(t => t.id === updateIdStr)) continue;

      const texto = msg.text || msg.caption || (msg.location ? 'Ubicación GPS enviada por ciudadano' : '');
      if (!texto) continue;

      const userStr = msg.from?.username
        ? `@${msg.from.username}`
        : [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || `Chat-${msg.chat?.id}`;

      const clasif = clasificarMensaje(texto);
      const lat = msg.location?.latitude || Number((10.258 + (Math.random() * 0.025 - 0.012)).toFixed(4));
      const lng = msg.location?.longitude || Number((-67.955 + (Math.random() * 0.018 - 0.009)).toFixed(4));

      const nuevoTicket = {
        id: updateIdStr,
        chat_id: msg.chat?.id,
        usuario_telegram: userStr,
        mensaje: texto,
        sector: msg.location ? 'Ubicación GPS en Vivo' : 'Municipio San Diego',
        lat,
        lng,
        fecha_hora: new Date((msg.date || Date.now() / 1000) * 1000).toISOString().slice(0, 16).replace('T', ' '),
        estatus: 'Enrutado en Tiempo Real',
        ...clasif
      };

      tickets = [nuevoTicket, ...tickets];
      nuevosProcesados++;

      // Responder automáticamente al ciudadano en Telegram confirmando recepción y dirección asignada
      if (msg.chat?.id) {
        await enviarMensajeTelegram(
          msg.chat.id,
          [
            `🏛️ <b>Sistema Integral de Administración Municipal</b>`,
            `✅ <b>Solicitud Recibida y Enrutada en Tiempo Real</b>`,
            ``,
            `📋 <b>Ticket:</b> <code>${updateIdStr}</code>`,
            `🏢 <b>Buzón Asignado:</b> ${clasif.direccion_asignada}`,
            `🚨 <b>Prioridad:</b> ${clasif.prioridad}`,
            `📍 <b>Coordenada Mapa:</b> ${lat}, ${lng}`,
            ``,
            `<i>Su reporte ya aparece en el Mapa Master del Alcalde y en el Buzón de Solicitudes de ${clasif.direccion_asignada}.</i>`
          ].join('\n')
        );
      }
    }

    if (nuevosProcesados > 0) {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_bot_telegram_tickets',
        valor: tickets.slice(0, 100),
        updated_at: new Date().toISOString()
      });
    }

    return NextResponse.json({
      ok: true,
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
    if (body.action === 'sendMessage' && body.chat_id && body.text) {
      const r = await enviarMensajeTelegram(body.chat_id, body.text);
      return NextResponse.json(r);
    }
    if (body.action === 'broadcastSurvey' && body.titulo) {
      // Enviar encuesta a todos los chats que han interactuado con el bot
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
            `📊 <b>ENCUESTA MUNICIPAL — ALCALDÍA DE SAN DIEGO</b>`,
            `<b>${body.titulo}</b>`,
            `Categoría: ${body.categoria || 'Gestión Municipal'}`,
            ``,
            `Responda a este mensaje con su opinión o calificación para registrarla con su punto en el mapa estadístico.`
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
