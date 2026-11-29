'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  HeartPulse, MapPin, Calendar, CreditCard, Plus, CheckCircle2, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[300px] flex items-center justify-center bg-slate-900 text-rose-400 text-sm rounded-xl">
      Cargando Mapa de Centros Médicos FUSALUD, Hospitales, Laboratorios y Clínicas...
    </div>
  )
});

const CENTROS_SALUD = [
  { id: 'SAL-01', identidad: 'FUS-01', contribuyente: '🏥 Centro Médico Integral FUSALUD (Sede Central)', tipo: 'Atención Primaria y Especialidades', clasificacion: 'FUSALUD Municipal', solvente: true, lat: 10.2562, lng: -67.9551, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-02', identidad: 'FUS-02', contribuyente: '🧪 Laboratorio Clínico y Farmacia Comunitaria FUSALUD Norte', tipo: 'Laboratorio y Diagnóstico', clasificacion: 'Laboratorio Municipal', solvente: true, lat: 10.2795, lng: -67.9522, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-03', identidad: 'FUS-03', contribuyente: '🏥 Ambulatorio Pediátrico y Odontológico La Esmeralda', tipo: 'Atención Primaria', clasificacion: 'FUSALUD Sur', solvente: true, lat: 10.2385, lng: -67.9612, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-04', identidad: 'CLI-04', contribuyente: '🏥 Centro Hospitalario y Clínica Quirúrgica Aliada San Diego', tipo: 'Hospitalario / Quirúrgico', clasificacion: 'Red Hospitalaria / Clínica', solvente: true, lat: 10.2490, lng: -67.9585, deuda_total: 0, facturas_pendientes: 0 },
];

export default function PortalSaludFusaludPage() {
  const [nombreUsuario, setNombreUsuario] = useState('Contribuyente');
  const [docUsuario, setDocUsuario] = useState('V-00000000');
  const [citas, setCitas] = useState<any[]>([]);
  const [examenesLab, setExamenesLab] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    especialidad: 'Medicina Interna / Consulta General',
    centro_salud: CENTROS_SALUD[0].contribuyente,
    fecha_cita: new Date().toISOString().slice(0, 10),
    hora: '09:00 AM',
    monto_consulta_bs: 350,
    referencia_pago: ''
  });

  useEffect(() => {
    const user = localStorage.getItem('portal_user') || 'Contribuyente';
    const doc = localStorage.getItem('portal_doc') || 'V-00000000';
    setNombreUsuario(user);
    setDocUsuario(doc);
    cargarCitas();
  }, []);

  const cargarCitas = async () => {
    try {
      const [{ data }, { data: dataLab }] = await Promise.all([
        supabase.from('sistema_config').select('valor').eq('id', 'municipal_fusalud_citas').maybeSingle(),
        supabase.from('sistema_config').select('valor').eq('id', 'municipal_fusalud_examenes_lab').maybeSingle()
      ]);
      if (Array.isArray(data?.valor)) setCitas(data.valor);
      if (Array.isArray(dataLab?.valor)) setExamenesLab(dataLab.valor);
    } catch {}
  };

  const handleAgendarPagar = async (e: React.FormEvent) => {
    e.preventDefault();
    const nueva = {
      id: `CIT-${Date.now().toString().slice(-4)}`,
      paciente: nombreUsuario,
      cedula: docUsuario,
      especialidad: form.especialidad,
      centro_salud: form.centro_salud,
      canal_reserva: 'Portal Web',
      fecha_cita: form.fecha_cita,
      hora: form.hora,
      monto_consulta_bs: form.monto_consulta_bs,
      referencia_pago: form.referencia_pago,
      estado_pago: 'Pagado y Conciliado'
    };
    const actualizadas = [nueva, ...citas];
    setCitas(actualizadas);
    setShowModal(false);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_fusalud_citas',
        valor: actualizadas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="bg-gradient-to-r from-rose-700 to-rose-900 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-rose-200">
            Fundación Salud para Todos (FUSALUD)
          </span>
          <h1 className="text-2xl font-black mt-1">Citas Médicas, Laboratorios y Certificados de Salud</h1>
          <p className="text-rose-100 text-xs mt-1">
            Ubica todos los centros de atención primaria, hospitalaria, laboratorios y clínicas, y programa o paga tus consultas de cualquier especialidad.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-3 bg-white text-rose-800 hover:bg-rose-50 font-black text-xs rounded-xl flex items-center gap-2 shrink-0 shadow-md"
        >
          <Calendar className="w-4 h-4" />
          Agendar y Pagar Consulta
        </button>
      </div>

      {/* MAPA DE CENTROS DE SALUD, CLÍNICAS Y LABORATORIOS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-rose-600" />
          Mapa de Centros de Atención Primaria, Hospitales, Laboratorios y Clínicas
        </h2>
        <div className="rounded-xl overflow-hidden border border-slate-200 h-[300px]">
          <AseoMapaContribuyentes
            puntos={CENTROS_SALUD}
            focusedPoint={CENTROS_SALUD[0]}
            onSelectPunto={() => {}}
          />
        </div>
      </div>

      {/* MIS RESULTADOS DE LABORATORIO CLÍNICO FUSALUD */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-sky-50 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sky-950 text-sm uppercase tracking-wider">
              🧪 Mis Exámenes y Resultados de Laboratorio Clínico FUSALUD ({examenesLab.length})
            </h3>
            <p className="text-xs text-sky-700">
              Resultados cargados y validados por el Bioanalista con fecha, hora y valores de referencia.
            </p>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {examenesLab.map((ex) => (
            <div key={ex.id} className="p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-sky-100 text-sky-900 px-2 py-0.5 rounded">{ex.id}</span>
                  <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">{ex.tipo_examen}</span>
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">✓ {ex.estatus}</span>
                </div>
                <span className="text-xs font-mono text-slate-500">📅 {ex.fecha} · ⏰ {ex.hora}</span>
              </div>
              <p className="text-xs text-slate-600">
                <b>Paciente:</b> {ex.nombre_paciente} ({ex.cedula_paciente}) · <b>Realizado por:</b> {ex.bioanalista} ({ex.colegio_bioanalista})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {Object.entries(ex.resultados || {}).map(([k, v]) => (
                  <div key={k} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block font-semibold">{k}</span>
                    <span className="text-xs font-black text-slate-900">{String(v)}</span>
                  </div>
                ))}
              </div>
              {ex.observaciones && (
                <p className="text-xs text-slate-500 italic"><b>Observación:</b> {ex.observaciones}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* MIS CITAS MÉDICAS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
            Mis Consultas y Estudios Programados ({citas.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {citas.map((c) => (
            <div key={c.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-rose-50 text-rose-800 px-2 py-0.5 rounded">{c.id}</span>
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">{c.estado_pago}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mt-1">{c.especialidad}</h4>
                <p className="text-xs text-slate-500">{c.centro_salud} · Fecha: {c.fecha_cita} ({c.hora})</p>
              </div>
              <div className="text-right">
                <span className="font-black text-slate-800 text-sm">Bs. {Number(c.monto_consulta_bs || 0).toLocaleString('es-VE')}</span>
                <span className="block text-[11px] text-slate-400 font-mono">Ref: {c.referencia_pago}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Programar y Pagar Consulta Médica</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAgendarPagar} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Especialidad o Estudio</label>
                <select
                  value={form.especialidad}
                  onChange={e => setForm({ ...form, especialidad: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="Medicina Interna / Consulta General">Medicina Interna / Consulta General</option>
                  <option value="Pediatría y Control Niño Sano">Pediatría y Control Niño Sano</option>
                  <option value="Cardiología y Electrocardiograma">Cardiología y Electrocardiograma</option>
                  <option value="Ginecología y Ecografía">Ginecología y Ecografía</option>
                  <option value="Odontología Integral">Odontología Integral</option>
                  <option value="Laboratorio: Hematología Completa y Plaquetas">Laboratorio: Hematología Completa y Plaquetas</option>
                  <option value="Laboratorio: Perfil 20 Bioquímico Completo">Laboratorio: Perfil 20 Bioquímico Completo</option>
                  <option value="Laboratorio: Perfil Lipídico">Laboratorio: Perfil Lipídico</option>
                  <option value="Laboratorio: Perfil Tiroideo (TSH, T3, T4)">Laboratorio: Perfil Tiroideo (TSH, T3, T4)</option>
                  <option value="Laboratorio: Uroanálisis (Orina) y Coproanálisis (Heces)">Laboratorio: Uroanálisis (Orina) y Coproanálisis (Heces)</option>
                  <option value="Certificado Médico Vial / Serología VDRL y HIV">Certificado Médico Vial / Serología VDRL y HIV</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Centro de Salud / Clínica / Laboratorio</label>
                <select
                  value={form.centro_salud}
                  onChange={e => setForm({ ...form, centro_salud: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {CENTROS_SALUD.map(c => <option key={c.id} value={c.contribuyente}>{c.contribuyente}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha Deseada</label>
                  <input
                    required
                    type="date"
                    value={form.fecha_cita}
                    onChange={e => setForm({ ...form, fecha_cita: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Turno / Hora</label>
                  <select
                    value={form.hora}
                    onChange={e => setForm({ ...form, hora: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="08:00 AM">08:00 AM</option>
                    <option value="09:30 AM">09:30 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tasa Social de Consulta (Bs.)</label>
                  <input
                    type="number"
                    value={form.monto_consulta_bs}
                    onChange={e => setForm({ ...form, monto_consulta_bs: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Referencia Pago Móvil / Transferencia</label>
                  <input
                    required
                    type="text"
                    value={form.referencia_pago}
                    onChange={e => setForm({ ...form, referencia_pago: e.target.value })}
                    placeholder="Ej. 994821"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg">
                  Confirmar y Pagar Consulta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
