'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Shield, Flame, Camera, Truck, MapPin, Radio, Plus, AlertTriangle, CheckCircle2,
  FileCheck, GraduationCap, X, Navigation
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[380px] flex items-center justify-center bg-slate-900 text-cyan-400 text-sm rounded-xl">
      Cargando Centro Táctico GPS de Policía Municipal y Cuerpo de Bomberos...
    </div>
  )
});

type FiltroMapaSeguridad = 'TODOS' | 'PATRULLAS' | 'PUNTOS_CONTROL' | 'GRUAS' | 'CAMARAS' | 'BOMBEROS';

const UNIDADES_TACTICAS = [
  // Patrullas y Zonas de Patrullaje
  { id: 'PM-01', categoria: 'PATRULLAS', identidad: 'PM-PAT-01', contribuyente: '🚓 Patrulla PM-01 (Cuadrante Norte - Los Andes / El Morro)', tipo: 'Patrulla Policial', clasificacion: 'En Patrullaje', solvente: true, lat: 10.2735, lng: -67.9542, detalle: 'Oficial Jefe C. Mendoza · 38 km/h · GPS Activo' },
  { id: 'PM-02', categoria: 'PATRULLAS', identidad: 'PM-PAT-02', contribuyente: '🚓 Patrulla PM-02 (Cuadrante Centro - Pueblo de San Diego)', tipo: 'Patrulla Policial', clasificacion: 'En Patrullaje', solvente: true, lat: 10.2610, lng: -67.9518, detalle: 'Supervisor J. Blanco · 25 km/h · GPS Activo' },
  { id: 'PM-03', categoria: 'PATRULLAS', identidad: 'PM-PAT-03', contribuyente: '🚓 Patrulla Motorizada PM-M08 (Cuadrante Sur - La Esmeralda)', tipo: 'Patrulla Motorizada', clasificacion: 'En Patrullaje', solvente: true, lat: 10.2392, lng: -67.9605, detalle: 'Brigada Motorizada · Respuesta Rápida' },
  // Puntos de Control Policial
  { id: 'PAC-01', categoria: 'PUNTOS_CONTROL', identidad: 'PM-PAC-01', contribuyente: '🛡️ Punto de Control Policial - Distribuidor Intercomunal', tipo: 'Punto de Control', clasificacion: 'Fijo 24/7', solvente: true, lat: 10.2498, lng: -67.9610, detalle: '6 Funcionarios · Verificación vehicular activa' },
  { id: 'PAC-02', categoria: 'PUNTOS_CONTROL', identidad: 'PM-PAC-02', contribuyente: '🛡️ Punto de Control Policial - Acceso Zona Industrial', tipo: 'Punto de Control', clasificacion: 'Móvil', solvente: true, lat: 10.2340, lng: -67.9655, detalle: '4 Funcionarios · Control de carga pesada' },
  // Grúas de Apoyo Policial
  { id: 'GRU-01', categoria: 'GRUAS', identidad: 'PM-GRU-01', contribuyente: '🏗️ Grúa Policial de Apoyo Vial G-04 (Tránsito Terrestre)', tipo: 'Grúa Policial', clasificacion: 'Disponible', solvente: true, lat: 10.2580, lng: -67.9590, detalle: 'Plataforma hidráulica · En espera de despacho' },
  { id: 'GRU-02', categoria: 'GRUAS', identidad: 'PM-GRU-02', contribuyente: '🏗️ Grúa Policial de Apoyo Vial G-07 (Asistencia Sur)', tipo: 'Grúa Policial', clasificacion: 'En Operativo', solvente: true, lat: 10.2430, lng: -67.9625, detalle: 'Remolcando vehículo accidentado en Av. Intercomunal' },
  // Cámaras de Seguridad en Semáforos
  { id: 'CAM-01', categoria: 'CAMARAS', identidad: 'CAM-SEM-01', contribuyente: '📹 Cámara Semáforo Av. Intercomunal Norte (4K ONLINE)', tipo: 'Cámara Semáforo', clasificacion: 'Videovigilancia', solvente: true, lat: 10.2650, lng: -67.9565, detalle: 'Intersección despejada · Semáforo operativo' },
  { id: 'CAM-02', categoria: 'CAMARAS', identidad: 'CAM-SEM-02', contribuyente: '📹 Cámara Semáforo Cruce Zona Industrial (4K ONLINE)', tipo: 'Cámara Semáforo', clasificacion: 'Videovigilancia', solvente: true, lat: 10.2410, lng: -67.9640, detalle: 'Lector de placas activo · Flujo normal' },
  // Camiones y Ambulancias de Bomberos SD
  { id: 'BOM-01', categoria: 'BOMBEROS', identidad: 'BOM-CAM-01', contribuyente: '🚒 Camión Supresión de Incendios B-01 (Bomberos SD)', tipo: 'Camión Bomberos', clasificacion: 'Guardia Activa', solvente: true, lat: 10.2545, lng: -67.9585, detalle: '4.000 Litros · Equipo de rescate hidráulico' },
  { id: 'BOM-02', categoria: 'BOMBEROS', identidad: 'BOM-AMB-01', contribuyente: '🚑 Ambulancia Soporte Vital Avanzado AMB-01 (Bomberos SD)', tipo: 'Ambulancia Bomberos', clasificacion: 'En Ruta GPS', solvente: true, lat: 10.2688, lng: -67.9512, detalle: 'Atención prehospitalaria · 2 Paramédicos' },
  { id: 'BOM-03', categoria: 'BOMBEROS', identidad: 'BOM-RES-02', contribuyente: '🚒 Unidad de Rescate y Materiales Peligrosos R-02', tipo: 'Unidad Rescate', clasificacion: 'Operativa', solvente: true, lat: 10.2470, lng: -67.9555, detalle: 'Especialidad HazMat y control de riesgos' },
];

interface GestionSeguridadBomberos {
  id: string;
  ente: 'POLICIA_PM' | 'BOMBEROS_SD';
  tipo: string;
  solicitante_o_empresa: string;
  ubicacion: string;
  prioridad: 'EMERGENCIA CRÍTICA' | 'ALTA' | 'ORDINARIA';
  fecha: string;
  estatus: 'En Despacho / Inspección' | 'Certificado / Emitido' | 'Finalizado';
  detalle: string;
}

const GESTIONES_INICIALES: GestionSeguridadBomberos[] = [
  {
    id: 'SEG-01',
    ente: 'BOMBEROS_SD',
    tipo: 'Certificación de Conformidad Bomberil (Local Comercial / Evento)',
    solicitante_o_empresa: 'Supermercado Central San Diego C.A.',
    ubicacion: 'Av. Don Julio Centeno, C.C. Metro Plaza',
    prioridad: 'ORDINARIA',
    fecha: '2026-11-28',
    estatus: 'Certificado / Emitido',
    detalle: 'Extintores, lámparas de emergencia, rociadores y salidas de evacuación aprobados.'
  },
  {
    id: 'SEG-02',
    ente: 'BOMBEROS_SD',
    tipo: 'Taller de Formación de Brigadas de Seguridad e Incendios (Empresas / Comunidades)',
    solicitante_o_empresa: 'Planta Industrial Alimentos del Centro (28 Brigadistas)',
    ubicacion: 'Zona Industrial Castillito, Calle 97',
    prioridad: 'ORDINARIA',
    fecha: '2026-11-27',
    estatus: 'Finalizado',
    detalle: 'Curso práctico de primeros auxilios, manejo de extintores CO2/PQS y plan de desalojo.'
  },
  {
    id: 'SEG-03',
    ente: 'POLICIA_PM',
    tipo: 'Acta Policial por Accidente de Tránsito Menor (Choque Simple sin Lesionados)',
    solicitante_o_empresa: 'Conductores: V-14.220.118 / V-19.882.004',
    ubicacion: 'Semáforo Redoma La Esmeralda (Captado por Cámara CAM-02)',
    prioridad: 'ALTA',
    fecha: '2026-11-28',
    estatus: 'Finalizado',
    detalle: 'Levantamiento vial ejecutado por Patrulla PM-03 y apoyo de Grúa G-07.'
  },
  {
    id: 'SEG-04',
    ente: 'POLICIA_PM',
    tipo: 'Constancia de Extravío de Documentos / Certificado de Buena Conducta',
    solicitante_o_empresa: 'Ciudadano: Pedro Antonio Linares (V-16.543.910)',
    ubicacion: 'Comandancia General Policía Municipal',
    prioridad: 'ORDINARIA',
    fecha: '2026-11-28',
    estatus: 'Certificado / Emitido',
    detalle: 'Emitida con código de validación QR municipal.'
  }
];

export default function SeguridadCiudadanaPage() {
  const [filtroMapa, setFiltroMapa] = useState<FiltroMapaSeguridad>('TODOS');
  const [gestiones, setGestiones] = useState<GestionSeguridadBomberos[]>(GESTIONES_INICIALES);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    ente: 'BOMBEROS_SD' as GestionSeguridadBomberos['ente'],
    tipo: 'Certificación de Conformidad Bomberil (Local Comercial / Evento)',
    solicitante_o_empresa: '',
    ubicacion: '',
    prioridad: 'ORDINARIA' as GestionSeguridadBomberos['prioridad'],
    fecha: new Date().toISOString().slice(0, 10),
    estatus: 'En Despacho / Inspección' as GestionSeguridadBomberos['estatus'],
    detalle: ''
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await supabase
          .from('sistema_config')
          .select('valor')
          .eq('id', 'municipal_seguridad_bomberos')
          .maybeSingle();
        if (Array.isArray(data?.valor) && data.valor.length > 0) {
          setGestiones(data.valor);
        }
      } catch {}
    };
    cargar();
  }, []);

  const guardar = async (nuevos: GestionSeguridadBomberos[]) => {
    setGestiones(nuevos);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_seguridad_bomberos',
        valor: nuevos,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevo: GestionSeguridadBomberos = {
      id: `SEG-${Date.now().toString().slice(-4)}`,
      ...form
    };
    await guardar([nuevo, ...gestiones]);
    setShowModal(false);
  };

  const unidadesFiltradas = (filtroMapa === 'TODOS'
    ? UNIDADES_TACTICAS
    : UNIDADES_TACTICAS.filter(u => u.categoria === filtroMapa)
  ).map(u => ({ ...u, deuda_total: 0, facturas_pendientes: 0 }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Shield className="w-7 h-7 text-blue-600" />
            Policía Municipal (PM) y Cuerpo de Bomberos de San Diego
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Monitoreo GPS en tiempo real de patrullas, zonas de patrullaje, puntos de control, grúas policiales, cámaras de semáforos, camiones/ambulancias de bomberos, permisos y talleres.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nuevo Trámite / Taller / Despacho
        </button>
      </div>

      {/* TARJETAS TÁCTICAS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <button onClick={() => setFiltroMapa('PATRULLAS')} className={`p-3.5 rounded-xl border text-left ${filtroMapa === 'PATRULLAS' ? 'bg-blue-50 border-blue-500' : 'bg-white border-slate-200'}`}>
          <span className="text-xs font-bold text-blue-700 uppercase">🚓 Patrullas GPS</span>
          <p className="text-2xl font-black text-slate-800 mt-1">3 Activas</p>
          <span className="text-[11px] text-slate-500">Zonas Norte, Centro y Sur</span>
        </button>
        <button onClick={() => setFiltroMapa('PUNTOS_CONTROL')} className={`p-3.5 rounded-xl border text-left ${filtroMapa === 'PUNTOS_CONTROL' ? 'bg-indigo-50 border-indigo-500' : 'bg-white border-slate-200'}`}>
          <span className="text-xs font-bold text-indigo-700 uppercase">🛡️ Puntos Control</span>
          <p className="text-2xl font-black text-slate-800 mt-1">2 PAC</p>
          <span className="text-[11px] text-slate-500">Distribuidor y Z. Industrial</span>
        </button>
        <button onClick={() => setFiltroMapa('GRUAS')} className={`p-3.5 rounded-xl border text-left ${filtroMapa === 'GRUAS' ? 'bg-amber-50 border-amber-500' : 'bg-white border-slate-200'}`}>
          <span className="text-xs font-bold text-amber-700 uppercase">🏗️ Grúas Policiales</span>
          <p className="text-2xl font-black text-slate-800 mt-1">2 Grúas</p>
          <span className="text-[11px] text-slate-500">Apoyo Tránsito Terrestre</span>
        </button>
        <button onClick={() => setFiltroMapa('CAMARAS')} className={`p-3.5 rounded-xl border text-left ${filtroMapa === 'CAMARAS' ? 'bg-cyan-50 border-cyan-500' : 'bg-white border-slate-200'}`}>
          <span className="text-xs font-bold text-cyan-700 uppercase">📹 Cámaras Semáforos</span>
          <p className="text-2xl font-black text-slate-800 mt-1">100% Online</p>
          <span className="text-[11px] text-slate-500">Intersecciones monitoreadas</span>
        </button>
        <button onClick={() => setFiltroMapa('BOMBEROS')} className={`p-3.5 rounded-xl border text-left ${filtroMapa === 'BOMBEROS' ? 'bg-red-50 border-red-500' : 'bg-white border-slate-200'}`}>
          <span className="text-xs font-bold text-red-700 uppercase">🚒 Bomberos / Amb.</span>
          <p className="text-2xl font-black text-slate-800 mt-1">3 Unidades</p>
          <span className="text-[11px] text-slate-500">Camiones y Ambulancias GPS</span>
        </button>
      </div>

      {/* MAPA TÁCTICO DE PATRULLAJE, GRÚAS, CÁMARAS Y BOMBEROS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Radio className="w-5 h-5 text-red-600 animate-pulse" />
              Mapa Táctico GPS en Tiempo Real — Policía Municipal y Cuerpo de Bomberos
            </h2>
            <p className="text-xs text-slate-500">
              Visualización simultánea de zonas de patrullaje, patrullas, puntos de control, grúas de apoyo, cámaras de semáforos y unidades de bomberos.
            </p>
          </div>
          <button
            onClick={() => setFiltroMapa('TODOS')}
            className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold"
          >
            Mostrar Todas las Unidades ({UNIDADES_TACTICAS.length})
          </button>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 h-[380px]">
          <AseoMapaContribuyentes
            puntos={unidadesFiltradas}
            focusedPoint={unidadesFiltradas[0] || null}
            onSelectPunto={() => {}}
          />
        </div>
      </div>

      {/* TRÁMITES DE BOMBEROS, TALLERES DE BRIGADAS Y ACTUACIONES POLICIALES */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
            Permisos de Bomberos, Talleres de Brigadas contra Incendios y Actuaciones Policiales
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {gestiones.map((g) => (
            <div key={g.id} className="p-5 hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    g.ente === 'BOMBEROS_SD' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {g.ente === 'BOMBEROS_SD' ? '🚒 Cuerpo de Bomberos SD' : '🚓 Policía Municipal PM'}
                  </span>
                  <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded">
                    {g.estatus}
                  </span>
                  <span className="text-xs text-slate-400">{g.fecha}</span>
                </div>
                <h4 className="text-base font-bold text-slate-800">{g.tipo}</h4>
                <p className="text-xs text-slate-600">{g.detalle}</p>
                <p className="text-xs text-slate-500">
                  <b>Solicitante / Empresa / Comunidad:</b> {g.solicitante_o_empresa} · <b>Ubicación:</b> {g.ubicacion}
                </p>
              </div>
              <div>
                <select
                  value={g.estatus}
                  onChange={e => {
                    const act = gestiones.map(x => x.id === g.id ? { ...x, estatus: e.target.value as GestionSeguridadBomberos['estatus'] } : x);
                    guardar(act);
                  }}
                  className="text-xs font-bold border border-slate-200 rounded-lg px-3 py-1.5 bg-white"
                >
                  <option value="En Despacho / Inspección">En Despacho / Inspección</option>
                  <option value="Certificado / Emitido">Certificado / Emitido</option>
                  <option value="Finalizado">Finalizado</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL NUEVO REGISTRO */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Registrar Trámite, Taller o Despacho</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCrear} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Instituto Autónomo</label>
                <select
                  value={form.ente}
                  onChange={e => setForm({ ...form, ente: e.target.value as GestionSeguridadBomberos['ente'] })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="BOMBEROS_SD">Instituto Autónomo Cuerpo de Bomberos de San Diego</option>
                  <option value="POLICIA_PM">Instituto Autónomo Policía Municipal de San Diego (PM)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tipo de Trámite / Taller / Operativo</label>
                <select
                  value={form.tipo}
                  onChange={e => setForm({ ...form, tipo: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="Certificación de Conformidad Bomberil (Local Comercial / Evento)">Certificación de Conformidad Bomberil (Local Comercial / Evento)</option>
                  <option value="Aprobación de Planos de Sistemas contra Incendios">Aprobación de Planos de Sistemas contra Incendios</option>
                  <option value="Permiso para Materiales Peligrosos o Inflamables">Permiso para Materiales Peligrosos o Inflamables</option>
                  <option value="Taller contra Incendios a Comunidades / Brigadas para Empresas">Taller contra Incendios a Comunidades / Brigadas para Empresas</option>
                  <option value="Acta Policial por Accidente de Tránsito Menor (Choque Simple)">Acta Policial por Accidente de Tránsito Menor (Choque Simple)</option>
                  <option value="Constancia de Extravío de Documentos / Buena Conducta">Constancia de Extravío de Documentos / Buena Conducta</option>
                  <option value="Solicitud de Apoyo Vial y Resguardo para Evento">Solicitud de Apoyo Vial y Resguardo para Evento</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Empresa / Comunidad / Ciudadano</label>
                <input
                  required
                  type="text"
                  value={form.solicitante_o_empresa}
                  onChange={e => setForm({ ...form, solicitante_o_empresa: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Ubicación / Sector</label>
                <input
                  required
                  type="text"
                  value={form.ubicacion}
                  onChange={e => setForm({ ...form, ubicacion: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Detalle de la Inspección / Taller / Actuación</label>
                <textarea
                  required
                  rows={2}
                  value={form.detalle}
                  onChange={e => setForm({ ...form, detalle: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg">
                  Guardar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
