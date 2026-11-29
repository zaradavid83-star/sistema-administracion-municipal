'use client';
import React, { useState, useEffect } from 'react';
import { DataTable } from '@/components/DataTable';
import { AlertTriangle, Eye, CheckCircle, XCircle, Bot, RefreshCw, Camera } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const DENUNCIAS_BASE = [
  { id: 'DEN-001', fecha: '28/11/2026', usuario: 'Maria Perez', tipo: 'Acumulación de basura', direccion: 'I.A.M.A. (Ambiente y Aseo Urbano)', sector: 'Casco Central', detalle: 'Solicitud de recolección en calle principal.', estado: 'Abierto', foto_url: null },
  { id: 'DEN-002', fecha: '27/11/2026', usuario: 'Juan Gomez', tipo: 'Camión no pasó', direccion: 'I.A.M.A. (Ambiente y Aseo Urbano)', sector: 'Urb. El Morro', detalle: 'Ruta matutina pendiente de paso.', estado: 'Cerrado', foto_url: null },
  { id: 'DEN-003', fecha: '26/11/2026', usuario: 'Condominio El Sol', tipo: 'Bote ilegal de escombros', direccion: 'I.A.M.A. (Ambiente y Aseo Urbano)', sector: 'Av. Principal', detalle: 'Bote de desechos vegetales en terreno adyacente.', estado: 'En Revisión', foto_url: null }
];

export default function DenunciasPage() {
  const [denuncias, setDenuncias] = useState<any[]>(DENUNCIAS_BASE);
  const [selectedDenuncia, setSelectedDenuncia] = useState<any>(null);
  // En el módulo de Aseo Urbano (/admin/denuncias), por defecto mostrar SOLO las que corresponden a Aseo Urbano / I.A.M.A.
  const [filtroDireccion, setFiltroDireccion] = useState<string>('I.A.M.A.');
  const [bandejaEstatus, setBandejaEstatus] = useState<'ACTIVAS' | 'CORREGIDAS'>('ACTIVAS');
  const [loading, setLoading] = useState(false);

  const handleMarcarCorregida = async (id: string) => {
    setDenuncias(prev => prev.map(d => d.id === id ? { ...d, estado: 'Cerrado' } : d));
    if (String(id).startsWith('TG-')) {
      await fetch('/api/telegram-municipal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'actualizarEstatusTicket',
          id,
          estatus: 'Corregido / Atendido',
          respuesta_oficial: 'Denuncia corregida y atendida por la cuadrilla municipal.'
        })
      });
    }
  };

  const cargarDenuncias = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('sistema_config')
        .select('valor')
        .eq('id', 'municipal_bot_telegram_tickets')
        .maybeSingle();

      if (Array.isArray(data?.valor)) {
        const desdeBot = data.valor.map((t: any) => ({
          id: t.id,
          fecha: t.fecha_hora || 'Hoy',
          usuario: t.usuario_telegram || 'Ciudadano Telegram',
          tipo: t.tipo_mensaje || 'Denuncia Ciudadana',
          direccion: t.direccion_asignada || 'I.A.M.A. (Ambiente y Aseo Urbano)',
          sector: `${t.sector || 'San Diego'} (${t.lat}, ${t.lng})`,
          detalle: t.mensaje,
          foto_url: t.foto_url || null,
          estado: (t.estatus || '').toUpperCase().includes('CORREGID') || (t.estatus || '').toUpperCase().includes('ATENDID') || (t.estatus || '').toUpperCase().includes('RESUELT') ? 'Cerrado' : 'Abierto'
        }));
        setDenuncias([...desdeBot, ...DENUNCIAS_BASE]);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    cargarDenuncias();
    const interval = setInterval(cargarDenuncias, 6000);
    return () => clearInterval(interval);
  }, []);

  const filtradasPorDir = filtroDireccion === 'TODAS'
    ? denuncias
    : denuncias.filter(d => (d.direccion || '').toLowerCase().includes(filtroDireccion.toLowerCase()));

  const filtradas = filtradasPorDir.filter(d =>
    bandejaEstatus === 'CORREGIDAS' ? d.estado === 'Cerrado' : d.estado !== 'Cerrado'
  );

  const columns = [
    { key: 'id', header: 'Ticket' },
    { key: 'fecha', header: 'Fecha / Hora' },
    { key: 'usuario', header: 'Reportado por' },
    { key: 'tipo', header: 'Tipo de Denuncia' },
    { key: 'direccion', header: 'Dirección Asignada' },
    {
      key: 'foto_url',
      header: 'Evidencia / Foto',
      render: (row: any) =>
        row.foto_url ? (
          <button
            onClick={() => setSelectedDenuncia(row)}
            className="flex items-center gap-2 group text-left"
            title="Haz clic para ampliar la foto enviada por el ciudadano"
          >
            <img
              src={row.foto_url}
              alt="Foto denuncia"
              className="w-12 h-12 object-cover rounded-lg border border-sky-300 shadow-xs group-hover:scale-105 transition-transform"
            />
            <span className="text-[11px] font-bold text-sky-700 underline">Ver Foto</span>
          </button>
        ) : (
          <span className="text-xs text-slate-400">Sin foto</span>
        )
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (row: any) => (
        <span className={`px-2 py-1 rounded text-xs font-semibold ${
          row.estado === 'Abierto' ? 'bg-red-100 text-red-700' :
          row.estado === 'En Revisión' ? 'bg-yellow-100 text-yellow-700' :
          'bg-emerald-100 text-emerald-700'
        }`}>{row.estado}</span>
      )
    },
    {
      key: 'acciones',
      header: 'Atención',
      render: (row: any) => (
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedDenuncia(row)}
            className="bg-blue-50 text-blue-600 hover:bg-blue-100 p-1.5 rounded transition-colors"
            title="Ver Detalles y Foto"
          >
            <Eye className="w-4 h-4" />
          </button>
          {row.estado !== 'Cerrado' && (
            <button
              onClick={() => handleMarcarCorregida(row.id)}
              className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 p-1.5 rounded transition-colors"
              title="Marcar como Corregida (Pasa a la pestaña Corregidas)"
            >
              <CheckCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 relative">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-slate-700" />
            <h1 className="text-lg font-bold text-slate-800 uppercase tracking-wide">
              Central de Denuncias Ciudadanas con Evidencia Fotográfica (Portal Web + Bot Cheito @Bsistemaprueba_bot)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Visualización de todas las denuncias recibidas y sus fotografías adjuntas desde el Bot Cheito, clasificadas según su Tipo y Dirección Municipal.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filtroDireccion}
            onChange={e => setFiltroDireccion(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold bg-white"
          >
            <option value="TODAS">Todos los Tipos y Direcciones ({denuncias.length})</option>
            <option value="I.A.M.A.">♻️ Aseo Urbano / I.A.M.A.</option>
            <option value="Policía">🚓 Policía Municipal / ICAP</option>
            <option value="Bomberos">🚒 Cuerpo de Bomberos SD</option>
            <option value="VIALSANDI">🛣️ Vialidad y Servicios</option>
            <option value="IAMFUCOSANDI">🌳 Ornato y Poda</option>
            <option value="Desarrollo Social">🟣 Desarrollo Social</option>
            <option value="Control Urbano">🏗️ Control Urbano</option>
          </select>
          <button
            onClick={cargarDenuncias}
            className="px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar Bot Cheito
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setBandejaEstatus('ACTIVAS')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
            bandejaEstatus === 'ACTIVAS' ? 'bg-red-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          🔴 Buzón de Denuncias Pendientes ({filtradasPorDir.filter(d => d.estado !== 'Cerrado').length})
        </button>
        <button
          type="button"
          onClick={() => setBandejaEstatus('CORREGIDAS')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
            bandejaEstatus === 'CORREGIDAS' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          ✅ Denuncias Corregidas / Atendidas ({filtradasPorDir.filter(d => d.estado === 'Cerrado').length})
        </button>
      </div>

      <DataTable data={filtradas} columns={columns} itemsPerPage={10} />

      {selectedDenuncia && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b pb-3">
              <h3 className="font-bold text-slate-800 text-base">
                Expediente de Denuncia — Ticket <span className="font-mono text-indigo-700">{selectedDenuncia.id}</span>
              </h3>
              <button onClick={() => setSelectedDenuncia(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              <p><strong>Fecha y Hora:</strong> {selectedDenuncia.fecha}</p>
              <p><strong>Reportado por:</strong> {selectedDenuncia.usuario}</p>
              <p><strong>Tipo de Denuncia:</strong> {selectedDenuncia.tipo}</p>
              <p><strong>Dirección Asignada:</strong> {selectedDenuncia.direccion}</p>
              <p><strong>Sector / Coordenada:</strong> {selectedDenuncia.sector}</p>
              <p><strong>Estado:</strong> {selectedDenuncia.estado}</p>
              <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <p className="font-semibold mb-1">Descripción enviada por el ciudadano:</p>
                <p className="text-slate-700">{selectedDenuncia.detalle}</p>
              </div>

              {selectedDenuncia.foto_url ? (
                <div className="mt-4 space-y-2">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5 text-xs uppercase tracking-wide">
                    <Camera className="w-4 h-4 text-sky-600" />
                    Fotografía Adjuntada por el Ciudadano en la Denuncia:
                  </p>
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950 flex items-center justify-center">
                    <img
                      src={selectedDenuncia.foto_url}
                      alt="Evidencia fotográfica de la denuncia"
                      className="max-h-80 w-auto object-contain"
                    />
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic mt-2">
                  Esta denuncia fue enviada sin fotografía opcional adjunta.
                </p>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setSelectedDenuncia(null)} className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
