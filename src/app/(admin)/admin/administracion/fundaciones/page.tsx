'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  HeartPulse, GraduationCap, Sparkles, Users, MapPin, Calendar, CreditCard,
  Plus, CheckCircle2, Award, X, FlaskConical, UserPlus, FileText, Eye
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
type SubTabFusalud = 'CITAS_CLINICA' | 'LABORATORIO_EXAMENES' | 'PACIENTES_REGISTRADOS';

const CENTROS_SALUD_MAPA = [
  { id: 'SAL-01', identidad: 'FUS-01', contribuyente: '🏥 Centro Médico Integral FUSALUD (Sede Central)', tipo: 'Atención Primaria y Especialidades', clasificacion: 'FUSALUD Municipal', solvente: true, lat: 10.2562, lng: -67.9551, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-02', identidad: 'FUS-02', contribuyente: '🧪 Laboratorio Clínico y Farmacia Comunitaria FUSALUD Norte', tipo: 'Laboratorio y Diagnóstico', clasificacion: 'Laboratorio Municipal', solvente: true, lat: 10.2795, lng: -67.9522, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-03', identidad: 'FUS-03', contribuyente: '🏥 Ambulatorio Pediátrico y Odontológico La Esmeralda', tipo: 'Atención Primaria', clasificacion: 'FUSALUD Sur', solvente: true, lat: 10.2385, lng: -67.9612, deuda_total: 0, facturas_pendientes: 0 },
  { id: 'SAL-04', identidad: 'CLI-04', contribuyente: '🏥 Centro Hospitalario y Clínica Quirúrgica Aliada San Diego', tipo: 'Hospitalario / Quirúrgico', clasificacion: 'Red Hospitalaria / Clínica', solvente: true, lat: 10.2490, lng: -67.9585, deuda_total: 0, facturas_pendientes: 0 },
];

// Catálogo de Tipos de Exámenes de Laboratorio y los campos dinámicos de resultados que pide cada uno
export const CATALOGO_TIPOS_EXAMEN_LAB: Record<
  string,
  {
    codigo: string;
    nombre: string;
    descripcion: string;
    arancel_bs: number;
    parametros: { nombre: string; unidad: string; referencia: string; ejemplo: string }[];
  }
> = {
  HEMATOLOGIA_COMPLETA: {
    codigo: 'HEMATOLOGIA_COMPLETA',
    nombre: '🩸 Hematología Completa y Plaquetas',
    descripcion: 'Hemoglobina, Hematocrito, Leucocitos (Glóbulos Blancos), Plaquetas y Fórmula Leucocitaria.',
    arancel_bs: 180,
    parametros: [
      { nombre: 'Hemoglobina (Hb)', unidad: 'g/dL', referencia: '12.0 - 16.0 g/dL', ejemplo: '14.2 g/dL' },
      { nombre: 'Hematocrito (Hto)', unidad: '%', referencia: '37% - 48%', ejemplo: '42.5 %' },
      { nombre: 'Glóbulos Blancos (Leucocitos)', unidad: '/mm³', referencia: '4.500 - 10.500 /mm³', ejemplo: '6.800 /mm³' },
      { nombre: 'Plaquetas', unidad: '/mm³', referencia: '150.000 - 450.000 /mm³', ejemplo: '265.000 /mm³' },
      { nombre: 'Segmentados / Linfocitos', unidad: '%', referencia: 'Seg 55-65% / Linf 25-35%', ejemplo: 'Seg 60% / Linf 32%' }
    ]
  },
  PERFIL_20_BIOQUIMICO: {
    codigo: 'PERFIL_20_BIOQUIMICO',
    nombre: '🧪 Perfil 20 Bioquímico Completo',
    descripcion: 'Glicemia basal, Urea, Creatinina, Ácido Úrico, Colesterol, Triglicéridos, Transaminasas (TGO/TGP) y Bilirrubina.',
    arancel_bs: 350,
    parametros: [
      { nombre: 'Glicemia en Ayunas', unidad: 'mg/dL', referencia: '70 - 105 mg/dL', ejemplo: '89 mg/dL' },
      { nombre: 'Urea', unidad: 'mg/dL', referencia: '15 - 45 mg/dL', ejemplo: '28 mg/dL' },
      { nombre: 'Creatinina Sérico', unidad: 'mg/dL', referencia: '0.6 - 1.3 mg/dL', ejemplo: '0.9 mg/dL' },
      { nombre: 'Ácido Úrico', unidad: 'mg/dL', referencia: '3.5 - 7.2 mg/dL', ejemplo: '5.1 mg/dL' },
      { nombre: 'Colesterol Total', unidad: 'mg/dL', referencia: '< 200 mg/dL', ejemplo: '178 mg/dL' },
      { nombre: 'Triglicéridos', unidad: 'mg/dL', referencia: '< 150 mg/dL', ejemplo: '124 mg/dL' },
      { nombre: 'Transaminasas (TGO / TGP)', unidad: 'U/L', referencia: '< 40 U/L', ejemplo: 'TGO 22 U/L / TGP 25 U/L' }
    ]
  },
  PERFIL_LIPIDICO: {
    codigo: 'PERFIL_LIPIDICO',
    nombre: '🫀 Perfil Lipídico y Riesgo Cardiovascular',
    descripcion: 'Colesterol Total, HDL (Colesterol Bueno), LDL (Colesterol Malo), VLDL y Triglicéridos.',
    arancel_bs: 260,
    parametros: [
      { nombre: 'Colesterol Total', unidad: 'mg/dL', referencia: '< 200 mg/dL', ejemplo: '184 mg/dL' },
      { nombre: 'Colesterol HDL', unidad: 'mg/dL', referencia: '> 40 mg/dL', ejemplo: '52 mg/dL' },
      { nombre: 'Colesterol LDL', unidad: 'mg/dL', referencia: '< 130 mg/dL', ejemplo: '106 mg/dL' },
      { nombre: 'Triglicéridos', unidad: 'mg/dL', referencia: '< 150 mg/dL', ejemplo: '130 mg/dL' }
    ]
  },
  PERFIL_TIROIDEO: {
    codigo: 'PERFIL_TIROIDEO',
    nombre: '🦋 Perfil Tiroideo Hormonal (TSH, T3L, T4L)',
    descripcion: 'Hormona Estimulante de la Tiroides (TSH Ultrasensible), T3 Libre y T4 Libre.',
    arancel_bs: 420,
    parametros: [
      { nombre: 'TSH Ultrasensible', unidad: 'µUI/mL', referencia: '0.4 - 4.2 µUI/mL', ejemplo: '2.15 µUI/mL' },
      { nombre: 'T4 Libre (Tiroxina)', unidad: 'ng/dL', referencia: '0.8 - 1.8 ng/dL', ejemplo: '1.24 ng/dL' },
      { nombre: 'T3 Libre (Triyodotironina)', unidad: 'pg/mL', referencia: '2.3 - 4.2 pg/mL', ejemplo: '3.10 pg/mL' }
    ]
  },
  ORINA_Y_HECES: {
    codigo: 'ORINA_Y_HECES',
    nombre: '🧫 Uroanálisis (Orina) y Coproanálisis (Heces)',
    descripcion: 'Examen físico, químico y sedimento urinario + Examen directo y seriado de heces.',
    arancel_bs: 150,
    parametros: [
      { nombre: 'Aspecto / Color / Densidad Urinaria', unidad: '', referencia: 'Amarillo Claro / 1.015 - 1.025', ejemplo: 'Amarillo Transparente / 1.020' },
      { nombre: 'pH / Proteínas / Glucosa en Orina', unidad: '', referencia: 'pH 5.5-6.5 / Negativo', ejemplo: 'pH 6.0 / Negativo' },
      { nombre: 'Leucocitos / Hematíes / Bacterias en Sedimento', unidad: 'x campo', referencia: '0 - 3 x campo / Escasas', ejemplo: '1 - 2 x campo / Escasas' },
      { nombre: 'Coproanálisis (Parásitos / Quistes)', unidad: '', referencia: 'No se observan parásitos', ejemplo: 'No se observan formas parasitarias' }
    ]
  },
  SEROLOGIA_VDRL_HIV: {
    codigo: 'SEROLOGIA_VDRL_HIV',
    nombre: '🪪 Serología VDRL / HIV / Grupo Sanguíneo (Certificado Salud)',
    descripcion: 'Prueba VDRL cuantitativa, despistaje HIV 1-2 y Tipiaje ABO / Factor Rh.',
    arancel_bs: 220,
    parametros: [
      { nombre: 'VDRL (Serología Sífilis)', unidad: '', referencia: 'No Reactivo', ejemplo: 'No Reactivo' },
      { nombre: 'Anticuerpos HIV 1 y 2', unidad: '', referencia: 'No Reactivo', ejemplo: 'No Reactivo' },
      { nombre: 'Grupo Sanguíneo y Factor Rh', unidad: '', referencia: 'O / A / B / AB (+/-)', ejemplo: 'O Rh Positivo (+)' }
    ]
  }
};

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

interface PacienteFusalud {
  id: string;
  cedula: string;
  nombre_completo: string;
  edad: number;
  sexo: 'Femenino' | 'Masculino';
  telefono: string;
  tipo_sangre: string;
  sector_direccion: string;
  alergias_antecedentes: string;
  fecha_registro: string;
}

interface ExamenLaboratorioRealizado {
  id: string;
  codigo_tipo: string;
  tipo_examen: string;
  paciente_id: string;
  nombre_paciente: string;
  cedula_paciente: string;
  edad_paciente: string;
  telefono_paciente: string;
  bioanalista: string;
  colegio_bioanalista: string;
  centro_laboratorio: string;
  fecha: string;
  hora: string;
  resultados: Record<string, string>;
  observaciones: string;
  estatus: 'Validado y Entregado' | 'En Proceso Analítico';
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

const PACIENTES_INICIALES: PacienteFusalud[] = [
  {
    id: 'PAC-01',
    cedula: 'V-12345678',
    nombre_completo: 'David Zara',
    edad: 38,
    sexo: 'Masculino',
    telefono: '0414-4123456',
    tipo_sangre: 'O Rh+',
    sector_direccion: 'Urb. El Morro I, San Diego',
    alergias_antecedentes: 'Sin alergias medicamentosas conocidas',
    fecha_registro: '2026-11-28'
  },
  {
    id: 'PAC-02',
    cedula: 'V-17.882.410',
    nombre_completo: 'Ana María Rodríguez',
    edad: 44,
    sexo: 'Femenino',
    telefono: '0412-8841200',
    tipo_sangre: 'A Rh+',
    sector_direccion: 'Urb. La Esmeralda, Manzana B',
    alergias_antecedentes: 'Hipertensión arterial controlada',
    fecha_registro: '2026-11-27'
  },
  {
    id: 'PAC-03',
    cedula: 'V-12.339.104',
    nombre_completo: 'José Gregorio Hernández',
    edad: 52,
    sexo: 'Masculino',
    telefono: '0424-3391044',
    tipo_sangre: 'O Rh+',
    sector_direccion: 'Pueblo de San Diego',
    alergias_antecedentes: 'Control metabólico anual',
    fecha_registro: '2026-11-26'
  }
];

const EXAMENES_LAB_INICIALES: ExamenLaboratorioRealizado[] = [
  {
    id: 'LAB-901',
    codigo_tipo: 'HEMATOLOGIA_COMPLETA',
    tipo_examen: '🩸 Hematología Completa y Plaquetas',
    paciente_id: 'PAC-01',
    nombre_paciente: 'David Zara',
    cedula_paciente: 'V-12345678',
    edad_paciente: '38 años',
    telefono_paciente: '0414-4123456',
    bioanalista: 'Lic. Mariana Valentina Gómez (Bioanalista Jefe)',
    colegio_bioanalista: 'CBV-14.892 / MPPS-29.410',
    centro_laboratorio: 'Laboratorio Clínico y Farmacia Comunitaria FUSALUD Norte',
    fecha: '2026-11-28',
    hora: '08:15 AM',
    resultados: {
      'Hemoglobina (Hb)': '14.6 g/dL',
      'Hematocrito (Hto)': '43.8 %',
      'Glóbulos Blancos (Leucocitos)': '6.400 /mm³',
      'Plaquetas': '280.000 /mm³',
      'Segmentados / Linfocitos': 'Seg 59% / Linf 33%'
    },
    observaciones: 'Valores hematológicos dentro de límites fisiológicos normales.',
    estatus: 'Validado y Entregado'
  },
  {
    id: 'LAB-902',
    codigo_tipo: 'PERFIL_20_BIOQUIMICO',
    tipo_examen: '🧪 Perfil 20 Bioquímico Completo',
    paciente_id: 'PAC-02',
    nombre_paciente: 'Ana María Rodríguez',
    cedula_paciente: 'V-17.882.410',
    edad_paciente: '44 años',
    telefono_paciente: '0412-8841200',
    bioanalista: 'Lic. Carlos Eduardo Pérez (Bioanalista de Guardia)',
    colegio_bioanalista: 'CBV-18.305 / MPPS-34.112',
    centro_laboratorio: 'Laboratorio Clínico y Farmacia Comunitaria FUSALUD Norte',
    fecha: '2026-11-28',
    hora: '09:40 AM',
    resultados: {
      'Glicemia en Ayunas': '92 mg/dL',
      'Urea': '29 mg/dL',
      'Creatinina Sérico': '0.85 mg/dL',
      'Ácido Úrico': '4.8 mg/dL',
      'Colesterol Total': '182 mg/dL',
      'Triglicéridos': '128 mg/dL',
      'Transaminasas (TGO / TGP)': 'TGO 21 U/L / TGP 24 U/L'
    },
    observaciones: 'Función renal, hepática y perfil glucémico sin alteraciones.',
    estatus: 'Validado y Entregado'
  }
];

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
  const [subTabFusalud, setSubTabFusalud] = useState<SubTabFusalud>('LABORATORIO_EXAMENES');
  const [citas, setCitas] = useState<CitaMedicaFusalud[]>(CITAS_INICIALES);
  const [pacientes, setPacientes] = useState<PacienteFusalud[]>(PACIENTES_INICIALES);
  const [examenesLab, setExamenesLab] = useState<ExamenLaboratorioRealizado[]>(EXAMENES_LAB_INICIALES);
  const [inscripciones, setInscripciones] = useState<InscripcionFundacion[]>(INSCRIPCIONES_INICIALES);

  const [showModalCita, setShowModalCita] = useState(false);
  const [showModalPaciente, setShowModalPaciente] = useState(false);
  const [showModalExamenLab, setShowModalExamenLab] = useState(false);
  const [showModalTaller, setShowModalTaller] = useState(false);
  const [examenDetalleModal, setExamenDetalleModal] = useState<ExamenLaboratorioRealizado | null>(null);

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

  const [formPaciente, setFormPaciente] = useState({
    cedula: '',
    nombre_completo: '',
    edad: 30,
    sexo: 'Femenino' as PacienteFusalud['sexo'],
    telefono: '',
    tipo_sangre: 'O Rh+',
    sector_direccion: '',
    alergias_antecedentes: ''
  });

  const [formExamenLab, setFormExamenLab] = useState<{
    codigo_tipo: string;
    paciente_id: string;
    nombre_paciente: string;
    cedula_paciente: string;
    edad_paciente: string;
    telefono_paciente: string;
    bioanalista: string;
    colegio_bioanalista: string;
    centro_laboratorio: string;
    fecha: string;
    hora: string;
    resultados: Record<string, string>;
    observaciones: string;
  }>({
    codigo_tipo: 'HEMATOLOGIA_COMPLETA',
    paciente_id: 'PAC-01',
    nombre_paciente: PACIENTES_INICIALES[0].nombre_completo,
    cedula_paciente: PACIENTES_INICIALES[0].cedula,
    edad_paciente: `${PACIENTES_INICIALES[0].edad} años`,
    telefono_paciente: PACIENTES_INICIALES[0].telefono,
    bioanalista: 'Lic. Mariana Valentina Gómez',
    colegio_bioanalista: 'CBV-14.892 / MPPS-29.410',
    centro_laboratorio: 'Laboratorio Clínico y Farmacia Comunitaria FUSALUD Norte',
    fecha: new Date().toISOString().slice(0, 10),
    hora: new Date().toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' }),
    resultados: {},
    observaciones: ''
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
        const [{ data: cfgCitas }, { data: cfgTalleres }, { data: cfgPac }, { data: cfgLab }] = await Promise.all([
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_fusalud_citas').maybeSingle(),
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_fundaciones_talleres').maybeSingle(),
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_fusalud_pacientes').maybeSingle(),
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_fusalud_examenes_lab').maybeSingle()
        ]);
        if (Array.isArray(cfgCitas?.valor) && cfgCitas.valor.length > 0) setCitas(cfgCitas.valor);
        if (Array.isArray(cfgTalleres?.valor) && cfgTalleres.valor.length > 0) setInscripciones(cfgTalleres.valor);
        if (Array.isArray(cfgPac?.valor) && cfgPac.valor.length > 0) setPacientes(cfgPac.valor);
        if (Array.isArray(cfgLab?.valor) && cfgLab.valor.length > 0) setExamenesLab(cfgLab.valor);
      } catch {}
    };
    cargar();
    const interval = setInterval(cargar, 6000);
    return () => clearInterval(interval);
  }, []);

  const abrirModalCargarExamen = (codigoPreseleccionado = 'HEMATOLOGIA_COMPLETA') => {
    const tipoObj = CATALOGO_TIPOS_EXAMEN_LAB[codigoPreseleccionado] || CATALOGO_TIPOS_EXAMEN_LAB.HEMATOLOGIA_COMPLETA;
    const valoresIniciales: Record<string, string> = {};
    tipoObj.parametros.forEach(p => {
      valoresIniciales[p.nombre] = p.ejemplo;
    });
    const pac = pacientes[0] || PACIENTES_INICIALES[0];
    setFormExamenLab({
      ...formExamenLab,
      codigo_tipo: codigoPreseleccionado,
      paciente_id: pac.id,
      nombre_paciente: pac.nombre_completo,
      cedula_paciente: pac.cedula,
      edad_paciente: `${pac.edad} años`,
      telefono_paciente: pac.telefono,
      fecha: new Date().toISOString().slice(0, 10),
      hora: new Date().toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' }),
      resultados: valoresIniciales,
      observaciones: 'Valores analíticos verificados y firmados por Bioanalista.'
    });
    setShowModalExamenLab(true);
  };

  const handleCambiarTipoExamenEnModal = (nuevoCodigo: string) => {
    const tipoObj = CATALOGO_TIPOS_EXAMEN_LAB[nuevoCodigo] || CATALOGO_TIPOS_EXAMEN_LAB.HEMATOLOGIA_COMPLETA;
    const nuevosResultados: Record<string, string> = {};
    tipoObj.parametros.forEach(p => {
      nuevosResultados[p.nombre] = p.ejemplo;
    });
    setFormExamenLab({
      ...formExamenLab,
      codigo_tipo: nuevoCodigo,
      resultados: nuevosResultados
    });
  };

  const handleSeleccionarPacienteEnExamen = (pacId: string) => {
    const pac = pacientes.find(p => p.id === pacId);
    if (!pac) return;
    setFormExamenLab({
      ...formExamenLab,
      paciente_id: pac.id,
      nombre_paciente: pac.nombre_completo,
      cedula_paciente: pac.cedula,
      edad_paciente: `${pac.edad} años`,
      telefono_paciente: pac.telefono
    });
  };

  const handleGuardarPaciente = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevo: PacienteFusalud = {
      id: `PAC-${Date.now().toString().slice(-4)}`,
      ...formPaciente,
      fecha_registro: new Date().toISOString().slice(0, 10)
    };
    const actualizados = [nuevo, ...pacientes];
    setPacientes(actualizados);
    setShowModalPaciente(false);
    setFormPaciente({
      cedula: '',
      nombre_completo: '',
      edad: 30,
      sexo: 'Femenino',
      telefono: '',
      tipo_sangre: 'O Rh+',
      sector_direccion: '',
      alergias_antecedentes: ''
    });
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_fusalud_pacientes',
        valor: actualizados,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const handleGuardarExamenLab = async (e: React.FormEvent) => {
    e.preventDefault();
    const tipoObj = CATALOGO_TIPOS_EXAMEN_LAB[formExamenLab.codigo_tipo] || CATALOGO_TIPOS_EXAMEN_LAB.HEMATOLOGIA_COMPLETA;
    const nuevo: ExamenLaboratorioRealizado = {
      id: `LAB-${Date.now().toString().slice(-4)}`,
      codigo_tipo: formExamenLab.codigo_tipo,
      tipo_examen: tipoObj.nombre,
      paciente_id: formExamenLab.paciente_id,
      nombre_paciente: formExamenLab.nombre_paciente,
      cedula_paciente: formExamenLab.cedula_paciente,
      edad_paciente: formExamenLab.edad_paciente,
      telefono_paciente: formExamenLab.telefono_paciente,
      bioanalista: formExamenLab.bioanalista,
      colegio_bioanalista: formExamenLab.colegio_bioanalista,
      centro_laboratorio: formExamenLab.centro_laboratorio,
      fecha: formExamenLab.fecha,
      hora: formExamenLab.hora,
      resultados: formExamenLab.resultados,
      observaciones: formExamenLab.observaciones,
      estatus: 'Validado y Entregado'
    };
    const actualizados = [nuevo, ...examenesLab];
    setExamenesLab(actualizados);
    setShowModalExamenLab(false);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_fusalud_examenes_lab',
        valor: actualizados,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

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

  const tipoExamenActualModal = CATALOGO_TIPOS_EXAMEN_LAB[formExamenLab.codigo_tipo] || CATALOGO_TIPOS_EXAMEN_LAB.HEMATOLOGIA_COMPLETA;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <HeartPulse className="w-7 h-7 text-rose-600" />
            Fundaciones Municipales: FUSALUD (Clínica y Laboratorio), FEAO, FUNCULTUR y FUNDAMUFA
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Laboratorio Clínico Municipal (Tipos de exámenes, registro de pacientes y carga de resultados por bioanalista), consultas FUSALUD y talleres de fundaciones.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setTab('FUSALUD');
              setSubTabFusalud('PACIENTES_REGISTRADOS');
              setShowModalPaciente(true);
            }}
            className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            + Agregar Paciente
          </button>
          <button
            onClick={() => {
              setTab('FUSALUD');
              setSubTabFusalud('LABORATORIO_EXAMENES');
              abrirModalCargarExamen('HEMATOLOGIA_COMPLETA');
            }}
            className="px-3.5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
          >
            <FlaskConical className="w-4 h-4" />
            + Montar Examen y Resultados de Laboratorio
          </button>
          <button
            onClick={() => setShowModalCita(true)}
            className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Calendar className="w-4 h-4" />
            Agendar Consulta FUSALUD
          </button>
          <button
            onClick={() => {
              setFormTaller({ ...formTaller, fundacion: tab === 'FUSALUD' ? 'FEAO' : tab });
              setShowModalTaller(true);
            }}
            className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
          >
            <GraduationCap className="w-4 h-4" />
            Inscribir Taller Fundación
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
          <h3 className="font-bold text-slate-800 text-sm">FUSALUD (Clínica y Laboratorio)</h3>
          <p className="text-xs text-slate-500 mt-0.5">Laboratorio Clínico (Exámenes y Resultados), Registro de Pacientes y Citas Médicas.</p>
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
          {/* SUB-NAVEGACIÓN DE FUSALUD: 1. LABORATORIO Y RESULTADOS, 2. PACIENTES, 3. CITAS MÉDICAS */}
          <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setSubTabFusalud('LABORATORIO_EXAMENES')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                subTabFusalud === 'LABORATORIO_EXAMENES'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              🧪 1. Laboratorio Clínico: Tipos de Exámenes y Carga de Resultados ({examenesLab.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTabFusalud('PACIENTES_REGISTRADOS')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                subTabFusalud === 'PACIENTES_REGISTRADOS'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              👥 2. Pacientes Registrados en FUSALUD ({pacientes.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTabFusalud('CITAS_CLINICA')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                subTabFusalud === 'CITAS_CLINICA'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              🏥 3. Consultas y Citas Agendadas (Portal y Bot Cheito) ({citas.length})
            </button>
          </div>

          {/* SECCIÓN 1: LABORATORIO CLÍNICO — CATÁLOGO DE EXÁMENES Y RESULTADOS CARGADOS */}
          {subTabFusalud === 'LABORATORIO_EXAMENES' && (
            <div className="space-y-6">
              {/* Catálogo de tipos de exámenes que se pueden realizar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <FlaskConical className="w-5 h-5 text-sky-600" />
                      Tipos de Exámenes que Realiza el Laboratorio Clínico FUSALUD
                    </h2>
                    <p className="text-xs text-slate-500">
                      Selecciona cualquier tipo de examen para montar un nuevo resultado con sus parámetros específicos, bioanalista responsable, fecha, hora y datos del paciente.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.values(CATALOGO_TIPOS_EXAMEN_LAB).map((tipo) => (
                    <div
                      key={tipo.codigo}
                      className="p-4 rounded-xl border border-slate-200 hover:border-sky-400 bg-slate-50/60 flex flex-col justify-between gap-3 transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-slate-900 text-sm">{tipo.nombre}</h3>
                          <span className="text-xs font-black text-sky-800 bg-sky-100 px-2.5 py-0.5 rounded-full">
                            Bs. {tipo.arancel_bs}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{tipo.descripcion}</p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {tipo.parametros.map((p) => (
                            <span key={p.nombre} className="text-[10px] font-semibold bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded">
                              {p.nombre}
                            </span>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => abrirModalCargarExamen(tipo.codigo)}
                        className="w-full py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Montar Resultado de este Examen
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Listado de Exámenes Realizados con sus Resultados, Quién lo Realizó, Fecha, Hora y Paciente */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                      Exámenes de Laboratorio Realizados y Resultados Cargados ({examenesLab.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Cada registro incluye el paciente, tipo de examen, valores obtenidos según el estudio, bioanalista que realizó el examen, fecha y hora.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => abrirModalCargarExamen('HEMATOLOGIA_COMPLETA')}
                    className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Cargar Nuevo Resultado
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {examenesLab.map((ex) => (
                    <div key={ex.id} className="p-5 hover:bg-slate-50 space-y-3">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono font-bold bg-sky-50 text-sky-900 border border-sky-200 px-2.5 py-0.5 rounded">
                              {ex.id}
                            </span>
                            <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                              {ex.tipo_examen}
                            </span>
                            <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                              ✓ {ex.estatus}
                            </span>
                            <span className="text-xs font-mono text-slate-500">
                              📅 Fecha: <b>{ex.fecha}</b> · ⏰ Hora: <b>{ex.hora}</b>
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-slate-900">
                            👤 Paciente: {ex.nombre_paciente} — Cédula: <span className="font-mono">{ex.cedula_paciente}</span> ({ex.edad_paciente} · Tel: {ex.telefono_paciente})
                          </h4>
                          <p className="text-xs text-slate-600">
                            👩‍🔬 <b>Realizado por (Bioanalista):</b> {ex.bioanalista} ({ex.colegio_bioanalista}) · 🏥 <b>Sede:</b> {ex.centro_laboratorio}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExamenDetalleModal(ex)}
                          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 w-max shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Ver Boleta Completa
                        </button>
                      </div>

                      {/* Tabla compacta con los resultados cargados dependiendo del tipo de examen */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 pt-1">
                        {Object.entries(ex.resultados || {}).map(([parametro, valor]) => (
                          <div key={parametro} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-[11px] text-slate-500 block font-semibold">{parametro}</span>
                            <span className="text-xs font-black text-slate-900">{valor}</span>
                          </div>
                        ))}
                      </div>

                      {ex.observaciones && (
                        <p className="text-xs text-slate-500 italic">
                          <b>Observaciones del Bioanalista:</b> {ex.observaciones}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECCIÓN 2: REGISTRO DE PACIENTES FUSALUD */}
          {subTabFusalud === 'PACIENTES_REGISTRADOS' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                    Padrón de Pacientes Registrados en FUSALUD y Laboratorio ({pacientes.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Agrega pacientes con todos sus datos clínicos para asignarles exámenes de laboratorio o consultas médicas.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModalPaciente(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  + Agregar Nuevo Paciente
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {pacientes.map((p) => (
                  <div key={p.id} className="p-5 hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                          {p.id}
                        </span>
                        <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded">
                          {p.cedula}
                        </span>
                        <span className="text-xs font-bold bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full">
                          Sangre: {p.tipo_sangre}
                        </span>
                        <span className="text-xs text-slate-500">
                          {p.edad} años · {p.sexo} · Tel: {p.telefono}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-slate-900">{p.nombre_completo}</h4>
                      <p className="text-xs text-slate-600">
                        <b>Dirección / Sector:</b> {p.sector_direccion} · <b>Antecedentes / Alergias:</b> {p.alergias_antecedentes || 'Ninguno'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubTabFusalud('LABORATORIO_EXAMENES');
                        abrirModalCargarExamen('HEMATOLOGIA_COMPLETA');
                        setTimeout(() => handleSeleccionarPacienteEnExamen(p.id), 50);
                      }}
                      className="px-3.5 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-bold flex items-center gap-1.5 w-max"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      Montar Examen a este Paciente
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECCIÓN 3: MAPA Y CITAS DE CLÍNICA FUSALUD */}
          {subTabFusalud === 'CITAS_CLINICA' && (
            <>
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

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                    Programa de Clínica y Laboratorio: Citas Agendadas (Portal Web y Calendario Bot Cheito)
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
                          Bs. {Number(c.monto_consulta_bs || 0).toLocaleString('es-VE', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">Ref: {c.referencia_pago}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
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

      {/* MODAL 1: AGREGAR NUEVO PACIENTE A FUSALUD */}
      {showModalPaciente && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-emerald-50">
              <h3 className="font-bold text-emerald-950 text-lg flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-600" />
                Agregar Nuevo Paciente (FUSALUD / Laboratorio)
              </h3>
              <button onClick={() => setShowModalPaciente(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleGuardarPaciente} className="p-5 space-y-3.5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Cédula / Documento</label>
                  <input
                    required
                    type="text"
                    value={formPaciente.cedula}
                    onChange={e => setFormPaciente({ ...formPaciente, cedula: e.target.value })}
                    placeholder="Ej. V-18.450.210"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Nombre y Apellido</label>
                  <input
                    required
                    type="text"
                    value={formPaciente.nombre_completo}
                    onChange={e => setFormPaciente({ ...formPaciente, nombre_completo: e.target.value })}
                    placeholder="Nombre completo del paciente"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Edad</label>
                  <input
                    required
                    type="number"
                    value={formPaciente.edad}
                    onChange={e => setFormPaciente({ ...formPaciente, edad: parseInt(e.target.value, 10) || 0 })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Sexo</label>
                  <select
                    value={formPaciente.sexo}
                    onChange={e => setFormPaciente({ ...formPaciente, sexo: e.target.value as PacienteFusalud['sexo'] })}
                    className="w-full border border-slate-300 rounded-lg px-2 py-2"
                  >
                    <option value="Femenino">Femenino</option>
                    <option value="Masculino">Masculino</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Grupo Sanguíneo</label>
                  <select
                    value={formPaciente.tipo_sangre}
                    onChange={e => setFormPaciente({ ...formPaciente, tipo_sangre: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-2 py-2"
                  >
                    <option value="O Rh+">O Rh+</option>
                    <option value="O Rh-">O Rh-</option>
                    <option value="A Rh+">A Rh+</option>
                    <option value="A Rh-">A Rh-</option>
                    <option value="B Rh+">B Rh+</option>
                    <option value="AB Rh+">AB Rh+</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Teléfono</label>
                  <input
                    required
                    type="text"
                    value={formPaciente.telefono}
                    onChange={e => setFormPaciente({ ...formPaciente, telefono: e.target.value })}
                    placeholder="0414-0000000"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Sector / Dirección</label>
                  <input
                    required
                    type="text"
                    value={formPaciente.sector_direccion}
                    onChange={e => setFormPaciente({ ...formPaciente, sector_direccion: e.target.value })}
                    placeholder="Urb. / Sector"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Alergias / Antecedentes Médicos</label>
                <input
                  type="text"
                  value={formPaciente.alergias_antecedentes}
                  onChange={e => setFormPaciente({ ...formPaciente, alergias_antecedentes: e.target.value })}
                  placeholder="Opcional: Hipertensión, diabetes, alergias..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModalPaciente(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg">
                  Guardar Paciente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: MONTAR EXAMEN REALIZADO Y CARGAR SUS RESULTADOS DEPENDIENDO DEL TIPO DE EXAMEN */}
      {showModalExamenLab && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-sky-50 sticky top-0 z-10">
              <div>
                <h3 className="font-bold text-sky-950 text-lg flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-sky-600" />
                  Montar Examen de Laboratorio y Cargar Resultados
                </h3>
                <p className="text-xs text-sky-700">
                  Los campos de resultados cambian dinámicamente según el tipo de examen seleccionado.
                </p>
              </div>
              <button onClick={() => setShowModalExamenLab(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGuardarExamenLab} className="p-5 space-y-4 text-sm">
              {/* 1. Selección del Tipo de Examen */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                    1. Tipo de Examen Realizado
                  </label>
                  <select
                    value={formExamenLab.codigo_tipo}
                    onChange={e => handleCambiarTipoExamenEnModal(e.target.value)}
                    className="w-full border border-sky-300 bg-white rounded-lg px-3 py-2 font-bold text-slate-900"
                  >
                    {Object.values(CATALOGO_TIPOS_EXAMEN_LAB).map(t => (
                      <option key={t.codigo} value={t.codigo}>{t.nombre}</option>
                    ))}
                  </select>
                </div>

                {/* 2. Selección o Carga de Datos del Paciente */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-black text-slate-700 uppercase">
                      2. Seleccionar Paciente Registrado (o editar sus datos abajo)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowModalExamenLab(false);
                        setShowModalPaciente(true);
                      }}
                      className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                      + Crear Nuevo Paciente
                    </button>
                  </div>
                  <select
                    value={formExamenLab.paciente_id}
                    onChange={e => handleSeleccionarPacienteEnExamen(e.target.value)}
                    className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2"
                  >
                    {pacientes.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.nombre_completo} ({p.cedula}) — {p.edad} años
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">Nombre Paciente</label>
                    <input
                      required
                      type="text"
                      value={formExamenLab.nombre_paciente}
                      onChange={e => setFormExamenLab({ ...formExamenLab, nombre_paciente: e.target.value })}
                      className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">Cédula</label>
                    <input
                      required
                      type="text"
                      value={formExamenLab.cedula_paciente}
                      onChange={e => setFormExamenLab({ ...formExamenLab, cedula_paciente: e.target.value })}
                      className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">Edad</label>
                    <input
                      required
                      type="text"
                      value={formExamenLab.edad_paciente}
                      onChange={e => setFormExamenLab({ ...formExamenLab, edad_paciente: e.target.value })}
                      className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">Teléfono</label>
                    <input
                      required
                      type="text"
                      value={formExamenLab.telefono_paciente}
                      onChange={e => setFormExamenLab({ ...formExamenLab, telefono_paciente: e.target.value })}
                      className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Quién realizó el examen (Bioanalista), Fecha y Hora */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                <label className="block text-xs font-black text-slate-700 uppercase">
                  3. Profesional que Realizó el Examen, Fecha y Hora
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">Bioanalista / Especialista que realizó el examen</label>
                    <input
                      required
                      type="text"
                      value={formExamenLab.bioanalista}
                      onChange={e => setFormExamenLab({ ...formExamenLab, bioanalista: e.target.value })}
                      placeholder="Ej. Lic. Mariana Gómez"
                      className="w-full border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">N° Colegio Bioanalista / MPPS</label>
                    <input
                      required
                      type="text"
                      value={formExamenLab.colegio_bioanalista}
                      onChange={e => setFormExamenLab({ ...formExamenLab, colegio_bioanalista: e.target.value })}
                      className="w-full border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">Fecha del Examen</label>
                    <input
                      required
                      type="date"
                      value={formExamenLab.fecha}
                      onChange={e => setFormExamenLab({ ...formExamenLab, fecha: e.target.value })}
                      className="w-full border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">Hora del Examen</label>
                    <input
                      required
                      type="text"
                      value={formExamenLab.hora}
                      onChange={e => setFormExamenLab({ ...formExamenLab, hora: e.target.value })}
                      placeholder="08:30 AM"
                      className="w-full border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500">Laboratorio</label>
                    <input
                      required
                      type="text"
                      value={formExamenLab.centro_laboratorio}
                      onChange={e => setFormExamenLab({ ...formExamenLab, centro_laboratorio: e.target.value })}
                      className="w-full border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Parámetros y Resultados Dinámicos según el Examen Elegido */}
              <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200 space-y-3">
                <label className="block text-xs font-black text-sky-950 uppercase">
                  4. Resultados Analíticos — {tipoExamenActualModal.nombre}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tipoExamenActualModal.parametros.map((param) => (
                    <div key={param.nombre} className="bg-white p-2.5 rounded-xl border border-sky-200">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-bold text-slate-800">{param.nombre}</span>
                        <span className="text-slate-400">Ref: {param.referencia}</span>
                      </div>
                      <input
                        required
                        type="text"
                        value={formExamenLab.resultados[param.nombre] || ''}
                        onChange={(e) =>
                          setFormExamenLab({
                            ...formExamenLab,
                            resultados: {
                              ...formExamenLab.resultados,
                              [param.nombre]: e.target.value
                            }
                          })
                        }
                        placeholder={param.ejemplo}
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Observaciones / Interpretación del Bioanalista
                  </label>
                  <input
                    type="text"
                    value={formExamenLab.observaciones}
                    onChange={e => setFormExamenLab({ ...formExamenLab, observaciones: e.target.value })}
                    className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModalExamenLab(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-black rounded-xl shadow-md">
                  Guardar Examen y Publicar Resultados
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLE DE BOLETA DE LABORATORIO */}
      {examenDetalleModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setExamenDetalleModal(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-lime-400">
                  FUSALUD — Boleta Oficial de Resultados de Laboratorio
                </span>
                <h3 className="text-lg font-black mt-0.5">{examenDetalleModal.tipo_examen}</h3>
              </div>
              <button onClick={() => setExamenDetalleModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <p><b>N° Orden:</b> <span className="font-mono">{examenDetalleModal.id}</span></p>
                <p><b>Fecha y Hora:</b> {examenDetalleModal.fecha} — {examenDetalleModal.hora}</p>
                <p><b>Paciente:</b> {examenDetalleModal.nombre_paciente}</p>
                <p><b>Cédula / Edad:</b> {examenDetalleModal.cedula_paciente} ({examenDetalleModal.edad_paciente})</p>
                <p className="col-span-2"><b>Realizado por:</b> {examenDetalleModal.bioanalista} ({examenDetalleModal.colegio_bioanalista})</p>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="px-4 py-2.5">Parámetro Analizado</th>
                      <th className="px-4 py-2.5">Resultado Obtenido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Object.entries(examenDetalleModal.resultados || {}).map(([k, v]) => (
                      <tr key={k}>
                        <td className="px-4 py-2 font-semibold text-slate-700">{k}</td>
                        <td className="px-4 py-2 font-black text-slate-900">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-slate-600">
                <b>Observaciones:</b> {examenDetalleModal.observaciones}
              </p>

              <div className="flex justify-end">
                <button onClick={() => setExamenDetalleModal(null)} className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl">
                  Cerrar Boleta
                </button>
              </div>
            </div>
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
                <label className="block text-xs font-bold text-slate-600 mb-1">Especialidad Médica / Examen de Laboratorio</label>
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
                  <option value="Laboratorio: Hematología Completa y Plaquetas">Laboratorio: Hematología Completa y Plaquetas</option>
                  <option value="Laboratorio: Perfil 20 Bioquímico Completo">Laboratorio: Perfil 20 Bioquímico Completo</option>
                  <option value="Laboratorio: Perfil Lipídico">Laboratorio: Perfil Lipídico</option>
                  <option value="Laboratorio: Perfil Tiroideo (TSH, T3, T4)">Laboratorio: Perfil Tiroideo (TSH, T3, T4)</option>
                  <option value="Laboratorio: Uroanálisis (Orina) y Coproanálisis (Heces)">Laboratorio: Uroanálisis (Orina) y Coproanálisis (Heces)</option>
                  <option value="Certificado Médico Vial / Serología VDRL y HIV">Certificado Médico Vial / Serología VDRL y HIV</option>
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
