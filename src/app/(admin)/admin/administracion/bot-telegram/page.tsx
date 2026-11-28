'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Bot, Send, MapPin, Shield, Flame, Truck, TreePine, HeartPulse, CheckCircle2,
  AlertTriangle, Radio, Plus, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[340px] flex items-center justify-center bg-slate-900 text-sky-400 text-sm rounded-xl">
      Cargando Mapa de Enrutamiento en Tiempo Real del Bot de Telegram...
    </div>
  )
});

interface TicketTelegram {
  id: string;
  usuario_telegram: string;
  tipo_mensaje: 'Emergencia / Denuncia Crítica' | 'Problema de Servicios / Vialidad' | 'Solicitud de Cita / Trámite' | 'Agradecimiento / Felicitación';
  direccion_asignada: 'Policía Municipal (PM)' | 'Cuerpo de Bomberos SD' | 'VIALSANDI (Vialidad)' | 'IAMFUCOSANDI (Ornato/Poda)' | 'FUSALUD (Citas Médicas)' | 'I.A.M.A. (Ambiente/Aseo)' | 'Desarrollo Social';
  prioridad: 'CRÍTICA (Acción Inmediata)' | 'ALTA' | 'NORMAL';
  mensaje: string;
  sector: string;
  lat: number;
  lng: number;
  fecha_hora: string;
  estatus: 'Enrutado en Tiempo Real' | 'Unidad en Sitio' | 'Atendido / Cerrado';
}

const TICKETS_INICIALES: TicketTelegram[] = [
  {
    id: 'TG-901',
    usuario_telegram: '@vecino_sandiego_norte',
    tipo_mensaje: 'Emergencia / Denuncia Crítica',
    direccion_asignada: 'Cuerpo de Bomberos SD',
    prioridad: 'CRÍTICA (Acción Inmediata)',
    mensaje: 'Conato de incendio de vegetación cerca de zona residencial El Morro I. Se envía ubicación GPS en vivo.',
    sector: 'Urb. El Morro I',
    lat: 10.2768,
    lng: -67.9504,
    fecha_hora: '2026-11-28 12:48',
    estatus: 'Unidad en Sitio'
  },
  {
    id: 'TG-902',
    usuario_telegram: '@carlos_vial',
    tipo_mensaje: 'Emergencia / Denuncia Crítica',
    direccion_asignada: 'Policía Municipal (PM)',
    prioridad: 'ALTA',
    mensaje: 'Vehículo obstaculizando vía y alteración del orden en semáforo de la Av. Intercomunal.',
    sector: 'Av. Intercomunal Don Julio Centeno',
    lat: 10.2615,
    lng: -67.9552,
    fecha_hora: '2026-11-28 12:55',
    estatus: 'Unidad en Sitio'
  },
  {
    id: 'TG-903',
    usuario_telegram: '@condominio_esmeralda',
    tipo_mensaje: 'Problema de Servicios / Vialidad',
    direccion_asignada: 'VIALSANDI (Vialidad)',
    prioridad: 'ALTA',
    mensaje: 'Hundimiento en capa asfáltica y solicitud de demarcación peatonal frente al colegio.',
    sector: 'La Esmeralda, Av. Principal',
    lat: 10.2385,
    lng: -67.9612,
    fecha_hora: '2026-11-28 11:30',
    estatus: 'Enrutado en Tiempo Real'
  },
  {
    id: 'TG-904',
    usuario_telegram: '@maria_monteserino',
    tipo_mensaje: 'Problema de Servicios / Vialidad',
    direccion_asignada: 'IAMFUCOSANDI (Ornato/Poda)',
    prioridad: 'NORMAL',
    mensaje: 'Solicitud de poda preventiva de árbol cuyas ramas tocan el alumbrado del parque.',
    sector: 'Parque Monteserino',
    lat: 10.2495,
    lng: -67.9535,
    fecha_hora: '2026-11-28 10:20',
    estatus: 'Enrutado en Tiempo Real'
  },
  {
    id: 'TG-905',
    usuario_telegram: '@elena_vecina',
    tipo_mensaje: 'Agradecimiento / Felicitación',
    direccion_asignada: 'FUSALUD (Citas Médicas)',
    prioridad: 'NORMAL',
    mensaje: 'Agradecimiento al equipo médico de FUSALUD y a IAMFUCOSANDI por la jornada de salud y limpieza de nuestra plaza.',
    sector: 'Pueblo de San Diego',
    lat: 10.2602,
    lng: -67.9532,
    fecha_hora: '2026-11-28 09:15',
    estatus: 'Atendido / Cerrado'
  }
];

function clasificarAutomaticamenteMensaje(texto: string): {
  direccion_asignada: TicketTelegram['direccion_asignada'];
  prioridad: TicketTelegram['prioridad'];
  tipo_mensaje: TicketTelegram['tipo_mensaje'];
} {
  const t = texto.toLowerCase();
  if (t.includes('incendio') || t.includes('fuego') || t.includes('humo') || t.includes('ambulancia') || t.includes('herido') || t.includes('bombero')) {
    return { direccion_asignada: 'Cuerpo de Bomberos SD', prioridad: 'CRÍTICA (Acción Inmediata)', tipo_mensaje: 'Emergencia / Denuncia Crítica' };
  }
  if (t.includes('policia') || t.includes('policía') || t.includes('robo') || t.includes('choque') || t.includes('patrulla') || t.includes('orden')) {
    return { direccion_asignada: 'Policía Municipal (PM)', prioridad: 'CRÍTICA (Acción Inmediata)', tipo_mensaje: 'Emergencia / Denuncia Crítica' };
  }
  if (t.includes('hueco') || t.includes('bache') || t.includes('asfalto') || t.includes('semaforo') || t.includes('semáforo') || t.includes('calle')) {
    return { direccion_asignada: 'VIALSANDI (Vialidad)', prioridad: 'ALTA', tipo_mensaje: 'Problema de Servicios / Vialidad' };
  }
  if (t.includes('poda') || t.includes('tala') || t.includes('arbol') || t.includes('árbol') || t.includes('parque') || t.includes('maleza')) {
    return { direccion_asignada: 'IAMFUCOSANDI (Ornato/Poda)', prioridad: 'NORMAL', tipo_mensaje: 'Problema de Servicios / Vialidad' };
  }
  if (t.includes('cita') || t.includes('medico') || t.includes('médico') || t.includes('consulta') || t.includes('salud') || t.includes('laboratorio')) {
    return { direccion_asignada: 'FUSALUD (Citas Médicas)', prioridad: 'NORMAL', tipo_mensaje: 'Solicitud de Cita / Trámite' };
  }
  if (t.includes('gracias') || t.includes('agradecimiento') || t.includes('felicita') || t.includes('excelente')) {
    return { direccion_asignada: 'Desarrollo Social', prioridad: 'NORMAL', tipo_mensaje: 'Agradecimiento / Felicitación' };
  }
  return { direccion_asignada: 'Desarrollo Social', prioridad: 'NORMAL', tipo_mensaje: 'Problema de Servicios / Vialidad' };
}

export default function BotTelegramMunicipalPage() {
  const [tickets, setTickets] = useState<TicketTelegram[]>(TICKETS_INICIALES);
  const [showSimulador, setShowSimulador] = useState(false);
  const [filtroDir, setFiltroDir] = useState<string>('TODAS');

  const [formMsg, setFormMsg] = useState({
    usuario_telegram: '@ciudadano_sandiego',
    mensaje: '',
    sector: 'Av. Intercomunal San Diego',
    lat: 10.2580,
    lng: -67.9550
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        // Sincronizar en tiempo real con el bot @Bsistemaprueba_bot
        const syncRes = await fetch('/api/telegram-municipal?action=sync').then(r => r.json()).catch(() => null);
        if (Array.isArray(syncRes?.tickets) && syncRes.tickets.length > 0) {
          setTickets(syncRes.tickets);
          return;
        }
        const { data } = await supabase
          .from('sistema_config')
          .select('valor')
          .eq('id', 'municipal_bot_telegram_tickets')
          .maybeSingle();
        if (Array.isArray(data?.valor) && data.valor.length > 0) {
          setTickets(data.valor);
        }
      } catch {}
    };
    cargar();
  }, []);

  const guardar = async (nuevos: TicketTelegram[]) => {
    setTickets(nuevos);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_bot_telegram_tickets',
        valor: nuevos,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const handleSimularRecepcionBot = async (e: React.FormEvent) => {
    e.preventDefault();
    const clasificacion = clasificarAutomaticamenteMensaje(formMsg.mensaje);
    const nuevo: TicketTelegram = {
      id: `TG-${Date.now().toString().slice(-4)}`,
      usuario_telegram: formMsg.usuario_telegram,
      mensaje: formMsg.mensaje,
      sector: formMsg.sector,
      lat: formMsg.lat,
      lng: formMsg.lng,
      fecha_hora: new Date().toISOString().slice(0, 16).replace('T', ' '),
      estatus: 'Enrutado en Tiempo Real',
      ...clasificacion
    };
    await guardar([nuevo, ...tickets]);
    setShowSimulador(false);
    setFormMsg({ ...formMsg, mensaje: '' });
  };

  const filtrados = filtroDir === 'TODAS'
    ? tickets
    : tickets.filter(t => t.direccion_asignada === filtroDir);

  const puntosMapa = filtrados.map(t => ({
    id: t.id,
    identidad: t.usuario_telegram,
    contribuyente: `[${t.direccion_asignada}] ${t.mensaje.slice(0, 55)}...`,
    tipo: t.tipo_mensaje,
    clasificacion: t.prioridad,
    solvente: t.prioridad !== 'CRÍTICA (Acción Inmediata)',
    lat: t.lat,
    lng: t.lng,
    deuda_total: 0,
    facturas_pendientes: 0
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Bot className="w-7 h-7 text-sky-600" />
            Central del Bot de Telegram Municipal — Enrutamiento Inteligente en Tiempo Real
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Recibe denuncias, emergencias, problemas viales, solicitudes de poda, citas médicas FUSALUD y agradecimientos, ubicándolos en tiempo real en la dirección correspondiente.
          </p>
        </div>
        <button
          onClick={() => setShowSimulador(true)}
          className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm"
        >
          <Send className="w-4 h-4" />
          Simular Reporte Entrante desde Bot Telegram
        </button>
      </div>

      {/* MAPA DE REPORTES ENRUTADOS POR EL BOT */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Radio className="w-5 h-5 text-sky-600 animate-pulse" />
            Mapa de Tickets Ciudadanos Geolocalizados vía Bot de Telegram
          </h2>
          <select
            value={filtroDir}
            onChange={e => setFiltroDir(e.target.value)}
            className="text-xs font-bold border border-slate-200 rounded-xl px-3 py-2 bg-slate-50"
          >
            <option value="TODAS">Todas las Direcciones Receptoras ({tickets.length})</option>
            <option value="Policía Municipal (PM)">🚓 Policía Municipal (PM)</option>
            <option value="Cuerpo de Bomberos SD">🚒 Cuerpo de Bomberos SD</option>
            <option value="VIALSANDI (Vialidad)">🛣️ VIALSANDI (Vialidad)</option>
            <option value="IAMFUCOSANDI (Ornato/Poda)">🌳 IAMFUCOSANDI (Ornato/Poda)</option>
            <option value="FUSALUD (Citas Médicas)">🏥 FUSALUD (Citas Médicas)</option>
            <option value="Desarrollo Social">🤝 Desarrollo Social / Agradecimientos</option>
          </select>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 h-[340px]">
          <AseoMapaContribuyentes
            puntos={puntosMapa}
            focusedPoint={puntosMapa[0] || null}
            onSelectPunto={() => {}}
          />
        </div>
      </div>

      {/* BANDEJA DE TICKETS ENRUTADOS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {filtrados.map((t) => (
          <div key={t.id} className="p-5 hover:bg-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold bg-sky-50 text-sky-800 px-2.5 py-0.5 rounded border border-sky-200">
                  {t.id} · {t.usuario_telegram}
                </span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  t.prioridad === 'CRÍTICA (Acción Inmediata)'
                    ? 'bg-red-600 text-white'
                    : t.prioridad === 'ALTA'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-700'
                }`}>
                  {t.prioridad}
                </span>
                <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                  Enrutado a: {t.direccion_asignada}
                </span>
                <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                  {t.tipo_mensaje}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900">{t.mensaje}</p>
              <p className="text-xs text-slate-500">
                <b>Sector:</b> {t.sector} · <b>GPS:</b> {t.lat}, {t.lng} · <b>Hora:</b> {t.fecha_hora}
              </p>
            </div>
            <div>
              <select
                value={t.estatus}
                onChange={e => {
                  const act = tickets.map(x => x.id === t.id ? { ...x, estatus: e.target.value as TicketTelegram['estatus'] } : x);
                  guardar(act);
                }}
                className="text-xs font-bold border border-slate-200 rounded-lg px-3 py-1.5 bg-white"
              >
                <option value="Enrutado en Tiempo Real">Enrutado en Tiempo Real</option>
                <option value="Unidad en Sitio">Unidad en Sitio</option>
                <option value="Atendido / Cerrado">Atendido / Cerrado</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL SIMULADOR DE MENSAJE ENTRANTE DEL BOT */}
      {showSimulador && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Probar Enrutador Automático del Bot de Telegram</h3>
              <button onClick={() => setShowSimulador(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSimularRecepcionBot} className="p-5 space-y-4 text-sm">
              <p className="text-xs text-slate-500">
                Escribe un mensaje tal como lo envía un ciudadano por Telegram (ej. &ldquo;Hay un incendio en...&rdquo;, &ldquo;Choque frente al semáforo...&rdquo;, &ldquo;Hueco en la avenida...&rdquo;, &ldquo;Solicito poda de árbol...&rdquo;, &ldquo;Quiero agendar cita médica...&rdquo; o &ldquo;Gracias por la jornada...&rdquo;) y el sistema detectará la importancia y lo ubicará en tiempo real en la dirección correspondiente.
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Usuario de Telegram</label>
                <input
                  required
                  type="text"
                  value={formMsg.usuario_telegram}
                  onChange={e => setFormMsg({ ...formMsg, usuario_telegram: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Mensaje / Denuncia / Solicitud / Agradecimiento</label>
                <textarea
                  required
                  rows={3}
                  value={formMsg.mensaje}
                  onChange={e => setFormMsg({ ...formMsg, mensaje: e.target.value })}
                  placeholder="Ej. Reporto choque en el semáforo de La Esmeralda, se requiere patrulla y grúa..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Sector / Ubicación</label>
                <input
                  required
                  type="text"
                  value={formMsg.sector}
                  onChange={e => setFormMsg({ ...formMsg, sector: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowSimulador(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg">
                  Clasificar y Enrutar en Tiempo Real
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
