'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Shield, Flame, Camera, Truck, MapPin, Radio, Plus, AlertTriangle, CheckCircle2,
  FileCheck, GraduationCap, X, Navigation, Users, Package, Target, Mail, DollarSign,
  Bot, RefreshCw, UserX
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[360px] flex items-center justify-center bg-slate-900 text-cyan-400 text-sm rounded-xl">
      Cargando Bitácora GPS en Tiempo Real de Bomberos y Policía Municipal...
    </div>
  )
});

type EnteSeleccionado = 'BOMBEROS_SD' | 'POLICIA_PM';
type SubModuloEnte =
  | 'SOLICITUDES_TRAMITES_TASAS'
  | 'BITACORA_GPS'
  | 'BUZON_TELEGRAM'
  | 'TALLERES_JORNADAS_FUMIGACION'
  | 'DENUNCIAS_CIUDADANAS_FUNCIONARIOS'
  | 'OFICIOS_CORRESPONDENCIA'
  | 'REQUISICIONES_ADMIN'
  | 'POA_ENTE'
  | 'RRHH_ENTE'
  | 'INVENTARIO_BIENES';

const UNIDADES_GPS = [
  // Rojo: Bomberos (#ef4444)
  { id: 'BOM-01', ente: 'BOMBEROS_SD', color_hex: '#ef4444', identidad: 'BOM-CAM-01', contribuyente: '🔴 [BOMBEROS] Camión Supresión de Incendios B-01 (Estación Central)', tipo: 'Camión Bomberos', clasificacion: 'Guardia Activa', solvente: true, lat: 10.2545, lng: -67.9585, detalle: '4.000L · Equipo de rescate hidráulico · GPS en vivo' },
  { id: 'BOM-02', ente: 'BOMBEROS_SD', color_hex: '#ef4444', identidad: 'BOM-AMB-01', contribuyente: '🔴 [BOMBEROS] Ambulancia Soporte Vital AMB-01 (En Ruta Prehospitalaria)', tipo: 'Ambulancia Bomberos', clasificacion: 'En Ruta GPS', solvente: true, lat: 10.2688, lng: -67.9512, detalle: '2 Paramédicos · GPS en tiempo real' },
  { id: 'BOM-03', ente: 'BOMBEROS_SD', color_hex: '#ef4444', identidad: 'BOM-FUM-03', contribuyente: '🔴 [BOMBEROS] Unidad de Riesgos y Fumigación R-03', tipo: 'Unidad Especial', clasificacion: 'Operativo Fumigación', solvente: true, lat: 10.2470, lng: -67.9555, detalle: 'Jornada de fumigación comunitaria activa' },
  // Azul: Policía Municipal (#2563eb)
  { id: 'PM-01', ente: 'POLICIA_PM', color_hex: '#2563eb', identidad: 'PM-PAT-01', contribuyente: '🔵 [POLICÍA] Patrulla PM-01 (Cuadrante Norte - Los Andes / El Morro)', tipo: 'Patrulla Policial', clasificacion: 'En Patrullaje', solvente: true, lat: 10.2735, lng: -67.9542, detalle: 'Oficial Jefe C. Mendoza · 38 km/h · GPS Activo' },
  { id: 'PM-02', ente: 'POLICIA_PM', color_hex: '#2563eb', identidad: 'PM-PAC-01', contribuyente: '🔵 [POLICÍA] Punto de Control Policial y Cámara Semáforo Intercomunal', tipo: 'Punto de Control', clasificacion: 'Fijo 24/7', solvente: true, lat: 10.2498, lng: -67.9610, detalle: '6 Funcionarios · Cámara Semáforo 4K Online' },
  { id: 'PM-03', ente: 'POLICIA_PM', color_hex: '#2563eb', identidad: 'PM-GRU-01', contribuyente: '🔵 [POLICÍA] Grúa Policial de Apoyo Vial G-04', tipo: 'Grúa Policial', clasificacion: 'Tránsito Terrestre', solvente: true, lat: 10.2580, lng: -67.9590, detalle: 'Asistencia vial inmediata' },
];

export default function SeguridadCiudadanaPage() {
  const [ente, setEnte] = useState<EnteSeleccionado>('BOMBEROS_SD');
  const [tab, setTab] = useState<SubModuloEnte>('SOLICITUDES_TRAMITES_TASAS');
  const [modalTipo, setModalTipo] = useState<string | null>(null);
  const [form, setForm] = useState<any>({});
  const [syncingBot, setSyncingBot] = useState(false);

  // 1. Solicitudes de Trámites (Portal Web, Bot Telegram o Presencial) + Generar Tasa Administrativa Manual
  const [solicitudesTramites, setSolicitudesTramites] = useState([
    { id: 'TR-01', ente: 'BOMBEROS_SD', canal: 'Portal Web', tramite: 'Certificación de Conformidad Bomberil para Local Comercial', solicitante: 'Supermercado Central San Diego C.A. (J-40112233-1)', tasa_manual_bs: 1850, fecha: '2026-11-28', estatus: 'Tasa Liquidada / En Inspección' },
    { id: 'TR-02', ente: 'BOMBEROS_SD', canal: 'Presencial', tramite: 'Revisión de Planos de Sistema Contra Incendios y Permiso de Eventos', solicitante: 'Centro Empresarial Castillito C.A.', tasa_manual_bs: 3200, fecha: '2026-11-28', estatus: 'Aprobado y Emitido' },
    { id: 'TR-03', ente: 'POLICIA_PM', canal: 'Bot Telegram', tramite: 'Constancia de Extravío de Documentos y Acta Vial de Accidente Simple', solicitante: 'Pedro Antonio Linares (V-16.543.910)', tasa_manual_bs: 420, fecha: '2026-11-28', estatus: 'Emitido con QR' },
    { id: 'TR-04', ente: 'POLICIA_PM', canal: 'Presencial', tramite: 'Permiso de Apoyo Vial y Resguardo Preventivo para Evento Deportivo', solicitante: 'Liga Municipal de Ciclismo San Diego', tasa_manual_bs: 950, fecha: '2026-11-28', estatus: 'Aprobado' },
  ]);

  // 2. Buzón de Solicitudes del Bot de Telegram @Bsistemaprueba_bot
  const [buzonBot, setBuzonBot] = useState<any[]>([]);
  const [bandejaEstatusBot, setBuzonEstatusBot] = useState<'BUZON_ENTRADA' | 'EN_REVISION' | 'EN_SITIO' | 'CORREGIDAS'>('BUZON_ENTRADA');

  const clasificarEstatusBot = (estatusRaw?: string): 'BUZON_ENTRADA' | 'EN_REVISION' | 'EN_SITIO' | 'CORREGIDAS' => {
    const e = (estatusRaw || '').toUpperCase();
    if (e.includes('CORREGID') || e.includes('ATENDID') || e.includes('RESUELT') || e.includes('CERRAD')) return 'CORREGIDAS';
    if (e.includes('CUADRILLA') || e.includes('PATRULLA') || e.includes('SITIO')) return 'EN_SITIO';
    if (e.includes('REVISI')) return 'EN_REVISION';
    return 'BUZON_ENTRADA';
  };

  const handleCambiarEstatusBot = async (id: string, nuevoEstatus: string) => {
    setBuzonBot(prev => prev.map(t => t.id === id ? { ...t, estatus: nuevoEstatus } : t));
    const res = await fetch('/api/telegram-municipal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'actualizarEstatusTicket',
        id,
        estatus: nuevoEstatus,
        respuesta_oficial: `Estatus actualizado a "${nuevoEstatus}" por ${ente === 'BOMBEROS_SD' ? 'Cuerpo de Bomberos SD' : 'Policía Municipal (PM)'}.`
      })
    }).then(r => r.json());
    if (Array.isArray(res?.tickets)) setBuzonBot(res.tickets);
  };

  // 3. Talleres, Jornadas de Fumigación y Acciones Preventivas
  const [talleresJornadas, setTalleresJornadas] = useState([
    { id: 'TJ-01', ente: 'BOMBEROS_SD', tipo: 'Jornada de Fumigación y Abatización Comunitaria', comunidad_o_empresa: 'Urb. El Morro I y II + Escuelas Municipales', fecha: '2026-11-29', responsable: 'Capitán J. Morales (Brigada Sanitaria)', estatus: 'Programada / En Ejecución' },
    { id: 'TJ-02', ente: 'BOMBEROS_SD', tipo: 'Taller Formativo de Brigadas Industriales y Uso de Extintores', comunidad_o_empresa: 'Planta Alimentos del Centro (30 Trabajadores)', fecha: '2026-11-28', responsable: 'Teniente R. Gómez (Academia Bomberos)', estatus: 'Certificados Emitidos' },
    { id: 'TJ-03', ente: 'POLICIA_PM', tipo: 'Jornada de Educación Vial, Convivencia Ciudadana y Patrullaje Escolar', comunidad_o_empresa: 'U.E. Municipal San Diego y Comunidades', fecha: '2026-11-29', responsable: 'Comisario L. Silva', estatus: 'Activa' },
  ]);

  // 4. Denuncias Ciudadanas y Denuncias a Funcionarios (Adicional exclusivo de Policía Municipal)
  const [denunciasPoliciales, setDenunciasPoliciales] = useState([
    { id: 'DP-01', tipo_denuncia: 'Denuncia Ciudadana (Orden Público / Convivencia / Tránsito)', denunciante: 'Asociación de Vecinos La Esmeralda', funcionario_involucrado: 'N/A (Patrulla PM-03 Asignada)', detalle: 'Ruidos molestos y obstrucción de vía en horario nocturno.', fecha: '2026-11-28', estatus: 'En Actuación Policial' },
    { id: 'DP-02', tipo_denuncia: 'Denuncia contra Funcionario Policial (Inspectoría / Control de Actuación)', denunciante: 'Ciudadano Carlos Alberto Méndez (V-15.882.104)', funcionario_involucrado: 'Oficial Agregado Placa #114 (Punto de Control Sur)', detalle: 'Reporte por procedimiento administrativo irregular en retención vehicular. Remitido a ICAP.', fecha: '2026-11-28', estatus: 'En Investigación ICAP' },
  ]);

  // 5. Oficios y Correspondencia
  const [oficios, setOficios] = useState([
    { id: 'OF-01', ente: 'BOMBEROS_SD', numero: 'CBSD-OFI-2026-210', tipo: 'Emitido Oficial (Digital y Físico)', destino_o_origen: 'Dirección de Control Urbano y Hacienda', asunto: 'Remisión de 18 Certificaciones de Conformidad Bomberil aprobadas para licencias comerciales', fecha: '2026-11-28' },
    { id: 'OF-02', ente: 'POLICIA_PM', numero: 'PMSD-OFI-2026-305', tipo: 'Emitido Oficial (Digital y Físico)', destino_o_origen: 'Despacho del Alcalde y Ministerio de Interior y Justicia', asunto: 'Parte diario de seguridad ciudadana y operatividad de cuadrantes de paz', fecha: '2026-11-28' },
  ]);

  // 6. Requisiciones enviadas a Administración
  const [requisiciones, setRequisiciones] = useState([
    { id: 'RQ-01', ente: 'BOMBEROS_SD', codigo: 'REQ-BOM-2026-044', concepto: 'Recarga de Equipos Autocontenidos (EPRA), Insumos de Fumigación y Materiales Prehospitalarios', monto_eur: 9800, respuesta_admin: 'APROBADO POR ADMINISTRACIÓN (Orden #OC-501)' },
    { id: 'RQ-02', ente: 'POLICIA_PM', codigo: 'REQ-PM-2026-061', concepto: 'Mantenimiento Preventivo de 4 Patrullas, Neumáticos y Equipos de Radiocomunicación', monto_eur: 12400, respuesta_admin: 'APROBADO POR ADMINISTRACIÓN (Orden #OC-508)' },
  ]);

  // 7. POA del Ente Descentralizado
  const [poaEnte, setPoaEnte] = useState([
    { id: 'POA-E1', ente: 'BOMBEROS_SD', meta: 'Atención Prehospitalaria, Prevención de Incendios y 100 Jornadas de Fumigación Anual', presupuesto_eur: 115000, avance: 95 },
    { id: 'POA-E2', ente: 'POLICIA_PM', meta: 'Patrullaje Inteligente GPS, Control Vial y Operatividad de Cámaras de Semáforos', presupuesto_eur: 135000, avance: 96 },
  ]);

  // 8. RRHH del Ente Descentralizado
  const [rrhhEnte, setRrhhEnte] = useState([
    { id: 'RR-01', ente: 'BOMBEROS_SD', cedula: 'V-14.220.891', nombre: 'Comandante Marcos Aurelio Díaz', cargo: 'Primer Comandante de Bomberos', condicion: 'Efectivo Activo', sueldo_eur: 480 },
    { id: 'RR-02', ente: 'BOMBEROS_SD', cedula: 'V-19.441.200', nombre: 'Sargento Primero Carla Fuentes', cargo: 'Paramédico Jefe Ambulancia AMB-01', condicion: 'Efectivo Activo', sueldo_eur: 360 },
    { id: 'RR-03', ente: 'POLICIA_PM', cedula: 'V-12.990.114', nombre: 'Comisario Jefe Francisco Javier Rojas', cargo: 'Director General Policía Municipal', condicion: 'Efectivo Activo', sueldo_eur: 510 },
    { id: 'RR-04', ente: 'POLICIA_PM', cedula: 'V-20.331.778', nombre: 'Oficial Jefe Carlos Mendoza', cargo: 'Jefe de Patrullaje Cuadrante Norte', condicion: 'Efectivo Activo', sueldo_eur: 380 },
  ]);

  // 9. Inventario y Bienes (Registrar y Desincorporar Bienes del Ente Descentralizado)
  const [bienesEnte, setBienesEnte] = useState([
    { id: 'BN-01', ente: 'BOMBEROS_SD', codigo: 'BN-BOM-001', descripcion: 'Camión Supresión de Incendios 4.000L Marca Iveco Magirus (Unidad B-01)', valor_eur: 95000, estado: 'Operativo' },
    { id: 'BN-02', ente: 'BOMBEROS_SD', codigo: 'BN-BOM-002', descripcion: 'Termonebulizador Industrial para Jornadas de Fumigación', valor_eur: 2400, estado: 'Operativo' },
    { id: 'BN-03', ente: 'POLICIA_PM', codigo: 'BN-PM-001', descripcion: 'Unidad Radio Patrulla Toyota Hilux Equipada con GPS (PM-01)', valor_eur: 42000, estado: 'Operativo' },
    { id: 'BN-04', ente: 'POLICIA_PM', codigo: 'BN-PM-002', descripcion: 'Grúa de Plataforma Hidráulica de Apoyo Policial (G-04)', valor_eur: 54000, estado: 'Operativo' },
  ]);

  const sincronizarBot = async () => {
    setSyncingBot(true);
    try {
      const res = await fetch('/api/telegram-municipal?action=sync').then(r => r.json());
      if (Array.isArray(res?.tickets)) {
        setBuzonBot(res.tickets);
        const dePolicia = res.tickets
          .filter((t: any) => {
            const cod = String(t.tipo_codigo || '').toUpperCase();
            const dir = String(t.direccion_asignada || '').toUpperCase();
            return cod === 'DEN_POLICIA_ORDEN' || cod === 'DEN_POLICIA_FUNCIONARIO' || dir.includes('POLIC');
          })
          .map((t: any) => ({
            id: t.id,
            tipo_denuncia: t.tipo_mensaje,
            denunciante: t.usuario_telegram || 'Ciudadano Telegram',
            funcionario_involucrado: String(t.tipo_codigo) === 'DEN_POLICIA_FUNCIONARIO' ? 'En Investigación Inspectoría ICAP' : 'Patrulla Policial de Cuadrante Asignada',
            detalle: `${t.mensaje} (${t.sector || 'San Diego'} · GPS: ${t.lat}, ${t.lng})`,
            foto_url: t.foto_url || null,
            fecha: t.fecha_hora || 'Hoy',
            estatus: t.estatus || 'En Actuación Policial'
          }));
        setDenunciasPoliciales((prev) => {
          const baseFijos = prev.filter(p => p.id.startsWith('DP-'));
          return [...dePolicia, ...baseFijos];
        });
      }
    } catch {}
    setSyncingBot(false);
  };

  useEffect(() => {
    sincronizarBot();
  }, []);

  const unidadesMapa = UNIDADES_GPS.filter(u => u.ente === ente).map(u => ({
    ...u,
    deuda_total: 0,
    facturas_pendientes: 0
  }));

  // Filtrar estrictamente para que en Policía SOLO salgan las de Policía y en Bomberos SOLO salgan las de Bomberos (sin mezclar con otras direcciones)
  const buzonFiltradoPorEnte = buzonBot.filter((t) => {
    const cod = String(t.tipo_codigo || '').toUpperCase();
    const dir = String(t.direccion_asignada || '').toUpperCase();
    if (ente === 'BOMBEROS_SD') {
      return cod === 'DEN_BOMBEROS' || dir.includes('BOMBERO');
    }
    return cod === 'DEN_POLICIA_ORDEN' || cod === 'DEN_POLICIA_FUNCIONARIO' || dir.includes('POLIC');
  });

  return (
    <div className="space-y-6">
      {/* SELECTOR SUPERIOR: MÓDULO BOMBEROS VS MÓDULO POLICÍA MUNICIPAL */}
      <div className={`rounded-2xl p-6 text-white shadow-xl transition-all ${
        ente === 'BOMBEROS_SD'
          ? 'bg-gradient-to-r from-red-900 via-rose-950 to-slate-900'
          : 'bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
              Ente Descentralizado con Autonomía Operativa, RRHH y Patrimonio Propio
            </span>
            <h1 className="text-2xl md:text-3xl font-black mt-1 flex items-center gap-2.5">
              {ente === 'BOMBEROS_SD' ? <Flame className="w-8 h-8 text-red-400" /> : <Shield className="w-8 h-8 text-blue-400" />}
              {ente === 'BOMBEROS_SD'
                ? 'Instituto Autónomo Cuerpo de Bomberos de San Diego (Bomberos SD)'
                : 'Instituto Autónomo Policía Municipal de San Diego (PM)'}
            </h1>
            <p className="text-slate-200 text-xs mt-1">
              Solicitudes (Web, Bot, Presencial), Tasas Manuales, Oficios, Requisiciones a Administración, POA, Bitácora GPS en Vivo, Buzón Bot @Bsistemaprueba_bot, Talleres/Fumigación, RRHH, Inventario/Bienes {ente === 'POLICIA_PM' && 'y Denuncias Ciudadanas / Contra Funcionarios'}.
            </p>
          </div>

          <div className="flex gap-2 bg-black/30 p-1.5 rounded-xl border border-white/15 shrink-0">
            <button
              onClick={() => setEnte('BOMBEROS_SD')}
              className={`px-4 py-2.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                ente === 'BOMBEROS_SD' ? 'bg-red-600 text-white shadow-lg' : 'text-slate-300 hover:text-white'
              }`}
            >
              🚒 Módulo Bomberos SD
            </button>
            <button
              onClick={() => setEnte('POLICIA_PM')}
              className={`px-4 py-2.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                ente === 'POLICIA_PM' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-300 hover:text-white'
              }`}
            >
              🚓 Módulo Policía Municipal
            </button>
          </div>
        </div>

        {/* PESTAÑAS DE LOS SUBMÓDULOS EXIGIDOS EN EL DOCUMENTO */}
        <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-white/15">
          {[
            { id: 'SOLICITUDES_TRAMITES_TASAS', label: '📋 Trámites y Tasa Manual' },
            { id: 'BITACORA_GPS', label: '🗺️ Bitácora GPS en Vivo' },
            { id: 'BUZON_TELEGRAM', label: '🤖 Buzón Bot Telegram' },
            { id: 'TALLERES_JORNADAS_FUMIGACION', label: ente === 'BOMBEROS_SD' ? '🧯 Talleres / Fumigación' : '🎓 Jornadas / Educación Vial' },
            ...(ente === 'POLICIA_PM' ? [{ id: 'DENUNCIAS_CIUDADANAS_FUNCIONARIOS', label: '🚨 Denuncias Ciudadanas y a Funcionarios' }] : []),
            { id: 'OFICIOS_CORRESPONDENCIA', label: '✉️ Oficios / Correspondencia' },
            { id: 'REQUISICIONES_ADMIN', label: '📦 Requisiciones a Admin' },
            { id: 'POA_ENTE', label: '🎯 POA del Instituto' },
            { id: 'RRHH_ENTE', label: '👥 RRHH Propio' },
            { id: 'INVENTARIO_BIENES', label: '🏛️ Inventario y Bienes' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as SubModuloEnte)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                tab === t.id ? 'bg-white text-slate-950 shadow-md' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. SOLICITUDES DE TRÁMITES (WEB, BOT, PRESENCIAL) + TASA ADMINISTRATIVA MANUAL */}
      {tab === 'SOLICITUDES_TRAMITES_TASAS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Solicitudes de Trámites (Portal Web, Bot Telegram o Presencial) y Generación de Tasa Manual
              </h2>
              <p className="text-xs text-slate-500">
                Crea solicitudes presenciales o liquida manualmente la tasa administrativa correspondiente a la inspección o permiso.
              </p>
            </div>
            <button
              onClick={() => {
                setForm({ canal: 'Presencial', tramite: '', solicitante: '', tasa_manual_bs: 1200 });
                setModalTipo('TRAMITE_TASA');
              }}
              className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Crear Solicitud Presencial + Generar Tasa Manual
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {solicitudesTramites.filter(s => s.ente === ente).map(s => (
              <div key={s.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{s.id}</span>
                    <span className="text-xs font-bold bg-sky-100 text-sky-800 px-2.5 py-0.5 rounded-full">Origen: {s.canal}</span>
                    <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">{s.estatus}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{s.tramite}</h4>
                  <p className="text-xs text-slate-600">Solicitante: <b>{s.solicitante}</b> · Fecha: {s.fecha}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Tasa Administrativa Liquidada</span>
                  <span className="text-base font-black text-slate-900">Bs. {Number(s.tasa_manual_bs).toLocaleString('es-VE', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. BITÁCORA GPS EN TIEMPO REAL */}
      {tab === 'BITACORA_GPS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-800">
            Bitácora GPS en Tiempo Real — {ente === 'BOMBEROS_SD' ? 'Ubicación de Bomberos, Camiones y Ambulancias (Rojo)' : 'Ubicación de Patrullas, Puntos de Control, Cámaras y Grúas (Azul)'}
          </h2>
          <div className="rounded-xl overflow-hidden border border-slate-200 h-[380px]">
            <AseoMapaContribuyentes
              puntos={unidadesMapa}
              focusedPoint={unidadesMapa[0] || null}
              onSelectPunto={() => {}}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {unidadesMapa.map(u => (
              <div key={u.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-900">{u.contribuyente}</p>
                <p className="text-[11px] text-slate-600 mt-1">{u.detalle}</p>
                <span className="text-[10px] font-mono text-slate-400">GPS: {u.lat}, {u.lng}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. BUZÓN DE SOLICITUDES DEL BOT DE TELEGRAM */}
      {tab === 'BUZON_TELEGRAM' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Bot className="w-5 h-5 text-sky-600" />
                Buzón de Solicitudes y Emergencias desde @Bsistemaprueba_bot
              </h2>
              <p className="text-xs text-slate-500">
                Reportes ciudadanos enrutados automáticamente en tiempo real a {ente === 'BOMBEROS_SD' ? 'Cuerpo de Bomberos SD' : 'Policía Municipal (PM)'}.
              </p>
            </div>
            <button
              onClick={sincronizarBot}
              className="px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingBot ? 'animate-spin' : ''}`} />
              Sincronizar @Bsistemaprueba_bot
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {[
              { id: 'BUZON_ENTRADA', label: '🟢 1. Buzón Nuevas (Enrutadas)', count: buzonFiltradoPorEnte.filter(t => clasificarEstatusBot(t.estatus) === 'BUZON_ENTRADA').length, activeClass: 'bg-emerald-600 text-white' },
              { id: 'EN_REVISION', label: '🟡 2. En Revisión por Dirección', count: buzonFiltradoPorEnte.filter(t => clasificarEstatusBot(t.estatus) === 'EN_REVISION').length, activeClass: 'bg-amber-500 text-slate-950' },
              { id: 'EN_SITIO', label: '🔵 3. Cuadrilla / Patrulla en Sitio', count: buzonFiltradoPorEnte.filter(t => clasificarEstatusBot(t.estatus) === 'EN_SITIO').length, activeClass: 'bg-blue-600 text-white' },
              { id: 'CORREGIDAS', label: '✅ 4. Corregidas / Atendidas', count: buzonFiltradoPorEnte.filter(t => clasificarEstatusBot(t.estatus) === 'CORREGIDAS').length, activeClass: 'bg-teal-700 text-white' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBuzonEstatusBot(b.id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center justify-between border transition-all ${
                  bandejaEstatusBot === b.id ? b.activeClass + ' shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>{b.label}</span>
                <span className="px-2 py-0.5 rounded-full bg-black/15 text-[11px]">{b.count}</span>
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100">
            {buzonFiltradoPorEnte.filter(t => clasificarEstatusBot(t.estatus) === bandejaEstatusBot).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No hay reportes en esta bandeja para {ente === 'BOMBEROS_SD' ? 'Cuerpo de Bomberos SD' : 'Policía Municipal (PM)'}.
              </p>
            ) : (
              buzonFiltradoPorEnte.filter(t => clasificarEstatusBot(t.estatus) === bandejaEstatusBot).map(t => (
                <div key={t.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono font-bold bg-sky-50 text-sky-800 px-2 py-0.5 rounded">{t.id} · {t.usuario_telegram}</span>
                    <span className="ml-2 text-xs font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">{t.direccion_asignada}</span>
                    <p className="text-sm font-bold text-slate-900 mt-1">{t.mensaje}</p>
                    {t.foto_url && (
                      <a href={t.foto_url} target="_blank" rel="noreferrer" className="inline-block mt-2 group">
                        <img src={t.foto_url} alt="Foto denuncia" className="h-24 rounded-lg border-2 border-sky-300 object-cover group-hover:scale-105 transition-transform" />
                        <span className="text-[11px] font-bold text-sky-700 underline block mt-0.5">🔍 Abrir Foto en Grande</span>
                      </a>
                    )}
                    <p className="text-xs text-slate-500">Ubicación: {t.sector || 'San Diego'} · Hora: {t.fecha_hora} · GPS: {t.lat}, {t.lng}</p>
                  </div>
                  <select
                    value={
                      clasificarEstatusBot(t.estatus) === 'CORREGIDAS'
                        ? 'Corregido / Atendido'
                        : clasificarEstatusBot(t.estatus) === 'EN_SITIO'
                        ? 'Cuadrilla / Patrulla en el Sitio'
                        : clasificarEstatusBot(t.estatus) === 'EN_REVISION'
                        ? 'En Revisión Operativa por Dirección'
                        : 'Enrutado por Cheito en Tiempo Real'
                    }
                    onChange={(e) => handleCambiarEstatusBot(t.id, e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 bg-white cursor-pointer w-max"
                  >
                    <option value="Enrutado por Cheito en Tiempo Real">🟢 Enrutado en Tiempo Real</option>
                    <option value="En Revisión Operativa por Dirección">🟡 En Revisión por Dirección</option>
                    <option value="Cuadrilla / Patrulla en el Sitio">🔵 Cuadrilla / Patrulla en el Sitio</option>
                    <option value="Corregido / Atendido">✅ Corregido / Atendido</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. TALLERES / JORNADAS DE FUMIGACIÓN Y PREVENTIVAS */}
      {tab === 'TALLERES_JORNADAS_FUMIGACION' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Jornadas de Fumigación, Talleres Formativos/Preventivos y Operativos Especiales
              </h2>
              <p className="text-xs text-slate-500">Programación de jornadas de fumigación en comunidades y talleres de formación de brigadas.</p>
            </div>
            <button
              onClick={() => {
                setForm({ tipo: 'Jornada de Fumigación Comunitaria', comunidad_o_empresa: '', fecha: new Date().toISOString().slice(0, 10), responsable: '' });
                setModalTipo('TALLER_JORNADA');
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Crear Jornada de Fumigación / Taller
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {talleresJornadas.filter(x => x.ente === ente).map(tj => (
              <div key={tj.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{tj.id} · 📅 {tj.fecha}</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{tj.tipo}</h4>
                  <p className="text-xs text-slate-600">Comunidad / Empresa: <b>{tj.comunidad_o_empresa}</b> · Responsable: {tj.responsable}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 w-max">{tj.estatus}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. DENUNCIAS CIUDADANAS Y DENUNCIAS A FUNCIONARIOS (EXCLUSIVO POLICÍA MUNICIPAL) */}
      {tab === 'DENUNCIAS_CIUDADANAS_FUNCIONARIOS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Recepción de Denuncias Ciudadanas y Denuncias contra Funcionarios Policiales (ICAP)
              </h2>
              <p className="text-xs text-slate-500">
                Módulo exclusivo de Policía Municipal para atender denuncias de orden público y denuncias de ciudadanos sobre actuación de funcionarios.
              </p>
            </div>
            <button
              onClick={() => {
                setForm({ tipo_denuncia: 'Denuncia contra Funcionario Policial (Inspectoría / Control de Actuación)', denunciante: '', funcionario_involucrado: '', detalle: '' });
                setModalTipo('DENUNCIA_POLICIAL');
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Registrar Denuncia Ciudadana o a Funcionario
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {denunciasPoliciales.map(d => (
              <div key={d.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    d.tipo_denuncia.includes('Funcionario') ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {d.tipo_denuncia}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">Denunciante: {d.denunciante}</h4>
                  <p className="text-xs text-slate-600">{d.detalle}</p>
                  <p className="text-xs text-slate-500 mt-0.5"><b>Funcionario / Unidad involucrada:</b> {d.funcionario_involucrado} · Fecha: {d.fecha}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 w-max">{d.estatus}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. OFICIOS Y CORRESPONDENCIA */}
      {tab === 'OFICIOS_CORRESPONDENCIA' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Oficios y Correspondencia Oficial (Digitales y Físicos)</h2>
            <button
              onClick={() => {
                setForm({ tipo: 'Emitido Oficial (Digital y Físico)', destino_o_origen: '', asunto: '' });
                setModalTipo('OFICIO');
              }}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Generar Oficio
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {oficios.filter(o => o.ente === ente).map(o => (
              <div key={o.id} className="py-4 flex justify-between items-center">
                <div>
                  <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{o.numero} · {o.tipo}</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{o.asunto}</h4>
                  <p className="text-xs text-slate-500">Para / De: {o.destino_o_origen} · Fecha: {o.fecha}</p>
                </div>
                <button onClick={() => window.print()} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-bold">🖨️ Imprimir</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. REQUISICIONES A ADMINISTRACIÓN */}
      {tab === 'REQUISICIONES_ADMIN' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Solicitudes de Requisiciones Enviadas a Administración</h2>
            <button
              onClick={() => {
                setForm({ concepto: '', monto_eur: 2000 });
                setModalTipo('REQUISICION');
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Crear Requisición
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {requisiciones.filter(r => r.ente === ente).map(r => (
              <div key={r.id} className="py-4 flex justify-between items-center">
                <div>
                  <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{r.codigo}</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{r.concepto}</h4>
                  <p className="text-xs text-slate-500">Monto: € {r.monto_eur.toLocaleString('es-VE')}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">{r.respuesta_admin}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. POA DEL ENTE */}
      {tab === 'POA_ENTE' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-800">Plan Operativo Anual (POA) — Metas y Cumplimiento del Instituto</h2>
          {poaEnte.filter(p => p.ente === ente).map(p => (
            <div key={p.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between font-bold text-sm">
                <span>{p.meta}</span>
                <span className="text-emerald-700">{p.avance}% Cumplimiento (€ {p.presupuesto_eur.toLocaleString('es-VE')})</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full" style={{ width: `${p.avance}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 9. RRHH PROPIO POR SER ENTE DESCENTRALIZADO */}
      {tab === 'RRHH_ENTE' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Recursos Humanos (RRHH Autónomo del Ente Descentralizado)</h2>
              <p className="text-xs text-slate-500">Nómina propia de funcionarios, bomberos, oficiales, paramédicos y personal administrativo.</p>
            </div>
            <button
              onClick={() => {
                setForm({ cedula: '', nombre: '', cargo: '', sueldo_eur: 350 });
                setModalTipo('RRHH');
              }}
              className="px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Ingresar Funcionario al Instituto
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {rrhhEnte.filter(r => r.ente === ente).map(r => (
              <div key={r.id} className="py-3.5 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{r.nombre} ({r.cedula})</h4>
                  <p className="text-xs text-slate-600">{r.cargo} · {r.condicion}</p>
                </div>
                <span className="font-black text-slate-800 text-sm">€ {r.sueldo_eur} / mes</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 10. INVENTARIO Y BIENES (REGISTRAR Y DESINCORPORAR BIENES) */}
      {tab === 'INVENTARIO_BIENES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Inventario y Bienes Patrimoniales del Instituto (Registrar y Desincorporar)</h2>
              <p className="text-xs text-slate-500">Control de unidades, camiones, patrullas, ambulancias y equipos tácticos.</p>
            </div>
            <button
              onClick={() => {
                setForm({ codigo: `BN-${Date.now().toString().slice(-3)}`, descripcion: '', valor_eur: 5000 });
                setModalTipo('BIEN');
              }}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Registrar Bien en Inventario
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {bienesEnte.filter(b => b.ente === ente).map(b => (
              <div key={b.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{b.codigo}</span>
                  <span className={`ml-2 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    b.estado === 'Operativo' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {b.estado}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{b.descripcion}</h4>
                  <p className="text-xs text-slate-500">Valor Patrimonial: € {b.valor_eur.toLocaleString('es-VE')}</p>
                </div>
                {b.estado === 'Operativo' && (
                  <button
                    onClick={() => setBienesEnte(bienesEnte.map(x => x.id === b.id ? { ...x, estado: 'Desincorporado' } : x))}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold"
                  >
                    Desincorporar Bien
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL UNIFICADO */}
      {modalTipo && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Nuevo Registro — {ente === 'BOMBEROS_SD' ? 'Bomberos SD' : 'Policía Municipal'}</h3>
              <button onClick={() => setModalTipo(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (modalTipo === 'TRAMITE_TASA') {
                  setSolicitudesTramites([{ id: `TR-${Date.now().toString().slice(-3)}`, ente, ...form, fecha: new Date().toISOString().slice(0, 10), estatus: 'Tasa Manual Generada' }, ...solicitudesTramites]);
                } else if (modalTipo === 'TALLER_JORNADA') {
                  setTalleresJornadas([{ id: `TJ-${Date.now().toString().slice(-3)}`, ente, ...form, estatus: 'Programada' }, ...talleresJornadas]);
                } else if (modalTipo === 'DENUNCIA_POLICIAL') {
                  setDenunciasPoliciales([{ id: `DP-${Date.now().toString().slice(-3)}`, ...form, fecha: new Date().toISOString().slice(0, 10), estatus: 'En Sustanciación' }, ...denunciasPoliciales]);
                } else if (modalTipo === 'OFICIO') {
                  setOficios([{ id: `OF-${Date.now().toString().slice(-3)}`, ente, numero: `OFI-2026-${Math.floor(200 + Math.random() * 700)}`, ...form, fecha: new Date().toISOString().slice(0, 10) }, ...oficios]);
                } else if (modalTipo === 'REQUISICION') {
                  setRequisiciones([{ id: `RQ-${Date.now().toString().slice(-3)}`, ente, codigo: `REQ-2026-${Math.floor(100 + Math.random() * 800)}`, ...form, respuesta_admin: 'ENVIADA A ADMINISTRACIÓN' }, ...requisiciones]);
                } else if (modalTipo === 'RRHH') {
                  setRrhhEnte([{ id: `RR-${Date.now().toString().slice(-3)}`, ente, ...form, condicion: 'Efectivo Activo' }, ...rrhhEnte]);
                } else if (modalTipo === 'BIEN') {
                  setBienesEnte([{ id: `BN-${Date.now().toString().slice(-3)}`, ente, ...form, estado: 'Operativo' }, ...bienesEnte]);
                }
                setModalTipo(null);
              }}
              className="p-5 space-y-4 text-sm"
            >
              {modalTipo === 'TRAMITE_TASA' && (
                <>
                  <input required placeholder="Trámite / Permiso Solicitado Presencialmente" value={form.tramite || ''} onChange={e => setForm({ ...form, tramite: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Ciudadano o Empresa Solicitante (Con RIF/Cédula)" value={form.solicitante || ''} onChange={e => setForm({ ...form, solicitante: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Monto de Tasa Administrativa Manual (Bs.)</label>
                    <input required type="number" value={form.tasa_manual_bs || 0} onChange={e => setForm({ ...form, tasa_manual_bs: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 font-bold" />
                  </div>
                </>
              )}
              {modalTipo === 'TALLER_JORNADA' && (
                <>
                  <input required placeholder="Tipo de Jornada (Ej. Fumigación, Taller Preventivo, Brigada)" value={form.tipo || ''} onChange={e => setForm({ ...form, tipo: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Comunidad o Empresa Beneficiaria" value={form.comunidad_o_empresa || ''} onChange={e => setForm({ ...form, comunidad_o_empresa: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Oficial / Capitán Responsable" value={form.responsable || ''} onChange={e => setForm({ ...form, responsable: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalTipo === 'DENUNCIA_POLICIAL' && (
                <>
                  <select value={form.tipo_denuncia} onChange={e => setForm({ ...form, tipo_denuncia: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="Denuncia Ciudadana (Orden Público / Convivencia / Tránsito)">Denuncia Ciudadana (Orden Público / Convivencia)</option>
                    <option value="Denuncia contra Funcionario Policial (Inspectoría / Control de Actuación)">Denuncia contra Funcionario Policial (ICAP)</option>
                  </select>
                  <input required placeholder="Nombre y Cédula del Denunciante" value={form.denunciante || ''} onChange={e => setForm({ ...form, denunciante: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Funcionario, Placa o Unidad Policial Involucrada" value={form.funcionario_involucrado || ''} onChange={e => setForm({ ...form, funcionario_involucrado: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <textarea required placeholder="Descripción de los hechos denunciados" value={form.detalle || ''} onChange={e => setForm({ ...form, detalle: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalTipo === 'OFICIO' && (
                <>
                  <input required placeholder="Destinatario o Remitente" value={form.destino_o_origen || ''} onChange={e => setForm({ ...form, destino_o_origen: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <textarea required placeholder="Asunto del Oficio" value={form.asunto || ''} onChange={e => setForm({ ...form, asunto: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalTipo === 'REQUISICION' && (
                <>
                  <textarea required placeholder="Concepto de Requisición para Administración" value={form.concepto || ''} onChange={e => setForm({ ...form, concepto: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required type="number" placeholder="Monto Estimado (EUR)" value={form.monto_eur || 0} onChange={e => setForm({ ...form, monto_eur: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalTipo === 'RRHH' && (
                <>
                  <input required placeholder="Nombre Completo del Efectivo / Funcionario" value={form.nombre || ''} onChange={e => setForm({ ...form, nombre: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Cédula" value={form.cedula || ''} onChange={e => setForm({ ...form, cedula: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Jerarquía / Cargo" value={form.cargo || ''} onChange={e => setForm({ ...form, cargo: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              {modalTipo === 'BIEN' && (
                <>
                  <input required placeholder="Código Patrimonial" value={form.codigo || ''} onChange={e => setForm({ ...form, codigo: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required placeholder="Descripción de la Unidad o Equipo" value={form.descripcion || ''} onChange={e => setForm({ ...form, descripcion: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  <input required type="number" placeholder="Valor (EUR)" value={form.valor_eur || 0} onChange={e => setForm({ ...form, valor_eur: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalTipo(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
