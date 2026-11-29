'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  HeartPulse, GraduationCap, Sparkles, Users, MapPin, Calendar, CreditCard,
  Plus, CheckCircle2, Award, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[340px] flex items-center justify-center bg-slate-900 text-rose-400 text-sm rounded-xl">
      Cargando Red Georreferenciada de Centros FUSALUD, Hospitales, Laboratorios y Clínicas...
    </div>
  )
});

type FundacionTab = 'FUSALUD' | 'FEAO' | 'FUNCULTUR' | 'FUNDAMUFA';

const CENTROS_SALUD_MAPA = [
  { id: 'SAL-01', identidad: 'FUS-01', contribuyente: '🏥 Centro Médico Integral FUSALUD (Sede Central)', tipo: 'Atención Primaria y Especialidades', clasificacion: 'FUSALUD Municipal', solvente: true, lat: 10.2562, lng: -67.9551, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-02', identidad: 'FUS-02', contribuyente: '🧪 Laboratorio Clínico y Farmacia Comunitaria FUSALUD Norte', tipo: 'Laboratorio y Diagnóstico', clasificacion: 'Laboratorio Municipal', solvente: true, lat: 10.2795, lng: -67.9522, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-03', identidad: 'FUS-03', contribuyente: '🏥 Ambulatorio Pediátrico y Odontológico La Esmeralda', tipo: 'Atención Primaria', clasificacion: 'FUSALUD Sur', solvente: true, lat: 10.2385, lng: -67.9612, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-04', identidad: 'CLI-04', contribuyente: '🏥 Centro Hospitalario y Clínica Quirúrgica Aliada San Diego', tipo: 'Hospitalario / Quirúrgico', clasificacion: 'Red Hospitalaria / Clínica', solvente: true, lat: 10.2490, lng: -67.9585, deuda_total: 0, facturas_pendientes: 0 },
];

interface CitaMedicaFusalud {
  id: string;
  paciente: string;
  cedula: string;
  especialidad: string;
  centro_salud: string;
  canal_reserva: 'Portal Web' | 'Bot de Telegram' | 'Correo Electrónico' | 'Presencial';
  fecha_cita: string;
  hora: string;
  monto_consulta_bs: number;
  referencia_pago: string;
  estado_pago: 'Pagado y Conciliado' | 'Exonerado Social' | 'Pendiente de Pago';
}

interface InscripcionFundacion {
  id: string;
  fundacion: 'FEAO' | 'FUNCULTUR' | 'FUNDAMUFA';
  programa_o_taller: string;
  participante: string;
  cedula: string;
  fecha: string;
  certificado_emitido: boolean;
  estatus: 'Inscrito / Activo' | 'Aprobado con Certificado' | 'En Atención Psicosocial/Legal';
}

const CITAS_INICIALES: CitaMedicaFusalud[] = [
  {
    id: 'CIT-501',
    paciente: 'Ana María Rodríguez',
    cedula: 'V-17.882.410',
    especialidad: 'Cardiología y Electrocardiograma',
    centro_salud: 'Centro Médico Integral FUSALUD (Sede Central)',
    canal_reserva: 'Portal Web',
    fecha_cita: '2026-12-01',
    hora: '08:30 AM',
    monto_consulta_bs: 450,
    referencia_pago: 'PM-982341',
    estado_pago: 'Pagado y Conciliado'
  },
  {
    id: 'CIT-502',
    paciente: 'José Gregorio Hernández',
    cedula: 'V-12.339.104',
    especialidad: 'Laboratorio Clínico + Certificado Médico Vial',
    centro_salud: 'Laboratorio Clínico FUSALUD Norte',
    canal_reserva: 'Bot de Telegram',
    fecha_cita: '2026-12-01',
    hora: '09:15 AM',
    monto_consulta_bs: 320,
    referencia_pago: 'TG-774120',
    estado_pago: 'Pagado y Conciliado'
  },
  {
    id: 'CIT-503',
    paciente: 'Luisa Elena Castillo',
    cedula: 'V-22.910.445',
    especialidad: 'Pediatría y Control Niño Sano',
    centro_salud: 'Ambulatorio Pediátrico La Esmeralda',
    canal_reserva: 'Correo Electrónico',
    fecha_cita: '2026-12-02',
    hora: '10:00 AM',
    monto_consulta_bs: 0,
    referencia_pago: 'EXONERADO-SOCIAL',
    estado_pago: 'Exonerado Social'
  }
];

const INSCRIPCIONES_INICIALES: InscripcionFundacion[] = [
  {
    id: 'FUN-01',
    fundacion: 'FEAO',
    programa_o_taller: 'Taller Técnico de Refrigeración Doméstica y Comercial (Emprendedores)',
    participante: 'Miguel Ángel Torrealba',
    cedula: 'V-24.115.882',
    fecha: '2026-11-28',
    certificado_emitido: true,
    estatus: 'Aprobado con Certificado'
  },
  {
    id: 'FUN-02',
    fundacion: 'FEAO',
    programa_o_taller: 'Curso de Repostería Artesanal, Panadería y Contabilidad Básica',
    participante: 'Daniela Alejandra Soto',
    cedula: 'V-26.440.129',
    fecha: '2026-11-28',
    certificado_emitido: false,
    estatus: 'Inscrito / Activo'
  },
  {
    id: 'FUN-03',
    fundacion: 'FUNCULTUR',
    programa_o_taller: 'Escuela Municipal de Música, Danza y Artes Plásticas + Registro de Cultores',
    participante: 'Agrupación Cultural Danzas San Diego',
    cedula: 'J-40112988-2',
    fecha: '2026-11-26',
    certificado_emitido: true,
    estatus: 'Inscrito / Activo'
  },
  {
    id: 'FUN-04',
    fundacion: 'FUNDAMUFA',
    programa_o_taller: 'Asesoría Legal y Psicológica Familiar + Maternal Municipal y Club de Abuelos',
    participante: 'María Fernanda Pérez',
    cedula: 'V-19.552.310',
    fecha: '2026-11-27',
    certificado_emitido: false,
    estatus: 'En Atención Psicosocial/Legal'
  }
];

export default function FundacionesMunicipalesPage() {
  const [tab, setTab] = useState<FundacionTab>('FUSALUD');
  const [citas, setCitas] = useState<CitaMedicaFusalud[]>(CITAS_INICIALES);
  const [inscripciones, setInscripciones] = useState<InscripcionFundacion[]>(INSCRIPCIONES_INICIALES);
  const [showModalCita, setShowModalCita] = useState(false);
  const [showModalTaller, setShowModalTaller] = useState(false);

  const [formCita, setFormCita] = useState({
    paciente: '',
    cedula: '',
    especialidad: 'Medicina Interna / Consulta General',
    centro_salud: CENTROS_SALUD_MAPA[0].contribuyente,
    canal_reserva: 'Portal Web' as CitaMedicaFusalud['canal_reserva'],
    fecha_cita: new Date().toISOString().slice(0, 10),
    hora: '09:00 AM',
    monto_consulta_bs: 350,
    referencia_pago: '',
    estado_pago: 'Pagado y Conciliado' as CitaMedicaFusalud['estado_pago']
  });

  const [formTaller, setFormTaller] = useState({
    fundacion: 'FEAO' as InscripcionFundacion['fundacion'],
    programa_o_taller: 'Taller de Repostería / Barbería / Corte y Costura / Refrigeración',
    participante: '',
    cedula: '',
    fecha: new Date().toISOString().slice(0, 10),
    certificado_emitido: false,
    estatus: 'Inscrito / Activo' as InscripcionFundacion['estatus']
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const [{ data: cfgCitas }, { data: cfgTalleres }] = await Promise.all([
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_fusalud_citas').maybeSingle(),
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_fundaciones_talleres').maybeSingle()
        ]);
        if (Array.isArray(cfgCitas?.valor) && cfgCitas.valor.length > 0) setCitas(cfgCitas.valor);
        if (Array.isArray(cfgTalleres?.valor) && cfgTalleres.valor.length > 0) setInscripciones(cfgTalleres.valor);
      } catch {}
    };
    cargar();
    const interval = setInterval(cargar, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleCrearCita = async (e: React.FormEvent) => {
    e.preventDefault();
    const nueva: CitaMedicaFusalud = {
      id: `CIT-${Date.now().toString().slice(-4)}`,
      ...formCita
    };
    const nuevas = [nueva, ...citas];
    setCitas(nuevas);
    setShowModalCita(false);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_fusalud_citas',
        valor: nuevas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const handleCrearTaller = async (e: React.FormEvent) => {
    e.preventDefault();
    const nueva: InscripcionFundacion = {
      id: `FUN-${Date.now().toString().slice(-4)}`,
      ...formTaller
    };
    const nuevas = [nueva, ...inscripciones];
    setInscripciones(nuevas);
    setShowModalTaller(false);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_fundaciones_talleres',
        valor: nuevas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <HeartPulse className="w-7 h-7 text-rose-600" />
            Fundaciones Municipales: FUSALUD, FEAO, FUNCULTUR y FUNDAMUFA
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Red georreferenciada de centros de salud, agendamiento y pago de consultas por especialidad, Escuela de Artes y Oficios (FEAO), Cultura y Mujer/Familia.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowModalCita(true)}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Calendar className="w-4 h-4" />
            Agendar / Pagar Consulta FUSALUD
          </button>
          <button
            onClick={() => {
              setFormTaller({ ...formTaller, fundacion: tab === 'FUSALUD' ? 'FEAO' : tab });
              setShowModalTaller(true);
            }}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
          >
            <GraduationCap className="w-4 h-4" />
            Inscribir en Taller / Programa (FEAO / Cultura / Mujer)
          </button>
        </div>
      </div>

      {/* PESTAÑAS DE LAS 4 FUNDACIONES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => setTab('FUSALUD')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'FUSALUD' ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-200' : 'bg-white border-slate-200'
          }`}
        >
          <HeartPulse className="w-5 h-5 text-rose-600 mb-1.5" />
          <h3 className="font-bold text-slate-800 text-sm">FUSALUD (Salud para Todos)</h3>
          <p className="text-xs text-slate-500 mt-0.5">Mapa de centros/clínicas/laboratorios, citas y pago de consultas de todas las especialidades.</p>
        </button>

        <button
          onClick={() => setTab('FEAO')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'FEAO' ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200' : 'bg-white border-slate-200'
          }`}
        >
          <GraduationCap className="w-5 h-5 text-indigo-600 mb-1.5" />
          <h3 className="font-bold text-slate-800 text-sm">FEAO (Artes y Oficios)</h3>
          <p className="text-xs text-slate-500 mt-0.5">Registro en talleres técnicos (repostería, barbería, costura, refrigeración) y certificados.</p>
        </button>

        <button
          onClick={() => setTab('FUNCULTUR')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'FUNCULTUR' ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200' : 'bg-white border-slate-200'
          }`}
        >
          <Sparkles className="w-5 h-5 text-amber-600 mb-1.5" />
          <h3 className="font-bold text-slate-800 text-sm">FUNCULTUR (Cultura y Turismo)</h3>
          <p className="text-xs text-slate-500 mt-0.5">Escuelas de arte, música, danza, registro de cultores y préstamo de Casa de la Cultura.</p>
        </button>

        <button
          onClick={() => setTab('FUNDAMUFA')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'FUNDAMUFA' ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200' : 'bg-white border-slate-200'
          }`}
        >
          <Users className="w-5 h-5 text-purple-600 mb-1.5" />
          <h3 className="font-bold text-slate-800 text-sm">FUNDAMUFA (Mujer y Familia)</h3>
          <p className="text-xs text-slate-500 mt-0.5">Asesoría legal/psicológica gratuita, maternales municipales y clubes de abuelos.</p>
        </button>
      </div>

      {tab === 'FUSALUD' ? (
        <>
          {/* MAPA DE CENTROS DE ATENCIÓN PRIMARIA, HOSPITALARIA, LABORATORIOS Y CLÍNICAS */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-rose-600" />
              Ubicación de Centros de Atención Primaria, Hospitalaria, Laboratorios y Clínicas (FUSALUD)
            </h2>
            <div className="rounded-xl overflow-hidden border border-slate-200 h-[340px]">
              <AseoMapaContribuyentes
                puntos={CENTROS_SALUD_MAPA}
                focusedPoint={CENTROS_SALUD_MAPA[0]}
                onSelectPunto={() => {}}
              />
            </div>
          </div>

          {/* PROGRAMA DE CLÍNICA Y CONSULTAS MÉDICAS OMNICANAL */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                Programa de Clínica: Consultas Agendadas y Pagadas (Portal, Bot Telegram, Correo)
              </h3>
              <span className="text-xs font-bold text-rose-600">{citas.length} citas activas</span>
            </div>
            <div className="divide-y divide-slate-100">
              {citas.map((c) => (
                <div key={c.id} className="p-5 hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                        {c.id}
                      </span>
                      <span className="text-xs font-bold bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full">
                        {c.especialidad}
                      </span>
                      <span className="text-xs font-bold bg-sky-100 text-sky-800 px-2.5 py-0.5 rounded-full">
                        Canal: {c.canal_reserva}
                      </span>
                      <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                        {c.estado_pago}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-slate-800">
                      Paciente: {c.paciente} ({c.cedula})
                    </h4>
                    <p className="text-xs text-slate-600">
                      <b>Centro Asistencial:</b> {c.centro_salud} · <b>Fecha y Hora:</b> {c.fecha_cita} a las {c.hora}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-900 block">
                      Bs. {c.monto_consulta_bs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">Ref: {c.referencia_pago}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
              Registro de Participantes, Talleres, Cursos y Programas — {tab}
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {inscripciones.filter(i => i.fundacion === tab).map((ins) => (
              <div key={ins.id} className="p-5 hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                      {ins.id}
                    </span>
                    <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                      {ins.estatus}
                    </span>
                    {ins.certificado_emitido && (
                      <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> Certificado Avalado Emitido
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-bold text-slate-800">{ins.programa_o_taller}</h4>
                  <p className="text-xs text-slate-600">
                    <b>Participante / Beneficiario:</b> {ins.participante} ({ins.cedula}) · <b>Fecha:</b> {ins.fecha}
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => {
                      const act = inscripciones.map(x =>
                        x.id === ins.id ? { ...x, certificado_emitido: !x.certificado_emitido, estatus: 'Aprobado con Certificado' as const } : x
                      );
                      setInscripciones(act);
                    }}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-lg"
                  >
                    {ins.certificado_emitido ? '✓ Certificado Emitido' : 'Emitir Certificado Avalado'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL AGENDAR Y PAGAR CITA MÉDICA FUSALUD */}
      {showModalCita && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Programar y Pagar Consulta Médica (FUSALUD)</h3>
              <button onClick={() => setShowModalCita(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCrearCita} className="p-5 space-y-3.5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Nombre del Paciente</label>
                  <input
                    required
                    type="text"
                    value={formCita.paciente}
                    onChange={e => setFormCita({ ...formCita, paciente: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Cédula</label>
                  <input
                    required
                    type="text"
                    value={formCita.cedula}
                    onChange={e => setFormCita({ ...formCita, cedula: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Especialidad Médica / Servicio Diagnóstico</label>
                <select
                  value={formCita.especialidad}
                  onChange={e => setFormCita({ ...formCita, especialidad: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="Medicina Interna / Consulta General">Medicina Interna / Consulta General</option>
                  <option value="Pediatría y Control Niño Sano">Pediatría y Control Niño Sano</option>
                  <option value="Cardiología y Electrocardiograma">Cardiología y Electrocardiograma</option>
                  <option value="Ginecología y Ecografía">Ginecología y Ecografía</option>
                  <option value="Odontología Integral">Odontología Integral</option>
                  <option value="Laboratorio Clínico / Estudios Diagnósticos">Laboratorio Clínico / Estudios Diagnósticos</option>
                  <option value="Certificado Médico Vial / Manipulador de Alimentos">Certificado Médico Vial / Manipulador de Alimentos</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Centro de Atención FUSALUD / Clínica</label>
                <select
                  value={formCita.centro_salud}
                  onChange={e => setFormCita({ ...formCita, centro_salud: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {CENTROS_SALUD_MAPA.map(c => (
                    <option key={c.id} value={c.contribuyente}>{c.contribuyente}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Canal de Reserva</label>
                  <select
                    value={formCita.canal_reserva}
                    onChange={e => setFormCita({ ...formCita, canal_reserva: e.target.value as CitaMedicaFusalud['canal_reserva'] })}
                    className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs"
                  >
                    <option value="Portal Web">Portal Web</option>
                    <option value="Bot de Telegram">Bot de Telegram</option>
                    <option value="Correo Electrónico">Correo Electrónico</option>
                    <option value="Presencial">Presencial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Fecha</label>
                  <input
                    required
                    type="date"
                    value={formCita.fecha_cita}
                    onChange={e => setFormCita({ ...formCita, fecha_cita: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Hora</label>
                  <input
                    required
                    type="text"
                    value={formCita.hora}
                    onChange={e => setFormCita({ ...formCita, hora: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Monto Consulta (Bs.)</label>
                  <input
                    type="number"
                    value={formCita.monto_consulta_bs}
                    onChange={e => setFormCita({ ...formCita, monto_consulta_bs: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Referencia Pago Móvil / POS</label>
                  <input
                    required
                    type="text"
                    value={formCita.referencia_pago}
                    onChange={e => setFormCita({ ...formCita, referencia_pago: e.target.value })}
                    placeholder="Ej. PM-449120"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModalCita(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg">
                  Confirmar Cita y Pago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INSCRIBIR EN TALLER FEAO / FUNCULTUR / FUNDAMUFA */}
      {showModalTaller && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Inscribir en Taller o Programa de Fundación</h3>
              <button onClick={() => setShowModalTaller(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCrearTaller} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Fundación Municipal</label>
                <select
                  value={formTaller.fundacion}
                  onChange={e => setFormTaller({ ...formTaller, fundacion: e.target.value as InscripcionFundacion['fundacion'] })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="FEAO">FEAO (Fundación Escuela de Artes y Oficios)</option>
                  <option value="FUNCULTUR">FUNCULTUR (Fundación Cultura y Turismo)</option>
                  <option value="FUNDAMUFA">FUNDAMUFA (Desarrollo Integral de la Mujer y la Familia)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Curso / Taller / Programa Social</label>
                <input
                  required
                  type="text"
                  value={formTaller.programa_o_taller}
                  onChange={e => setFormTaller({ ...formTaller, programa_o_taller: e.target.value })}
                  placeholder="Ej. Barbería, Repostería, Refrigeración, Música, Maternal, Asesoría Legal"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Participante / Beneficiario</label>
                  <input
                    required
                    type="text"
                    value={formTaller.participante}
                    onChange={e => setFormTaller({ ...formTaller, participante: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Cédula / RIF</label>
                  <input
                    required
                    type="text"
                    value={formTaller.cedula}
                    onChange={e => setFormTaller({ ...formTaller, cedula: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModalTaller(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg">
                  Registrar Inscripción
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
