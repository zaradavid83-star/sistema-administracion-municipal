'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Bot, Send, MapPin, Shield, Flame, Truck, TreePine, HeartPulse, CheckCircle2,
  AlertTriangle, Radio, Plus, X, CreditCard, FileText, ExternalLink, RefreshCw,
  Search
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[340px] flex items-center justify-center bg-slate-900 text-sky-400 text-sm rounded-xl">
      Cargando Mapa de Denuncias por Tipo y Dirección del Bot @Bsistemaprueba_bot...
    </div>
  )
});

const CATALOGO_TIPOS_DENUNCIA = [
  {
    codigo: 'DEN_POLICIA_ORDEN',
    titulo: '🚓 Policía Municipal: Seguridad, Orden Público o Tránsito',
    direccion_asignada: 'Policía Municipal (PM)',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    modulo_nombre: 'Módulo Policía Municipal → Buzón Bot Telegram',
    color_hex: '#2563eb',
    badge: 'bg-blue-600 text-white',
    prioridad: 'CRÍTICA (Acción Inmediata)'
  },
  {
    codigo: 'DEN_POLICIA_FUNCIONARIO',
    titulo: '👮 Policía Municipal: Denuncia contra Funcionario Policial (ICAP)',
    direccion_asignada: 'Policía Municipal (PM) - Inspectoría ICAP',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    modulo_nombre: 'Módulo Policía Municipal → Denuncias a Funcionarios',
    color_hex: '#1d4ed8',
    badge: 'bg-indigo-700 text-white',
    prioridad: 'ALTA'
  },
  {
    codigo: 'DEN_BOMBEROS',
    titulo: '🚒 Cuerpo de Bomberos: Incendio, Emergencia, Riesgo o Fumigación',
    direccion_asignada: 'Cuerpo de Bomberos SD',
    modulo_ruta: '/admin/administracion/seguridad-ciudadana',
    modulo_nombre: 'Módulo Bomberos SD → Buzón Bot Telegram',
    color_hex: '#ef4444',
    badge: 'bg-red-600 text-white',
    prioridad: 'CRÍTICA (Acción Inmediata)'
  },
  {
    codigo: 'DEN_ASEO_AMBIENTE',
    titulo: '♻️ Aseo Urbano / I.A.M.A.: Acumulación de Basura, Ruta o Quema Ilegal',
    direccion_asignada: 'I.A.M.A. (Ambiente y Aseo Urbano)',
    modulo_ruta: '/admin/denuncias',
    modulo_nombre: 'Aseo Urbano → Denuncias Ciudadanas (/admin/denuncias)',
    color_hex: '#10b981',
    badge: 'bg-emerald-600 text-white',
    prioridad: 'ALTA'
  },
  {
    codigo: 'DEN_VIALIDAD_OBRAS',
    titulo: '🛣️ Vialidad y Servicios: Bote de Agua, Baches, Semáforos o Alumbrado',
    direccion_asignada: 'VIALSANDI / Obras y Servicios Públicos',
    modulo_ruta: '/admin/administracion/institutos',
    modulo_nombre: 'Módulo Institutos (VIALSANDI) y Obras Públicas',
    color_hex: '#f97316',
    badge: 'bg-orange-600 text-white',
    prioridad: 'ALTA'
  },
  {
    codigo: 'DEN_ORNATO_PODA',
    titulo: '🌳 Conservación Urbana (IAMFUCOSANDI): Tala, Poda o Áreas Verdes',
    direccion_asignada: 'IAMFUCOSANDI (Ornato/Poda)',
    modulo_ruta: '/admin/administracion/institutos',
    modulo_nombre: 'Módulo Institutos (IAMFUCOSANDI - Ornato)',
    color_hex: '#22c55e',
    badge: 'bg-lime-600 text-white',
    prioridad: 'NORMAL'
  },
  {
    codigo: 'DEN_SOCIAL_INFORMAL',
    titulo: '🟣 Desarrollo Social: Problemática Comunitaria, Ayuda o Comercio Informal',
    direccion_asignada: 'Desarrollo Social',
    modulo_ruta: '/admin/administracion/desarrollo-social',
    modulo_nombre: 'Módulo Desarrollo Social → Buzón Solicitudes Bot',
    color_hex: '#9333ea',
    badge: 'bg-purple-600 text-white',
    prioridad: 'ALTA'
  },
  {
    codigo: 'DEN_CONTROL_URBANO',
    titulo: '🏗️ Control Urbano / Auditoría: Construcción Ilegal o Irregularidad',
    direccion_asignada: 'Control Urbano / Auditoría Interna',
    modulo_ruta: '/admin/administracion/obras-servicios',
    modulo_nombre: 'Módulo Control Urbano y Auditoría Interna',
    color_hex: '#eab308',
    badge: 'bg-amber-500 text-slate-950',
    prioridad: 'ALTA'
  }
];

export default function BotTelegramMunicipalPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [filtroTipo, setFiltroTipo] = useState<string>('TODOS');
  const [bandejaEstatus, setBandejaEstatus] = useState<'BUZON_ENTRADA' | 'EN_REVISION' | 'EN_SITIO' | 'CORREGIDAS'>('BUZON_ENTRADA');
  const [showSimuladorDenuncia, setShowSimuladorDenuncia] = useState(false);
  const [showSimuladorCuenta, setShowSimuladorCuenta] = useState(false);
  const [showSimuladorTicket, setShowSimuladorTicket] = useState(false);
  const [fotoAmpliadaTicket, setFotoAmpliadaTicket] = useState<any>(null);
  const [syncing, setSyncing] = useState(false);

  // Estado para probar consulta de Estado de Cuenta / Saldo a Favor del Bot
  const [docConsulta, setDocConsulta] = useState('V-12345678');
  const [resultadoCuenta, setResultadoCuenta] = useState<any>(null);
  const [consultandoCuenta, setConsultandoCuenta] = useState(false);

  // Estado para probar consulta de Número de Ticket de Denuncia en Cheito
  const [ticketConsulta, setTicketConsulta] = useState('');
  const [resultadoTicket, setResultadoTicket] = useState<any>(null);
  const [consultandoTicket, setConsultandoTicket] = useState(false);

  const [formMsg, setFormMsg] = useState({
    usuario_telegram: '@ciudadano_sandiego',
    tipo_codigo: CATALOGO_TIPOS_DENUNCIA[0].codigo,
    mensaje: '',
    sector: 'Av. Intercomunal San Diego',
    lat: 10.2580,
    lng: -67.9550,
    foto_url: ''
  });

  const handleFotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormMsg(prev => ({ ...prev, foto_url: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const cargarTickets = async () => {
    setSyncing(true);
    try {
      const { data } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_bot_telegram_tickets')
        .maybeSingle();
      if (Array.isArray(data?.valor) && data.valor.length > 0) {
        setTickets(data.valor);
      }
    } catch {}
    setSyncing(false);
  };

  useEffect(() => {
    cargarTickets();
    const interval = setInterval(cargarTickets, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleConsultarCuentaBot = async (e: React.FormEvent) => {
    e.preventDefault();
    setConsultandoCuenta(true);
    try {
      const res = await fetch(`/api/telegram-municipal?action=estadoCuenta&doc=${encodeURIComponent(docConsulta)}`).then(r => r.json());
      setResultadoCuenta(res?.estadoCuenta || null);
    } catch {}
    setConsultandoCuenta(false);
  };

  const handleConsultarTicketBot = async (e: React.FormEvent) => {
    e.preventDefault();
    setConsultandoTicket(true);
    try {
      const res = await fetch(`/api/telegram-municipal?action=consultarTicket&ticket=${encodeURIComponent(ticketConsulta)}`).then(r => r.json());
      setResultadoTicket(res || null);
    } catch {}
    setConsultandoTicket(false);
  };

  const handleCambiarEstatusTicket = async (id: string, nuevoEstatus: string) => {
    // Actualizar de inmediato en estado local para que se mueva al instante de bandeja
    setTickets(prev => prev.map(t => t.id === id ? { ...t, estatus: nuevoEstatus } : t));
    const res = await fetch('/api/telegram-municipal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'actualizarEstatusTicket',
        id,
        estatus: nuevoEstatus,
        respuesta_oficial: `Estatus actualizado a "${nuevoEstatus}" por la Dirección receptora.`
      })
    }).then(r => r.json());
    if (Array.isArray(res?.tickets)) {
      setTickets(res.tickets);
    }
  };

  const clasificarEstatusBandeja = (estatusRaw?: string): 'BUZON_ENTRADA' | 'EN_REVISION' | 'EN_SITIO' | 'CORREGIDAS' => {
    const e = (estatusRaw || '').toUpperCase();
    if (e.includes('CORREGID') || e.includes('ATENDID') || e.includes('RESUELT') || e.includes('CERRAD')) {
      return 'CORREGIDAS';
    }
    if (e.includes('CUADRILLA') || e.includes('PATRULLA') || e.includes('SITIO')) {
      return 'EN_SITIO';
    }
    if (e.includes('REVISI')) {
      return 'EN_REVISION';
    }
    return 'BUZON_ENTRADA';
  };

  const handleCrearDenunciaTipificada = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/telegram-municipal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'crearDenunciaTipificada',
        ...formMsg
      })
    }).then(r => r.json());
    if (Array.isArray(res?.tickets)) {
      setTickets(res.tickets);
    }
    setShowSimuladorDenuncia(false);
    setFormMsg({ ...formMsg, mensaje: '' });
  };

  const filtradosPorTipo = filtroTipo === 'TODOS'
    ? tickets
    : tickets.filter(t => t.tipo_codigo === filtroTipo || t.direccion_asignada?.includes(filtroTipo));

  const conteoPorBandeja = {
    BUZON_ENTRADA: filtradosPorTipo.filter(t => clasificarEstatusBandeja(t.estatus) === 'BUZON_ENTRADA').length,
    EN_REVISION: filtradosPorTipo.filter(t => clasificarEstatusBandeja(t.estatus) === 'EN_REVISION').length,
    EN_SITIO: filtradosPorTipo.filter(t => clasificarEstatusBandeja(t.estatus) === 'EN_SITIO').length,
    CORREGIDAS: filtradosPorTipo.filter(t => clasificarEstatusBandeja(t.estatus) === 'CORREGIDAS').length
  };

  // En la bandeja actual solo salen los que corresponden al estatus elegido (cuando cambias uno de opción, sale del buzón y pasa a su pestaña)
  const filtrados = filtradosPorTipo.filter(t => clasificarEstatusBandeja(t.estatus) === bandejaEstatus);

  // El mapa en tiempo real muestra las denuncias activas (o las de la bandeja seleccionada)
  const puntosMapa = filtrados.map(t => ({
    id: t.id,
    identidad: t.usuario_telegram,
    contribuyente: `[${t.direccion_asignada}] ${t.mensaje}`,
    tipo: t.tipo_mensaje,
    clasificacion: t.prioridad,
    solvente: t.prioridad !== 'CRÍTICA (Acción Inmediata)',
    color_hex: t.color_hex || '#2563eb',
    lat: Number(t.lat) || 10.258,
    lng: Number(t.lng) || -67.955,
    deuda_total: 0,
    facturas_pendientes: 0
  }));

  return (
    <div className="space-y-6">
      {/* CABECERA DEL BOT @Bsistemaprueba_bot */}
      <div className="bg-gradient-to-r from-sky-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-lime-400 text-slate-950 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                BOT CHEITO ACTIVO EN VIVO: @Bsistemaprueba_bot
              </span>
              <a
                href="https://t.me/Bsistemaprueba_bot"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-sky-300 underline hover:text-white"
              >
                Hablar con Cheito en Telegram →
              </a>
            </div>
            <h1 className="text-2xl font-black mt-2">
              Asistente Virtual &ldquo;Cheito&rdquo;: Identificación por Cédula/RIF, Saludo por Nombre en BD, Estado de Cuenta y Denuncias por Tipo
            </h1>
            <p className="text-sky-200 text-xs mt-1">
              Cuando un vecino le escribe a <b>Cheito (@Bsistemaprueba_bot)</b>, Cheito primero le solicita su <b>Cédula o RIF</b>, lo busca en la base de datos de Supabase, <b>lo saluda por su nombre registrado</b> y después le explica cómo consultar su Estado de Cuenta/Saldo a Favor, Cómo Pagar y cómo registrar Denuncias según su Tipo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowSimuladorCuenta(true)}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-md"
            >
              <CreditCard className="w-4 h-4" />
              1. Probar Cédula/RIF y Estado de Cuenta
            </button>
            <button
              onClick={() => {
                setTicketConsulta('');
                setResultadoTicket(null);
                setShowSimuladorTicket(true);
              }}
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-md"
            >
              <Search className="w-4 h-4" />
              2. Consultar N° de Ticket de Denuncia
            </button>
            <button
              onClick={() => setShowSimuladorDenuncia(true)}
              className="px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl font-black text-xs flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              3. Registrar Denuncia por Tipo
            </button>
            <button
              onClick={cargarTickets}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs flex items-center gap-1.5"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>
        </div>
      </div>

      {/* ESTRUCTURA VISUAL DEL FLUJO DEL BOT Y DÓNDE SE VE CADA TIPO DE DENUNCIA EN EL SISTEMA */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Estructura de Enrutamiento del Bot: ¿Qué hace cada opción y en qué módulo del sistema se ve cada Tipo de Denuncia?
          </h2>
          <p className="text-xs text-slate-500">
            Haz clic en cualquier categoría para filtrar las denuncias recibidas o haz clic en <b>&ldquo;Ir al Módulo Receptor&rdquo;</b> para abrir la pantalla donde esa dirección las gestiona.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {CATALOGO_TIPOS_DENUNCIA.map((cat) => {
            const count = tickets.filter(t => t.tipo_codigo === cat.codigo || t.direccion_asignada === cat.direccion_asignada).length;
            return (
              <div
                key={cat.codigo}
                onClick={() => setFiltroTipo(filtroTipo === cat.codigo ? 'TODOS' : cat.codigo)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  filtroTipo === cat.codigo ? 'ring-2 ring-indigo-500 bg-indigo-50/40 border-indigo-400' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="w-3.5 h-3.5 rounded-full border border-white shadow-xs" style={{ backgroundColor: cat.color_hex }} />
                    <span className="text-xs font-black bg-slate-100 text-slate-800 px-2 py-0.5 rounded-full">
                      {count} denuncia(s)
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-xs">{cat.titulo}</h3>
                  <p className="text-[11px] text-slate-500 mt-1">
                    <b>Se genera en:</b> {cat.modulo_nombre}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400">{cat.prioridad}</span>
                  <Link
                    href={cat.modulo_ruta}
                    onClick={e => e.stopPropagation()}
                    className="text-[11px] font-bold text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    Ir al Módulo <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MAPA DE DENUNCIAS CON COLOR SEGÚN SU TIPO Y DIRECCIÓN */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-sky-600" />
              Mapa en Tiempo Real de Denuncias Recibidas por @Bsistemaprueba_bot (Color según Dirección)
            </h2>
            <p className="text-xs text-slate-500">
              🔵 Azul = Policía Municipal · 🔴 Rojo = Bomberos · 🟢 Verde = Aseo/Ornato · 🟠 Naranja = Vialidad/Obras · 🟣 Morado = Desarrollo Social · 🟡 Ámbar = Control Urbano.
            </p>
          </div>
          {filtroTipo !== 'TODOS' && (
            <button
              onClick={() => setFiltroTipo('TODOS')}
              className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold"
            >
              Ver Todos los Tipos ({tickets.length})
            </button>
          )}
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 h-[340px]">
          <AseoMapaContribuyentes
            puntos={puntosMapa}
            focusedPoint={puntosMapa[0] || null}
            onSelectPunto={() => {}}
          />
        </div>
      </div>

      {/* BANDEJA CENTRAL DE DENUNCIAS SEPARADA POR ESTATUS (CUANDO CAMBIAS EL ESTATUS SE MUEVE A SU PESTAÑA) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                Bandeja de Denuncias Separadas según su Estatus ({filtrados.length})
              </h3>
              <p className="text-xs text-slate-500">
                Al cambiar el estatus de una denuncia en el selector de la derecha, se quita automáticamente del buzón actual y pasa a la pestaña de ese estatus.
              </p>
            </div>
          </div>

          {/* 4 Pestañas correspondientes a las 4 opciones del selector de estatus */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setBandejaEstatus('BUZON_ENTRADA')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center justify-between border transition-all ${
                bandejaEstatus === 'BUZON_ENTRADA'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>🟢 1. Buzón Nuevas (Enrutadas)</span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] ${bandejaEstatus === 'BUZON_ENTRADA' ? 'bg-white text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>
                {conteoPorBandeja.BUZON_ENTRADA}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBandejaEstatus('EN_REVISION')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center justify-between border transition-all ${
                bandejaEstatus === 'EN_REVISION'
                  ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>🟡 2. En Revisión por Dirección</span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] ${bandejaEstatus === 'EN_REVISION' ? 'bg-slate-950 text-amber-300' : 'bg-slate-100 text-slate-800'}`}>
                {conteoPorBandeja.EN_REVISION}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBandejaEstatus('EN_SITIO')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center justify-between border transition-all ${
                bandejaEstatus === 'EN_SITIO'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>🔵 3. Cuadrilla / Patrulla en Sitio</span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] ${bandejaEstatus === 'EN_SITIO' ? 'bg-white text-blue-800' : 'bg-slate-100 text-slate-800'}`}>
                {conteoPorBandeja.EN_SITIO}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBandejaEstatus('CORREGIDAS')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center justify-between border transition-all ${
                bandejaEstatus === 'CORREGIDAS'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>✅ 4. Corregidas / Atendidas</span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] ${bandejaEstatus === 'CORREGIDAS' ? 'bg-white text-teal-900' : 'bg-slate-100 text-slate-800'}`}>
                {conteoPorBandeja.CORREGIDAS}
              </span>
            </button>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {filtrados.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-xs">
              No hay denuncias en la bandeja seleccionada. Selecciona otra pestaña arriba para ver las denuncias en ese estatus.
            </div>
          ) : (
            filtrados.map((t) => (
            <div key={t.id} className="p-5 hover:bg-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: t.color_hex || '#2563eb' }} />
                  <span className="text-xs font-mono font-bold bg-sky-50 text-sky-800 px-2.5 py-0.5 rounded border border-sky-200">
                    {t.id} · {t.usuario_telegram}
                  </span>
                  <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                    {t.tipo_mensaje}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    (t.prioridad || '').includes('CRÍTICA') ? 'bg-red-600 text-white' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {t.prioridad}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900">{t.mensaje}</p>
                {t.foto_url && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => setFotoAmpliadaTicket(t)}
                      className="group relative inline-block rounded-xl overflow-hidden border-2 border-sky-300 shadow-xs hover:border-sky-500 transition-all"
                      title="Haz clic para abrir y ampliar la fotografía"
                    >
                      <img
                        src={t.foto_url}
                        alt="Evidencia fotográfica de denuncia"
                        className="h-24 w-auto object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        🔍 Ampliar Foto
                      </span>
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span><b>Dirección Asignada:</b> {t.direccion_asignada}</span>
                  <span><b>Ubicación / Sector:</b> {t.sector || 'Municipio San Diego'}</span>
                  <span><b>GPS:</b> {t.lat}, {t.lng}</span>
                  <span><b>Fecha:</b> {t.fecha_hora}</span>
                  {t.foto_url && (
                    <button
                      type="button"
                      onClick={() => setFotoAmpliadaTicket(t)}
                      className="text-sky-700 hover:text-sky-900 font-bold underline cursor-pointer"
                    >
                      📸 Ver Foto Adjunta en Grande
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={
                    clasificarEstatusBandeja(t.estatus) === 'CORREGIDAS'
                      ? 'Corregido / Atendido'
                      : clasificarEstatusBandeja(t.estatus) === 'EN_SITIO'
                      ? 'Cuadrilla / Patrulla en el Sitio'
                      : clasificarEstatusBandeja(t.estatus) === 'EN_REVISION'
                      ? 'En Revisión Operativa por Dirección'
                      : 'Enrutado por Cheito en Tiempo Real'
                  }
                  onChange={(e) => handleCambiarEstatusTicket(t.id, e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 bg-white cursor-pointer"
                >
                  <option value="Enrutado por Cheito en Tiempo Real">🟢 Enrutado en Tiempo Real</option>
                  <option value="En Revisión Operativa por Dirección">🟡 En Revisión por Dirección</option>
                  <option value="Cuadrilla / Patrulla en el Sitio">🔵 Cuadrilla / Patrulla en el Sitio</option>
                  <option value="Corregido / Atendido">✅ Corregido / Atendido</option>
                </select>
                <Link
                  href={t.modulo_ruta || '/admin/administracion'}
                  className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  Ver en {t.direccion_asignada} <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))
          )}
        </div>
      </div>

      {/* MODAL VISOR DE FOTO AMPLIADA AL HACER CLIC EN LA FOTO DE LA DENUNCIA */}
      {fotoAmpliadaTicket && (
        <div
          className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4"
          onClick={() => setFotoAmpliadaTicket(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  📸 Evidencia Fotográfica — Ticket <span className="font-mono text-indigo-700">{fotoAmpliadaTicket.id}</span>
                </h3>
                <p className="text-xs text-slate-500">
                  {fotoAmpliadaTicket.tipo_mensaje} · {fotoAmpliadaTicket.sector || 'Municipio San Diego'} (GPS: {fotoAmpliadaTicket.lat}, {fotoAmpliadaTicket.lng})
                </p>
              </div>
              <button
                onClick={() => setFotoAmpliadaTicket(null)}
                className="p-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-900 flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={fotoAmpliadaTicket.foto_url}
                alt="Evidencia fotográfica ampliada"
                className="max-h-[68vh] w-auto object-contain rounded-lg"
              />
            </div>
            <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-800">{fotoAmpliadaTicket.mensaje}</p>
                <p className="text-slate-500">Reportado por: {fotoAmpliadaTicket.usuario_telegram} · Fecha: {fotoAmpliadaTicket.fecha_hora}</p>
              </div>
              <button
                onClick={() => setFotoAmpliadaTicket(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl"
              >
                Cerrar Foto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: PROBAR CONSULTA DE ESTADO DE CUENTA, DEUDA Y SALDO A FAVOR DEL BOT */}
      {showSimuladorCuenta && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Consulta de Estado de Cuenta y Saldo a Favor en el Bot</h3>
              <button onClick={() => setShowSimuladorCuenta(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <p className="text-xs text-slate-500">
                Cuando el contribuyente escribe su Cédula o RIF en <b>@Bsistemaprueba_bot</b>, el bot consulta Supabase y le devuelve su Deuda Total, su Saldo a Favor, el Neto a Pagar y cómo reportar el pago:
              </p>
              <form onSubmit={handleConsultarCuentaBot} className="flex gap-2">
                <input
                  required
                  type="text"
                  value={docConsulta}
                  onChange={e => setDocConsulta(e.target.value)}
                  placeholder="Ej. V-12345678 o J-299141879"
                  className="flex-1 border border-slate-300 rounded-xl px-3 py-2 font-bold"
                />
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl">
                  {consultandoCuenta ? 'Consultando...' : 'Consultar'}
                </button>
              </form>

              {resultadoCuenta && (
                <div className="bg-slate-900 text-white p-4 rounded-xl text-xs space-y-2 font-mono">
                  {!resultadoCuenta.encontrado ? (
                    <p className="text-amber-300">No se encontró contribuyente con documento {resultadoCuenta.identidadBuscada}</p>
                  ) : (
                    <>
                      <p className="text-lime-400 font-bold">📄 ESTADO DE CUENTA — ALCALDÍA DE SAN DIEGO</p>
                      <p>👤 Contribuyente: {resultadoCuenta.contribuyente}</p>
                      <p>🆔 Documento: {resultadoCuenta.identidad} | Código: {resultadoCuenta.codigo}</p>
                      <p className="text-rose-400 font-bold">🔴 Deuda Total Pendiente: Bs. {Number(resultadoCuenta.deudaTotalBs).toLocaleString('es-VE', { minimumFractionDigits: 2 })}</p>
                      <p className="text-emerald-400 font-bold">🟢 Saldo a Favor Disponible: Bs. {Number(resultadoCuenta.saldoFavorBs).toLocaleString('es-VE', { minimumFractionDigits: 2 })}</p>
                      <p className="text-sky-300 font-bold border-t border-slate-700 pt-1">
                        💳 NETO A PAGAR: Bs. {Number(resultadoCuenta.netoPagarBs).toLocaleString('es-VE', { minimumFractionDigits: 2 })}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1B: PROBAR CONSULTA DE ESTATUS POR NÚMERO DE TICKET DE DENUNCIA EN CHEITO */}
      {showSimuladorTicket && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">🎫 Consultar Estatus por N° de Ticket en Cheito</h3>
              <button onClick={() => setShowSimuladorTicket(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <p className="text-xs text-slate-500">
                Cuando el ciudadano toca <b>&ldquo;🎫 4. Consultar Estatus de Ticket de Denuncia&rdquo;</b> en <b>Cheito (@Bsistemaprueba_bot)</b>, el bot le solicita su número de ticket y le muestra en tiempo real cómo va su denuncia:
              </p>
              <form onSubmit={handleConsultarTicketBot} className="flex gap-2">
                <input
                  required
                  type="text"
                  value={ticketConsulta}
                  onChange={e => setTicketConsulta(e.target.value)}
                  placeholder="Ingrese su N° de Ticket confidencial (Ej. TG-201)"
                  className="flex-1 border border-slate-300 rounded-xl px-3 py-2 font-bold"
                />
                <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl">
                  {consultandoTicket ? 'Buscando...' : 'Consultar Ticket'}
                </button>
              </form>

              {resultadoTicket && (
                <div className="bg-slate-900 text-white p-4 rounded-xl text-xs space-y-2 font-mono">
                  {!resultadoTicket.encontrado || !resultadoTicket.ticket ? (
                    <p className="text-amber-300">⚠️ Cheito: No se encontró ninguna denuncia con ese número de ticket.</p>
                  ) : (
                    <>
                      <p className="text-lime-400 font-bold">🎫 ESTATUS DE TU DENUNCIA — CONSULTA CON CHEITO</p>
                      <p>🔢 Número de Ticket: <b>{resultadoTicket.ticket.id}</b></p>
                      <p className="text-emerald-400 font-bold">📊 Estatus Actual: {(resultadoTicket.ticket.estatus || 'Enrutado por Cheito').toUpperCase()}</p>
                      <p>📂 Tipo: {resultadoTicket.ticket.tipo_mensaje}</p>
                      <p>🏢 Dirección Responsable: {resultadoTicket.ticket.direccion_asignada}</p>
                      <p>🚨 Prioridad: {resultadoTicket.ticket.prioridad}</p>
                      <p>📝 Detalle: &ldquo;{resultadoTicket.ticket.mensaje}&rdquo;</p>
                      <p className="text-sky-300 border-t border-slate-700 pt-1">
                        🏛️ Avance: {resultadoTicket.ticket.respuesta_oficial || `Asignado a la mesa operativa de ${resultadoTicket.ticket.direccion_asignada}.`}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTRAR DENUNCIA ELIGIENDO EL TIPO DE DENUNCIA */}
      {showSimuladorDenuncia && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Registrar Denuncia por Tipo y Dirección</h3>
              <button onClick={() => setShowSimuladorDenuncia(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCrearDenunciaTipificada} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">1. Seleccione el Tipo de Denuncia</label>
                <select
                  value={formMsg.tipo_codigo}
                  onChange={e => setFormMsg({ ...formMsg, tipo_codigo: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 font-semibold"
                >
                  {CATALOGO_TIPOS_DENUNCIA.map(c => (
                    <option key={c.codigo} value={c.codigo}>{c.titulo}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">2. Usuario Ciudadano</label>
                <input
                  required
                  type="text"
                  value={formMsg.usuario_telegram}
                  onChange={e => setFormMsg({ ...formMsg, usuario_telegram: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">3. Descripción de la Denuncia</label>
                <textarea
                  required
                  rows={3}
                  value={formMsg.mensaje}
                  onChange={e => setFormMsg({ ...formMsg, mensaje: e.target.value })}
                  placeholder="Escriba los detalles de la denuncia..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">4. Sector / Comunidad</label>
                <input
                  required
                  type="text"
                  value={formMsg.sector}
                  onChange={e => setFormMsg({ ...formMsg, sector: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">5. Adjuntar Foto de la Denuncia (Opcional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFotoUpload}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                {formMsg.foto_url && (
                  <img src={formMsg.foto_url} alt="Vista previa" className="mt-2 h-24 rounded-lg border border-slate-300 object-cover" />
                )}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowSimuladorDenuncia(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg">
                  Enviar Denuncia al Módulo Correspondiente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
