'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  MapPin, Users, HeartHandshake, FileText, ShieldCheck, AlertTriangle, Plus,
  CheckCircle2, Navigation, Clock, Calendar, Search, X, Store, BarChart3,
  Camera, Inbox, Target, ShoppingCart, Mail, Bot, RefreshCw
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[360px] flex items-center justify-center bg-slate-900 text-lime-400 text-sm rounded-xl">
      Cargando Mapa Georreferenciado de Desarrollo Social...
    </div>
  )
});

type TabSocial =
  | 'VISITAS_SOCIALES'
  | 'AYUDAS_SOCIALES'
  | 'COMERCIO_INFORMAL'
  | 'ENCUESTAS'
  | 'BITACORA_GPS_FOTO'
  | 'BUZON_TELEGRAM'
  | 'POA_SOCIAL'
  | 'REQUISICIONES'
  | 'OFICIOS_CORRESPONDENCIA';

const ZONAS_MUNICIPIO = [
  { id: 'Z1', nombre: 'Zona 1 - Sector Norte (Los Andes / El Morro)', latCentro: 10.2780, lngCentro: -67.9495, radioMaxKm: 2.0 },
  { id: 'Z2', nombre: 'Zona 2 - Casco Central y Pueblo de San Diego', latCentro: 10.2602, lngCentro: -67.9532, radioMaxKm: 2.0 },
  { id: 'Z3', nombre: 'Zona 3 - Sector El Valle / Monteserino', latCentro: 10.2460, lngCentro: -67.9540, radioMaxKm: 2.0 },
  { id: 'Z4', nombre: 'Zona 4 - Zona Sur / La Esmeralda / Yuma', latCentro: 10.2375, lngCentro: -67.9615, radioMaxKm: 2.2 },
];

function calcularDistanciaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export default function DesarrolloSocialPromotoresPage() {
  const [tab, setTab] = useState<TabSocial>('VISITAS_SOCIALES');

  // 1. Visitas Sociales programadas a comunidades
  const [visitasProgramadas, setVisitasProgramadas] = useState([
    { id: 'VS-01', comunidad: 'Urb. El Morro II - Consejo Comunal El Morro', promotor: 'María Gómez', fecha: '2026-11-30', hora: '09:00 AM', objetivo: 'Asamblea vecinal, censo de ayudas técnicas y jornada de salud primaria', estatus: 'Programada' },
    { id: 'VS-02', comunidad: 'Sector Los Andes y Campo Solo', promotor: 'Luis Paredes', fecha: '2026-12-01', hora: '10:30 AM', objetivo: 'Revisión de casos de adulto mayor y entrega de cartas de residencia', estatus: 'Programada' },
  ]);

  // 2. Ayudas Sociales según solicitud del contribuyente
  const [ayudasSociales, setAyudasSociales] = useState([
    { id: 'AY-01', contribuyente: 'Carmen Bolívar', cedula: 'V-7.114.890', tipo_ayuda: 'Silla de Ruedas y Tratamiento Antihipertensivo', sector: 'Monteserino 12', monto_estimado_eur: 210, fecha: '2026-11-28', estatus: 'Aprobada / Entregada' },
    { id: 'AY-02', contribuyente: 'Pedro José Ramírez', cedula: 'V-12.440.219', tipo_ayuda: 'Estudio Tomográfico y Enseres del Hogar', sector: 'La Esmeralda', monto_estimado_eur: 165, fecha: '2026-11-28', estatus: 'En Estudio Social' },
  ]);

  // 3. Comercio Informal (Permisados en Verde vs No Permitidos / Fuera de Censo en Rojo)
  const [comerciosInformales, setComerciosInformales] = useState([
    { id: 'CI-01', comerciante: 'Quiosco Artesanal y Café San Diego (Censado #014)', cedula: 'V-15.221.009', rubro: 'Cafetería y Periódicos', ubicacion: 'Plaza Pueblo de San Diego', condicion: 'Permisado y Censado', accion_direccion: 'Al día en censo municipal', lat: 10.2605, lng: -67.9530 },
    { id: 'CI-02', comerciante: 'Puesto Ambulante de Verduras (Sin Permiso)', cedula: 'V-19.884.112', rubro: 'Legumbres en Calzada Vial', ubicacion: 'Redoma La Esmeralda (Acera Peatonal)', condicion: 'No Permitido / Fuera de Censo', accion_direccion: 'Articulado con Policía Municipal y Hacienda para desalojo/reubicación', lat: 10.2382, lng: -67.9610 },
    { id: 'CI-03', comerciante: 'Venta de Repuestos Informales (Fuera de Censo)', cedula: 'V-21.004.551', rubro: 'Accesorios Automotrices en Vía Pública', ubicacion: 'Av. Intercomunal Sector Los Arales', condicion: 'No Permitido / Fuera de Censo', accion_direccion: 'Citación emitida para censo o retiro definitivo del punto', lat: 10.2690, lng: -67.9548 },
  ]);

  // 4. Encuestas Comunitarias (Portal Contribuyente + Bot Telegram + Estadística y Punto en Mapa)
  const [encuestas, setEncuestas] = useState([
    {
      id: 'ENC-01',
      titulo: 'Evaluación del Servicio de Aseo Urbano, Alumbrado y Vialidad en su Comunidad',
      categoria: 'Servicios Públicos / Vialidad / Aseo',
      publicada_portal: true,
      publicada_telegram: true,
      votos_excelente: 142,
      votos_regular: 38,
      votos_mejorar: 19,
      respuestas_mapa: [
        { id: 'R-1', ciudadano: 'Vecino El Morro', respuesta: 'Excelente servicio de recolección', lat: 10.2775, lng: -67.9501 },
        { id: 'R-2', ciudadano: 'Vecino La Esmeralda', respuesta: 'Solicita mejorar alumbrado en vereda 4', lat: 10.2390, lng: -67.9608 },
      ]
    },
    {
      id: 'ENC-02',
      titulo: 'Priorización de Proyectos Municipales POA 2027 (Seguridad, Canchas y Salud)',
      categoria: 'Gestión Municipal / Proyectos / Seguridad',
      publicada_portal: true,
      publicada_telegram: true,
      votos_excelente: 215,
      votos_regular: 44,
      votos_mejorar: 12,
      respuestas_mapa: [
        { id: 'R-3', ciudadano: 'Comunidad Monteserino', respuesta: 'Priorizar ampliación de laboratorio FUSALUD', lat: 10.2470, lng: -67.9535 },
      ]
    }
  ]);

  // 5. Bitácora GPS en tiempo real con Foto de la reunión/acción
  const [bitacoraPromotores, setBitacoraPromotores] = useState([
    {
      id: 'BIT-101',
      promotor: 'María Gómez',
      cedula_promotor: 'V-18.452.110',
      zona_asignada_id: 'Z1',
      zona_nombre: 'Zona 1 - Sector Norte (Los Andes / El Morro)',
      comunidad_sector: 'Urb. El Morro II - Vereda 14',
      descripcion: 'Reunión con voceros del Consejo Comunal y levantamiento de 12 solicitudes de medicamentos.',
      fecha: '2026-11-28',
      hora: '09:42:18',
      lat: 10.2784,
      lng: -67.9491,
      distancia_km_centro: 0.06,
      verificado_en_zona: true,
      foto_evidencia: 'Evidencia_Reunion_El_Morro_GPS_0942.jpg (Sello GPS Verificado)'
    },
    {
      id: 'BIT-102',
      promotor: 'Carlos Rivas',
      cedula_promotor: 'V-19.332.701',
      zona_asignada_id: 'Z4',
      zona_nombre: 'Zona 4 - Zona Sur / La Esmeralda / Yuma',
      comunidad_sector: 'Intento de registro fuera del polígono asignado',
      descripcion: 'El promotor intentó cargar la visita a 4.75 km de su zona programada.',
      fecha: '2026-11-28',
      hora: '11:20:05',
      lat: 10.2790,
      lng: -67.9510,
      distancia_km_centro: 4.75,
      verificado_en_zona: false,
      foto_evidencia: 'Sin validación de zona'
    }
  ]);

  // 6. Buzón de Solicitudes del Bot de Telegram @Bsistemaprueba_bot
  const [buzonTelegram, setBuzonTelegram] = useState<any[]>([]);
  const [syncingBot, setSyncingBot] = useState(false);
  const [bandejaEstatusSocial, setBandejaEstatusSocial] = useState<'BUZON_ENTRADA' | 'EN_REVISION' | 'EN_SITIO' | 'CORREGIDAS'>('BUZON_ENTRADA');

  const clasificarEstatusSocial = (estatusRaw?: string): 'BUZON_ENTRADA' | 'EN_REVISION' | 'EN_SITIO' | 'CORREGIDAS' => {
    const e = (estatusRaw || '').toUpperCase();
    if (e.includes('CORREGID') || e.includes('ATENDID') || e.includes('RESUELT') || e.includes('CERRAD')) return 'CORREGIDAS';
    if (e.includes('CUADRILLA') || e.includes('PATRULLA') || e.includes('SITIO')) return 'EN_SITIO';
    if (e.includes('REVISI')) return 'EN_REVISION';
    return 'BUZON_ENTRADA';
  };

  const handleCambiarEstatusSocial = async (id: string, nuevoEstatus: string) => {
    setBuzonTelegram(prev => prev.map(t => t.id === id ? { ...t, estatus: nuevoEstatus } : t));
    await fetch('/api/telegram-municipal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'actualizarEstatusTicket',
        id,
        estatus: nuevoEstatus,
        respuesta_oficial: `Estatus actualizado a "${nuevoEstatus}" por Dirección de Desarrollo Social.`
      })
    });
  };

  // 7. POA Desarrollo Social
  const [poaSocial, setPoaSocial] = useState([
    { id: 'POA-SOC-01', meta: 'Atención Directa y Visitas Sociales Georreferenciadas a 65 Comunidades', presupuesto_eur: 85000, avance: 92, estatus: 'En Ejecución' },
    { id: 'POA-SOC-02', meta: 'Programa Municipal de Ayudas Médicas, Sillas de Ruedas y Medicamentos', presupuesto_eur: 120000, avance: 88, estatus: 'En Ejecución' },
    { id: 'POA-SOC-03', meta: 'Censo y Reordenamiento del Comercio Informal en Espacios Públicos', presupuesto_eur: 35000, avance: 75, estatus: 'En Ejecución' },
  ]);

  // 8. Requisiciones enviadas a Administración y su respuesta de aprobación
  const [requisiciones, setRequisiciones] = useState([
    { id: 'REQ-SOC-01', codigo: 'REQ-2026-088', concepto: 'Adquisición de 40 Sillas de Ruedas, Bastones y Kits de Medicamentos para Jornadas Sociales', monto_eur: 14500, fecha: '2026-11-24', destino: 'Dirección de Administración y Finanzas', respuesta_admin: 'APROBADO POR ADMINISTRACIÓN (Orden de Compra #OC-412)' },
    { id: 'REQ-SOC-02', codigo: 'REQ-2026-094', concepto: 'Material Logístico, Toldos e Impresión de Planillas para Censo de Comercio Informal', monto_eur: 2800, fecha: '2026-11-28', destino: 'Dirección de Administración y Finanzas', respuesta_admin: 'EN REVISIÓN PRESUPUESTARIA' },
  ]);

  // 9. Oficios y Correspondencia (Recibidos y Emitidos Digitales / Físicos)
  const [oficios, setOficios] = useState([
    { id: 'OFI-SOC-01', numero_oficio: 'DS-OFI-2026-142', tipo: 'Emitido Oficial (Digital y Físico)', remitente_o_destinatario: 'Dirección de Policía Municipal y Hacienda', asunto: 'Solicitud de apoyo conjunto para fiscalización de comercio informal no permitido en La Esmeralda', fecha: '2026-11-28', estatus: 'Enviado y Sellado' },
    { id: 'OFI-SOC-02', numero_oficio: 'CC-MORRO-2026-019', tipo: 'Recibido de Comunidad / Ente', remitente_o_destinatario: 'Consejo Comunal El Morro II', asunto: 'Solicitud formal de jornada integral de salud, poda y alumbrado para el sector', fecha: '2026-11-27', estatus: 'Recibido / En Respuesta' },
  ]);

  // Formularios modales rápidos
  const [modalActivo, setModalActivo] = useState<string | null>(null);
  const [formGenerico, setFormGenerico] = useState<any>({});
  const [fotoNombre, setFotoNombre] = useState<string>('');

  const sincronizarBuzonTelegram = async () => {
    setSyncingBot(true);
    try {
      const res = await fetch('/api/telegram-municipal?action=sync').then(r => r.json());
      if (Array.isArray(res?.tickets)) {
        // Mostrar en Desarrollo Social ÚNICAMENTE lo que corresponde a Desarrollo Social (sin mezclar Policía, Aseo, Bomberos, etc.)
        const soloSocial = res.tickets.filter((t: any) => {
          const cod = String(t.tipo_codigo || '').toUpperCase();
          const dir = String(t.direccion_asignada || '').toUpperCase();
          return cod === 'DEN_SOCIAL_INFORMAL' || dir.includes('DESARROLLO SOCIAL');
        });
        setBuzonTelegram(soloSocial);
      }
    } catch { }
    setSyncingBot(false);
  };

  useEffect(() => {
    sincronizarBuzonTelegram();
    const cargarConfig = async () => {
      try {
        const { data } = await supabase.from('sistema_config').select('valor').eq('id', 'municipal_encuestas_activas').maybeSingle();
        if (Array.isArray(data?.valor) && data.valor.length > 0) setEncuestas(data.valor);
      } catch { }
    };
    cargarConfig();
  }, []);

  const guardarEncuestasSupabase = async (nuevas: any[]) => {
    setEncuestas(nuevas);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_encuestas_activas',
        valor: nuevas,
        updated_at: new Date().toISOString()
      });
    } catch { }
  };

  const enviarEncuestaAlBotTelegram = async (enc: any) => {
    try {
      const res = await fetch('/api/telegram-municipal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'broadcastSurvey',
          titulo: enc.titulo,
          categoria: enc.categoria
        })
      }).then(r => r.json());
      alert(`Encuesta publicada en Portal Contribuyente y enviada por @Bsistemaprueba_bot (${res?.enviados || 0} chats activos).`);
    } catch {
      alert('Encuesta sincronizada.');
    }
  };

  return (
    <div className="space-y-6">
      {/* CABECERA */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
              Módulo Integral — Dirección de Desarrollo Social y Participación Ciudadana
            </span>
            <h1 className="text-2xl font-black mt-1">
              Gestión Social, Comercio Informal, Encuestas, Bitácora GPS con Foto y Buzón Telegram
            </h1>
            <p className="text-purple-200 text-xs mt-1">
              Visitas Sociales, Ayudas, Mapa de Comercio Informal (Permisados vs. No Permitidos), Encuestas en Portal y Bot @Bsistemaprueba_bot, Bitácora con Foto/GPS, POA, Requisiciones y Oficios.
            </p>
          </div>
        </div>

        {/* BARRA DE 9 SUBMÓDULOS DEL DOCUMENTO */}
        <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-white/10">
          {[
            { id: 'VISITAS_SOCIALES', label: '📅 Visitas Sociales' },
            { id: 'AYUDAS_SOCIALES', label: '🤝 Ayudas Sociales' },
            { id: 'COMERCIO_INFORMAL', label: '🏪 Comercio Informal (Mapa)' },
            { id: 'ENCUESTAS', label: '📊 Encuestas (Portal + Bot)' },
            { id: 'BITACORA_GPS_FOTO', label: '📸 Bitácora GPS + Foto' },
            { id: 'BUZON_TELEGRAM', label: '🤖 Buzón Solicitudes Bot' },
            { id: 'POA_SOCIAL', label: '🎯 POA Social' },
            { id: 'REQUISICIONES', label: '📦 Requisiciones a Admin' },
            { id: 'OFICIOS_CORRESPONDENCIA', label: '✉️ Oficios / Correspondencia' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as TabSocial)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${tab === t.id ? 'bg-lime-400 text-slate-950 shadow-md' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. VISITAS SOCIALES */}
      {tab === 'VISITAS_SOCIALES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Programación de Visitas Sociales a Comunidades</h2>
              <p className="text-xs text-slate-500">Crea y asigna visitas sociales programadas por comunidad y promotor.</p>
            </div>
            <button
              onClick={() => {
                setFormGenerico({ comunidad: '', promotor: 'María Gómez', fecha: new Date().toISOString().slice(0, 10), hora: '09:00 AM', objetivo: '' });
                setModalActivo('VISITA');
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Crear Visita Social
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {visitasProgramadas.map(v => (
              <div key={v.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold bg-purple-50 text-purple-800 px-2.5 py-0.5 rounded">{v.id} · 📅 {v.fecha} ({v.hora})</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{v.comunidad}</h4>
                  <p className="text-xs text-slate-600">{v.objetivo} · <b>Promotor Asignado:</b> {v.promotor}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 w-max">{v.estatus}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. AYUDAS SOCIALES */}
      {tab === 'AYUDAS_SOCIALES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Ayudas Sociales según Solicitud del Contribuyente</h2>
              <p className="text-xs text-slate-500">Medicamentos, estudios médicos, sillas de ruedas, enseres y ayudas técnicas.</p>
            </div>
            <button
              onClick={() => {
                setFormGenerico({ contribuyente: '', cedula: '', tipo_ayuda: '', sector: '', monto_estimado_eur: 100 });
                setModalActivo('AYUDA');
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Crear Ayuda Social
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {ayudasSociales.map(a => (
              <div key={a.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{a.id} · {a.fecha}</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{a.tipo_ayuda}</h4>
                  <p className="text-xs text-slate-600">Beneficiario: <b>{a.contribuyente}</b> ({a.cedula}) · Sector: {a.sector}</p>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">{a.estatus}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. COMERCIO INFORMAL (PERMISADOS EN VERDE VS NO PERMITIDOS / FUERA DE CENSO EN ROJO) */}
      {tab === 'COMERCIO_INFORMAL' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Mapa y Control de Comercio Informal (Permisados vs. No Permitidos / Fuera de Censo)
              </h2>
              <p className="text-xs text-slate-500">
                🟢 <b>Verde:</b> Comercios informales permisados y censados por la Alcaldía. 🔴 <b>Rojo:</b> Puestos no permitidos o fuera del censo para actuar con Policía/Hacienda/Desarrollo Urbano.
              </p>
            </div>
            <button
              onClick={() => {
                setFormGenerico({ comerciante: '', cedula: '', rubro: '', ubicacion: '', condicion: 'No Permitido / Fuera de Censo', accion_direccion: 'Notificar a Policía Municipal y Hacienda para censo o retiro', lat: 10.2585, lng: -67.9545 });
                setModalActivo('COMERCIO_INFORMAL');
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Marcar Punto de Comercio Informal en Mapa
            </button>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 h-[350px]">
            <AseoMapaContribuyentes
              puntos={comerciosInformales.map(c => ({
                id: c.id,
                identidad: c.cedula,
                contribuyente: `${c.condicion === 'Permisado y Censado' ? '🟢 [PERMISADO]' : '🔴 [NO PERMITIDO]'} ${c.comerciante} (${c.rubro})`,
                tipo: c.condicion,
                clasificacion: c.ubicacion,
                solvente: c.condicion === 'Permisado y Censado',
                color_hex: c.condicion === 'Permisado y Censado' ? '#10b981' : '#ef4444',
                lat: c.lat,
                lng: c.lng,
                deuda_total: 0,
                facturas_pendientes: 0
              }))}
              focusedPoint={null}
              onSelectPunto={() => { }}
            />
          </div>

          <div className="divide-y divide-slate-100">
            {comerciosInformales.map(c => (
              <div key={c.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${c.condicion === 'Permisado y Censado' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                    {c.condicion}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{c.comerciante} ({c.cedula}) — {c.rubro}</h4>
                  <p className="text-xs text-slate-600"><b>Ubicación:</b> {c.ubicacion} (GPS: {c.lat}, {c.lng})</p>
                  <p className="text-xs text-indigo-700 font-semibold mt-0.5"><b>Acción Interdireccional:</b> {c.accion_direccion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. ENCUESTAS COMUNITARIAS (PORTAL CONTRIBUYENTE + BOT TELEGRAM + ESTADÍSTICA Y MAPA) */}
      {tab === 'ENCUESTAS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Encuestas Comunitarias (Servicios Públicos, Vialidad, Aseo, Seguridad, Gestión y Proyectos)
              </h2>
              <p className="text-xs text-slate-500">
                Se publican simultáneamente en el módulo <b>Soy Contribuyente</b> y en el <b>Bot de Telegram @Bsistemaprueba_bot</b>, generando estadística y punto GPS en el mapa por cada respuesta.
              </p>
            </div>
            <button
              onClick={() => {
                setFormGenerico({ titulo: '', categoria: 'Servicios Públicos / Vialidad / Aseo' });
                setModalActivo('ENCUESTA');
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Crear Nueva Encuesta (Portal + Bot Telegram)
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {encuestas.map(enc => {
              const total = (enc.votos_excelente || 0) + (enc.votos_regular || 0) + (enc.votos_mejorar || 0) || 1;
              const pctExc = Math.round(((enc.votos_excelente || 0) / total) * 100);
              return (
                <div key={enc.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full">{enc.categoria}</span>
                    <button
                      onClick={() => enviarEncuestaAlBotTelegram(enc)}
                      className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
                    >
                      <Bot className="w-3.5 h-3.5" /> Difundir en @Bsistemaprueba_bot
                    </button>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{enc.titulo}</h4>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-emerald-100 text-emerald-900 p-2 rounded-lg font-bold">
                      A Favor / Excelente: {enc.votos_excelente} ({pctExc}%)
                    </div>
                    <div className="bg-amber-100 text-amber-900 p-2 rounded-lg font-bold">
                      Regular: {enc.votos_regular}
                    </div>
                    <div className="bg-rose-100 text-rose-900 p-2 rounded-lg font-bold">
                      Por Mejorar: {enc.votos_mejorar}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 h-[300px]">
            <AseoMapaContribuyentes
              puntos={encuestas.flatMap(e => (e.respuestas_mapa || []).map((r: any) => ({
                id: r.id,
                identidad: e.id,
                contribuyente: `📊 [ENCUESTA: ${e.categoria}] ${r.ciudadano}: "${r.respuesta}"`,
                tipo: 'Respuesta Encuesta',
                clasificacion: e.titulo,
                solvente: true,
                color_hex: '#9333ea',
                lat: r.lat,
                lng: r.lng,
                deuda_total: 0,
                facturas_pendientes: 0
              })))}
              focusedPoint={null}
              onSelectPunto={() => { }}
            />
          </div>
        </div>
      )}

      {/* 5. BITÁCORA GPS EN TIEMPO REAL CON FOTO DE LA REUNIÓN / ACCIÓN */}
      {tab === 'BITACORA_GPS_FOTO' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Bitácora de Promotores en Tiempo Real (Verificación GPS de Zona + Foto de la Reunión)
              </h2>
              <p className="text-xs text-slate-500">
                Comprueba que el promotor está efectivamente donde fue programado y registra la fotografía de la reunión o acción con fecha, hora y punto GPS.
              </p>
            </div>
            <button
              onClick={() => {
                setFormGenerico({ promotor: 'María Gómez', cedula_promotor: 'V-18.452.110', zona_asignada_id: 'Z1', comunidad_sector: '', descripcion: '', lat: 10.2780, lng: -67.9495 });
                setFotoNombre('');
                setModalActivo('BITACORA_FOTO');
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Camera className="w-4 h-4" /> Registrar Visita en Bitácora con Foto y GPS
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {bitacoraPromotores.map(b => (
              <div key={b.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{b.id}</span>
                    {b.verificado_en_zona ? (
                      <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                        ✅ Ubicación GPS Verificada en Zona Programada
                      </span>
                    ) : (
                      <span className="text-xs font-bold bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full">
                        ⚠️ ALERTA: Promotor Fuera de la Zona Programada ({b.distancia_km_centro} km)
                      </span>
                    )}
                    <span className="text-xs font-bold bg-indigo-50 text-indigo-800 px-2.5 py-0.5 rounded-full">
                      📸 {b.foto_evidencia}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{b.promotor} — {b.comunidad_sector}</h4>
                  <p className="text-xs text-slate-600">{b.descripcion}</p>
                  <p className="text-xs text-slate-400 font-mono">Fecha: {b.fecha} · Hora: {b.hora} · GPS: {b.lat}, {b.lng}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. BUZÓN DE SOLICITUDES DEL BOT DE TELEGRAM */}
      {tab === 'BUZON_TELEGRAM' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Bot className="w-5 h-5 text-sky-600" />
                Buzón de Solicitudes Recibidas desde el Bot @Bsistemaprueba_bot
              </h2>
              <p className="text-xs text-slate-500">
                Todas las solicitudes sociales, comunitarias y respuestas de encuestas enviadas por los ciudadanos al bot de Telegram llegan aquí en tiempo real.
              </p>
            </div>
            <button
              onClick={sincronizarBuzonTelegram}
              className="px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingBot ? 'animate-spin' : ''}`} />
              Actualizar Mensajes de @Bsistemaprueba_bot
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {[
              { id: 'BUZON_ENTRADA', label: '🟢 1. Buzón Nuevas (Enrutadas)', count: buzonTelegram.filter(t => clasificarEstatusSocial(t.estatus) === 'BUZON_ENTRADA').length, activeClass: 'bg-emerald-600 text-white' },
              { id: 'EN_REVISION', label: '🟡 2. En Revisión por Dirección', count: buzonTelegram.filter(t => clasificarEstatusSocial(t.estatus) === 'EN_REVISION').length, activeClass: 'bg-amber-500 text-slate-950' },
              { id: 'EN_SITIO', label: '🔵 3. Promotor / Cuadrilla en Sitio', count: buzonTelegram.filter(t => clasificarEstatusSocial(t.estatus) === 'EN_SITIO').length, activeClass: 'bg-blue-600 text-white' },
              { id: 'CORREGIDAS', label: '✅ 4. Corregidas / Atendidas', count: buzonTelegram.filter(t => clasificarEstatusSocial(t.estatus) === 'CORREGIDAS').length, activeClass: 'bg-teal-700 text-white' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBandejaEstatusSocial(b.id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center justify-between border transition-all ${
                  bandejaEstatusSocial === b.id ? b.activeClass + ' shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>{b.label}</span>
                <span className="px-2 py-0.5 rounded-full bg-black/15 text-[11px]">{b.count}</span>
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100">
            {buzonTelegram.filter(t => clasificarEstatusSocial(t.estatus) === bandejaEstatusSocial).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No hay solicitudes en esta bandeja.</p>
            ) : (
              buzonTelegram.filter(t => clasificarEstatusSocial(t.estatus) === bandejaEstatusSocial).map(t => (
                <div key={t.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono font-bold bg-sky-50 text-sky-800 px-2 py-0.5 rounded">{t.id} · {t.usuario_telegram}</span>
                    <span className="ml-2 text-xs font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">{t.direccion_asignada}</span>
                    <p className="text-sm font-bold text-slate-900 mt-1">{t.mensaje}</p>
                    {t.foto_url && (
                      <a href={t.foto_url} target="_blank" rel="noreferrer" className="inline-block mt-2 group">
                        <img src={t.foto_url} alt="Foto denuncia" className="h-24 rounded-lg border-2 border-sky-300 object-cover group-hover:scale-105 transition-transform" />
                        <span className="text-[11px] font-bold text-sky-700 underline block mt-0.5">🔍 Abrir Foto en Grande</span>
                      </a>
                    )}
                    <p className="text-xs text-slate-500">Ubicación: {t.sector || 'San Diego'} · Hora: {t.fecha_hora} · GPS: {t.lat}, {t.lng}</p>
                  </div>
                  <select
                    value={
                      clasificarEstatusSocial(t.estatus) === 'CORREGIDAS'
                        ? 'Corregido / Atendido'
                        : clasificarEstatusSocial(t.estatus) === 'EN_SITIO'
                        ? 'Cuadrilla / Patrulla en el Sitio'
                        : clasificarEstatusSocial(t.estatus) === 'EN_REVISION'
                        ? 'En Revisión Operativa por Dirección'
                        : 'Enrutado por Cheito en Tiempo Real'
                    }
                    onChange={(e) => handleCambiarEstatusSocial(t.id, e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 bg-white cursor-pointer w-max"
                  >
                    <option value="Enrutado por Cheito en Tiempo Real">🟢 Enrutado en Tiempo Real</option>
                    <option value="En Revisión Operativa por Dirección">🟡 En Revisión por Dirección</option>
                    <option value="Cuadrilla / Patrulla en el Sitio">🔵 Promotor / Cuadrilla en el Sitio</option>
                    <option value="Corregido / Atendido">✅ Corregido / Atendido</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 7. POA DESARROLLO SOCIAL */}
      {tab === 'POA_SOCIAL' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Plan Operativo Anual (POA) — Metas y Cumplimiento de Desarrollo Social</h2>
              <p className="text-xs text-slate-500">Carga de metas anuales de la dirección y monitoreo de cumplimiento.</p>
            </div>
            <button
              onClick={() => {
                setFormGenerico({ meta: '', presupuesto_eur: 25000, avance: 50 });
                setModalActivo('POA_SOCIAL');
              }}
              className="px-4 py-2 bg-fuchsia-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Cargar Meta al POA Social
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {poaSocial.map(p => (
              <div key={p.id} className="py-4 space-y-1.5">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-900 text-sm">{p.meta}</h4>
                  <span className="text-xs font-black text-fuchsia-700">{p.avance}% Cumplimiento (€ {p.presupuesto_eur.toLocaleString('es-VE')})</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-fuchsia-600 h-full" style={{ width: `${p.avance}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. SOLICITUDES DE REQUISICIONES A ADMINISTRACIÓN */}
      {tab === 'REQUISICIONES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Solicitudes de Requisiciones Enviadas a Administración</h2>
              <p className="text-xs text-slate-500">Crea requisiciones de insumos o ayudas y consulta la respuesta de lo aprobado por Administración.</p>
            </div>
            <button
              onClick={() => {
                setFormGenerico({ concepto: '', monto_eur: 1500 });
                setModalActivo('REQUISICION');
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Crear Solicitud de Requisición
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {requisiciones.map(r => (
              <div key={r.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{r.codigo} · {r.fecha}</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{r.concepto}</h4>
                  <p className="text-xs text-slate-500">Monto Estimado: <b>€ {r.monto_eur.toLocaleString('es-VE')}</b> · Enviado a: {r.destino}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold w-max ${r.respuesta_admin.includes('APROBADO') ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                  {r.respuesta_admin}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. OFICIOS Y CORRESPONDENCIA (DIGITALES Y FÍSICOS) */}
      {tab === 'OFICIOS_CORRESPONDENCIA' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Oficios y Correspondencia Oficial (Digitales y Físicos)</h2>
              <p className="text-xs text-slate-500">Recibe y genera oficios hacia otros entes, direcciones o comunidades.</p>
            </div>
            <button
              onClick={() => {
                setFormGenerico({ tipo: 'Emitido Oficial (Digital y Físico)', remitente_o_destinatario: '', asunto: '' });
                setModalActivo('OFICIO');
              }}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Generar / Registrar Oficio
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {oficios.map(o => (
              <div key={o.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-800 px-2.5 py-0.5 rounded">{o.numero_oficio}</span>
                  <span className="ml-2 text-xs font-bold text-slate-600">{o.tipo} · {o.fecha}</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{o.asunto}</h4>
                  <p className="text-xs text-slate-500">Para / De: <b>{o.remitente_o_destinatario}</b></p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold"
                >
                  🖨️ Imprimir Oficio Físico / PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL MULTIUSO PARA CREAR EN CUALQUIER PESTAÑA */}
      {modalActivo && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Nuevo Registro — Desarrollo Social</h3>
              <button onClick={() => setModalActivo(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (modalActivo === 'VISITA') {
                  setVisitasProgramadas([{ id: `VS-${Date.now().toString().slice(-3)}`, ...formGenerico, estatus: 'Programada' }, ...visitasProgramadas]);
                } else if (modalActivo === 'AYUDA') {
                  setAyudasSociales([{ id: `AY-${Date.now().toString().slice(-3)}`, ...formGenerico, fecha: new Date().toISOString().slice(0, 10), estatus: 'Aprobada' }, ...ayudasSociales]);
                } else if (modalActivo === 'COMERCIO_INFORMAL') {
                  setComerciosInformales([{ id: `CI-${Date.now().toString().slice(-3)}`, ...formGenerico }, ...comerciosInformales]);
                } else if (modalActivo === 'ENCUESTA') {
                  const nuevaEnc = {
                    id: `ENC-${Date.now().toString().slice(-3)}`,
                    titulo: formGenerico.titulo,
                    categoria: formGenerico.categoria,
                    publicada_portal: true,
                    publicada_telegram: true,
                    votos_excelente: 1,
                    votos_regular: 0,
                    votos_mejorar: 0,
                    respuestas_mapa: [{ id: `R-${Date.now()}`, ciudadano: 'Sede Desarrollo Social', respuesta: 'Encuesta iniciada', lat: 10.2602, lng: -67.9532 }]
                  };
                  await guardarEncuestasSupabase([nuevaEnc, ...encuestas]);
                } else if (modalActivo === 'BITACORA_FOTO') {
                  const z = ZONAS_MUNICIPIO.find(x => x.id === formGenerico.zona_asignada_id) || ZONAS_MUNICIPIO[0];
                  const dist = calcularDistanciaKm(Number(formGenerico.lat), Number(formGenerico.lng), z.latCentro, z.lngCentro);
                  setBitacoraPromotores([{
                    id: `BIT-${Date.now().toString().slice(-3)}`,
                    promotor: formGenerico.promotor,
                    cedula_promotor: formGenerico.cedula_promotor,
                    zona_asignada_id: z.id,
                    zona_nombre: z.nombre,
                    comunidad_sector: formGenerico.comunidad_sector,
                    descripcion: formGenerico.descripcion,
                    fecha: new Date().toISOString().slice(0, 10),
                    hora: new Date().toLocaleTimeString('es-VE', { hour12: false }),
                    lat: Number(formGenerico.lat),
                    lng: Number(formGenerico.lng),
                    distancia_km_centro: dist,
                    verificado_en_zona: dist <= z.radioMaxKm,
                    foto_evidencia: fotoNombre || 'Foto_Reunion_Comunitaria_GPS.jpg'
                  }, ...bitacoraPromotores]);
                } else if (modalActivo === 'POA_SOCIAL') {
                  setPoaSocial([{ id: `POA-SOC-${Date.now().toString().slice(-3)}`, ...formGenerico, estatus: 'En Ejecución' }, ...poaSocial]);
                } else if (modalActivo === 'REQUISICION') {
                  setRequisiciones([{ id: `REQ-${Date.now().toString().slice(-3)}`, codigo: `REQ-2026-${Math.floor(100 + Math.random() * 899)}`, ...formGenerico, fecha: new Date().toISOString().slice(0, 10), destino: 'Dirección de Administración y Finanzas', respuesta_admin: 'ENVIADA A ADMINISTRACIÓN (Pendiente Aprobación)' }, ...requisiciones]);
                } else if (modalActivo === 'OFICIO') {
                  setOficios([{ id: `OFI-${Date.now().toString().slice(-3)}`, numero_oficio: `DS-OFI-2026-${Math.floor(150 + Math.random() * 800)}`, ...formGenerico, fecha: new Date().toISOString().slice(0, 10), estatus: 'Emitido y Sellado' }, ...oficios]);
                }
                setModalActivo(null);
              }}
              className="p-5 space-y-4 text-sm"
            >
              {modalActivo === 'VISITA' && (
                <>
                  <input required placeholder="Comunidad / Sector a Visitar" value={formGenerico.comunidad || ''} onChange={e => setFormGenerico({ ...formGenerico, comunidad: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Promotor Social Asignado" value={formGenerico.promotor || ''} onChange={e => setFormGenerico({ ...formGenerico, promotor: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <textarea required placeholder="Objetivo de la Visita Social" value={formGenerico.objetivo || ''} onChange={e => setFormGenerico({ ...formGenerico, objetivo: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalActivo === 'AYUDA' && (
                <>
                  <input required placeholder="Nombre del Contribuyente" value={formGenerico.contribuyente || ''} onChange={e => setFormGenerico({ ...formGenerico, contribuyente: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Cédula" value={formGenerico.cedula || ''} onChange={e => setFormGenerico({ ...formGenerico, cedula: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Tipo de Ayuda (Medicamentos, Silla de Ruedas, Estudios, Enseres)" value={formGenerico.tipo_ayuda || ''} onChange={e => setFormGenerico({ ...formGenerico, tipo_ayuda: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Comunidad / Sector" value={formGenerico.sector || ''} onChange={e => setFormGenerico({ ...formGenerico, sector: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalActivo === 'COMERCIO_INFORMAL' && (
                <>
                  <input required placeholder="Nombre del Puesto / Comerciante Informal" value={formGenerico.comerciante || ''} onChange={e => setFormGenerico({ ...formGenerico, comerciante: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Cédula / RIF" value={formGenerico.cedula || ''} onChange={e => setFormGenerico({ ...formGenerico, cedula: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Rubro que comercializa" value={formGenerico.rubro || ''} onChange={e => setFormGenerico({ ...formGenerico, rubro: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Ubicación / Punto Exacto" value={formGenerico.ubicacion || ''} onChange={e => setFormGenerico({ ...formGenerico, ubicacion: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <select value={formGenerico.condicion} onChange={e => setFormGenerico({ ...formGenerico, condicion: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="Permisado y Censado">🟢 Permisado por la Alcaldía (Dentro del Censo)</option>
                    <option value="No Permitido / Fuera de Censo">🔴 No Permitido / Fuera del Censo (Actuar con Direcciones)</option>
                  </select>
                </>
              )}
              {modalActivo === 'ENCUESTA' && (
                <>
                  <input required placeholder="Pregunta o Título de la Encuesta Comunitaria" value={formGenerico.titulo || ''} onChange={e => setFormGenerico({ ...formGenerico, titulo: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <select value={formGenerico.categoria} onChange={e => setFormGenerico({ ...formGenerico, categoria: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="Servicios Públicos / Vialidad / Aseo">Servicios Públicos / Vialidad / Aseo</option>
                    <option value="Seguridad Ciudadana">Seguridad Ciudadana</option>
                    <option value="Gestión Municipal y Proyectos POA">Gestión Municipal y Proyectos POA</option>
                  </select>
                </>
              )}
              {modalActivo === 'BITACORA_FOTO' && (
                <>
                  <input required placeholder="Nombre del Promotor" value={formGenerico.promotor || ''} onChange={e => setFormGenerico({ ...formGenerico, promotor: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Comunidad donde se realiza la reunión" value={formGenerico.comunidad_sector || ''} onChange={e => setFormGenerico({ ...formGenerico, comunidad_sector: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <textarea required placeholder="Acta / Resumen de la reunión social" value={formGenerico.descripcion || ''} onChange={e => setFormGenerico({ ...formGenerico, descripcion: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
                    <label className="block text-xs font-bold text-purple-900">📸 Adjuntar / Tomar Foto de la Reunión o Acción en Zona</label>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={e => setFotoNombre(e.target.files?.[0]?.name || 'Foto_Capturada_En_Sitio.jpg')}
                      className="text-xs"
                    />
                  </div>
                </>
              )}
              {modalActivo === 'POA_SOCIAL' && (
                <>
                  <input required placeholder="Meta Anual del POA de Desarrollo Social" value={formGenerico.meta || ''} onChange={e => setFormGenerico({ ...formGenerico, meta: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required type="number" placeholder="Presupuesto Estimado (EUR)" value={formGenerico.presupuesto_eur || 0} onChange={e => setFormGenerico({ ...formGenerico, presupuesto_eur: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalActivo === 'REQUISICION' && (
                <>
                  <textarea required placeholder="Concepto de la Requisición que se enviará a Administración" value={formGenerico.concepto || ''} onChange={e => setFormGenerico({ ...formGenerico, concepto: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required type="number" placeholder="Monto Estimado (EUR)" value={formGenerico.monto_eur || 0} onChange={e => setFormGenerico({ ...formGenerico, monto_eur: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalActivo === 'OFICIO' && (
                <>
                  <select value={formGenerico.tipo} onChange={e => setFormGenerico({ ...formGenerico, tipo: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="Emitido Oficial (Digital y Físico)">Generar Oficio Oficial (Digital y Físico)</option>
                    <option value="Recibido de Comunidad / Ente">Registrar Oficio Recibido de Ente / Dirección / Comunidad</option>
                  </select>
                  <input required placeholder="Destinatario o Remitente (Dirección, Ente o Comunidad)" value={formGenerico.remitente_o_destinatario || ''} onChange={e => setFormGenerico({ ...formGenerico, remitente_o_destinatario: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <textarea required placeholder="Contenido / Asunto Oficial del Oficio" value={formGenerico.asunto || ''} onChange={e => setFormGenerico({ ...formGenerico, asunto: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalActivo(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-purple-600 text-white font-bold rounded-lg">Guardar Registro</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
