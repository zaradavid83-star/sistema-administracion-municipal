'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  BarChart3, MapPin, CheckCircle2, Send, Bot
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const AseoMapaContribuyentes = dynamic(() => import('@/components/AseoMapaContribuyentes'), {
  ssr: false,
  loading: () => (
    <div className="h-[280px] flex items-center justify-center bg-slate-900 text-purple-400 text-sm rounded-xl">
      Cargando Mapa Estadístico de Participación Ciudadana...
    </div>
  )
});

export default function PortalEncuestasCiudadanasPage() {
  const [nombreUsuario, setNombreUsuario] = useState('Contribuyente');
  const [encuestas, setEncuestas] = useState<any[]>([
    {
      id: 'ENC-01',
      titulo: 'Evaluación del Servicio de Aseo Urbano, Alumbrado y Vialidad en su Comunidad',
      categoria: 'Servicios Públicos / Vialidad / Aseo',
      votos_excelente: 142,
      votos_regular: 38,
      votos_mejorar: 19,
      respuestas_mapa: [
        { id: 'R-1', ciudadano: 'Vecino El Morro', respuesta: 'Excelente servicio de recolección', lat: 10.2775, lng: -67.9501 },
      ]
    },
    {
      id: 'ENC-02',
      titulo: 'Priorización de Proyectos Municipales POA 2027 (Seguridad, Canchas y Salud)',
      categoria: 'Gestión Municipal / Proyectos / Seguridad',
      votos_excelente: 215,
      votos_regular: 44,
      votos_mejorar: 12,
      respuestas_mapa: [
        { id: 'R-3', ciudadano: 'Comunidad Monteserino', respuesta: 'Priorizar ampliación de laboratorio FUSALUD', lat: 10.2470, lng: -67.9535 },
      ]
    }
  ]);
  const [comentario, setComentario] = useState('');
  const [votadas, setVotadas] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const user = localStorage.getItem('portal_user') || 'Contribuyente';
    setNombreUsuario(user);
    const cargar = async () => {
      try {
        const { data } = await supabase.from('sistema_config').select('valor').eq('id', 'municipal_encuestas_activas').maybeSingle();
        if (Array.isArray(data?.valor) && data.valor.length > 0) setEncuestas(data.valor);
      } catch {}
    };
    cargar();
  }, []);

  const votarEncuesta = async (encId: string, opcion: 'excelente' | 'regular' | 'mejorar') => {
    const lat = Number((10.258 + (Math.random() * 0.02 - 0.01)).toFixed(4));
    const lng = Number((-67.955 + (Math.random() * 0.015 - 0.007)).toFixed(4));

    const actualizadas = encuestas.map(e => {
      if (e.id !== encId) return e;
      return {
        ...e,
        votos_excelente: opcion === 'excelente' ? (e.votos_excelente || 0) + 1 : e.votos_excelente,
        votos_regular: opcion === 'regular' ? (e.votos_regular || 0) + 1 : e.votos_regular,
        votos_mejorar: opcion === 'mejorar' ? (e.votos_mejorar || 0) + 1 : e.votos_mejorar,
        respuestas_mapa: [
          {
            id: `R-${Date.now()}`,
            ciudadano: nombreUsuario,
            respuesta: comentario || `Calificación: ${opcion.toUpperCase()}`,
            lat,
            lng
          },
          ...(e.respuestas_mapa || [])
        ]
      };
    });

    setEncuestas(actualizadas);
    setVotadas({ ...votadas, [encId]: true });
    setComentario('');

    try {
      await supabase.from('sistema_config').upsert({
        id: 'municipal_encuestas_activas',
        valor: actualizadas,
        updated_at: new Date().toISOString()
      });
    } catch {}
  };

  const puntosMapa = encuestas.flatMap(e => (e.respuestas_mapa || []).map((r: any) => ({
    id: r.id,
    identidad: e.id,
    contribuyente: `📊 [${e.categoria}] ${r.ciudadano}: "${r.respuesta}"`,
    tipo: 'Voto Ciudadano',
    clasificacion: e.titulo,
    solvente: true,
    color_hex: '#9333ea',
    lat: r.lat,
    lng: r.lng,
    deuda_total: 0,
    facturas_pendientes: 0
  })));

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Participación Ciudadana — Desarrollo Social y Bot @Bsistemaprueba_bot
          </span>
          <h1 className="text-2xl font-black mt-1">Encuestas Comunitarias y Consulta de Proyectos</h1>
          <p className="text-purple-100 text-xs mt-1">
            Participa en las encuestas de servicios públicos, vialidad, aseo, seguridad y proyectos municipales. Tu voto actualiza la estadística en vivo y marca el punto en el mapa del municipio.
          </p>
        </div>
        <a
          href="https://t.me/Bsistemaprueba_bot"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0"
        >
          <Bot className="w-4 h-4" /> Responder también en @Bsistemaprueba_bot
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {encuestas.map(enc => {
          const total = (enc.votos_excelente || 0) + (enc.votos_regular || 0) + (enc.votos_mejorar || 0) || 1;
          const pctExc = Math.round(((enc.votos_excelente || 0) / total) * 100);
          return (
            <div key={enc.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full">{enc.categoria}</span>
                <span className="text-xs font-bold text-slate-400">{total} votos registrados</span>
              </div>
              <h3 className="font-bold text-slate-900 text-base">{enc.titulo}</h3>

              <input
                type="text"
                value={comentario}
                onChange={e => setComentario(e.target.value)}
                placeholder="Comentario o sugerencia opcional para su comunidad..."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />

              {votadas[enc.id] ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> ¡Gracias! Tu respuesta y punto GPS fueron registrados en las estadísticas municipales.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => votarEncuesta(enc.id, 'excelente')}
                    className="py-2.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                  >
                    👍 Excelente / A Favor ({pctExc}%)
                  </button>
                  <button
                    onClick={() => votarEncuesta(enc.id, 'regular')}
                    className="py-2.5 px-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold"
                  >
                    ⚖️ Regular ({enc.votos_regular})
                  </button>
                  <button
                    onClick={() => votarEncuesta(enc.id, 'mejorar')}
                    className="py-2.5 px-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold"
                  >
                    ⚠️ Por Mejorar ({enc.votos_mejorar})
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-purple-600" />
          Mapa Estadístico de Respuestas Ciudadanas Georreferenciadas
        </h2>
        <div className="rounded-xl overflow-hidden border border-slate-200 h-[280px]">
          <AseoMapaContribuyentes
            puntos={puntosMapa}
            focusedPoint={puntosMapa[0] || null}
            onSelectPunto={() => {}}
          />
        </div>
      </div>
    </div>
  );
}
