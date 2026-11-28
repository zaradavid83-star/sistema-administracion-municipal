'use client';
import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet, Plus, Search, CheckCircle2, Clock, Building2, X, Send
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const DEPENDENCIAS_CIUDADANO = [
  {
    dependencia: 'Dirección de Desarrollo Urbano y Catastro',
    tramites: [
      'Inscripción y actualización de Ficha Catastral',
      'Emisión de Constancia de Empadronamiento Catastral',
      'Certificación de linderos y cabida / Rectificación de medidas',
      'Asignación de Variables Urbanas Fundamentales (VUF)',
      'Permiso de construcción nueva, ampliación, remodelación o demolición',
      'Constancia de Habitabilidad y Terminación de Obra',
      'Conformidad de Uso (requisito para licencia comercial)'
    ]
  },
  {
    dependencia: 'Dirección de Hacienda Municipal',
    tramites: [
      'Solicitud y renovación de Licencia de Actividades Económicas (Patente)',
      'Declaración y liquidación de ingresos brutos',
      'Solvencia Municipal de Inmuebles Urbanos (Derecho de Frente)',
      'Inscripción, liquidación y solvencia del Impuesto sobre Vehículos',
      'Permiso de Propaganda y Publicidad Comercial / Espectáculos Públicos',
      'Emisión de Solvencia Única Municipal'
    ]
  },
  {
    dependencia: 'Dirección de Desarrollo Social y Participación Ciudadana',
    tramites: [
      'Emisión de Carta de Residencia y Aval Comunitario',
      'Solicitud de Ayuda Económica o Social (Medicamentos, Estudios Médicos, Enseres)',
      'Inscripción en Programa de Adulto Mayor o Personas con Discapacidad',
      'Registro y actualización de Consejo Comunal o Asociación de Vecinos'
    ]
  },
  {
    dependencia: 'Dirección de Infraestructura, Obras y Servicios Públicos',
    tramites: [
      'Permiso para rotura de pavimento, aceras o calzadas (Agua, Gas, Electricidad, Telecom)',
      'Reporte de falla de alumbrado público o recolección de escombros vegetales',
      'Autorización para uso temporal de espacios públicos (Plazas o Parques)'
    ]
  },
  {
    dependencia: 'Sindicatura Municipal y Consultoría Jurídica',
    tramites: [
      'Tramitación de compra-venta, adjudicación o arrendamiento de terreno ejido',
      'Presentación de recurso administrativo o reclamo legal'
    ]
  },
  {
    dependencia: 'Policía Municipal (PM) y Vialidad (VIALSANDI)',
    tramites: [
      'Emisión de Constancia de Extravío de Documentos / Buena Conducta',
      'Solicitud de apoyo vial y resguardo preventivo para evento comunitario o escolar',
      'Certificación de impacto vial / Solicitud de reductor de velocidad o demarcación',
      'Permiso de cierre temporal de vía por mudanza o trabajos'
    ]
  }
];

export default function PortalTramitesMunicipalesPage() {
  const [nombreUsuario, setNombreUsuario] = useState('Contribuyente');
  const [docUsuario, setDocUsuario] = useState('V-00000000');
  const [misSolicitudes, setMisSolicitudes] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    dependencia: DEPENDENCIAS_CIUDADANO[0].dependencia,
    tramite: DEPENDENCIAS_CIUDADANO[0].tramites[0],
    direccion_inmueble: '',
    observaciones: ''
  });

  useEffect(() => {
    const user = localStorage.getItem('portal_user') || 'Contribuyente';
    const doc = localStorage.getItem('portal_doc') || 'V-00000000';
    setNombreUsuario(user);
    setDocUsuario(doc);
    cargarSolicitudes(doc);
  }, []);

  const cargarSolicitudes = async (doc: string) => {
    try {
      const { data } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_ventanilla_solicitudes')
        .maybeSingle();
      if (Array.isArray(data?.valor)) {
        setMisSolicitudes(data.valor);
      }
    } catch {}
  };

  const handleEnviarSolicitud = async (e: React.FormEvent) => {
    e.preventDefault();
    const nueva = {
      id: `SOL-${Date.now().toString().slice(-4)}`,
      expediente: `EXP-SD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      dependencia: form.dependencia,
      tramite: form.tramite,
      solicitante: nombreUsuario,
      identidad: docUsuario,
      direccion: form.direccion_inmueble,
      observaciones: form.observaciones,
      fecha: new Date().toISOString().slice(0, 10),
      estatus: 'Recibido en Ventanilla'
    };

    const actualizadas = [nueva, ...misSolicitudes];
    setMisSolicitudes(actualizadas);
    setShowModal(false);

    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_ventanilla_solicitudes',
        valor: actualizadas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const depObj = DEPENDENCIAS_CIUDADANO.find(d => d.dependencia === form.dependencia) || DEPENDENCIAS_CIUDADANO[0];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Ventanilla Única Digital del Contribuyente
          </span>
          <h1 className="text-2xl font-black mt-1">Trámites y Solicitudes ante la Alcaldía</h1>
          <p className="text-slate-300 text-xs mt-1">
            Inicia trámites de Catastro, Control Urbano, Hacienda, Cartas de Residencia, Ayudas Sociales, Obras Públicas, Ejidos, Policía y Vialidad sin salir de casa.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-3 bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs rounded-xl flex items-center gap-2 shrink-0 shadow-md"
        >
          <Plus className="w-4 h-4" />
          Nueva Solicitud Municipal
        </button>
      </div>

      {/* MIS EXPEDIENTES EN CURSO */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
            Mis Trámites y Expedientes Municipales ({misSolicitudes.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {misSolicitudes.map((s) => (
            <div key={s.id} className="p-5 hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-800 px-2.5 py-0.5 rounded border border-indigo-200">
                    {s.expediente}
                  </span>
                  <span className="text-xs font-bold text-slate-500">{s.fecha}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{s.tramite}</h3>
                <p className="text-xs text-slate-500">{s.dependencia} · Solicitante: {s.solicitante} ({s.identidad})</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 w-max">
                {s.estatus}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* CATÁLOGO RÁPIDO PARA EL CONTRIBUYENTE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DEPENDENCIAS_CIUDADANO.map((dep) => (
          <div key={dep.dependencia} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" />
              {dep.dependencia}
            </h3>
            <ul className="space-y-1.5">
              {dep.tramites.map((t) => (
                <li key={t} className="flex items-center justify-between gap-2 text-xs bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                  <span className="text-slate-700">{t}</span>
                  <button
                    onClick={() => {
                      setForm({ ...form, dependencia: dep.dependencia, tramite: t });
                      setShowModal(true);
                    }}
                    className="text-indigo-600 font-bold hover:underline shrink-0"
                  >
                    Solicitar →
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Solicitar Trámite ante la Alcaldía</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEnviarSolicitud} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dirección Municipal</label>
                <select
                  value={form.dependencia}
                  onChange={e => {
                    const d = DEPENDENCIAS_CIUDADANO.find(x => x.dependencia === e.target.value) || DEPENDENCIAS_CIUDADANO[0];
                    setForm({ ...form, dependencia: d.dependencia, tramite: d.tramites[0] });
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {DEPENDENCIAS_CIUDADANO.map(d => <option key={d.dependencia} value={d.dependencia}>{d.dependencia}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Trámite a Solicitar</label>
                <select
                  value={form.tramite}
                  onChange={e => setForm({ ...form, tramite: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {depObj.tramites.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dirección / Sector del Inmueble o Comunidad</label>
                <input
                  required
                  type="text"
                  value={form.direccion_inmueble}
                  onChange={e => setForm({ ...form, direccion_inmueble: e.target.value })}
                  placeholder="Ej. Urb. La Esmeralda / Zona Industrial"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Descripción o Recaudos Adjuntos</label>
                <textarea
                  required
                  rows={3}
                  value={form.observaciones}
                  onChange={e => setForm({ ...form, observaciones: e.target.value })}
                  placeholder="Indique los detalles de su solicitud..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg flex items-center gap-1.5">
                  <Send className="w-4 h-4" /> Enviar a Ventanilla Única
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
