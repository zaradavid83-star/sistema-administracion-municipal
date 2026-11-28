'use client';
import React, { useState, useEffect } from 'react';
import {
  Flame, Shield, Plus, FileCheck, GraduationCap, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function PortalBomberosPermisosPage() {
  const [nombreUsuario, setNombreUsuario] = useState('Contribuyente');
  const [docUsuario, setDocUsuario] = useState('V-00000000');
  const [gestiones, setGestiones] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    ente: 'BOMBEROS_SD' as 'BOMBEROS_SD' | 'POLICIA_PM',
    tipo: 'Certificación de Conformidad Bomberil (Local Comercial / Evento)',
    ubicacion: '',
    detalle: ''
  });

  useEffect(() => {
    const user = localStorage.getItem('portal_user') || 'Contribuyente';
    const doc = localStorage.getItem('portal_doc') || 'V-00000000';
    setNombreUsuario(user);
    setDocUsuario(doc);
    cargar();
  }, []);

  const cargar = async () => {
    try {
      const { data } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_seguridad_bomberos')
        .maybeSingle();
      if (Array.isArray(data?.valor)) setGestiones(data.valor);
    } catch {}
  };

  const handleSolicitar = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevo = {
      id: `SEG-${Date.now().toString().slice(-4)}`,
      ente: form.ente,
      tipo: form.tipo,
      solicitante_o_empresa: `${nombreUsuario} (${docUsuario})`,
      ubicacion: form.ubicacion,
      prioridad: 'ORDINARIA',
      fecha: new Date().toISOString().slice(0, 10),
      estatus: 'En Despacho / Inspección',
      detalle: form.detalle
    };
    const actualizadas = [nuevo, ...gestiones];
    setGestiones(actualizadas);
    setShowModal(false);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_seguridad_bomberos',
        valor: actualizadas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="bg-gradient-to-r from-red-700 via-red-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
            Cuerpo de Bomberos de San Diego y Policía Municipal (PM)
          </span>
          <h1 className="text-2xl font-black mt-1">Permisos de Bomberos, Brigadas Industriales y Constancias</h1>
          <p className="text-red-100 text-xs mt-1">
            Solicita inspecciones y Certificados de Conformidad Bomberil para tu comercio o evento, talleres contra incendios y formación de brigadas de seguridad para empresas y comunidades.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-3 bg-amber-400 text-slate-950 hover:bg-amber-300 font-black text-xs rounded-xl flex items-center gap-2 shrink-0 shadow-md"
        >
          <Plus className="w-4 h-4" />
          Solicitar Permiso o Taller de Brigada
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
            Solicitudes de Inspección Bomberil, Talleres y Constancias ({gestiones.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {gestiones.map((g) => (
            <div key={g.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded">{g.id}</span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    g.ente === 'BOMBEROS_SD' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {g.ente === 'BOMBEROS_SD' ? '🚒 Bomberos SD' : '🚓 Policía Municipal'}
                  </span>
                  <span className="text-xs text-slate-400">{g.fecha}</span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm mt-1">{g.tipo}</h3>
                <p className="text-xs text-slate-600">{g.detalle}</p>
                <p className="text-xs text-slate-500 mt-0.5">Solicitante: {g.solicitante_o_empresa} · Ubicación: {g.ubicacion}</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 w-max">
                {g.estatus}
              </span>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Nueva Solicitud a Bomberos o Policía Municipal</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSolicitar} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Organismo</label>
                <select
                  value={form.ente}
                  onChange={e => setForm({ ...form, ente: e.target.value as any })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="BOMBEROS_SD">Instituto Autónomo Cuerpo de Bomberos de San Diego</option>
                  <option value="POLICIA_PM">Instituto Autónomo Policía Municipal de San Diego (PM)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Trámite o Taller Requerido</label>
                <select
                  value={form.tipo}
                  onChange={e => setForm({ ...form, tipo: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="Certificación de Conformidad Bomberil (Local Comercial / Evento)">Certificación de Conformidad Bomberil (Local Comercial / Evento)</option>
                  <option value="Revisión y Aprobación de Planos de Sistemas contra Incendios">Revisión y Aprobación de Planos de Sistemas contra Incendios</option>
                  <option value="Taller contra Incendios para Comunidades y Condominios">Taller contra Incendios para Comunidades y Condominios</option>
                  <option value="Taller de Formación de Brigadas de Seguridad para Empresas e Industrias">Taller de Formación de Brigadas de Seguridad para Empresas e Industrias</option>
                  <option value="Permiso para Almacenamiento/Transporte de Materiales Peligrosos">Permiso para Almacenamiento/Transporte de Materiales Peligrosos</option>
                  <option value="Constancia de Extravío de Documentos / Certificado de Buena Conducta (PM)">Constancia de Extravío de Documentos / Certificado de Buena Conducta (PM)</option>
                  <option value="Solicitud de Apoyo Vial y Resguardo Policial para Evento">Solicitud de Apoyo Vial y Resguardo Policial para Evento</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dirección del Local Comercial, Empresa o Comunidad</label>
                <input
                  required
                  type="text"
                  value={form.ubicacion}
                  onChange={e => setForm({ ...form, ubicacion: e.target.value })}
                  placeholder="Ej. Zona Industrial Castillito / C.C. Fin de Siglo"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Detalles (Metros cuadrados, cantidad de participantes o motivo)</label>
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
                <button type="submit" className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg">
                  Enviar Solicitud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
