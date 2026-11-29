'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Trophy, Truck, TreePine, MapPin, Plus, CheckCircle2, AlertTriangle, Wrench, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[360px] flex items-center justify-center bg-slate-900 text-emerald-400 text-sm rounded-xl">
      Cargando Mapa Georreferenciado de Canchas (IAMDESANDI), Vialidad (VIALSANDI) y Ornato (IAMFUCOSANDI)...
    </div>
  )
});

type InstitutoTab = 'IAMDESANDI' | 'VIALSANDI' | 'IAMFUCOSANDI';

interface PuntoInstituto {
  id: string;
  instituto: InstitutoTab;
  nombre: string;
  ubicacion: string;
  tipo_o_disciplina: string;
  estado_fisico: 'Óptimo / Operativo' | 'En Mantenimiento' | 'Crítico / Prioritario';
  lat: number;
  lng: number;
  detalle: string;
}

const PUNTOS_INICIALES: PuntoInstituto[] = [
  // IAMDESANDI - Canchas Municipales marcadas con su estado y ubicación
  {
    id: 'CAN-01',
    instituto: 'IAMDESANDI',
    nombre: '⚽ Complejo Deportivo Municipal IAMDESANDI (Pueblo de San Diego)',
    ubicacion: 'Av. Principal Pueblo de San Diego',
    tipo_o_disciplina: 'Fútbol, Baloncesto, Natación y Gimnasia',
    estado_fisico: 'Óptimo / Operativo',
    lat: 10.2602,
    lng: -67.9532,
    detalle: 'Cancha techada, iluminación LED 100%, piscinas operativas. Escuelas deportivas activas.'
  },
  {
    id: 'CAN-02',
    instituto: 'IAMDESANDI',
    nombre: '🏀 Cancha Múltiple Urb. El Morro I',
    ubicacion: 'Sector Norte, Urb. El Morro I, Vereda 8',
    tipo_o_disciplina: 'Baloncesto, Fútbol Sala y Voleibol',
    estado_fisico: 'Óptimo / Operativo',
    lat: 10.2768,
    lng: -67.9504,
    detalle: 'Losa deportiva demarcada, tableros acrílicos nuevos. Préstamo activo a Liga Comunitaria.'
  },
  {
    id: 'CAN-03',
    instituto: 'IAMDESANDI',
    nombre: '⚾ Campo y Cancha Múltiple La Esmeralda Sur',
    ubicacion: 'Urb. La Esmeralda, Manzana D',
    tipo_o_disciplina: 'Béisbol Menor y Usos Múltiples',
    estado_fisico: 'En Mantenimiento',
    lat: 10.2375,
    lng: -67.9615,
    detalle: 'Recuperación de cerca perimetral y pintura epóxica en ejecución (65% avance).'
  },
  // VIALSANDI - Reportes de calles, semáforos y reductores
  {
    id: 'VIA-01',
    instituto: 'VIALSANDI',
    nombre: '🛣️ Reporte Vial: Bacheo y Demarcación Peatonal Av. Intercomunal',
    ubicacion: 'Tramo Distribuidor Sur - Zona Industrial',
    tipo_o_disciplina: 'Mantenimiento Vial y Semaforización',
    estado_fisico: 'En Mantenimiento',
    lat: 10.2445,
    lng: -67.9602,
    detalle: 'Denuncia recibida vía Bot de Telegram. Cuadrilla de asfaltado y demarcación en sitio.'
  },
  {
    id: 'VIA-02',
    instituto: 'VIALSANDI',
    nombre: '🚦 Certificación de Impacto Vial y Reductor de Velocidad Zona Escolar',
    ubicacion: 'Calle Principal Monteserino frente a U.E. Municipal',
    tipo_o_disciplina: 'Ingeniería de Tránsito / Señalización',
    estado_fisico: 'Óptimo / Operativo',
    lat: 10.2512,
    lng: -67.9538,
    detalle: 'Reductor instalado y paso peatonal demarcado.'
  },
  // IAMFUCOSANDI - Ornato, Tala, Poda, Visto Bueno y Parques
  {
    id: 'ORN-01',
    instituto: 'IAMFUCOSANDI',
    nombre: '🌳 Parque Metropolitano — Convenio de Adopción de Áreas Verdes y Poda',
    ubicacion: 'Parque Metropolitano de San Diego, Etapa II',
    tipo_o_disciplina: 'Ornato, Paisajismo, Tala, Poda y Visto Bueno',
    estado_fisico: 'Óptimo / Operativo',
    lat: 10.2575,
    lng: -67.9560,
    detalle: 'Mantenimiento paisajístico al día. 3 trámites de poda preventiva y visto bueno procesados.'
  }
];

export default function InstitutosDescentralizadosPage() {
  const [tab, setTab] = useState<InstitutoTab>('IAMDESANDI');
  const [puntos, setPuntos] = useState<PuntoInstituto[]>(PUNTOS_INICIALES);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    instituto: 'IAMDESANDI' as InstitutoTab,
    nombre: '',
    ubicacion: '',
    tipo_o_disciplina: '',
    estado_fisico: 'Óptimo / Operativo' as PuntoInstituto['estado_fisico'],
    lat: 10.2602,
    lng: -67.9532,
    detalle: ''
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const [{ data }, { data: tgCfg }] = await Promise.all([
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_institutos_territoriales').maybeSingle(),
          supabase.from('sistema_config').select('valor').eq('id', 'municipal_bot_telegram_tickets').maybeSingle()
        ]);
        const baseLista: PuntoInstituto[] = Array.isArray(data?.valor) && data.valor.length > 0 ? data.valor : PUNTOS_INICIALES;
        const botTickets: any[] = Array.isArray(tgCfg?.valor) ? tgCfg.valor : [];

        // Convertir los tickets del Bot Cheito que sean de VIALSANDI o IAMFUCOSANDI para que salgan exclusivamente en su instituto correspondiente
        const desdeBot: PuntoInstituto[] = botTickets
          .filter((t) => {
            const cod = String(t.tipo_codigo || '').toUpperCase();
            const dir = String(t.direccion_asignada || '').toUpperCase();
            return cod === 'DEN_VIALIDAD_OBRAS' || cod === 'DEN_ORNATO_PODA' || dir.includes('VIALSANDI') || dir.includes('IAMFUCOSANDI');
          })
          .map((t) => {
            const esOrnato = String(t.tipo_codigo || '').toUpperCase() === 'DEN_ORNATO_PODA' || String(t.direccion_asignada || '').toUpperCase().includes('IAMFUCOSANDI');
            return {
              id: t.id,
              instituto: (esOrnato ? 'IAMFUCOSANDI' : 'VIALSANDI') as InstitutoTab,
              nombre: `🤖 [Bot Cheito] ${t.mensaje}`,
              ubicacion: t.sector || 'Municipio San Diego',
              tipo_o_disciplina: t.tipo_mensaje || (esOrnato ? 'Ornato / Poda' : 'Vialidad / Servicios'),
              estado_fisico: (t.estatus || '').includes('Atendido') ? 'Óptimo / Operativo' : 'Crítico / Prioritario',
              lat: Number(t.lat) || 10.258,
              lng: Number(t.lng) || -67.955,
              detalle: `Reportado por ${t.usuario_telegram} el ${t.fecha_hora} · Estatus: ${t.estatus}`
            };
          });

        const idsExistentes = new Set(baseLista.map(p => p.id));
        setPuntos([...desdeBot.filter(d => !idsExistentes.has(d.id)), ...baseLista]);
      } catch {}
    };
    cargar();
  }, []);

  const guardar = async (nuevos: PuntoInstituto[]) => {
    setPuntos(nuevos);
    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_institutos_territoriales',
        valor: nuevos,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevo: PuntoInstituto = {
      id: `INS-${Date.now().toString().slice(-4)}`,
      ...form
    };
    await guardar([nuevo, ...puntos]);
    setShowModal(false);
  };

  const filtrados = puntos.filter(p => p.instituto === tab);

  const puntosMapa = filtrados.map(p => ({
    id: p.id,
    identidad: p.id,
    contribuyente: `${p.nombre} (${p.estado_fisico})`,
    tipo: p.tipo_o_disciplina,
    clasificacion: p.instituto,
    solvente: p.estado_fisico === 'Óptimo / Operativo',
    lat: p.lat,
    lng: p.lng,
    deuda_total: 0,
    facturas_pendientes: 0
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Trophy className="w-7 h-7 text-emerald-600" />
            Institutos Autónomos: Deporte (IAMDESANDI), Vialidad (VIALSANDI) y Ornato (IAMFUCOSANDI)
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Marcado georreferenciado de canchas municipales con su estado físico, atención de denuncias viales y trámites de tala, poda, visto bueno y áreas verdes.
          </p>
        </div>
        <button
          onClick={() => { setForm({ ...form, instituto: tab }); setShowModal(true); }}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Marcar Cancha / Reporte Vial / Trámite Ornato
        </button>
      </div>

      {/* SELECTOR DE INSTITUTO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setTab('IAMDESANDI')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'IAMDESANDI' ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200' : 'bg-white border-slate-200'
          }`}
        >
          <Trophy className="w-5 h-5 text-emerald-600 mb-2" />
          <h3 className="font-bold text-slate-800 text-sm">IAMDESANDI (Instituto del Deporte)</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Mapa de canchas municipales (estado y ubicación), escuelas deportivas, préstamo de canchas y registro de clubes/ligas.
          </p>
        </button>

        <button
          onClick={() => setTab('VIALSANDI')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'VIALSANDI' ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200' : 'bg-white border-slate-200'
          }`}
        >
          <Truck className="w-5 h-5 text-amber-600 mb-2" />
          <h3 className="font-bold text-slate-800 text-sm">VIALSANDI (Instituto de Vialidad)</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Denuncias por mal estado de calles y avenidas, impacto vial, reductores de velocidad, demarcación y cierre temporal de vías.
          </p>
        </button>

        <button
          onClick={() => setTab('IAMFUCOSANDI')}
          className={`p-4 rounded-xl border text-left transition-all ${
            tab === 'IAMFUCOSANDI' ? 'bg-lime-50 border-lime-600 ring-2 ring-lime-200' : 'bg-white border-slate-200'
          }`}
        >
          <TreePine className="w-5 h-5 text-lime-700 mb-2" />
          <h3 className="font-bold text-slate-800 text-sm">IAMFUCOSANDI (Conservación Urbana)</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Trámites de tala, poda y visto bueno, denuncias vía Bot de Telegram, mantenimiento de parques y adopción de áreas verdes.
          </p>
        </button>
      </div>

      {/* MAPA GEORREFERENCIADO DEL INSTITUTO SELECCIONADO */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-emerald-600" />
          Mapa Georreferenciado de Ubicaciones y Estado Físico — {tab}
        </h2>
        <div className="rounded-xl overflow-hidden border border-slate-200 h-[350px]">
          <AseoMapaContribuyentes
            puntos={puntosMapa}
            focusedPoint={puntosMapa[0] || null}
            onSelectPunto={() => {}}
          />
        </div>
      </div>

      {/* LISTADO DE CANCHAS / VIALIDAD / ORNATO */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {filtrados.map((item) => (
          <div key={item.id} className="p-5 hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                  {item.id}
                </span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  item.estado_fisico === 'Óptimo / Operativo'
                    ? 'bg-emerald-100 text-emerald-800'
                    : item.estado_fisico === 'En Mantenimiento'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {item.estado_fisico}
                </span>
                <span className="text-xs font-semibold text-slate-500">{item.tipo_o_disciplina}</span>
              </div>
              <h4 className="text-base font-bold text-slate-900">{item.nombre}</h4>
              <p className="text-xs text-slate-600">{item.detalle}</p>
              <p className="text-xs text-slate-500">
                <b>Ubicación:</b> {item.ubicacion} · <span className="font-mono">GPS: {item.lat}, {item.lng}</span>
              </p>
            </div>
            <div>
              <select
                value={item.estado_fisico}
                onChange={e => {
                  const act = puntos.map(x => x.id === item.id ? { ...x, estado_fisico: e.target.value as PuntoInstituto['estado_fisico'] } : x);
                  guardar(act);
                }}
                className="text-xs font-bold border border-slate-200 rounded-lg px-3 py-1.5 bg-white"
              >
                <option value="Óptimo / Operativo">Óptimo / Operativo</option>
                <option value="En Mantenimiento">En Mantenimiento</option>
                <option value="Crítico / Prioritario">Crítico / Prioritario</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL NUEVO PUNTO */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Registrar Cancha, Reporte Vial o Trámite de Ornato</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCrear} className="p-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Instituto Autónomo</label>
                <select
                  value={form.instituto}
                  onChange={e => setForm({ ...form, instituto: e.target.value as InstitutoTab })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="IAMDESANDI">IAMDESANDI (Canchas Municipales y Deporte)</option>
                  <option value="VIALSANDI">VIALSANDI (Vialidad, Bacheo y Semáforos)</option>
                  <option value="IAMFUCOSANDI">IAMFUCOSANDI (Tala, Poda, Visto Bueno y Parques)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nombre de Cancha / Vía / Solicitud</label>
                <input
                  required
                  type="text"
                  value={form.nombre}
                  onChange={e => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Ej. Cancha Múltiple Monteserino / Bacheo Av. 103 / Permiso de Poda"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Disciplina / Tipo de Trámite</label>
                <input
                  required
                  type="text"
                  value={form.tipo_o_disciplina}
                  onChange={e => setForm({ ...form, tipo_o_disciplina: e.target.value })}
                  placeholder="Ej. Fútbol Sala / Reparación Vial / Permiso Tala y Poda"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Ubicación Exacta</label>
                <input
                  required
                  type="text"
                  value={form.ubicacion}
                  onChange={e => setForm({ ...form, ubicacion: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Latitud GPS</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={form.lat}
                    onChange={e => setForm({ ...form, lat: parseFloat(e.target.value) || 10.26 })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Longitud GPS</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={form.lng}
                    onChange={e => setForm({ ...form, lng: parseFloat(e.target.value) || -67.95 })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Estado y Observaciones</label>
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
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg">
                  Guardar en Mapa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
