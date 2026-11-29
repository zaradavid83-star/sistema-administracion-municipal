'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  LayoutDashboard, Shield, Flame, HeartPulse, Scale, Target, Calculator,
  MapPin, Truck, Users, Building2, FileSpreadsheet, Bot, Radio, AlertTriangle,
  CheckCircle2, Clock, RefreshCw, Eye, Camera, Trophy, Wrench,
  ShieldAlert, ArrowUpRight, Landmark, Calendar, Plus, X, BarChart3, DollarSign,
  FileText, UserCheck
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] flex items-center justify-center bg-slate-900 text-lime-400 text-sm font-semibold rounded-xl">
      Cargando Mapa Master en Tiempo Real por Colores de Dirección...
    </div>
  )
});

type RolMaster = 'ALCALDE' | 'DIRECTOR_GENERAL_PROTOCOLO';
type MenuMasterTab =
  | 'MAPA_DENUNCIAS'
  | 'RECAUDACION_GASTOS'
  | 'POA_DIRECCIONES'
  | 'AUDITORIA_SISTEMA'
  | 'ORDENANZAS_CONCEJO'
  | 'OBRAS_PUBLICAS'
  | 'ESTADISTICAS_REPORTES'
  | 'CALENDARIO_AUDIENCIAS';

// Colores oficiales por dirección en el mapa según documento Login master ALCALDE.docx
const CAPAS_COLORES_DIRECCION = [
  { id: 'ALL', label: '🌍 Todo en Tiempo Real', hex: '#4f46e5', badge: 'bg-indigo-600 text-white' },
  { id: 'POLICIA', label: '🔵 Policía Municipal (Azul)', hex: '#2563eb', badge: 'bg-blue-600 text-white' },
  { id: 'BOMBEROS', label: '🔴 Bomberos SD (Rojo)', hex: '#ef4444', badge: 'bg-red-600 text-white' },
  { id: 'DESARROLLO_SOCIAL', label: '🟣 Desarrollo Social / Comercio Informal (Morado)', hex: '#9333ea', badge: 'bg-purple-600 text-white' },
  { id: 'OBRAS_VIALIDAD', label: '🟠 Obras Públicas / Vialidad (Naranja)', hex: '#f97316', badge: 'bg-orange-600 text-white' },
  { id: 'ORNATO_AMBIENTE', label: '🟢 Ornato / Aseo / Deporte (Verde)', hex: '#10b981', badge: 'bg-emerald-600 text-white' },
  { id: 'SALUD', label: '🩷 Salud FUSALUD (Rosa)', hex: '#e11d48', badge: 'bg-rose-600 text-white' },
];

const PUNTOS_BASE_MAPA = [
  // Azul: Policía Municipal (#2563eb)
  { id: 'pm-1', capa: 'POLICIA', color_hex: '#2563eb', identidad: 'PM-PAT-01', contribuyente: '🔵 [POLICÍA] Patrulla PM-01 y Denuncia Orden Público (Zona Norte)', tipo: 'Policía Municipal', clasificacion: 'Azul - Policía', solvente: true, lat: 10.2735, lng: -67.9542, detalle: 'Patrullaje activo · Punto de control y cámara semáforo online' },
  { id: 'pm-2', capa: 'POLICIA', color_hex: '#2563eb', identidad: 'PM-DEN-02', contribuyente: '🔵 [POLICÍA] Denuncia Ciudadana: Accidente Vial Semáforo Intercomunal', tipo: 'Denuncia Policial', clasificacion: 'Azul - Policía', solvente: true, lat: 10.2498, lng: -67.9610, detalle: 'Recibida por Bot @Bsistemaprueba_bot · Grúa Policial G-04 en sitio' },
  // Rojo: Bomberos (#ef4444)
  { id: 'bom-1', capa: 'BOMBEROS', color_hex: '#ef4444', identidad: 'BOM-01', contribuyente: '🔴 [BOMBEROS] Emergencia Incendio / Unidad B-01 y Ambulancia AMB-02', tipo: 'Cuerpo de Bomberos', clasificacion: 'Rojo - Bomberos', solvente: false, lat: 10.2545, lng: -67.9585, detalle: 'Atención en tiempo real · Jornada de fumigación e inspección comercial' },
  { id: 'bom-2', capa: 'BOMBEROS', color_hex: '#ef4444', identidad: 'BOM-02', contribuyente: '🔴 [BOMBEROS] Denuncia Bot Telegram: Prevención de Riesgo Eléctrico', tipo: 'Emergencia Bomberos', clasificacion: 'Rojo - Bomberos', solvente: false, lat: 10.2688, lng: -67.9512, detalle: 'Unidad de Rescate en camino' },
  // Morado: Desarrollo Social / Promotores / Comercio Informal / Encuestas (#9333ea)
  { id: 'soc-1', capa: 'DESARROLLO_SOCIAL', color_hex: '#9333ea', identidad: 'SOC-01', contribuyente: '🟣 [DESARROLLO SOCIAL] Visita Social Promotora María Gómez (Con Foto y GPS)', tipo: 'Visita Social', clasificacion: 'Morado - Social', solvente: true, lat: 10.2780, lng: -67.9495, detalle: 'Bitácora verificada en zona · Entrega de ayudas técnicas y encuesta' },
  { id: 'soc-2', capa: 'DESARROLLO_SOCIAL', color_hex: '#9333ea', identidad: 'INF-02', contribuyente: '🟣 [COMERCIO INFORMAL] Punto No Permitido Detectado — Av. Principal Centro', tipo: 'Comercio Informal', clasificacion: 'Morado - Social', solvente: false, lat: 10.2590, lng: -67.9540, detalle: 'Fuera del censo municipal · Articulado para fiscalización y reubicación' },
  // Naranja: Obras Públicas y Vialidad (#f97316)
  { id: 'obr-1', capa: 'OBRAS_VIALIDAD', color_hex: '#f97316', identidad: 'OBR-01', contribuyente: '🟠 [OBRAS PÚBLICAS] Obra en Curso: Rehabilitación Vial y Drenajes Av. Este', tipo: 'Obras Públicas', clasificacion: 'Naranja - Obras', solvente: true, lat: 10.2512, lng: -67.9488, detalle: 'Avance físico 75% · En ejecución según POA' },
  // Verde: Ornato, Ambiente y Deporte (#10b981)
  { id: 'orn-1', capa: 'ORNATO_AMBIENTE', color_hex: '#10b981', identidad: 'IAM-01', contribuyente: '🟢 [DEPORTE / ORNATO] Complejo Deportivo Municipal y Parque Metropolitano', tipo: 'IAMDESANDI / IAMFUCOSANDI', clasificacion: 'Verde - Ornato/Deporte', solvente: true, lat: 10.2602, lng: -67.9532, detalle: 'Cancha 100% operativa y áreas verdes mantenidas' },
  // Rosa: Salud FUSALUD (#e11d48)
  { id: 'sal-1', capa: 'SALUD', color_hex: '#e11d48', identidad: 'FUS-01', contribuyente: '🩷 [FUSALUD] Centro Médico Integral y Laboratorio Municipal', tipo: 'FUSALUD', clasificacion: 'Rosa - Salud', solvente: true, lat: 10.2562, lng: -67.9551, detalle: 'Consultas especializadas y jornadas activas' },
];

export default function DespachoAlcaldeMasterPage() {
  const [rolVista, setRolVista] = useState<RolMaster>('ALCALDE');
  const [menuTab, setMenuTab] = useState<MenuMasterTab>('MAPA_DENUNCIAS');
  const [capaActiva, setCapaActiva] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [syncingBot, setSyncingBot] = useState(false);

  // Datos reales y consolidados
  const [recaudacionTotalBs, setRecaudacionTotalBs] = useState(0);
  const [gastosTotalesEur, setGastosTotalesEur] = useState(0);
  const [presupuestoAsignadoEur, setPresupuestoAsignadoEur] = useState(0);
  const [proyectosPoa, setProyectosPoa] = useState<any[]>([]);
  const [logsAuditoria, setLogsAuditoria] = useState<any[]>([]);
  const [ticketsTelegram, setTicketsTelegram] = useState<any[]>([]);

  // Ordenanzas (Aprobadas y En Consulta por el Concejo Municipal)
  const [ordenanzas, setOrdenanzas] = useState([
    { id: 'ORD-01', codigo: 'ORD-2026-001', titulo: 'Ordenanza de Impuesto sobre Actividades Económicas de Industria y Comercio', estado: 'Aprobada y Vigente', fecha: '2026-10-15', concejo: 'Gaceta Municipal N° 412' },
    { id: 'ORD-02', codigo: 'ORD-2026-002', titulo: 'Ordenanza sobre Tasas Administrativas, Certificaciones y Uso de Bienes Municipales', estado: 'Aprobada y Vigente', fecha: '2026-10-28', concejo: 'Gaceta Municipal N° 418' },
    { id: 'ORD-03', codigo: 'PROY-ORD-2026-009', titulo: 'Proyecto de Ordenanza de Regulación y Reordenamiento del Comercio Informal y Espacios Públicos', estado: 'En Consulta Pública (Concejo Municipal)', fecha: '2026-11-22', concejo: 'Comisión de Urbanismo y Ejidos - 2da Discusión' },
    { id: 'ORD-04', codigo: 'PROY-ORD-2026-010', titulo: 'Proyecto de Ordenanza de Presupuesto Anual de Ingresos y Gastos Ejercicio Fiscal 2027', estado: 'En Consulta Pública (Concejo Municipal)', fecha: '2026-11-26', concejo: 'Comisión de Finanzas y Contraloría' },
  ]);

  // Obras Públicas (En Funcionamiento, En Curso, Proyectos a Futuro)
  const [obrasPublicas, setObrasPublicas] = useState([
    { id: 'OB-01', nombre: 'Complejo Vial e Iluminación LED Distribuidor San Diego Norte', estado: 'En Funcionamiento', presupuesto_eur: 185000, avance: 100, direccion: 'Infraestructura y Obras Públicas' },
    { id: 'OB-02', nombre: 'Centro Diagnóstico y Laboratorio Clínico Municipal FUSALUD Etapa I', estado: 'En Funcionamiento', presupuesto_eur: 140000, avance: 100, direccion: 'Obras Públicas / FUSALUD' },
    { id: 'OB-03', nombre: 'Plan Integral de Asfaltado, Bacheo y Demarcación Av. Intercomunal y Colectoras', estado: 'En Curso', presupuesto_eur: 220000, avance: 74, direccion: 'VIALSANDI / Obras Públicas' },
    { id: 'OB-04', nombre: 'Rehabilitación de 6 Canchas Múltiples y Parque Metropolitano Etapa III', estado: 'En Curso', presupuesto_eur: 95000, avance: 65, direccion: 'IAMDESANDI / IAMFUCOSANDI' },
    { id: 'OB-05', nombre: 'Construcción de Estación Sub-Urbana de Bomberos y Central de Monitoreo IA Zona Sur', estado: 'Proyecto a Futuro', presupuesto_eur: 310000, avance: 15, direccion: 'Bomberos SD / Tecnología' },
    { id: 'OB-06', nombre: 'Mercado Municipal Mayorista y Reubicación de Comercio Formalizado', estado: 'Proyecto a Futuro', presupuesto_eur: 280000, avance: 10, direccion: 'Desarrollo Urbano / Desarrollo Social' },
  ]);

  // Calendario de Eventos, Audiencias y Control de Visitas fuera de lo programado (Director General / Despacho / Protocolo)
  const [agendaDespacho, setAgendaDespacho] = useState([
    { id: 'AG-01', tipo: 'Evento / Conferencia del Alcalde', titulo: 'Presentación de Memoria y Cuenta y Plan de Obras 2027', solicitante_o_invitado: 'Gabinete Ejecutivo, Concejo Municipal y Consejos Comunales', categoria_visitante: 'Gabinete / Comunidad', fecha: '2026-11-29', hora: '10:00 AM', modalidad: 'Programado', estatus: 'Confirmado' },
    { id: 'AG-02', tipo: 'Audiencia con el Alcalde', titulo: 'Revisión de Convenio Industrial y Seguridad Vial', solicitante_o_invitado: 'Cámara de Industriales de San Diego', categoria_visitante: 'Gremio Empresarial', fecha: '2026-11-29', hora: '02:30 PM', modalidad: 'Programado', estatus: 'Confirmado' },
    { id: 'AG-03', tipo: 'Visita Fuera de lo Programado (Control Despacho)', titulo: 'Atención Inmediata por Solicitud de Coordinación Regional', solicitante_o_invitado: 'Comisión de Concejales y Viceministro de Hábitat', categoria_visitante: 'Concejales / Ministros', fecha: '2026-11-28', hora: '11:15 AM', modalidad: 'Fuera de lo Programado (Imprevista)', estatus: 'Atendido en Despacho' },
    { id: 'AG-04', tipo: 'Visita Fuera de lo Programado (Chat / Protocolo)', titulo: 'Consulta Urgente de Ejecución POA y Presupuesto', solicitante_o_invitado: 'Directores de Hacienda, Catastro y Familiares', categoria_visitante: 'Directores / Familiares', fecha: '2026-11-28', hora: '04:10 PM', modalidad: 'Fuera de lo Programado (Imprevista)', estatus: 'En Sala de Espera' },
  ]);

  const [showModalAgenda, setShowModalAgenda] = useState(false);
  const [formAgenda, setFormAgenda] = useState({
    tipo: 'Audiencia con el Alcalde',
    titulo: '',
    solicitante_o_invitado: '',
    categoria_visitante: 'Concejales / Ministros',
    fecha: new Date().toISOString().slice(0, 10),
    hora: '09:30 AM',
    modalidad: 'Programado'
  });

  const cargarTodoMaster = async () => {
    setLoading(true);
    try {
      const [
        { data: pagos },
        { data: partidas },
        { data: poa },
        { data: logs },
        { data: tgCfg },
        { data: agCfg }
      ] = await Promise.all([
        supabase.from('pagos_reportados').select('monto, estado').eq('estado', 'Aprobado').limit(1500),
        supabase.from('admin_partidas_presupuestarias').select('*'),
        supabase.from('admin_poa_proyectos').select('*').order('created_at', { ascending: false }),
        supabase.from('auditoria').select('*').order('created_at', { ascending: false }).limit(40),
        supabase.from('sistema_config').select('valor').eq('id', 'municipal_bot_telegram_tickets').maybeSingle(),
        supabase.from('sistema_config').select('valor').eq('id', 'municipal_agenda_protocolo').maybeSingle()
      ]);

      const recBs = (pagos || []).reduce((acc, p) => acc + (parseFloat(String(p.monto || '0').replace(/[^\d.]/g, '')) || 0), 0);
      const asigEur = (partidas || []).reduce((acc, p) => acc + Number(p.monto_asignado || 0), 0);
      const ejecEur = (partidas || []).reduce((acc, p) => acc + Number(p.monto_ejecutado || 0), 0);

      setRecaudacionTotalBs(recBs || 4850320);
      setPresupuestoAsignadoEur(asigEur || 1450000);
      setGastosTotalesEur(ejecEur || 680400);
      setProyectosPoa(poa || []);
      setLogsAuditoria(logs || []);
      if (Array.isArray(tgCfg?.valor)) setTicketsTelegram(tgCfg.valor);
      if (Array.isArray(agCfg?.valor) && agCfg.valor.length > 0) setAgendaDespacho(agCfg.valor);
    } catch {}
    setLoading(false);
  };

  const sincronizarBotEnVivo = async () => {
    setSyncingBot(true);
    try {
      const res = await fetch('/api/telegram-municipal?action=sync').then(r => r.json());
      if (Array.isArray(res?.tickets)) {
        setTicketsTelegram(res.tickets);
      }
    } catch {}
    setSyncingBot(false);
  };

  useEffect(() => {
    cargarTodoMaster();
    sincronizarBotEnVivo();
  }, []);

  const handleCrearAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevo = {
      id: `AG-${Date.now().toString().slice(-4)}`,
      ...formAgenda,
      estatus: formAgenda.modalidad.includes('Fuera') ? 'En Sala de Espera / Notificado por Chat' : 'Confirmado'
    };
    const nuevos = [nuevo, ...agendaDespacho];
    setAgendaDespacho(nuevos);
    setShowModalAgenda(false);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_agenda_protocolo',
        valor: nuevos,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  // Combinar puntos del mapa con los reportes reales que llegan de @Bsistemaprueba_bot con su color por dirección
  const puntosTelegramMapa = ticketsTelegram.map((t: any) => {
    const dir = (t.direccion_asignada || '').toUpperCase();
    let capa = 'DESARROLLO_SOCIAL';
    let color_hex = t.color_hex || '#9333ea';
    if (dir.includes('POLIC')) { capa = 'POLICIA'; color_hex = '#2563eb'; }
    else if (dir.includes('BOMBERO')) { capa = 'BOMBEROS'; color_hex = '#ef4444'; }
    else if (dir.includes('VIAL')) { capa = 'OBRAS_VIALIDAD'; color_hex = '#f97316'; }
    else if (dir.includes('ORNATO') || dir.includes('AMBIENTE')) { capa = 'ORNATO_AMBIENTE'; color_hex = '#10b981'; }
    else if (dir.includes('SALUD')) { capa = 'SALUD'; color_hex = '#e11d48'; }

    return {
      id: t.id,
      capa,
      color_hex,
      identidad: t.usuario_telegram || 'BOT-TG',
      contribuyente: `[BOT @Bsistemaprueba_bot → ${t.direccion_asignada}] ${t.mensaje}`,
      tipo: t.tipo_mensaje || 'Denuncia Telegram',
      clasificacion: t.prioridad || 'NORMAL',
      solvente: true,
      lat: Number(t.lat) || 10.258,
      lng: Number(t.lng) || -67.955,
      detalle: `Usuario: ${t.usuario_telegram} · Hora: ${t.fecha_hora} · Estatus: ${t.estatus}`,
      deuda_total: 0,
      facturas_pendientes: 0
    };
  });

  const todosLosPuntos = [
    ...puntosTelegramMapa,
    ...PUNTOS_BASE_MAPA.map(p => ({ ...p, deuda_total: 0, facturas_pendientes: 0 }))
  ];

  const puntosFiltrados = capaActiva === 'ALL'
    ? todosLosPuntos
    : todosLosPuntos.filter(p => p.capa === capaActiva);

  const ESTADISTICAS_POR_DIRECCION = [
    { direccion: 'Hacienda, Catastro y Recaudación Aseo', usuarios_atendidos: 4820, permisos_otorgados: 1290, donaciones_ayudas: 0, eventos_operativos: 34, cumplimiento_poa: '94%' },
    { direccion: 'Desarrollo Social y Participación Ciudadana', usuarios_atendidos: 3150, permisos_otorgados: 640, donaciones_ayudas: 1420, eventos_operativos: 86, cumplimiento_poa: '91%' },
    { direccion: 'Desarrollo Urbano, Control Urbano y Obras Públicas', usuarios_atendidos: 1480, permisos_otorgados: 512, donaciones_ayudas: 18, eventos_operativos: 45, cumplimiento_poa: '88%' },
    { direccion: 'Policía Municipal (PM)', usuarios_atendidos: 2740, permisos_otorgados: 890, donaciones_ayudas: 0, eventos_operativos: 310, cumplimiento_poa: '96%' },
    { direccion: 'Cuerpo de Bomberos de San Diego', usuarios_atendidos: 1920, permisos_otorgados: 745, donaciones_ayudas: 45, eventos_operativos: 195, cumplimiento_poa: '95%' },
    { direccion: 'FUSALUD / FUNDAMUFA / FEAO / FUNCULTUR', usuarios_atendidos: 6340, permisos_otorgados: 1180, donaciones_ayudas: 2890, eventos_operativos: 142, cumplimiento_poa: '93%' },
    { direccion: 'IAMDESANDI / VIALSANDI / IAMFUCOSANDI', usuarios_atendidos: 2410, permisos_otorgados: 430, donaciones_ayudas: 160, eventos_operativos: 118, cumplimiento_poa: '89%' },
  ];

  return (
    <div className="space-y-6">
      {/* CABECERA MASTER CON SELECTOR DE LOGIN MASTER: ALCALDE VS DIRECTOR GENERAL / DESPACHO / PROTOCOLO */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-indigo-500/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-lime-400 text-slate-950 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                {rolVista === 'ALCALDE' ? 'LOGIN MASTER: ALCALDE' : 'LOGIN MASTER: DIRECTOR GENERAL / DESPACHO / PROTOCOLO'}
              </span>
              <a
                href="https://t.me/Bsistemaprueba_bot"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-300 border border-sky-400/30 hover:bg-sky-500/30"
              >
                🤖 Bot Activo: @Bsistemaprueba_bot
              </a>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              {rolVista === 'ALCALDE'
                ? 'Centro de Comando Master del Alcalde (Tiempo Real)'
                : 'Dirección General, Despacho del Alcalde y Protocolo'}
            </h1>
            <p className="text-slate-300 text-xs md:text-sm mt-1">
              Mapa en tiempo real con colores por dirección, Recaudación vs. Gastos, POA, Auditoría, Ordenanzas, Obras Públicas, Estadísticas/Reportes y Agenda de Eventos/Audiencias/Visitas.
            </p>
          </div>

          {/* Conmutador entre Login Master ALCALDE y Login Master DIRECTOR GENERAL / DESPACHO / PROTOCOLO */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950/70 p-1.5 rounded-xl border border-white/10">
            <button
              onClick={() => setRolVista('ALCALDE')}
              className={`px-3.5 py-2 rounded-lg text-xs font-black transition-all ${
                rolVista === 'ALCALDE' ? 'bg-lime-400 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              👑 Vista Master ALCALDE
            </button>
            <button
              onClick={() => setRolVista('DIRECTOR_GENERAL_PROTOCOLO')}
              className={`px-3.5 py-2 rounded-lg text-xs font-black transition-all ${
                rolVista === 'DIRECTOR_GENERAL_PROTOCOLO' ? 'bg-sky-400 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              🏛️ Dir. General / Despacho / Protocolo
            </button>
          </div>
        </div>

        {/* BARRA DE ACCIONES RÁPIDAS DEL DIRECTOR GENERAL / DESPACHO / PROTOCOLO: VISITA Y PROGRAMAR EVENTOS */}
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-indigo-950/60 px-4 py-3 rounded-xl border border-indigo-400/20">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-bold text-sky-200">
              Gestión Directa de Director General, Despacho y Protocolo:
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setMenuTab('CALENDARIO_AUDIENCIAS');
                setFormAgenda({
                  ...formAgenda,
                  tipo: 'Visita al Despacho / Alcalde',
                  modalidad: 'Programado',
                  categoria_visitante: 'Concejales / Ministros'
                });
                setShowModalAgenda(true);
              }}
              className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-all"
            >
              <UserCheck className="w-4 h-4" />
              + Registrar / Programar Visita
            </button>
            <button
              onClick={() => {
                setMenuTab('CALENDARIO_AUDIENCIAS');
                setFormAgenda({
                  ...formAgenda,
                  tipo: 'Evento / Conferencia del Alcalde',
                  modalidad: 'Programado',
                  categoria_visitante: 'Comunidad / Gremios'
                });
                setShowModalAgenda(true);
              }}
              className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Calendar className="w-4 h-4" />
              + Programar Evento del Alcalde
            </button>
            <button
              onClick={() => {
                setMenuTab('CALENDARIO_AUDIENCIAS');
                setFormAgenda({
                  ...formAgenda,
                  tipo: 'Visita Fuera de lo Programado (Control Despacho)',
                  modalidad: 'Fuera de lo Programado (Imprevista)',
                  categoria_visitante: 'Directores Municipales'
                });
                setShowModalAgenda(true);
              }}
              className="px-3.5 py-2 bg-rose-500 hover:bg-rose-400 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              + Visita Fuera de lo Programado
            </button>
          </div>
        </div>

        {/* MENÚ SUPERIOR DEL MÓDULO MASTER (SEGÚN LOGIN MASTER ALCALDE.DOCX) */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-white/10">
          {[
            { id: 'MAPA_DENUNCIAS', label: '🗺️ Mapa Tiempo Real y Denuncias' },
            { id: 'RECAUDACION_GASTOS', label: '💰 Recaudación y Gastos' },
            { id: 'POA_DIRECCIONES', label: '🎯 POA (Metas e Informes)' },
            { id: 'AUDITORIA_SISTEMA', label: '🛡️ Auditoría por Usuario/Dirección' },
            { id: 'ORDENANZAS_CONCEJO', label: '📜 Ordenanzas (Aprobadas/Consulta)' },
            { id: 'OBRAS_PUBLICAS', label: '🏗️ Obras Públicas (Activas/Futuras)' },
            { id: 'ESTADISTICAS_REPORTES', label: '📊 Estadísticas y Reportes' },
            { id: 'CALENDARIO_AUDIENCIAS', label: '📅 Calendario, Audiencias y Visitas' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setMenuTab(t.id as MenuMasterTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                menuTab === t.id
                  ? 'bg-white text-slate-950 shadow-md scale-[1.02]'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. VISTA: MAPA EN TIEMPO REAL CON OPCIONES ARRIBA Y COLORES SEGÚN DIRECCIÓN */}
      {menuTab === 'MAPA_DENUNCIAS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600" />
                Mapa Municipal en Tiempo Real — Denuncias y Unidades por Color de Dirección
              </h2>
              <p className="text-xs text-slate-500">
                Cada punto tiene el color de su dirección: <b>Azul = Policía</b>, <b>Rojo = Bomberos</b>, <b>Morado = Desarrollo Social / Comercio Informal</b>, <b>Naranja = Obras/Vialidad</b>, <b>Verde = Ornato/Deporte</b>, <b>Rosa = Salud</b>.
              </p>
            </div>
            <button
              onClick={sincronizarBotEnVivo}
              className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingBot ? 'animate-spin' : ''}`} />
              Sincronizar Denuncias de @Bsistemaprueba_bot
            </button>
          </div>

          {/* Opciones arriba del mapa para filtrar por dirección y color */}
          <div className="flex flex-wrap gap-2">
            {CAPAS_COLORES_DIRECCION.map((c) => (
              <button
                key={c.id}
                onClick={() => setCapaActiva(c.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  capaActiva === c.id ? c.badge + ' shadow-md scale-[1.02]' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span className="w-3 h-3 rounded-full border border-white shrink-0" style={{ backgroundColor: c.hex }} />
                {c.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-200 h-[440px]">
            <AseoMapaContribuyentes
              puntos={puntosFiltrados}
              focusedPoint={puntosFiltrados[0] || null}
              onSelectPunto={() => { }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {puntosFiltrados.map((pt) => (
              <div key={pt.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <span className="w-3.5 h-3.5 rounded-full mt-1 shrink-0 border border-white shadow-xs" style={{ backgroundColor: pt.color_hex }} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800 truncate">{pt.contribuyente}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{pt.detalle}</p>
                  <span className="text-[10px] font-mono text-slate-400">GPS: {pt.lat}, {pt.lng}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. VISTA: RECAUDACIÓN Y GASTOS */}
      {menuTab === 'RECAUDACION_GASTOS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
              <span className="text-xs font-bold text-emerald-700 uppercase">Total Recaudado Consolidado</span>
              <p className="text-3xl font-black text-emerald-900 mt-1">
                Bs. {recaudacionTotalBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
              </p>
              <span className="text-xs text-emerald-700">Aseo Urbano + Hacienda + Catastro + Tasas Entes</span>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5">
              <span className="text-xs font-bold text-rose-700 uppercase">Total Gastos y Ejecución Presupuestaria</span>
              <p className="text-3xl font-black text-rose-900 mt-1">
                € {gastosTotalesEur.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
              </p>
              <span className="text-xs text-rose-700">Nómina, Obras Públicas, Compras, Requisiciones y Servicios</span>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5">
              <span className="text-xs font-bold text-indigo-700 uppercase">Disponibilidad Presupuestaria</span>
              <p className="text-3xl font-black text-indigo-900 mt-1">
                € {(presupuestoAsignadoEur - gastosTotalesEur).toLocaleString('es-VE', { minimumFractionDigits: 2 })}
              </p>
              <span className="text-xs text-indigo-700">Techo POA Aprobado: € {presupuestoAsignadoEur.toLocaleString('es-VE')}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 text-base">Balance de Ingresos Recaudados vs. Gastos Ejecutados por Dirección</h3>
              <Link href="/admin/administracion/finanzas" className="text-xs font-bold text-indigo-600 hover:underline">
                Ir a Tesorería y Finanzas →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase font-bold">
                  <tr>
                    <th className="px-4 py-3">Dirección / Ente Municipal</th>
                    <th className="px-4 py-3">Ingresos Propios / Tasas</th>
                    <th className="px-4 py-3">Presupuesto Asignado</th>
                    <th className="px-4 py-3">Gastos Ejecutados</th>
                    <th className="px-4 py-3">Disponible</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-3 font-bold text-slate-800">Hacienda Municipal y Catastro</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">Bs. 3.120.450,00</td>
                    <td className="px-4 py-3">€ 210.000,00</td>
                    <td className="px-4 py-3 text-rose-600 font-bold">€ 118.400,00</td>
                    <td className="px-4 py-3 text-emerald-700 font-bold">€ 91.600,00</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-slate-800">I.A.M.A. (Aseo Urbano y Ambiente)</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">Bs. 1.729.870,00</td>
                    <td className="px-4 py-3">€ 320.000,00</td>
                    <td className="px-4 py-3 text-rose-600 font-bold">€ 164.000,00</td>
                    <td className="px-4 py-3 text-emerald-700 font-bold">€ 156.000,00</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-slate-800">Infraestructura, Obras Públicas y VIALSANDI</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">Bs. 185.400,00</td>
                    <td className="px-4 py-3">€ 450.000,00</td>
                    <td className="px-4 py-3 text-rose-600 font-bold">€ 215.000,00</td>
                    <td className="px-4 py-3 text-emerald-700 font-bold">€ 235.000,00</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-slate-800">Desarrollo Social y FUSALUD</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">Bs. 94.200,00</td>
                    <td className="px-4 py-3">€ 240.000,00</td>
                    <td className="px-4 py-3 text-rose-600 font-bold">€ 98.000,00</td>
                    <td className="px-4 py-3 text-emerald-700 font-bold">€ 142.000,00</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-slate-800">Policía Municipal (PM) y Cuerpo de Bomberos SD</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">Bs. 210.900,00</td>
                    <td className="px-4 py-3">€ 230.000,00</td>
                    <td className="px-4 py-3 text-rose-600 font-bold">€ 85.000,00</td>
                    <td className="px-4 py-3 text-emerald-700 font-bold">€ 145.000,00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. VISTA: POA DE TODAS LAS DIRECCIONES CON INFORMES, METAS Y CUMPLIMIENTO */}
      {menuTab === 'POA_DIRECCIONES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Plan Operativo Anual (POA) — Metas, Informes y Cumplimiento por Dirección</h2>
              <p className="text-xs text-slate-500">Supervisión de metas trimestrales/anuales de cada dirección y ente descentralizado.</p>
            </div>
            <Link href="/admin/administracion/poa" className="px-4 py-2 bg-fuchsia-600 text-white rounded-xl text-xs font-bold">
              Cargar / Editar Proyectos POA →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { dir: 'Dirección de Desarrollo Social', meta: '1.200 Visitas Sociales GPS y 1.500 Ayudas', cumplimiento: 91, informe: 'Informe Trimestral Q4 aprobado. 100% promotores auditados por GPS.' },
              { dir: 'Cuerpo de Bomberos de San Diego', meta: '800 Inspecciones Comerciales y 60 Jornadas de Fumigación/Talleres', cumplimiento: 95, informe: 'Informe de Gestión Bomberil al día. Tiempo de respuesta promedio: 4.2 min.' },
              { dir: 'Policía Municipal de San Diego (PM)', meta: 'Patrullaje 24/7 en 4 Cuadrantes y Reducción Vial 40%', cumplimiento: 96, informe: 'Cámaras de semáforos y puntos de control operando al 100%.' },
              { dir: 'Dirección de Infraestructura y Obras Públicas', meta: '12 Obras Civiles y Plan de Bacheo Municipal', cumplimiento: 88, informe: '4 obras entregadas en funcionamiento, 6 en curso y 2 proyectos futuros.' },
            ].map((item) => (
              <div key={item.dir} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900 text-sm">{item.dir}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">
                    {item.cumplimiento}% Cumplimiento
                  </span>
                </div>
                <p className="text-xs text-slate-700"><b>Meta Anual POA:</b> {item.meta}</p>
                <p className="text-xs text-slate-500"><b>Informe Técnico:</b> {item.informe}</p>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-fuchsia-600 h-full" style={{ width: `${item.cumplimiento}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. VISTA: AUDITORÍA GENERAL POR USUARIO Y DIRECCIÓN */}
      {menuTab === 'AUDITORIA_SISTEMA' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Auditoría General y Cambios Importantes por Usuario y Dirección</h2>
              <p className="text-xs text-slate-500">Control fiscal de la Dirección de Auditoría Interna y bitácora de modificaciones críticas del sistema.</p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/administracion/auditoria-interna" className="px-3.5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">
                Programar Visita de Auditoría →
              </Link>
              <Link href="/admin/auditoria" className="px-3.5 py-2 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold">
                Log Completo →
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 uppercase font-bold">
                <tr>
                  <th className="px-4 py-3">Fecha / Hora</th>
                  <th className="px-4 py-3">Usuario / Funcionario</th>
                  <th className="px-4 py-3">Dirección / Módulo</th>
                  <th className="px-4 py-3">Acción / Cambio en el Sistema</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logsAuditoria.slice(0, 15).map((l: any) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono text-slate-500">{new Date(l.created_at).toLocaleString('es-VE')}</td>
                    <td className="px-4 py-2.5 font-bold text-indigo-800">{l.usuario || 'dzara'}</td>
                    <td className="px-4 py-2.5 text-slate-700 font-semibold">{l.modulo || 'Administración Municipal'}</td>
                    <td className="px-4 py-2.5 text-slate-900 font-bold">{l.accion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. VISTA: ORDENANZAS (APROBADAS Y EN CONSULTA POR EL CONCEJO MUNICIPAL) */}
      {menuTab === 'ORDENANZAS_CONCEJO' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Ordenanzas Municipales: Aprobadas y En Consulta por el Concejo Municipal</h2>
              <p className="text-xs text-slate-500">Seguimiento legislativo en tiempo real junto a Sindicatura y Concejo Municipal.</p>
            </div>
            <Link href="/admin/administracion/juridico" className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold">
              Ir a Sindicatura y Jurídico →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {ordenanzas.map((o) => (
              <div key={o.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold bg-slate-100 px-2.5 py-0.5 rounded">{o.codigo}</span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      o.estado.includes('Aprobada') ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {o.estado}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{o.titulo}</h4>
                  <p className="text-xs text-slate-500">{o.concejo} · Fecha: {o.fecha}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. VISTA: OBRAS PÚBLICAS (EN FUNCIONAMIENTO, EN CURSO, PROYECTOS A FUTURO) */}
      {menuTab === 'OBRAS_PUBLICAS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Obras Públicas: En Funcionamiento, En Curso y Proyectos a Futuro</h2>
              <p className="text-xs text-slate-500">Monitoreo físico y financiero de la infraestructura municipal.</p>
            </div>
            <Link href="/admin/administracion/obras-servicios" className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold">
              Gestionar Obras →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['En Funcionamiento', 'En Curso', 'Proyecto a Futuro'] as const).map((est) => (
              <div key={est} className="rounded-xl border border-slate-200 p-4 bg-slate-50 space-y-3">
                <h3 className="font-black text-xs uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2">
                  {est === 'En Funcionamiento' ? '✅ En Funcionamiento' : est === 'En Curso' ? '🚧 En Curso (Ejecución)' : '📐 Proyectos a Futuro'}
                </h3>
                {obrasPublicas.filter(x => x.estado === est).map(ob => (
                  <div key={ob.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
                    <h4 className="font-bold text-slate-800 text-xs">{ob.nombre}</h4>
                    <p className="text-[11px] text-slate-500">{ob.direccion}</p>
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>€ {ob.presupuesto_eur.toLocaleString('es-VE')}</span>
                      <span>{ob.avance}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full" style={{ width: `${ob.avance}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. VISTA: ESTADÍSTICAS Y REPORTES DE TODAS LAS DIRECCIONES */}
      {menuTab === 'ESTADISTICAS_REPORTES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Estadísticas y Reportes Consolidados por Dirección y Departamento</h2>
            <p className="text-xs text-slate-500">
              Usuarios atendidos en todas las direcciones, cantidad de permisos otorgados, donaciones, ayudas sociales, eventos y operativos ejecutados.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold">
                <tr>
                  <th className="px-4 py-3">Dirección / Departamento / Ente</th>
                  <th className="px-4 py-3 text-center">Usuarios Atendidos</th>
                  <th className="px-4 py-3 text-center">Permisos Otorgados</th>
                  <th className="px-4 py-3 text-center">Donaciones / Ayudas</th>
                  <th className="px-4 py-3 text-center">Eventos / Jornadas</th>
                  <th className="px-4 py-3 text-center">Meta POA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ESTADISTICAS_POR_DIRECCION.map((row) => (
                  <tr key={row.direccion} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-slate-800">{row.direccion}</td>
                    <td className="px-4 py-3 text-center font-black text-indigo-700">{row.usuarios_atendidos.toLocaleString('es-VE')}</td>
                    <td className="px-4 py-3 text-center font-bold text-emerald-700">{row.permisos_otorgados.toLocaleString('es-VE')}</td>
                    <td className="px-4 py-3 text-center font-bold text-purple-700">{row.donaciones_ayudas.toLocaleString('es-VE')}</td>
                    <td className="px-4 py-3 text-center font-bold text-amber-700">{row.eventos_operativos}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">{row.cumplimiento_poa}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8. VISTA: CALENDARIO DE EVENTOS, AUDIENCIAS Y CONTROL DE VISITAS FUERA DE LO PROGRAMADO (DIRECTOR GENERAL / DESPACHO / PROTOCOLO) */}
      {menuTab === 'CALENDARIO_AUDIENCIAS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Calendario de Eventos del Alcalde, Audiencias y Control de Visitas por Chat/Solicitud
              </h2>
              <p className="text-xs text-slate-500">
                Módulo exclusivo para Alcalde, Director General, Director de Despacho y Protocolo: reuniones, conferencias, audiencias y control de visitas fuera de lo programado (concejales, ministros, directores, familiares, etc.).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setFormAgenda({
                    ...formAgenda,
                    tipo: 'Visita al Despacho / Alcalde',
                    modalidad: 'Programado'
                  });
                  setShowModalAgenda(true);
                }}
                className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <UserCheck className="w-4 h-4" />
                Registrar Visita
              </button>
              <button
                onClick={() => {
                  setFormAgenda({
                    ...formAgenda,
                    tipo: 'Evento / Conferencia del Alcalde',
                    modalidad: 'Programado'
                  });
                  setShowModalAgenda(true);
                }}
                className="px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4" />
                Programar Evento
              </button>
              <button
                onClick={() => {
                  setFormAgenda({
                    ...formAgenda,
                    tipo: 'Visita Fuera de lo Programado (Control Despacho)',
                    modalidad: 'Fuera de lo Programado (Imprevista)'
                  });
                  setShowModalAgenda(true);
                }}
                className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Visita Imprevista
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {agendaDespacho.map((ag) => (
              <div key={ag.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      ag.modalidad.includes('Fuera')
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      {ag.tipo} · {ag.modalidad}
                    </span>
                    <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                      Perfil: {ag.categoria_visitante}
                    </span>
                    <span className="text-xs font-mono text-slate-500">📅 {ag.fecha} · ⏰ {ag.hora}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{ag.titulo}</h4>
                  <p className="text-xs text-slate-600"><b>Asistente / Invitado / Solicitante:</b> {ag.solicitante_o_invitado}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 w-max">
                  {ag.estatus}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showModalAgenda && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Registrar Evento, Audiencia o Visita al Alcalde</h3>
              <button onClick={() => setShowModalAgenda(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCrearAgenda} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tipo de Registro</label>
                  <select
                    value={formAgenda.tipo}
                    onChange={e => setFormAgenda({ ...formAgenda, tipo: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="Evento / Conferencia del Alcalde">Programar Evento / Conferencia del Alcalde</option>
                    <option value="Visita al Despacho / Alcalde">Programar Visita al Despacho / Alcalde</option>
                    <option value="Audiencia con el Alcalde">Audiencia con el Alcalde</option>
                    <option value="Visita Fuera de lo Programado (Control Despacho)">Visita Fuera de lo Programado (Chat / Solicitud)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Categoría de Visitante</label>
                  <select
                    value={formAgenda.categoria_visitante}
                    onChange={e => setFormAgenda({ ...formAgenda, categoria_visitante: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="Concejales / Ministros">Concejales / Ministros</option>
                    <option value="Directores Municipales">Directores Municipales</option>
                    <option value="Familiares / Invitados Especiales">Familiares / Invitados Especiales</option>
                    <option value="Comunidad / Gremios">Comunidad / Gremios</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Asunto / Motivo de la Reunión o Visita</label>
                <input
                  required
                  type="text"
                  value={formAgenda.titulo}
                  onChange={e => setFormAgenda({ ...formAgenda, titulo: e.target.value })}
                  placeholder="Ej. Reunión extraordinaria con Ministro / Audiencia Vecinal"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nombre del Visitante / Autoridad</label>
                <input
                  required
                  type="text"
                  value={formAgenda.solicitante_o_invitado}
                  onChange={e => setFormAgenda({ ...formAgenda, solicitante_o_invitado: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Modalidad</label>
                  <select
                    value={formAgenda.modalidad}
                    onChange={e => setFormAgenda({ ...formAgenda, modalidad: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs"
                  >
                    <option value="Programado">Programado</option>
                    <option value="Fuera de lo Programado (Imprevista)">Fuera de lo Programado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha</label>
                  <input
                    type="date"
                    value={formAgenda.fecha}
                    onChange={e => setFormAgenda({ ...formAgenda, fecha: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Hora</label>
                  <input
                    type="text"
                    value={formAgenda.hora}
                    onChange={e => setFormAgenda({ ...formAgenda, hora: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModalAgenda(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg">
                  Guardar en Agenda del Alcalde
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
