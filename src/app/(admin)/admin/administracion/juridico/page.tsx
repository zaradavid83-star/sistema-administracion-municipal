'use client';
import React, { useState, useEffect } from 'react';
import {
  Scale, FileText, Building2, Gavel, UserCheck, Landmark, Plus, Search,
  CheckCircle2, Clock, AlertTriangle, X, Download
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type TabJuridico = 'CONTRATOS_EJIDOS' | 'ORDENANZAS' | 'LITIGIOS' | 'PERSONAL_MINISTERIOS';

interface ExpedienteLegal {
  id: string;
  categoria: TabJuridico;
  codigo: string;
  titulo: string;
  dependencia_o_contraparte: string;
  tipo_acto: string;
  fecha: string;
  estatus: 'Vigente' | 'En Sustanciación' | 'Aprobado' | 'Cerrado' | 'Ante Ministerio';
  resumen: string;
  responsable_abogado: string;
}

const EXPEDIENTES_INICIALES: ExpedienteLegal[] = [
  {
    id: 'JUR-001',
    categoria: 'CONTRATOS_EJIDOS',
    codigo: 'SIN-EJ-2026-014',
    titulo: 'Adjudicación y Arrendamiento de Terreno Ejido Zona Industrial Lote B-4',
    dependencia_o_contraparte: 'Inversiones Metalmecánicas San Diego C.A.',
    tipo_acto: 'Arrendamiento de Terreno Ejido',
    fecha: '2026-11-10',
    estatus: 'Vigente',
    resumen: 'Contrato de arrendamiento con opción a compra-venta de parcela municipal de 1.800 m2 previa certificación catastral.',
    responsable_abogado: 'Dra. Elena Rojas (Sindicatura)'
  },
  {
    id: 'JUR-002',
    categoria: 'CONTRATOS_EJIDOS',
    codigo: 'CJ-CON-2026-089',
    titulo: 'Convenio de Comodato y Adopción de Áreas Verdes Parque Metropolitano',
    dependencia_o_contraparte: 'Asociación de Industriales / IAMFUCOSANDI',
    tipo_acto: 'Convenio / Comodato Institucional',
    fecha: '2026-11-15',
    estatus: 'Aprobado',
    resumen: 'Revisión y elaboración legal de convenio de mantenimiento paisajístico y ornato público.',
    responsable_abogado: 'Dr. Carlos Méndez (Consultoría Jurídica)'
  },
  {
    id: 'JUR-003',
    categoria: 'ORDENANZAS',
    codigo: 'ORD-MUN-2026-005',
    titulo: 'Reforma Parcial de la Ordenanza de Impuesto sobre Actividades Económicas y Tasas',
    dependencia_o_contraparte: 'Concejo Municipal / Dirección de Hacienda',
    tipo_acto: 'Ordenanza Municipal',
    fecha: '2026-10-28',
    estatus: 'Vigente',
    resumen: 'Publicada en Gaceta Municipal Extraordinaria N° 412. Armonización tributaria y clasificadores.',
    responsable_abogado: 'Dra. Elena Rojas (Sindicatura)'
  },
  {
    id: 'JUR-004',
    categoria: 'LITIGIOS',
    codigo: 'SIN-DEM-2026-022',
    titulo: 'Sustanciación de Recurso Jerárquico por Clausura de Obra sin Variables Urbanas',
    dependencia_o_contraparte: 'Constructora del Centro C.A. vs. Control Urbano',
    tipo_acto: 'Recurso Administrativo / Demanda',
    fecha: '2026-11-19',
    estatus: 'En Sustanciación',
    resumen: 'Defensa patrimonial y representación judicial ante Tribunal Contencioso Administrativo.',
    responsable_abogado: 'Dr. Marcos Silva (Sindicatura)'
  },
  {
    id: 'JUR-005',
    categoria: 'PERSONAL_MINISTERIOS',
    codigo: 'CJ-NOM-2026-103',
    titulo: 'Resolución de Nombramiento de Directores de Entes Descentralizados y Seguimiento Ministerial',
    dependencia_o_contraparte: 'Despacho del Alcalde / Ministerio de Planificación',
    tipo_acto: 'Nombramiento / Seguimiento Ministerial',
    fecha: '2026-11-22',
    estatus: 'Ante Ministerio',
    resumen: 'Expediente administrativo de nombramientos, remociones y rendición ante entes nacionales.',
    responsable_abogado: 'Dr. Carlos Méndez (Consultoría Jurídica)'
  }
];

export default function SindicaturaJuridicoPage() {
  const [tab, setTab] = useState<TabJuridico>('CONTRATOS_EJIDOS');
  const [expedientes, setExpedientes] = useState<ExpedienteLegal[]>(EXPEDIENTES_INICIALES);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    categoria: 'CONTRATOS_EJIDOS' as TabJuridico,
    codigo: '',
    titulo: '',
    dependencia_o_contraparte: '',
    tipo_acto: 'Contrato / Convenio',
    fecha: new Date().toISOString().slice(0, 10),
    estatus: 'En Sustanciación' as ExpedienteLegal['estatus'],
    resumen: '',
    responsable_abogado: ''
  });

  useEffect(() => {
    const cargarGuardados = async () => {
      try {
        const { data } = await supabase
          .from('sistema_config')
          .select('valor')
          .eq('id', 'municipal_expedientes_juridicos')
          .maybeSingle();
        if (Array.isArray(data?.valor) && data.valor.length > 0) {
          setExpedientes(data.valor);
        }
      } catch {}
    };
    cargarGuardados();
  }, []);

  const guardarExpedientes = async (nuevos: ExpedienteLegal[]) => {
    setExpedientes(nuevos);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_expedientes_juridicos',
        valor: nuevos,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevo: ExpedienteLegal = {
      id: `JUR-${Date.now().toString().slice(-4)}`,
      ...form
    };
    await guardarExpedientes([nuevo, ...expedientes]);
    setShowModal(false);
    setForm({
      categoria: tab,
      codigo: '',
      titulo: '',
      dependencia_o_contraparte: '',
      tipo_acto: 'Contrato / Convenio',
      fecha: new Date().toISOString().slice(0, 10),
      estatus: 'En Sustanciación',
      resumen: '',
      responsable_abogado: ''
    });
  };

  const filtrados = expedientes.filter(x => {
    if (x.categoria !== tab) return false;
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      x.codigo.toLowerCase().includes(s) ||
      x.titulo.toLowerCase().includes(s) ||
      x.dependencia_o_contraparte.toLowerCase().includes(s) ||
      x.tipo_acto.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Scale className="w-7 h-7 text-purple-600" />
            Sindicatura Municipal y Consultoría Jurídica
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Defensa patrimonial, terrenos ejidos, contratos, ordenanzas municipales, demandas, amonestaciones, nombramientos, remociones y seguimiento ante ministerios.
          </p>
        </div>
        <button
          onClick={() => { setForm({ ...form, categoria: tab }); setShowModal(true); }}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Registrar Expediente / Acto Legal
        </button>
      </div>

      {/* PESTAÑAS DE COMPETENCIA SEGÚN ESQUEMA MUNICIPAL */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => setTab('CONTRATOS_EJIDOS')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'CONTRATOS_EJIDOS' ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <Building2 className="w-5 h-5 text-purple-600" />
            <span className="text-xs font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
              {expedientes.filter(e => e.categoria === 'CONTRATOS_EJIDOS').length}
            </span>
          </div>
          <h3 className="font-bold text-slate-800 text-sm mt-2">Contratos, Bienes y Ejidos</h3>
          <p className="text-xs text-slate-500 mt-0.5">Compra-venta, adjudicación y arrendamiento de ejidos, comodatos y convenios.</p>
        </button>

        <button
          onClick={() => setTab('ORDENANZAS')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'ORDENANZAS' ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <FileText className="w-5 h-5 text-indigo-600" />
            <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
              {expedientes.filter(e => e.categoria === 'ORDENANZAS').length}
            </span>
          </div>
          <h3 className="font-bold text-slate-800 text-sm mt-2">Ordenanzas Municipales</h3>
          <p className="text-xs text-slate-500 mt-0.5">Repositorio de ordenanzas vigentes, reglamentos, decretos y gacetas.</p>
        </button>

        <button
          onClick={() => setTab('LITIGIOS')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'LITIGIOS' ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-200' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <Gavel className="w-5 h-5 text-rose-600" />
            <span className="text-xs font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">
              {expedientes.filter(e => e.categoria === 'LITIGIOS').length}
            </span>
          </div>
          <h3 className="font-bold text-slate-800 text-sm mt-2">Demandas y Recursos</h3>
          <p className="text-xs text-slate-500 mt-0.5">Representación judicial/extrajudicial y recursos contra actos administrativos.</p>
        </button>

        <button
          onClick={() => setTab('PERSONAL_MINISTERIOS')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'PERSONAL_MINISTERIOS' ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <Landmark className="w-5 h-5 text-amber-600" />
            <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
              {expedientes.filter(e => e.categoria === 'PERSONAL_MINISTERIOS').length}
            </span>
          </div>
          <h3 className="font-bold text-slate-800 text-sm mt-2">Actos de Personal y Ministerios</h3>
          <p className="text-xs text-slate-500 mt-0.5">Amonestaciones, nombramientos, remociones y seguimiento ante ministerios.</p>
        </button>
      </div>

      {/* BUSCADOR Y TABLA */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por número de expediente, título, contraparte o ministerio..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500/20"
            />
          </div>
          <span className="text-xs font-bold text-slate-500">
            Mostrando {filtrados.length} expediente(s)
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {filtrados.map((item) => (
            <div key={item.id} className="p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded border border-slate-200">
                    {item.codigo}
                  </span>
                  <span className="text-xs font-bold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full">
                    {item.tipo_acto}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    item.estatus === 'Vigente' || item.estatus === 'Aprobado'
                      ? 'bg-emerald-100 text-emerald-800'
                      : item.estatus === 'Ante Ministerio'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-sky-100 text-sky-800'
                  }`}>
                    {item.estatus}
                  </span>
                </div>
                <h4 className="text-base font-bold text-slate-800">{item.titulo}</h4>
                <p className="text-xs text-slate-600">{item.resumen}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span><b>Contraparte / Ente:</b> {item.dependencia_o_contraparte}</span>
                  <span><b>Abogado Responsable:</b> {item.responsable_abogado}</span>
                  <span><b>Fecha:</b> {item.fecha}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={item.estatus}
                  onChange={e => {
                    const actualizados = expedientes.map(x =>
                      x.id === item.id ? { ...x, estatus: e.target.value as ExpedienteLegal['estatus'] } : x
                    );
                    guardarExpedientes(actualizados);
                  }}
                  className="text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700"
                >
                  <option value="En Sustanciación">En Sustanciación</option>
                  <option value="Vigente">Vigente</option>
                  <option value="Aprobado">Aprobado</option>
                  <option value="Ante Ministerio">Ante Ministerio</option>
                  <option value="Cerrado">Cerrado</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL NUEVO EXPEDIENTE */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">Registrar Nuevo Acto o Expediente Legal</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCrear} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Área Jurídica</label>
                  <select
                    value={form.categoria}
                    onChange={e => setForm({ ...form, categoria: e.target.value as TabJuridico })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="CONTRATOS_EJIDOS">Contratos, Bienes y Ejidos</option>
                    <option value="ORDENANZAS">Ordenanzas Municipales</option>
                    <option value="LITIGIOS">Demandas y Recursos</option>
                    <option value="PERSONAL_MINISTERIOS">Amonestaciones, Nombramientos y Ministerios</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Código de Expediente</label>
                  <input
                    required
                    type="text"
                    value={form.codigo}
                    onChange={e => setForm({ ...form, codigo: e.target.value })}
                    placeholder="Ej. SIN-EJ-2026-030"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Título del Acto / Expediente</label>
                  <input
                    required
                    type="text"
                    value={form.titulo}
                    onChange={e => setForm({ ...form, titulo: e.target.value })}
                    placeholder="Ej. Contrato de Arrendamiento de Ejido / Ordenanza / Nombramiento"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tipo de Acto</label>
                  <select
                    value={form.tipo_acto}
                    onChange={e => setForm({ ...form, tipo_acto: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="Compra-Venta / Arrendamiento Ejido">Compra-Venta / Arrendamiento Ejido</option>
                    <option value="Contrato / Comodato / Convenio">Contrato / Comodato / Convenio</option>
                    <option value="Ordenanza Municipal">Ordenanza Municipal</option>
                    <option value="Demanda / Recurso Administrativo">Demanda / Recurso Administrativo</option>
                    <option value="Nombramiento / Remoción">Nombramiento / Remoción</option>
                    <option value="Amonestación Administrativa">Amonestación Administrativa</option>
                    <option value="Seguimiento ante Ministerio">Seguimiento ante Ministerio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Contraparte / Dirección / Ministerio</label>
                  <input
                    required
                    type="text"
                    value={form.dependencia_o_contraparte}
                    onChange={e => setForm({ ...form, dependencia_o_contraparte: e.target.value })}
                    placeholder="Ej. Ministerio / Empresa / Funcionario"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Abogado Responsable</label>
                  <input
                    required
                    type="text"
                    value={form.responsable_abogado}
                    onChange={e => setForm({ ...form, responsable_abogado: e.target.value })}
                    placeholder="Ej. Dra. Elena Rojas"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha</label>
                  <input
                    required
                    type="date"
                    value={form.fecha}
                    onChange={e => setForm({ ...form, fecha: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Resumen Jurídico y Observaciones</label>
                  <textarea
                    required
                    rows={3}
                    value={form.resumen}
                    onChange={e => setForm({ ...form, resumen: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg">
                  Guardar Expediente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
