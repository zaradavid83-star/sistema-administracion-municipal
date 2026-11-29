'use client';
import React, { useState, useEffect } from 'react';
import {
  Wrench, Building2, TreePine, Lightbulb, FileCheck, Plus, Search, X, CheckCircle2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type AreaOperativa = 'CONTROL_URBANO' | 'INFRAESTRUCTURA_OBRAS' | 'SERVICIOS_PUBLICOS';

interface SolicitudObraServicio {
  id: string;
  codigo: string;
  area: AreaOperativa;
  tipo_tramite: string;
  solicitante: string;
  ubicacion: string;
  fecha: string;
  inspector_responsable: string;
  estatus: 'En Inspección Técnica' | 'Aprobado / Otorgado' | 'Ejecutado' | 'Observado';
  observaciones: string;
}

const REGISTROS_INICIALES: SolicitudObraServicio[] = [
  {
    id: 'OBR-01',
    codigo: 'CU-VUF-2026-041',
    area: 'CONTROL_URBANO',
    tipo_tramite: 'Asignación de Variables Urbanas Fundamentales (VUF) y Conformidad de Uso',
    solicitante: 'Centro Empresarial San Diego Norte C.A.',
    ubicacion: 'Av. Intercomunal Don Julio Centeno, Parcela 14-B',
    fecha: '2026-11-20',
    inspector_responsable: 'Arq. Gabriela Padrón',
    estatus: 'Aprobado / Otorgado',
    observaciones: 'Cumple zonificación C-3 y retiros reglamentarios. Habilitado para licencia comercial.'
  },
  {
    id: 'OBR-02',
    codigo: 'CU-HAB-2026-019',
    area: 'CONTROL_URBANO',
    tipo_tramite: 'Permiso de Construcción / Constancia de Habitabilidad y Terminación de Obra',
    solicitante: 'Desarrollos Residenciales Valle Verde',
    ubicacion: 'Sector Monteserino, Calle Las Flores',
    fecha: '2026-11-24',
    inspector_responsable: 'Ing. Ricardo Tovar',
    estatus: 'En Inspección Técnica',
    observaciones: 'Verificación de planos sanitarios y conformidad bomberil previa.'
  },
  {
    id: 'OBR-03',
    codigo: 'INF-ROT-2026-008',
    area: 'INFRAESTRUCTURA_OBRAS',
    tipo_tramite: 'Permiso para Rotura de Pavimento / Calzada (Acometida de Agua y Fibra Óptica)',
    solicitante: 'Telecomunicaciones FibraNet C.A.',
    ubicacion: 'Av. 102 Zona Industrial Castillito',
    fecha: '2026-11-25',
    inspector_responsable: 'Ing. Miguel Herrera',
    estatus: 'Aprobado / Otorgado',
    observaciones: 'Fianza de reposición de capa asfáltica consignada.'
  },
  {
    id: 'OBR-04',
    codigo: 'SP-ALU-2026-112',
    area: 'SERVICIOS_PUBLICOS',
    tipo_tramite: 'Atención de Falla de Alumbrado Público y Poda Preventiva (Coord. I.A.M.A.)',
    solicitante: 'Comunidad Parque Residencial La Esmeralda',
    ubicacion: 'Av. Principal La Esmeralda, Manzana C',
    fecha: '2026-11-27',
    inspector_responsable: 'Cuadrilla Eléctrica #2',
    estatus: 'Ejecutado',
    observaciones: 'Sustituidas 14 luminarias LED de 150W y despeje de ramas en tendido eléctrico.'
  }
];

const TIPOS_POR_AREA: Record<AreaOperativa, string[]> = {
  CONTROL_URBANO: [
    'Asignación de Variables Urbanas Fundamentales (VUF)',
    'Permiso de Construcción Nueva / Ampliación / Remodelación / Demolición',
    'Constancia de Habitabilidad y Terminación de Obra',
    'Conformidad de Uso (Requisito para Licencia Comercial)',
    'Aprobación de Parcelamientos, Urbanismos y Cambios de Zonificación',
    'Inspección Técnica por Denuncia de Construcción Ilegal'
  ],
  INFRAESTRUCTURA_OBRAS: [
    'Permiso para Rotura de Pavimento, Aceras o Calzadas (Agua, Gas, Electricidad, Telecom)',
    'Inspección y Recepción de Obras de Urbanismo Privado',
    'Evaluación Técnica de Daños en Infraestructura Pública y Alumbrado',
    'Aprobación de Proyectos de Drenajes y Vialidad Interna'
  ],
  SERVICIOS_PUBLICOS: [
    'Solicitud de Poda, Tala o Trasplante de Árboles (En coordinación con I.A.M.A.)',
    'Reporte y Atención de Fallas en Alumbrado Público y Escombros Vegetales',
    'Autorización para Uso Temporal de Espacios Públicos (Plazas, Parques o Vías)'
  ]
};

export default function ObrasServiciosPage() {
  const [area, setArea] = useState<AreaOperativa>('CONTROL_URBANO');
  const [registros, setRegistros] = useState<SolicitudObraServicio[]>(REGISTROS_INICIALES);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    area: 'CONTROL_URBANO' as AreaOperativa,
    codigo: `OBR-2026-${Math.floor(100 + Math.random() * 900)}`,
    tipo_tramite: TIPOS_POR_AREA.CONTROL_URBANO[0],
    solicitante: '',
    ubicacion: '',
    fecha: new Date().toISOString().slice(0, 10),
    inspector_responsable: '',
    estatus: 'En Inspección Técnica' as SolicitudObraServicio['estatus'],
    observaciones: ''
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const [{ data }, { data: tgCfg }] = await Promise.all([
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_obras_servicios').maybeSingle(),
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_bot_telegram_tickets').maybeSingle()
        ]);
        const baseLista: SolicitudObraServicio[] = Array.isArray(data?.valor) && data.valor.length > 0 ? data.valor : REGISTROS_INICIALES;
        const botTickets: any[] = Array.isArray(tgCfg?.valor) ? tgCfg.valor : [];

        // Mostrar en Control Urbano / Obras SOLO los tickets del Bot Cheito que sean de Control Urbano o Vialidad/Obras
        const desdeBot: SolicitudObraServicio[] = botTickets
          .filter((t) => {
            const cod = String(t.tipo_codigo || '').toUpperCase();
            const dir = String(t.direccion_asignada || '').toUpperCase();
            return cod === 'DEN_CONTROL_URBANO' || cod === 'DEN_VIALIDAD_OBRAS' || dir.includes('CONTROL URBANO') || dir.includes('OBRAS');
          })
          .map((t) => {
            const esControlUrbano = String(t.tipo_codigo || '').toUpperCase() === 'DEN_CONTROL_URBANO' || String(t.direccion_asignada || '').toUpperCase().includes('CONTROL URBANO');
            return {
              id: t.id,
              codigo: t.id,
              area: (esControlUrbano ? 'CONTROL_URBANO' : 'SERVICIOS_PUBLICOS') as AreaOperativa,
              tipo_tramite: `🤖 [Bot Cheito] ${t.tipo_mensaje}`,
              solicitante: t.usuario_telegram || 'Ciudadano Telegram',
              ubicacion: `${t.sector || 'San Diego'} (${t.lat}, ${t.lng})`,
              fecha: (t.fecha_hora || '').slice(0, 10) || '2026-11-28',
              inspector_responsable: 'Asignado vía Bot Cheito',
              estatus: (t.estatus || '').includes('Atendido') ? 'Ejecutado' : 'En Inspección Técnica',
              observaciones: t.mensaje
            };
          });

        const idsExistentes = new Set(baseLista.map(r => r.id));
        setRegistros([...desdeBot.filter(d => !idsExistentes.has(d.id)), ...baseLista]);
      } catch {}
    };
    cargar();
  }, []);

  const guardar = async (nuevos: SolicitudObraServicio[]) => {
    setRegistros(nuevos);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_obras_servicios',
        valor: nuevos,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevo: SolicitudObraServicio = {
      id: `OBR-${Date.now().toString().slice(-4)}`,
      ...form
    };
    await guardar([nuevo, ...registros]);
    setShowModal(false);
  };

  const filtrados = registros.filter(r => r.area === area);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Wrench className="w-7 h-7 text-amber-600" />
            Control Urbano, Infraestructura, Obras y Servicios Públicos
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Variables urbanas, permisos de construcción, conformidad de uso, rotura de pavimento, alumbrado público, áreas verdes y uso de plazas.
          </p>
        </div>
        <button
          onClick={() => {
            setForm({
              ...form,
              area,
              tipo_tramite: TIPOS_POR_AREA[area][0],
              codigo: `OBR-2026-${Math.floor(100 + Math.random() * 900)}`
            });
            setShowModal(true);
          }}
          className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nuevo Permiso / Inspección Técnica
        </button>
      </div>

      {/* SELECTOR DE DIRECCIÓN OPERATIVA */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setArea('CONTROL_URBANO')}
          className={`p-4 rounded-xl border text-left transition-all ${
            area === 'CONTROL_URBANO' ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200' : 'bg-white border-slate-200'
          }`}
        >
          <Building2 className="w-5 h-5 text-amber-600 mb-2" />
          <h3 className="font-bold text-slate-800 text-sm">Control Urbano y Planeamiento</h3>
          <p className="text-xs text-slate-500 mt-0.5">Variables Urbanas (VUF), construcción, habitabilidad, conformidad de uso y parcelamientos.</p>
        </button>

        <button
          onClick={() => setArea('INFRAESTRUCTURA_OBRAS')}
          className={`p-4 rounded-xl border text-left transition-all ${
            area === 'INFRAESTRUCTURA_OBRAS' ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-200' : 'bg-white border-slate-200'
          }`}
        >
          <Wrench className="w-5 h-5 text-sky-600 mb-2" />
          <h3 className="font-bold text-slate-800 text-sm">Infraestructura y Obras Públicas</h3>
          <p className="text-xs text-slate-500 mt-0.5">Permisos de rotura de pavimento/calzada, recepción de obras, drenajes y vialidad.</p>
        </button>

        <button
          onClick={() => setArea('SERVICIOS_PUBLICOS')}
          className={`p-4 rounded-xl border text-left transition-all ${
            area === 'SERVICIOS_PUBLICOS' ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200' : 'bg-white border-slate-200'
          }`}
        >
          <Lightbulb className="w-5 h-5 text-emerald-600 mb-2" />
          <h3 className="font-bold text-slate-800 text-sm">Dirección de Servicios Públicos</h3>
          <p className="text-xs text-slate-500 mt-0.5">Alumbrado público, tala/poda con I.A.M.A., escombros vegetales y uso temporal de plazas.</p>
        </button>
      </div>

      {/* LISTA DE EXPEDIENTES */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {filtrados.map((item) => (
          <div key={item.id} className="p-5 hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded border border-slate-200">
                  {item.codigo}
                </span>
                <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                  {item.estatus}
                </span>
              </div>
              <h4 className="text-base font-bold text-slate-800">{item.tipo_tramite}</h4>
              <p className="text-xs text-slate-600">{item.observaciones}</p>
              <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
                <span><b>Solicitante:</b> {item.solicitante}</span>
                <span><b>Ubicación:</b> {item.ubicacion}</span>
                <span><b>Inspector / Cuadrilla:</b> {item.inspector_responsable}</span>
                <span><b>Fecha:</b> {item.fecha}</span>
              </div>
            </div>
            <div>
              <select
                value={item.estatus}
                onChange={e => {
                  const act = registros.map(r => r.id === item.id ? { ...r, estatus: e.target.value as SolicitudObraServicio['estatus'] } : r);
                  guardar(act);
                }}
                className="text-xs font-bold border border-slate-200 rounded-lg px-3 py-1.5 bg-white"
              >
                <option value="En Inspección Técnica">En Inspección Técnica</option>
                <option value="Aprobado / Otorgado">Aprobado / Otorgado</option>
                <option value="Ejecutado">Ejecutado</option>
                <option value="Observado">Observado</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL NUEVO */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Registrar Permiso, Obra o Servicio Público</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCrear} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dependencia</label>
                <select
                  value={form.area}
                  onChange={e => {
                    const nuevaArea = e.target.value as AreaOperativa;
                    setForm({ ...form, area: nuevaArea, tipo_tramite: TIPOS_POR_AREA[nuevaArea][0] });
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="CONTROL_URBANO">Control Urbano y Planeamiento</option>
                  <option value="INFRAESTRUCTURA_OBRAS">Infraestructura y Obras Públicas</option>
                  <option value="SERVICIOS_PUBLICOS">Dirección de Servicios Públicos</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Trámite / Actuación</label>
                <select
                  value={form.tipo_tramite}
                  onChange={e => setForm({ ...form, tipo_tramite: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {TIPOS_POR_AREA[form.area].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Solicitante / Comunidad / Empresa</label>
                <input
                  required
                  type="text"
                  value={form.solicitante}
                  onChange={e => setForm({ ...form, solicitante: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dirección / Ubicación Exacta</label>
                <input
                  required
                  type="text"
                  value={form.ubicacion}
                  onChange={e => setForm({ ...form, ubicacion: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Ingeniero / Inspector / Cuadrilla Asignada</label>
                <input
                  required
                  type="text"
                  value={form.inspector_responsable}
                  onChange={e => setForm({ ...form, inspector_responsable: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Observaciones Técnicas</label>
                <textarea
                  required
                  rows={2}
                  value={form.observaciones}
                  onChange={e => setForm({ ...form, observaciones: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg">
                  Registrar Expediente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
