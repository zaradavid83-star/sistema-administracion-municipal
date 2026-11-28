'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  GraduationCap, Trophy, Sparkles, Users, MapPin, Plus, Award, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[300px] flex items-center justify-center bg-slate-900 text-emerald-400 text-sm rounded-xl">
      Cargando Mapa de Canchas Municipales (IAMDESANDI) y Centros de Formación...
    </div>
  )
});

const CANCHAS_MAPA = [
  { id: 'CAN-01', identidad: 'IAM-01', contribuyente: '⚽ Complejo Deportivo Municipal IAMDESANDI (Estado: ÓPTIMO)', tipo: 'Fútbol, Baloncesto, Natación, Gimnasia', clasificacion: 'IAMDESANDI', solvente: true, lat: 10.2602, lng: -67.9532, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'CAN-02', identidad: 'IAM-02', contribuyente: '🏀 Cancha Múltiple Urb. El Morro I (Estado: ÓPTIMO)', tipo: 'Baloncesto, Fútbol Sala y Voleibol', clasificacion: 'IAMDESANDI', solvente: true, lat: 10.2768, lng: -67.9504, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'CAN-03', identidad: 'IAM-03', contribuyente: '⚾ Campo y Cancha Múltiple La Esmeralda Sur (EN MANTENIMIENTO)', tipo: 'Béisbol Menor y Usos Múltiples', clasificacion: 'IAMDESANDI', solvente: false, lat: 10.2375, lng: -67.9615, deuda_total: 0, facturas_pendientes: 0 },
];

export default function PortalTalleresDeportesPage() {
  const [nombreUsuario, setNombreUsuario] = useState('Contribuyente');
  const [docUsuario, setDocUsuario] = useState('V-00000000');
  const [inscripciones, setInscripciones] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    fundacion: 'FEAO' as 'FEAO' | 'FUNCULTUR' | 'FUNDAMUFA' | 'IAMDESANDI',
    programa_o_taller: 'Curso de Repostería / Barbería / Corte y Costura / Refrigeración (FEAO)'
  });

  useEffect(() => {
    const user = localStorage.getItem('portal_user') || 'Contribuyente';
    const doc = localStorage.getItem('portal_doc') || 'V-00000000';
    setNombreUsuario(user);
    setDocUsuario(doc);
    cargarInscripciones();
  }, []);

  const cargarInscripciones = async () => {
    try {
      const { data } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_fundaciones_talleres')
        .maybeSingle();
      if (Array.isArray(data?.valor)) setInscripciones(data.valor);
    } catch {}
  };

  const handleInscribir = async (e: React.FormEvent) => {
    e.preventDefault();
    const nueva = {
      id: `FUN-${Date.now().toString().slice(-4)}`,
      fundacion: form.fundacion === 'IAMDESANDI' ? 'FEAO' : form.fundacion,
      programa_o_taller: `[${form.fundacion}] ${form.programa_o_taller}`,
      participante: nombreUsuario,
      cedula: docUsuario,
      fecha: new Date().toISOString().slice(0, 10),
      certificado_emitido: false,
      estatus: 'Inscrito / Activo'
    };
    const actualizadas = [nueva, ...inscripciones];
    setInscripciones(actualizadas);
    setShowModal(false);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_fundaciones_talleres',
        valor: actualizadas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-lime-300">
            FEAO · IAMDESANDI · FUNCULTUR · FUNDAMUFA
          </span>
          <h1 className="text-2xl font-black mt-1">Talleres de Artes y Oficios, Escuelas Deportivas y Cultura</h1>
          <p className="text-emerald-100 text-xs mt-1">
            Inscríbete en talleres de emprendimiento (FEAO), consulta el mapa y estado de las canchas municipales (IAMDESANDI), escuelas culturales (FUNCULTUR) y programas familiares (FUNDAMUFA).
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-3 bg-lime-400 text-slate-950 hover:bg-lime-300 font-black text-xs rounded-xl flex items-center gap-2 shrink-0 shadow-md"
        >
          <Plus className="w-4 h-4" />
          Inscribirme en Taller / Escuela / Cancha
        </button>
      </div>

      {/* MAPA DE CANCHAS MUNICIPALES IAMDESANDI */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-emerald-600" />
          Mapa de Canchas y Complejos Deportivos Municipales (Estado y Ubicación en Vivo)
        </h2>
        <div className="rounded-xl overflow-hidden border border-slate-200 h-[300px]">
          <AseoMapaContribuyentes
            puntos={CANCHAS_MAPA}
            focusedPoint={CANCHAS_MAPA[0]}
            onSelectPunto={() => {}}
          />
        </div>
      </div>

      {/* MIS INSCRIPCIONES */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
            Mis Talleres, Escuelas ySolicitudes de Canchas ({inscripciones.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {inscripciones.map((i) => (
            <div key={i.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded">{i.id}</span>
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">{i.estatus}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mt-1">{i.programa_o_taller}</h4>
                <p className="text-xs text-slate-500">Participante: {i.participante} ({i.cedula}) · Fecha: {i.fecha}</p>
              </div>
              {i.certificado_emitido && (
                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-bold flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> Certificado Avalado Disponible
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Inscripción en Taller, Deporte o Programa</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleInscribir} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Ente / Fundación</label>
                <select
                  value={form.fundacion}
                  onChange={e => setForm({ ...form, fundacion: e.target.value as any })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="FEAO">FEAO — Escuela de Artes y Oficios (Talleres de Emprendimiento)</option>
                  <option value="IAMDESANDI">IAMDESANDI — Escuelas Deportivas y Préstamo de Canchas</option>
                  <option value="FUNCULTUR">FUNCULTUR — Talleres Artísticos, Cultura y Casa de la Cultura</option>
                  <option value="FUNDAMUFA">FUNDAMUFA — Atención a la Mujer, Maternal y Club de Abuelos</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Seleccione el Taller, Disciplina o Solicitud</label>
                <select
                  value={form.programa_o_taller}
                  onChange={e => setForm({ ...form, programa_o_taller: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="Taller Técnico de Repostería y Panadería (FEAO)">Taller Técnico de Repostería y Panadería (FEAO)</option>
                  <option value="Taller de Barbería, Corte y Costura (FEAO)">Taller de Barbería, Corte y Costura (FEAO)</option>
                  <option value="Curso de Refrigeración y Contabilidad para Emprendedores (FEAO)">Curso de Refrigeración y Contabilidad para Emprendedores (FEAO)</option>
                  <option value="Escuela Deportiva Municipal: Fútbol / Natación / Baloncesto / Béisbol">Escuela Deportiva Municipal: Fútbol / Natación / Baloncesto / Béisbol</option>
                  <option value="Solicitud de Préstamo / Alquiler de Cancha Municipal para Torneo">Solicitud de Préstamo / Alquiler de Cancha Municipal para Torneo</option>
                  <option value="Taller de Música, Danza, Teatro y Artes Plásticas (FUNCULTUR)">Taller de Música, Danza, Teatro y Artes Plásticas (FUNCULTUR)</option>
                  <option value="Asesoría Legal / Psicológica, Maternal Municipal o Club de Abuelos (FUNDAMUFA)">Asesoría Legal / Psicológica, Maternal Municipal o Club de Abuelos (FUNDAMUFA)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg">
                  Confirmar Inscripción
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
