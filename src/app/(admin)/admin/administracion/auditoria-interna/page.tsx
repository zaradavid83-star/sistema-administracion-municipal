'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldAlert, Calendar, Building2, FileCheck, Plus, Search, CheckCircle2,
  Clock, AlertTriangle, Eye, X, ExternalLink
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface VisitaAuditoria {
  id: string;
  codigo_acta: string;
  direccion_auditada: string;
  documentos_revisar: string;
  fecha_programada: string;
  hora: string;
  auditor_asignado: string;
  estatus: 'Programada' | 'En Curso' | 'Concluida sin Hallazgos' | 'Con Observaciones';
  hallazgos: string;
}

const VISITAS_INICIALES: VisitaAuditoria[] = [
  {
    id: 'VIS-01',
    codigo_acta: 'AUD-VIS-2026-011',
    direccion_auditada: 'Dirección de Administración y Finanzas',
    documentos_revisar: 'Órdenes de pago Q3, expedientes de retenciones IVA/ISLR y conciliaciones de tesorería',
    fecha_programada: '2026-12-03',
    hora: '09:00',
    auditor_asignado: 'Lic. Roberto Salas (Auditor Fiscal Jefe)',
    estatus: 'Programada',
    hallazgos: 'Verificación presencial programada en bóveda documental.'
  },
  {
    id: 'VIS-02',
    codigo_acta: 'AUD-VIS-2026-012',
    direccion_auditada: 'Dirección de Desarrollo Urbano y Catastro',
    documentos_revisar: 'Expedientes físicos de Variables Urbanas Fundamentales (VUF) y Conformidades de Uso',
    fecha_programada: '2026-12-05',
    hora: '10:30',
    auditor_asignado: 'Lic. Carmen Pinto (Auditora de Gestión)',
    estatus: 'Programada',
    hallazgos: 'Cruzar permisos emitidos contra liquidación de tasas en Hacienda.'
  },
  {
    id: 'VIS-03',
    codigo_acta: 'AUD-VIS-2026-009',
    direccion_auditada: 'Instituto Autónomo Cuerpo de Bomberos (Bomberos SD)',
    documentos_revisar: 'Certificaciones de conformidad bomberil, actas de inspección comercial y parque automotor',
    fecha_programada: '2026-11-24',
    hora: '08:30',
    auditor_asignado: 'Lic. Roberto Salas (Auditor Fiscal Jefe)',
    estatus: 'Concluida sin Hallazgos',
    hallazgos: '100% de las actas de inspección coinciden con los certificados QR en sistema.'
  }
];

const DIRECCIONES_MUNICIPALES = [
  'Dirección de Administración y Finanzas',
  'Dirección de Hacienda Municipal',
  'Dirección de Desarrollo Urbano y Catastro',
  'Dirección de Infraestructura y Obras Públicas',
  'Dirección de Servicios Públicos',
  'Dirección de Desarrollo Social y Participación Ciudadana',
  'Dirección de Recursos Humanos',
  'Sindicatura Municipal y Consultoría Jurídica',
  'I.A.M.A. (Ambiente y Aseo Urbano)',
  'Policía Municipal de San Diego (PM)',
  'Cuerpo de Bomberos de San Diego',
  'VIALSANDI (Instituto de Vialidad)',
  'IAMFUCOSANDI (Mantenimiento y Conservación Urbana)',
  'IAMDESANDI (Instituto del Deporte)',
  'FUSALUD (Fundación Salud para Todos)',
  'FUNCULTUR / FUNDAMUFA / FEAO'
];

export default function AuditoriaInternaMunicipalPage() {
  const [visitas, setVisitas] = useState<VisitaAuditoria[]>(VISITAS_INICIALES);
  const [logsRecientes, setLogsRecientes] = useState<any[]>([]);
  const [filtroDireccion, setFiltroDireccion] = useState<string>('TODAS');
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    codigo_acta: `AUD-VIS-2026-${Math.floor(100 + Math.random() * 900)}`,
    direccion_auditada: DIRECCIONES_MUNICIPALES[0],
    documentos_revisar: '',
    fecha_programada: new Date().toISOString().slice(0, 10),
    hora: '09:00',
    auditor_asignado: '',
    estatus: 'Programada' as VisitaAuditoria['estatus'],
    hallazgos: ''
  });

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [{ data: cfg }, { data: logs }] = await Promise.all([
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_visitas_auditoria').maybeSingle(),
          supabase.from('auditoria').select('*').order('created_at', { ascending: false }).limit(25)
        ]);
        if (Array.isArray(cfg?.valor) && cfg.valor.length > 0) {
          setVisitas(cfg.valor);
        }
        setLogsRecientes(logs || []);
      } catch {}
    };
    cargarDatos();
  }, []);

  const guardarVisitas = async (nuevas: VisitaAuditoria[]) => {
    setVisitas(nuevas);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_visitas_auditoria',
        valor: nuevas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const handleProgramar = async (e: React.FormEvent) => {
    e.preventDefault();
    const nueva: VisitaAuditoria = {
      id: `VIS-${Date.now().toString().slice(-4)}`,
      ...form
    };
    await guardarVisitas([nueva, ...visitas]);
    setShowModal(false);
  };

  const visitasFiltradas = filtroDireccion === 'TODAS'
    ? visitas
    : visitas.filter(v => v.direccion_auditada === filtroDireccion);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ShieldAlert className="w-7 h-7 text-indigo-600" />
            Dirección de Auditoría Interna y Control Posterior
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Supervisión de acciones por dirección, recepción de denuncias administrativas y programación de visitas para auditoría presencial de documentos.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/auditoria"
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1.5"
          >
            <ExternalLink className="w-4 h-4" />
            Ver Log Completo de Operadores
          </Link>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Calendar className="w-4 h-4" />
            Programar Visita de Auditoría Presencial
          </button>
        </div>
      </div>

      {/* FILTRO POR DIRECCIÓN */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-700 uppercase">Filtrar Dirección o Instituto:</span>
        </div>
        <select
          value={filtroDireccion}
          onChange={e => setFiltroDireccion(e.target.value)}
          className="border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 bg-slate-50"
        >
          <option value="TODAS">Todas las Direcciones y Entes Descentralizados</option>
          {DIRECCIONES_MUNICIPALES.map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* CRONOGRAMA DE VISITAS PRESENCIALES */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600" />
            Agenda de Visitas para Auditoría Presencial de Documentos ({visitasFiltradas.length})
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {visitasFiltradas.map((v) => (
            <div key={v.id} className="p-5 hover:bg-slate-50 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-800 px-2.5 py-0.5 rounded border border-indigo-200">
                    {v.codigo_acta}
                  </span>
                  <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded">
                    📅 {v.fecha_programada} · ⏰ {v.hora}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    v.estatus === 'Concluida sin Hallazgos'
                      ? 'bg-emerald-100 text-emerald-800'
                      : v.estatus === 'Con Observaciones'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {v.estatus}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{v.direccion_auditada}</h3>
                <p className="text-xs text-slate-700">
                  <b>Documentos sujetos a inspección presencial:</b> {v.documentos_revisar}
                </p>
                <p className="text-xs text-slate-500">
                  <b>Auditor designado:</b> {v.auditor_asignado} · <b>Nota / Hallazgos:</b> {v.hallazgos}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={v.estatus}
                  onChange={e => {
                    const act = visitas.map(x => x.id === v.id ? { ...x, estatus: e.target.value as VisitaAuditoria['estatus'] } : x);
                    guardarVisitas(act);
                  }}
                  className="text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white"
                >
                  <option value="Programada">Programada</option>
                  <option value="En Curso">En Curso</option>
                  <option value="Concluida sin Hallazgos">Concluida sin Hallazgos</option>
                  <option value="Con Observaciones">Con Observaciones</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TRAZABILIDAD EN TIEMPO REAL DE ACCIONES POR DIRECCIÓN */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
            Bitácora en Vivo de Acciones Ejecutadas en el Sistema
          </h2>
          <span className="text-xs text-slate-500">Últimos 25 eventos registrados</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 uppercase font-bold">
              <tr>
                <th className="px-4 py-3">Fecha / Hora</th>
                <th className="px-4 py-3">Funcionario</th>
                <th className="px-4 py-3">Dependencia / Módulo</th>
                <th className="px-4 py-3">Acción Auditada</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logsRecientes.map((l: any) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 font-mono text-slate-500">
                    {new Date(l.created_at).toLocaleString('es-VE')}
                  </td>
                  <td className="px-4 py-2.5 font-bold text-indigo-800">{l.usuario || 'SISTEMA'}</td>
                  <td className="px-4 py-2.5 text-slate-600">{l.modulo || 'Nivel Central'}</td>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">{l.accion}</td>
                </tr>
              ))}
              {logsRecientes.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-slate-400">
                    Sin eventos recientes en esta vista.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL PROGRAMAR VISITA */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Programar Auditoría Presencial de Documentos</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleProgramar} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dirección o Instituto a Auditar</label>
                <select
                  value={form.direccion_auditada}
                  onChange={e => setForm({ ...form, direccion_auditada: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {DIRECCIONES_MUNICIPALES.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha Determinada</label>
                  <input
                    required
                    type="date"
                    value={form.fecha_programada}
                    onChange={e => setForm({ ...form, fecha_programada: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Hora de Visita</label>
                  <input
                    required
                    type="time"
                    value={form.hora}
                    onChange={e => setForm({ ...form, hora: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Documentos Físicos / Expedientes a Verificar</label>
                <textarea
                  required
                  rows={2}
                  value={form.documentos_revisar}
                  onChange={e => setForm({ ...form, documentos_revisar: e.target.value })}
                  placeholder="Ej. Libros contables, órdenes de compra, permisos de construcción..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Auditor(es) Designado(s)</label>
                <input
                  required
                  type="text"
                  value={form.auditor_asignado}
                  onChange={e => setForm({ ...form, auditor_asignado: e.target.value })}
                  placeholder="Ej. Lic. Roberto Salas"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Alcance / Observaciones Iniciales</label>
                <input
                  type="text"
                  value={form.hallazgos}
                  onChange={e => setForm({ ...form, hallazgos: e.target.value })}
                  placeholder="Inspección ordinaria según POA de Auditoría Interna"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg">
                  Agendar Visita Oficial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
