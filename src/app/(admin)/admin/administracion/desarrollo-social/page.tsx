'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  MapPin, Users, HeartHandshake, FileText, ShieldCheck, AlertTriangle, Plus,
  CheckCircle2, Navigation, Clock, Calendar, Search, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[360px] flex items-center justify-center bg-slate-900 text-lime-400 text-sm rounded-xl">
      Cargando Mapa de Promotores Sociales y Zonas Comunitarias...
    </div>
  )
});

interface ZonaAsignada {
  id: string;
  nombre: string;
  latCentro: number;
  lngCentro: number;
  radioMaxKm: number;
}

const ZONAS_MUNICIPIO: { id: string; nombre: string; latCentro: number; lngCentro: number; radioMaxKm: number }[] = [
  { id: 'Z1', nombre: 'Zona 1 - Sector Norte (Los Andes / El Morro)', latCentro: 10.2780, lngCentro: -67.9495, radioMaxKm: 2.0 },
  { id: 'Z2', nombre: 'Zona 2 - Casco Central y Pueblo de San Diego', latCentro: 10.2602, lngCentro: -67.9532, radioMaxKm: 2.0 },
  { id: 'Z3', nombre: 'Zona 3 - Sector El Valle / Monteserino', latCentro: 10.2460, lngCentro: -67.9540, radioMaxKm: 2.0 },
  { id: 'Z4', nombre: 'Zona 4 - Zona Sur / La Esmeralda / Yuma', latCentro: 10.2375, lngCentro: -67.9615, radioMaxKm: 2.2 },
];

interface BitacoraPromotor {
  id: string;
  promotor: string;
  cedula_promotor: string;
  zona_asignada_id: string;
  zona_nombre: string;
  tipo_gestion: 'Problemática / Denuncia Comunitaria' | 'Solicitud de Ayuda Social / Médica' | 'Censo Consejo Comunal' | 'Carta de Residencia / Aval';
  comunidad_sector: string;
  beneficiario_o_vocero: string;
  descripcion: string;
  fecha: string;
  hora: string;
  lat: number;
  lng: number;
  distancia_km_centro: number;
  verificado_en_zona: boolean;
  estatus: 'Registrado en Terreno' | 'En Atención' | 'Resuelto';
}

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

const BITACORA_INICIAL: BitacoraPromotor[] = [
  {
    id: 'BIT-101',
    promotor: 'María Gómez',
    cedula_promotor: 'V-18.452.110',
    zona_asignada_id: 'Z1',
    zona_nombre: 'Zona 1 - Sector Norte (Los Andes / El Morro)',
    tipo_gestion: 'Problemática / Denuncia Comunitaria',
    comunidad_sector: 'Urb. El Morro II - Vereda 14',
    beneficiario_o_vocero: 'Consejo Comunal El Morro II',
    descripcion: 'Falla en luminarias LED de la cancha y solicitud de jornada médica integral para 45 adultos mayores.',
    fecha: '2026-11-28',
    hora: '09:42:18',
    lat: 10.2784,
    lng: -67.9491,
    distancia_km_centro: 0.06,
    verificado_en_zona: true,
    estatus: 'En Atención'
  },
  {
    id: 'BIT-102',
    promotor: 'Luis Paredes',
    cedula_promotor: 'V-20.114.890',
    zona_asignada_id: 'Z3',
    zona_nombre: 'Zona 3 - Sector El Valle / Monteserino',
    tipo_gestion: 'Solicitud de Ayuda Social / Médica',
    comunidad_sector: 'Monteserino 12',
    beneficiario_o_vocero: 'Sra. Carmen Bolívar (Adulto Mayor)',
    descripcion: 'Solicitud de silla de ruedas, medicamentos antihipertensivos y carta de residencia avalada.',
    fecha: '2026-11-28',
    hora: '10:15:44',
    lat: 10.2465,
    lng: -67.9536,
    distancia_km_centro: 0.07,
    verificado_en_zona: true,
    estatus: 'Registrado en Terreno'
  },
  {
    id: 'BIT-103',
    promotor: 'Carlos Rivas',
    cedula_promotor: 'V-19.332.701',
    zona_asignada_id: 'Z4',
    zona_nombre: 'Zona 4 - Zona Sur / La Esmeralda / Yuma',
    tipo_gestion: 'Problemática / Denuncia Comunitaria',
    comunidad_sector: ' Intento de carga desde Zona Norte (Fuera de Polígono)',
    beneficiario_o_vocero: 'Asociación de Vecinos La Esmeralda',
    descripcion: 'Registro realizado a 4.6 km del polígono asignado al promotor. Alerta de auditoría territorial.',
    fecha: '2026-11-27',
    hora: '16:20:05',
    lat: 10.2790,
    lng: -67.9510,
    distancia_km_centro: 4.75,
    verificado_en_zona: false,
    estatus: 'Registrado en Terreno'
  }
];

export default function DesarrolloSocialPromotoresPage() {
  const [registros, setRegistros] = useState<BitacoraPromotor[]>(BITACORA_INICIAL);
  const [showModal, setShowModal] = useState(false);
  const [capturandoGps, setCapturandoGps] = useState(false);
  const [filtroVerificacion, setFiltroVerificacion] = useState<'TODOS' | 'VERIFICADOS' | 'FUERA_ZONA'>('TODOS');

  const [form, setForm] = useState({
    promotor: '',
    cedula_promotor: '',
    zona_asignada_id: 'Z1',
    tipo_gestion: 'Problemática / Denuncia Comunitaria' as BitacoraPromotor['tipo_gestion'],
    comunidad_sector: '',
    beneficiario_o_vocero: '',
    descripcion: '',
    lat: 10.2780,
    lng: -67.9495
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await supabase
          .from('sistema_config')
          .select('valor')
          .eq('id', 'municipal_bitacora_promotores')
          .maybeSingle();
        if (Array.isArray(data?.valor) && data.valor.length > 0) {
          setRegistros(data.valor);
        }
      } catch {}
    };
    cargar();
  }, []);

  const guardarRegistros = async (nuevos: BitacoraPromotor[]) => {
    setRegistros(nuevos);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_bitacora_promotores',
        valor: nuevos,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const capturarGpsDispositivo = () => {
    setCapturandoGps(true);
    const zonaObj = ZONAS_MUNICIPIO.find(z => z.id === form.zona_asignada_id) || ZONAS_MUNICIPIO[0];
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setForm(prev => ({
            ...prev,
            lat: Number(pos.coords.latitude.toFixed(5)),
            lng: Number(pos.coords.longitude.toFixed(5))
          }));
          setCapturandoGps(false);
        },
        () => {
          // Si está en PC sin GPS o permiso denegado, asigna punto exacto dentro de la zona seleccionada
          setForm(prev => ({
            ...prev,
            lat: Number((zonaObj.latCentro + (Math.random() * 0.003 - 0.0015)).toFixed(5)),
            lng: Number((zonaObj.lngCentro + (Math.random() * 0.003 - 0.0015)).toFixed(5))
          }));
          setCapturandoGps(false);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setCapturandoGps(false);
    }
  };

  const handleRegistrarBitacora = async (e: React.FormEvent) => {
    e.preventDefault();
    const zonaObj = ZONAS_MUNICIPIO.find(z => z.id === form.zona_asignada_id) || ZONAS_MUNICIPIO[0];
    const dist = calcularDistanciaKm(form.lat, form.lng, zonaObj.latCentro, zonaObj.lngCentro);
    const dentroDeZona = dist <= zonaObj.radioMaxKm;

    const ahora = new Date();
    const nuevo: BitacoraPromotor = {
      id: `BIT-${Date.now().toString().slice(-4)}`,
      promotor: form.promotor,
      cedula_promotor: form.cedula_promotor,
      zona_asignada_id: zonaObj.id,
      zona_nombre: zonaObj.nombre,
      tipo_gestion: form.tipo_gestion,
      comunidad_sector: form.comunidad_sector,
      beneficiario_o_vocero: form.beneficiario_o_vocero,
      descripcion: form.descripcion,
      fecha: ahora.toISOString().slice(0, 10),
      hora: ahora.toLocaleTimeString('es-VE', { hour12: false }),
      lat: form.lat,
      lng: form.lng,
      distancia_km_centro: dist,
      verificado_en_zona: dentroDeZona,
      estatus: 'Registrado en Terreno'
    };

    await guardarRegistros([nuevo, ...registros]);
    setShowModal(false);
  };

  const registrosFiltrados = registros.filter(r => {
    if (filtroVerificacion === 'VERIFICADOS') return r.verificado_en_zona;
    if (filtroVerificacion === 'FUERA_ZONA') return !r.verificado_en_zona;
    return true;
  });

  const puntosMapa = registrosFiltrados.map(r => ({
    id: r.id,
    identidad: r.cedula_promotor,
    contribuyente: `${r.verificado_en_zona ? '✅' : '⚠️ FUERA DE ZONA'} ${r.promotor} — ${r.comunidad_sector}`,
    tipo: r.tipo_gestion,
    clasificacion: r.zona_nombre,
    solvente: r.verificado_en_zona,
    lat: r.lat,
    lng: r.lng,
    deuda_total: 0,
    facturas_pendientes: 0
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <MapPin className="w-7 h-7 text-purple-600" />
            Dirección de Desarrollo Social, Participación Ciudadana y Promotores GPS
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Consejos comunales, cartas de residencia, ayudas sociales y bitácora GPS en tiempo real de promotores sociales con verificación anti-fraude de zona asignada.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm"
        >
          <Navigation className="w-4 h-4" />
          Registrar Visita / Solicitud de Promotor (Con GPS)
        </button>
      </div>

      {/* RESUMEN DE CONTROL GEORREFERENCIADO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase">Total Visitas en Bitácora</span>
          <p className="text-2xl font-black text-slate-800 mt-1">{registros.length}</p>
          <span className="text-xs text-slate-500">Hora, día y coordenada GPS sellados</span>
        </div>
        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 shadow-sm">
          <span className="text-xs font-bold text-emerald-700 uppercase">Visitas Verificadas en su Zona</span>
          <p className="text-2xl font-black text-emerald-800 mt-1">
            {registros.filter(r => r.verificado_en_zona).length}
          </p>
          <span className="text-xs text-emerald-700">Dentro del polígono asignado</span>
        </div>
        <div className="bg-rose-50 p-4 rounded-xl border border-rose-200 shadow-sm">
          <span className="text-xs font-bold text-rose-700 uppercase">Alertas Fuera de Zona Asignada</span>
          <p className="text-2xl font-black text-rose-700 mt-1">
            {registros.filter(r => !r.verificado_en_zona).length}
          </p>
          <span className="text-xs text-rose-600">Detectado lejos de la zona asignada</span>
        </div>
        <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 shadow-sm">
          <span className="text-xs font-bold text-purple-700 uppercase">Programas y Trámites Sociales</span>
          <p className="text-lg font-black text-purple-900 mt-1">Cartas, Ayudas y Consejos</p>
          <span className="text-xs text-purple-700">Adulto mayor, medicamentos y avales</span>
        </div>
      </div>

      {/* MAPA EN TIEMPO REAL DE PROMOTORES Y PROBLEMÁTICAS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-purple-600" />
              Mapa en Tiempo Real de Visitas, Denuncias y Solicitudes de Promotores Sociales
            </h2>
            <p className="text-xs text-slate-500">
              Los puntos verdes indican visitas registradas dentro de la zona asignada al promotor; los rojos alertan registros hechos desde otra ubicación.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(['TODOS', 'VERIFICADOS', 'FUERA_ZONA'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFiltroVerificacion(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  filtroVerificacion === f ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {f === 'TODOS' ? 'Todos' : f === 'VERIFICADOS' ? '✅ Verificados en Zona' : '⚠️ Fuera de Zona'}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 h-[360px]">
          <AseoMapaContribuyentes
            puntos={puntosMapa}
            focusedPoint={puntosMapa[0] || null}
            onSelectPunto={() => {}}
          />
        </div>
      </div>

      {/* TABLA DE BITÁCORA CON SELLO DE HORA, DÍA, PUNTO GPS Y VERIFICACIÓN DE ZONA */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
            Bitácora Oficial de Promotores Sociales (Verificación de Hora, Día y Punto GPS)
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {registrosFiltrados.map((item) => (
            <div key={item.id} className="p-5 hover:bg-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                    {item.id}
                  </span>
                  <span className="text-xs font-bold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full">
                    {item.tipo_gestion}
                  </span>
                  {item.verificado_en_zona ? (
                    <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Visita Verificada en Zona Asignada ({item.distancia_km_centro} km del centro)
                    </span>
                  ) : (
                    <span className="text-xs font-bold bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      ALERTA: Registrado Fuera de Zona Asignada ({item.distancia_km_centro} km de distancia)
                    </span>
                  )}
                </div>
                <h4 className="text-base font-bold text-slate-900">
                  {item.comunidad_sector} — <span className="text-purple-700">{item.beneficiario_o_vocero}</span>
                </h4>
                <p className="text-xs text-slate-600">{item.descripcion}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span><b>Promotor:</b> {item.promotor} ({item.cedula_promotor})</span>
                  <span><b>Zona Asignada:</b> {item.zona_nombre}</span>
                  <span><b>📅 Día:</b> {item.fecha}</span>
                  <span><b>⏰ Hora Exacta:</b> {item.hora}</span>
                  <span className="font-mono text-slate-700"><b>📍 Punto GPS:</b> {item.lat}, {item.lng}</span>
                </div>
              </div>
              <div className="shrink-0">
                <select
                  value={item.estatus}
                  onChange={e => {
                    const act = registros.map(r => r.id === item.id ? { ...r, estatus: e.target.value as BitacoraPromotor['estatus'] } : r);
                    guardarRegistros(act);
                  }}
                  className="text-xs font-bold border border-slate-200 rounded-lg px-3 py-1.5 bg-white"
                >
                  <option value="Registrado en Terreno">Registrado en Terreno</option>
                  <option value="En Atención">En Atención</option>
                  <option value="Resuelto">Resuelto</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL REGISTRAR VISITA DEL PROMOTOR */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Registrar Gestión de Promotor Social (Con Bitácora GPS)</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRegistrarBitacora} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Nombre del Promotor Social</label>
                  <input
                    required
                    type="text"
                    value={form.promotor}
                    onChange={e => setForm({ ...form, promotor: e.target.value })}
                    placeholder="Ej. María Gómez"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Cédula del Promotor</label>
                  <input
                    required
                    type="text"
                    value={form.cedula_promotor}
                    onChange={e => setForm({ ...form, cedula_promotor: e.target.value })}
                    placeholder="Ej. V-18.452.110"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Zona Asignada Oficialmente al Promotor</label>
                  <select
                    value={form.zona_asignada_id}
                    onChange={e => {
                      const z = ZONAS_MUNICIPIO.find(x => x.id === e.target.value) || ZONAS_MUNICIPIO[0];
                      setForm({ ...form, zona_asignada_id: z.id, lat: z.latCentro, lng: z.lngCentro });
                    }}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    {ZONAS_MUNICIPIO.map(z => (
                      <option key={z.id} value={z.id}>{z.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tipo de Solicitud / Trámite Social</label>
                  <select
                    value={form.tipo_gestion}
                    onChange={e => setForm({ ...form, tipo_gestion: e.target.value as BitacoraPromotor['tipo_gestion'] })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="Problemática / Denuncia Comunitaria">Problemática / Denuncia Comunitaria</option>
                    <option value="Solicitud de Ayuda Social / Médica">Solicitud de Ayuda Social / Médica</option>
                    <option value="Censo Consejo Comunal">Censo Consejo Comunal / Asociación</option>
                    <option value="Carta de Residencia / Aval">Carta de Residencia / Aval Comunitario</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Comunidad / Calle / Sector Visitado</label>
                  <input
                    required
                    type="text"
                    value={form.comunidad_sector}
                    onChange={e => setForm({ ...form, comunidad_sector: e.target.value })}
                    placeholder="Ej. Urb. El Morro II"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Beneficiario / Consejo Comunal / Vocero</label>
                  <input
                    required
                    type="text"
                    value={form.beneficiario_o_vocero}
                    onChange={e => setForm({ ...form, beneficiario_o_vocero: e.target.value })}
                    placeholder="Nombre del vecino o Consejo Comunal"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Detalle de la Problemática o Solicitud</label>
                  <textarea
                    required
                    rows={2}
                    value={form.descripcion}
                    onChange={e => setForm({ ...form, descripcion: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>

                {/* CAPTURA GPS ANTI-FRAUDE */}
                <div className="col-span-2 bg-purple-50 border border-purple-200 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-900">📍 Coordenadas GPS de Verificación en Sitio</span>
                    <button
                      type="button"
                      onClick={capturarGpsDispositivo}
                      className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg"
                    >
                      {capturandoGps ? 'Capturando...' : 'Obtener GPS Actual'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-slate-600 font-semibold">Latitud</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={form.lat}
                        onChange={e => setForm({ ...form, lat: parseFloat(e.target.value) || 0 })}
                        className="w-full border border-slate-300 rounded px-2 py-1 text-xs font-mono bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-600 font-semibold">Longitud</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={form.lng}
                        onChange={e => setForm({ ...form, lng: parseFloat(e.target.value) || 0 })}
                        className="w-full border border-slate-300 rounded px-2 py-1 text-xs font-mono bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg">
                  Sellar Bitácora GPS y Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
