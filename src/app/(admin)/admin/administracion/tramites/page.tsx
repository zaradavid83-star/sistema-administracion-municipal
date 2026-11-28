'use client';
import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet, Search, Plus, Building2, CheckCircle2, Clock, FileCheck, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface DependenciaCatalogo {
  id: string;
  bloque: 'Nivel Central' | 'Ente Descentralizado';
  dependencia: string;
  competencia: string;
  tramites: string[];
}

const CATALOGO_COMPLETO_MUNICIPAL: DependenciaCatalogo[] = [
  {
    id: 'CAT-01',
    bloque: 'Nivel Central',
    dependencia: 'Dirección de Desarrollo Urbano y Catastro',
    competencia: 'Regulación del suelo, ordenamiento territorial, registro inmobiliario y control de edificaciones.',
    tramites: [
      'Inscripción y actualización de Ficha Catastral (inmuebles urbanos y rurales)',
      'Emisión de Constancia de Empadronamiento Catastral',
      'Levantamiento topográfico, mensura y deslinde de terrenos',
      'Avaluación inmobiliaria y fijación del valor fiscal del inmueble',
      'Certificación de linderos y cabida / Rectificación de áreas y medidas',
      'Asignación de Variables Urbanas Fundamentales (VUF)',
      'Permisos de construcción nueva, ampliación, remodelación y demolición',
      'Constancia de Habitabilidad y Terminación de Obra',
      'Conformidad de Uso (requisito indispensable para licencias comerciales)',
      'Aprobación de parcelamientos, urbanismos y cambios de zonificación',
      'Inspecciones técnicas por denuncias de construcciones ilegales'
    ]
  },
  {
    id: 'CAT-02',
    bloque: 'Nivel Central',
    dependencia: 'Dirección de Hacienda Municipal',
    competencia: 'Administración tributaria, liquidación de impuestos, fiscalización y emisión de solvencias municipales.',
    tramites: [
      'Solicitud y renovación de Licencia de Actividades Económicas (Patente)',
      'Declaración y liquidación de ingresos brutos (estimada y definitiva)',
      'Anexión, cambio o eliminación de ramos comerciales / Traslado o cierre',
      'Liquidación, pago y Solvencia Municipal de Inmuebles Urbanos (Derecho de Frente)',
      'Inscripción, liquidación, pago y solvencia del Impuesto sobre Vehículos',
      'Permisos y liquidación de Propaganda y Publicidad Comercial',
      'Permisos para Espectáculos Públicos y Apuestas Lícitas',
      'Emisión de Solvencia Única Municipal y estados de cuenta'
    ]
  },
  {
    id: 'CAT-03',
    bloque: 'Nivel Central',
    dependencia: 'Dirección de Infraestructura y Obras Públicas',
    competencia: 'Ejecución y supervisión de obras civiles, vialidad y servicios de infraestructura.',
    tramites: [
      'Permisos para rotura de pavimento, aceras o calzadas (agua, electricidad, gas, telecom)',
      'Inspección y recepción de obras de urbanismo ejecutadas por promotores privados',
      'Evaluación técnica de daños en infraestructura pública y alumbrado',
      'Aprobación de proyectos de drenajes y vialidad interna en nuevos desarrollos'
    ]
  },
  {
    id: 'CAT-04',
    bloque: 'Nivel Central',
    dependencia: 'Dirección de Servicios Públicos',
    competencia: 'Mantenimiento preventivo y correctivo de espacios públicos y servicios básicos comunitarios.',
    tramites: [
      'Solicitudes de poda, tala o trasplante de árboles en áreas públicas o privadas (con I.A.M.A.)',
      'Reportes y atención de fallas en alumbrado público y recolección de escombros vegetales',
      'Autorización para uso temporal de espacios públicos (plazas, parques o vías)'
    ]
  },
  {
    id: 'CAT-05',
    bloque: 'Nivel Central',
    dependencia: 'Dirección de Desarrollo Social y Participación Ciudadana',
    competencia: 'Atención social integral, vinculación comunitaria y programas de asistencia vecinal.',
    tramites: [
      'Registro y actualización de Consejos Comunales, asociaciones de vecinos y organizaciones',
      'Tramitación de ayudas económicas y sociales (medicamentos, estudios médicos, enseres)',
      'Inscripción en programas de asistencia a adultos mayores y personas con discapacidad',
      'Emisión de cartas de residencia y avales comunitarios (articulación con Registro Civil)'
    ]
  },
  {
    id: 'CAT-06',
    bloque: 'Nivel Central',
    dependencia: 'Sindicatura Municipal y Consultoría Jurídica',
    competencia: 'Defensa patrimonial del municipio, gestión de ejidos y asesoría legal.',
    tramites: [
      'Tramitación de compra-venta, adjudicación y arrendamiento de terrenos ejidos y municipales',
      'Sustanciación de recursos administrativos y reclamos contra actos de la administración',
      'Revisión y elaboración legal de contratos, comodatos y convenios institucionales'
    ]
  },
  {
    id: 'CAT-07',
    bloque: 'Nivel Central',
    dependencia: 'Dirección de Administración y Finanzas',
    competencia: 'Gestión presupuestaria, tesorería y relación administrativa con proveedores.',
    tramites: [
      'Inscripción y actualización en el Registro de Proveedores y Contratistas de la Alcaldía',
      'Recepción de facturas, valuaciones de obra y tramitación de órdenes de pago',
      'Emisión de comprobantes de retención de impuestos (IVA, ISLR, Timbre Fiscal)'
    ]
  },
  {
    id: 'CAT-08',
    bloque: 'Nivel Central',
    dependencia: 'Dirección de Recursos Humanos',
    competencia: 'Administración del personal activo, jubilado y pensionado de la Alcaldía.',
    tramites: [
      'Emisión de constancias de trabajo, recibos de pago y antecedentes de servicio',
      'Tramitación de jubilaciones, pensiones y cálculo de prestaciones sociales',
      'Gestión de pólizas de seguro HCM, fe de vida y beneficios contractuales'
    ]
  },
  {
    id: 'CAT-09',
    bloque: 'Nivel Central',
    dependencia: 'Dirección de Auditoría Interna y Planificación / Presupuesto',
    competencia: 'Control fiscal interno y seguimiento de la gestión pública.',
    tramites: [
      'Recepción de denuncias ciudadanas sobre irregularidades administrativas o bienes (Auditoría)',
      'Acceso a información pública presupuestaria y rendición de cuentas del POA (Planificación)'
    ]
  },
  {
    id: 'CAT-10',
    bloque: 'Ente Descentralizado',
    dependencia: 'Instituto Autónomo Municipal del Ambiente (I.A.M.A.)',
    competencia: 'Control ambiental, fiscalización ecológica y gestión del servicio de aseo urbano.',
    tramites: [
      'Conformidad Ambiental para establecimientos comerciales e industriales',
      'Evaluación de impacto ambiental y control de emisiones y ruidos molestos',
      'Inscripción, actualización y Solvencia de Aseo Urbano (residencial y comercial)',
      'Solicitud de operativos especiales de recolección de desechos voluminosos o vegetales',
      'Recepción de denuncias por vertederos improvisados, quema de basura o bote de escombros'
    ]
  },
  {
    id: 'CAT-11',
    bloque: 'Ente Descentralizado',
    dependencia: 'Instituto Autónomo Cuerpo de Bomberos de San Diego (Bomberos SD)',
    competencia: 'Prevención de incendios, seguridad industrial y gestión de riesgos.',
    tramites: [
      'Inspección técnica de seguridad y prevención contra incendios (requisito comercial)',
      'Emisión de Certificación de Conformidad Bomberil',
      'Revisión y aprobación de planos de sistemas contra incendios para nuevas edificaciones',
      'Permisos para almacenamiento y transporte de materiales peligrosos o inflamables',
      'Cursos certificados de primeros auxilios, uso de extintores y planes de desalojo / brigadas'
    ]
  },
  {
    id: 'CAT-12',
    bloque: 'Ente Descentralizado',
    dependencia: 'Instituto Autónomo Policía Municipal de San Diego (PM)',
    competencia: 'Seguridad ciudadana, convivencia y control de tránsito terrestre.',
    tramites: [
      'Recepción de denuncias por faltas administrativas, convivencia y orden público',
      'Emisión de constancias de extravío de documentos y certificados de buena conducta',
      'Levantamiento de actas por accidentes de tránsito menores (choques simples sin lesionados)',
      'Solicitud de apoyo vial y resguardo preventivo para eventos masivos, escolares o deportivos'
    ]
  },
  {
    id: 'CAT-13',
    bloque: 'Ente Descentralizado',
    dependencia: 'Instituto Autónomo de Vialidad de San Diego (VIALSANDI)',
    competencia: 'Ingeniería de tránsito, movilidad urbana y mantenimiento de la red vial.',
    tramites: [
      'Certificación de impacto vial para nuevos desarrollos comerciales, industriales o residenciales',
      'Solicitud de instalación de reductores de velocidad, señalización vial y demarcación peatonal',
      'Permisos de cierre temporal de vías por construcción, obras o mudanzas de carga pesada'
    ]
  },
  {
    id: 'CAT-14',
    bloque: 'Ente Descentralizado',
    dependencia: 'Instituto Autónomo de Función, Mantenimiento y Conservación Urbana (IAMFUCOSANDI)',
    competencia: 'Ornato público, paisajismo y mantenimiento de áreas verdes.',
    tramites: [
      'Solicitudes de mantenimiento, desmalezado y recuperación de áreas verdes, parques y plazas',
      'Suscripción de convenios de adopción y mantenimiento de áreas verdes por empresas o condominios'
    ]
  },
  {
    id: 'CAT-15',
    bloque: 'Ente Descentralizado',
    dependencia: 'Instituto Autónomo Municipal del Deporte (IAMDESANDI)',
    competencia: 'Masificación deportiva y administración de instalaciones recreativas.',
    tramites: [
      'Inscripción en escuelas deportivas municipales (natación, fútbol, béisbol, baloncesto, gimnasia)',
      'Solicitud de préstamo o alquiler de canchas, piscinas y complejos deportivos',
      'Registro y aval institucional de clubes y ligas deportivas del municipio'
    ]
  },
  {
    id: 'CAT-16',
    bloque: 'Ente Descentralizado',
    dependencia: 'Fundación Salud para Todos (FUSALUD)',
    competencia: 'Atención médica primaria, preventiva y servicios diagnósticos municipales.',
    tramites: [
      'Apertura de historia médica y solicitud de citas de consulta primaria y especializada',
      'Tramitación de exámenes de laboratorio, estudios diagnósticos y jornadas quirúrgicas',
      'Emisión de certificados médicos viales y certificados de salud para manipuladores de alimentos'
    ]
  },
  {
    id: 'CAT-17',
    bloque: 'Ente Descentralizado',
    dependencia: 'Fundación Cultura y Turismo de San Diego (FUNCULTUR)',
    competencia: 'Difusión artística, patrimonio cultural y fomento turístico.',
    tramites: [
      'Inscripción en talleres de formación artística (música, danza, artes plásticas, teatro)',
      'Registro municipal de cultores, artesanos y agrupaciones culturales',
      'Solicitud de préstamo de espacios culturales (auditorios, Casa de la Cultura)'
    ]
  },
  {
    id: 'CAT-18',
    bloque: 'Ente Descentralizado',
    dependencia: 'Fundación para el Desarrollo Integral de la Mujer y la Familia (FUNDAMUFA)',
    competencia: 'Atención psicosocial, protección familiar y desarrollo comunitario.',
    tramites: [
      'Asesoría legal y atención psicológica gratuita en violencia de género o conflictos familiares',
      'Inscripción en programas de atención integral infantil (maternales municipales) y clubes de abuelos'
    ]
  },
  {
    id: 'CAT-19',
    bloque: 'Ente Descentralizado',
    dependencia: 'Fundación Escuela de Artes y Oficios (FEAO)',
    competencia: 'Capacitación técnica y formación para el emprendimiento.',
    tramites: [
      'Inscripción en cursos técnicos y oficios cortos (repostería, barbería, corte y costura, refrigeración, contabilidad)',
      'Emisión de certificados de aprobación avalados para emprendedores'
    ]
  }
];

interface SolicitudVentanilla {
  id: string;
  expediente: string;
  dependencia: string;
  tramite: string;
  solicitante: string;
  identidad: string;
  fecha: string;
  estatus: 'Recibido en Ventanilla' | 'En Revisión Técnica' | 'Aprobado / Emitido';
}

export default function CatalogoTramitesMunicipalPage() {
  const [search, setSearch] = useState('');
  const [filtroBloque, setFiltroBloque] = useState<'TODOS' | 'Nivel Central' | 'Ente Descentralizado'>('TODOS');
  const [solicitudes, setSolicitudes] = useState<SolicitudVentanilla[]>([
    {
      id: 'SOL-01',
      expediente: 'EXP-SD-2026-1042',
      dependencia: 'Dirección de Desarrollo Urbano y Catastro',
      tramite: 'Conformidad de Uso (requisito indispensable para licencias comerciales)',
      solicitante: 'Farmacia San Diego Salud C.A.',
      identidad: 'J-50112400-8',
      fecha: '2026-11-28',
      estatus: 'Aprobado / Emitido'
    },
    {
      id: 'SOL-02',
      expediente: 'EXP-SD-2026-1043',
      dependencia: 'Instituto Autónomo Cuerpo de Bomberos de San Diego (Bomberos SD)',
      tramite: 'Emisión de Certificación de Conformidad Bomberil',
      solicitante: 'Farmacia San Diego Salud C.A.',
      identidad: 'J-50112400-8',
      fecha: '2026-11-28',
      estatus: 'En Revisión Técnica'
    }
  ]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    dependencia: CATALOGO_COMPLETO_MUNICIPAL[0].dependencia,
    tramite: CATALOGO_COMPLETO_MUNICIPAL[0].tramites[0],
    solicitante: '',
    identidad: ''
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await supabase
          .from('sistema_config')
          .select('valor')
          .eq('id', 'municipal_ventanilla_solicitudes')
          .maybeSingle();
        if (Array.isArray(data?.valor) && data.valor.length > 0) {
          setSolicitudes(data.valor);
        }
      } catch {}
    };
    cargar();
  }, []);

  const handleIniciarTramite = async (e: React.FormEvent) => {
    e.preventDefault();
    const nueva: SolicitudVentanilla = {
      id: `SOL-${Date.now().toString().slice(-4)}`,
      expediente: `EXP-SD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      dependencia: form.dependencia,
      tramite: form.tramite,
      solicitante: form.solicitante,
      identidad: form.identidad,
      fecha: new Date().toISOString().slice(0, 10),
      estatus: 'Recibido en Ventanilla'
    };
    const nuevas = [nueva, ...solicitudes];
    setSolicitudes(nuevas);
    setShowModal(false);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_ventanilla_solicitudes',
        valor: nuevas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const catalogoFiltrado = CATALOGO_COMPLETO_MUNICIPAL.filter(c => {
    if (filtroBloque !== 'TODOS' && c.bloque !== filtroBloque) return false;
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      c.dependencia.toLowerCase().includes(s) ||
      c.competencia.toLowerCase().includes(s) ||
      c.tramites.some(t => t.toLowerCase().includes(s))
    );
  });

  const depSeleccionadaObj = CATALOGO_COMPLETO_MUNICIPAL.find(d => d.dependencia === form.dependencia) || CATALOGO_COMPLETO_MUNICIPAL[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileSpreadsheet className="w-7 h-7 text-indigo-600" />
            Ventanilla Única y Catálogo Oficial de Trámites Administrativos Municipales
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Las 19 dependencias (9 Direcciones de Nivel Central y 10 Institutos Autónomos / Fundaciones) con todos sus trámites habilitados.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Iniciar Solicitud de Trámite
        </button>
      </div>

      {/* EXPEDIENTES EN CURSO EN VENTANILLA ÚNICA */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
            Solicitudes Activas en Ventanilla Única ({solicitudes.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {solicitudes.map((s) => (
            <div key={s.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-mono font-bold text-indigo-700 mr-2">{s.expediente}</span>
                <span className="font-bold text-slate-800">{s.tramite}</span>
                <span className="text-slate-500 ml-2">({s.dependencia}) — {s.solicitante} [{s.identidad}]</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">
                {s.estatus}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* BUSCADOR Y FILTROS DEL CATÁLOGO */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar trámite (ej. Variables Urbanas, Ejidos, Bomberos, FUSALUD, Canchas, FEAO)..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
          />
        </div>
        <div className="flex gap-1.5">
          {(['TODOS', 'Nivel Central', 'Ente Descentralizado'] as const).map(b => (
            <button
              key={b}
              onClick={() => setFiltroBloque(b)}
              className={`px-3 py-2 rounded-xl text-xs font-bold ${
                filtroBloque === b ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {b === 'TODOS' ? 'Todas las Dependencias (19)' : b}
            </button>
          ))}
        </div>
      </div>

      {/* TARJETAS DEL CATÁLOGO POR DEPENDENCIA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {catalogoFiltrado.map((dep) => (
          <div key={dep.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  dep.bloque === 'Nivel Central' ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {dep.bloque}
                </span>
                <span className="text-xs font-bold text-slate-400">{dep.tramites.length} trámites</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{dep.dependencia}</h3>
              <p className="text-xs text-slate-500 mt-1 mb-3">{dep.competencia}</p>
              <ul className="space-y-1.5">
                {dep.tramites.map((t) => (
                  <li key={t} className="flex items-start justify-between gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                    <span>• {t}</span>
                    <button
                      onClick={() => {
                        setForm({ ...form, dependencia: dep.dependencia, tramite: t });
                        setShowModal(true);
                      }}
                      className="text-[11px] font-bold text-indigo-600 hover:underline shrink-0"
                    >
                      Tramitar →
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL INICIAR TRÁMITE */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Apertura de Expediente en Ventanilla Única</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleIniciarTramite} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dependencia / Instituto</label>
                <select
                  value={form.dependencia}
                  onChange={e => {
                    const obj = CATALOGO_COMPLETO_MUNICIPAL.find(d => d.dependencia === e.target.value) || CATALOGO_COMPLETO_MUNICIPAL[0];
                    setForm({ ...form, dependencia: obj.dependencia, tramite: obj.tramites[0] });
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {CATALOGO_COMPLETO_MUNICIPAL.map(d => (
                    <option key={d.id} value={d.dependencia}>{d.dependencia}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Trámite Administrativo</label>
                <select
                  value={form.tramite}
                  onChange={e => setForm({ ...form, tramite: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {depSeleccionadaObj.tramites.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Ciudadano / Empresa Solicitante</label>
                <input
                  required
                  type="text"
                  value={form.solicitante}
                  onChange={e => setForm({ ...form, solicitante: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Cédula / RIF</label>
                <input
                  required
                  type="text"
                  value={form.identidad}
                  onChange={e => setForm({ ...form, identidad: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg">
                  Generar Expediente Oficial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
