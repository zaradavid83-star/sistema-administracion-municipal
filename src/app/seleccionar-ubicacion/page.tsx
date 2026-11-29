'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MapPin, CheckCircle2, Navigation, Loader2 } from 'lucide-react';

function SelectorUbicacionContent() {
  const searchParams = useSearchParams();
  const chatId = searchParams.get('chat_id') || '';

  const [lat, setLat] = useState<number>(10.2580);
  const [lng, setLng] = useState<number>(-67.9550);
  const [detectandoGps, setDetectandoGps] = useState<boolean>(true);
  const [enviando, setEnviando] = useState<boolean>(false);
  const [enviadoOk, setEnviadoOk] = useState<boolean>(false);
  const [referencia, setReferencia] = useState<string>('');
  const [mapReady, setMapReady] = useState<boolean>(false);

  // 1. Apenas abre, detecta la ubicación actual del ciudadano y centra ahí el pin primero
  useEffect(() => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(Number(pos.coords.latitude.toFixed(6)));
          setLng(Number(pos.coords.longitude.toFixed(6)));
          setDetectandoGps(false);
        },
        () => {
          setDetectandoGps(false);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      setDetectandoGps(false);
    }
  }, []);

  // 2. Cargar Leaflet interactivo para que pueda arrastrar el pin o tocar cualquier punto del mapa desde su ubicación
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const loadLeaflet = async () => {
      if (!document.getElementById('leaflet-css-picker')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css-picker';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      const L = (await import('leaflet')).default;
      const container = document.getElementById('mapa-selector-cheito');
      if (!container) return;

      if ((container as any)._leaflet_id) {
        (container as any)._leaflet_id = null;
        container.innerHTML = '';
      }

      const map = L.map(container).setView([lat, lng], 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
      }).addTo(map);

      const customIcon = L.divIcon({
        className: 'custom-pin-cheito',
        html: `<div style="background:#ef4444;width:34px;height:34px;border-radius:50%;border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;font-size:18px;">📍</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      });

      const marker = L.marker([lat, lng], { draggable: true, icon: customIcon }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setLat(Number(pos.lat.toFixed(6)));
        setLng(Number(pos.lng.toFixed(6)));
      });

      map.on('click', (e: any) => {
        marker.setLatLng(e.latlng);
        setLat(Number(e.latlng.lat.toFixed(6)));
        setLng(Number(e.latlng.lng.toFixed(6)));
      });

      (window as any).__cheitoMap = map;
      (window as any).__cheitoMarker = marker;
      setMapReady(true);
    };

    if (!detectandoGps) {
      loadLeaflet();
    }
  }, [detectandoGps]);

  const recentrarEnMiUbicacion = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const nuevaLat = Number(pos.coords.latitude.toFixed(6));
        const nuevaLng = Number(pos.coords.longitude.toFixed(6));
        setLat(nuevaLat);
        setLng(nuevaLng);
        if ((window as any).__cheitoMap && (window as any).__cheitoMarker) {
          (window as any).__cheitoMap.setView([nuevaLat, nuevaLng], 17);
          (window as any).__cheitoMarker.setLatLng([nuevaLat, nuevaLng]);
        }
      });
    }
  };

  const confirmarUbicacionDenuncia = async () => {
    setEnviando(true);
    try {
      // Si se abrió como Telegram WebApp, también enviamos los datos a Telegram
      const tg = (window as any)?.Telegram?.WebApp;
      if (chatId) {
        await fetch('/api/telegram-municipal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'confirmarUbicacionMapa',
            chat_id: chatId,
            lat,
            lng,
            referencia: referencia.trim() || `📍 Punto Seleccionado en Mapa (${lat.toFixed(4)}, ${lng.toFixed(4)})`
          })
        });
      }
      if (tg && typeof tg.close === 'function') {
        tg.close();
      }
      setEnviadoOk(true);
    } catch {}
    setEnviando(false);
  };

  if (enviadoOk) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>
        <h1 className="text-xl font-black">¡Ubicación de la Denuncia Confirmada!</h1>
        <p className="text-sm text-slate-300 mt-2 max-w-md">
          Cheito ya recibió el punto exacto (<code>{lat}, {lng}</code>) y registró tu ticket en Telegram. Ya puedes volver al chat del bot.
        </p>
        <a
          href="https://t.me/Bsistemaprueba_bot"
          className="mt-6 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-sm"
        >
          Volver al Chat con Cheito →
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-lime-400">
            🤖 Asistente Cheito — Selección de Ubicación
          </span>
          <h1 className="text-base font-black">
            El mapa inicia en tu ubicación: mueve el pin 🔴 al punto exacto de la denuncia
          </h1>
        </div>
        <button
          type="button"
          onClick={recentrarEnMiUbicacion}
          className="px-3 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0"
        >
          <Navigation className="w-3.5 h-3.5" />
          Ir a mi ubicación
        </button>
      </div>

      <div className="relative flex-1 min-h-[380px] bg-slate-900">
        {detectandoGps && (
          <div className="absolute inset-0 z-20 bg-slate-950/80 flex flex-col items-center justify-center gap-2 text-sm text-sky-300">
            <Loader2 className="w-7 h-7 animate-spin" />
            <span>Ubicando tu posición actual en el mapa...</span>
          </div>
        )}
        <div id="mapa-selector-cheito" className="w-full h-[58vh]" />
      </div>

      <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span>📍 <b>Coordenada seleccionada:</b></span>
          <span className="font-mono text-lime-400 font-bold">{lat}, {lng}</span>
        </div>

        <input
          type="text"
          value={referencia}
          onChange={(e) => setReferencia(e.target.value)}
          placeholder="Punto de referencia opcional (Ej: Frente al semáforo / Casa #14)"
          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
        />

        <button
          type="button"
          disabled={enviando || !mapReady}
          onClick={confirmarUbicacionDenuncia}
          className="w-full py-3.5 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-slate-950 font-black rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg"
        >
          <MapPin className="w-4 h-4" />
          {enviando ? 'Enviando ubicación a Cheito...' : 'Confirmar Este Punto para la Denuncia'}
        </button>
      </div>
    </div>
  );
}

export default function SeleccionarUbicacionDenunciaPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">Cargando mapa...</div>}>
      <SelectorUbicacionContent />
    </Suspense>
  );
}
