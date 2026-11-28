'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calculator, Plus, Search, X, Target, Building2, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const DIRECCIONES_OFICIALES = [
  'Despacho del Alcalde y Dirección General',
  'Sindicatura y Consultoría Jurídica',
  'Dirección de Auditoría Interna',
  'Dirección de Planificación y Presupuesto',
  'Dirección de Administración y Finanzas',
  'Dirección de Hacienda Municipal',
  'Dirección de Recursos Humanos',
  'Dirección de Tecnología y Sistemas',
  'Dirección de Relaciones Institucionales',
  'Dirección de Desarrollo Urbano y Catastro',
  'Dirección de Infraestructura y Obras Públicas',
  'Dirección de Servicios Públicos',
  'Dirección de Desarrollo Social y Participación Ciudadana',
  'I.A.M.A. (Ambiente y Aseo Urbano)',
  'Policía Municipal (PM)',
  'Cuerpo de Bomberos (Bomberos SD)',
  'IAMDESANDI (Deporte)',
  'VIALSANDI (Vialidad)',
  'IAMFUCOSANDI (Mantenimiento y Conservación Urbana)',
  'FUSALUD (Salud para Todos)',
  'FUNCULTUR / FUNDAMUFA / FEAO'
];

export default function PresupuestoPage() {
  const [partidas, setPartidas] = useState<any[]>([]);
  const [proyectosPoa, setProyectosPoa] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  
  const [formData, setFormData] = useState({
    codigo_partida: '',
    descripcion: '',
    monto_asignado: 0,
    anio_fiscal: new Date().getFullYear()
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [resPartidas, resPoa] = await Promise.all([
      supabase.from('admin_partidas_presupuestarias').select('*').order('codigo_partida', { ascending: true }),
      supabase.from('admin_poa_proyectos').select('*').order('created_at', { ascending: false })
    ]);
    if (!resPartidas.error && resPartidas.data) setPartidas(resPartidas.data);
    if (!resPoa.error && resPoa.data) setProyectosPoa(resPoa.data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('admin_partidas_presupuestarias').insert([formData]);
    setSaving(false);
    
    if (!error) {
      alert('Partida presupuestaria creada exitosamente');
      setShowForm(false);
      setFormData({
        codigo_partida: '', descripcion: '', monto_asignado: 0, anio_fiscal: new Date().getFullYear()
      });
      fetchData();
    } else {
      alert('Error al crear partida: ' + error.message);
    }
  };

  // Cálculo automático de presupuesto por Dirección según sus proyectos en el POA
  const resumenPorDireccion = DIRECCIONES_OFICIALES.map((dir) => {
    const proys = proyectosPoa.filter(
      (p) => (p.departamento || '').toLowerCase().includes(dir.split(' ')[2]?.toLowerCase() || dir.toLowerCase()) ||
             (p.departamento || '').toLowerCase() === dir.toLowerCase()
    );
    const montoPoa = proys.reduce((acc, p) => acc + Number(p.presupuesto_estimado || 0), 0);
    const avanceProm = proys.length > 0
      ? Math.round(proys.reduce((acc, p) => acc + Number(p.porcentaje_avance || 0), 0) / proys.length)
      : 0;
    return {
      direccion: dir,
      cantidadProyectos: proys.length,
      presupuestoSegunPoa: montoPoa,
      avancePromedio: avanceProm
    };
  });

  const totalPoaCalculado = proyectosPoa.reduce((acc, p) => acc + Number(p.presupuesto_estimado || 0), 0);

  const sincronizarPartidaDesdePOA = async (dir: string, monto: number) => {
    if (monto <= 0) {
      alert('Esta dirección aún no tiene proyectos con monto cargado en el POA. Regístrelos primero en el módulo POA.');
      return;
    }
    const codigo = `4.03.${String(Math.floor(10 + Math.random() * 89))}.01.00`;
    const { error } = await supabase.from('admin_partidas_presupuestarias').insert([{
      codigo_partida: codigo,
      descripcion: `POA - ${dir}`,
      monto_asignado: monto,
      anio_fiscal: new Date().getFullYear()
    }]);
    if (!error) {
      fetchData();
    } else {
      alert('Error al sincronizar partida: ' + error.message);
    }
  };

  const calcularTotales = () => {
    const asignado = partidas.reduce((acc, curr) => acc + Number(curr.monto_asignado), 0);
    const ejecutado = partidas.reduce((acc, curr) => acc + Number(curr.monto_ejecutado), 0);
    const disponible = asignado - ejecutado;
    const porcentaje = asignado > 0 ? ((ejecutado / asignado) * 100).toFixed(1) : 0;
    return { asignado, ejecutado, disponible, porcentaje };
  };

  const totales = calcularTotales();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Calculator className="w-6 h-6 text-indigo-500" />
            Dirección de Planificación y Presupuesto (Vinculado al POA)
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Cálculo automático del presupuesto de cada dirección e instituto autónomo según su Plan Operativo Anual (POA).
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/admin/administracion/poa"
            className="px-4 py-2 bg-fuchsia-600 text-white rounded-lg hover:bg-fuchsia-700 transition-colors flex items-center gap-2 text-sm font-semibold"
          >
            <Target className="w-4 h-4" />
            Ir al POA ({proyectosPoa.length} Proyectos)
          </Link>
          <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 text-sm font-semibold">
            <Plus className="w-4 h-4" />
            Formular Partida
          </button>
        </div>
      </div>

      {/* DASHBOARD DE EJECUCION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-500 text-xs font-bold uppercase mb-1">Presupuesto Partidas</h3>
          <p className="text-xl font-bold text-slate-800">{totales.asignado.toLocaleString('es-ES', { minimumFractionDigits: 2 })} EUR</p>
        </div>
        <div className="bg-fuchsia-50 p-4 rounded-xl border border-fuchsia-200 shadow-sm">
          <h3 className="text-fuchsia-700 text-xs font-bold uppercase mb-1">Total Calculado por POA</h3>
          <p className="text-xl font-bold text-fuchsia-900">{totalPoaCalculado.toLocaleString('es-ES', { minimumFractionDigits: 2 })} EUR</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-500 text-xs font-bold uppercase mb-1">Monto Ejecutado</h3>
          <p className="text-xl font-bold text-orange-600">{totales.ejecutado.toLocaleString('es-ES', { minimumFractionDigits: 2 })} EUR</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-500 text-xs font-bold uppercase mb-1">Disponible</h3>
          <p className="text-xl font-bold text-green-600">{totales.disponible.toLocaleString('es-ES', { minimumFractionDigits: 2 })} EUR</p>
        </div>
        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 shadow-sm flex flex-col justify-center">
          <h3 className="text-indigo-600 text-xs font-bold uppercase mb-1">Nivel de Ejecución</h3>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-white rounded-full h-2 overflow-hidden">
              <div className="bg-indigo-500 h-full" style={{ width: `${totales.porcentaje}%` }}></div>
            </div>
            <span className="font-bold text-indigo-700 text-sm">{totales.porcentaje}%</span>
          </div>
        </div>
      </div>

      {/* MATRIZ DE CÁLCULO DE PRESUPUESTO POR DIRECCIÓN SEGÚN SU POA */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-fuchsia-600" />
              Cálculo Presupuestario por Dirección / Instituto según su POA
            </h2>
            <p className="text-xs text-slate-500">
              Cada proyecto cargado en el POA suma automáticamente al techo presupuestario requerido por su Dirección.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 font-bold uppercase sticky top-0">
              <tr>
                <th className="px-6 py-3">Dirección / Dependencia Municipal</th>
                <th className="px-6 py-3 text-center">Proyectos en POA</th>
                <th className="px-6 py-3">Presupuesto Calculado (POA)</th>
                <th className="px-6 py-3">Avance Físico POA</th>
                <th className="px-6 py-3 text-right">Acción Presupuestaria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resumenPorDireccion.map((item) => (
                <tr key={item.direccion} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-bold text-slate-800">{item.direccion}</td>
                  <td className="px-6 py-3 text-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-800 font-bold">
                      {item.cantidadProyectos}
                    </span>
                  </td>
                  <td className="px-6 py-3 font-bold text-slate-900">
                    € {item.presupuestoSegunPoa.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2 max-w-[140px]">
                      <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-fuchsia-600 h-full" style={{ width: `${item.avancePromedio}%` }} />
                      </div>
                      <span className="font-bold text-slate-600">{item.avancePromedio}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button
                      onClick={() => sincronizarPartidaDesdePOA(item.direccion, item.presupuestoSegunPoa)}
                      className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg transition-colors"
                    >
                      + Convertir en Partida
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL CREAR PARTIDA */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-white rounded-t-xl">
              <h2 className="text-xl font-bold text-slate-800">Formular Partida Presupuestaria</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Código de Partida</label>
                  <input required type="text" value={formData.codigo_partida} onChange={e => setFormData({...formData, codigo_partida: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500" placeholder="Ej. 4.01.01.02.00" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Dirección / Descripción de Partida</label>
                  <input required type="text" value={formData.descripcion} onChange={e => setFormData({...formData, descripcion: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500" placeholder="Ej. Dirección de Obras Públicas - Asfaltado Municipal" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Asignación Inicial (EUR)</label>
                  <input required type="number" step="0.01" value={formData.monto_asignado} onChange={e => setFormData({...formData, monto_asignado: parseFloat(e.target.value)})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Año Fiscal</label>
                  <input required type="number" value={formData.anio_fiscal} onChange={e => setFormData({...formData, anio_fiscal: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500" />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50">
                  {saving ? 'Guardando...' : 'Aprobar Partida'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TABLA PRINCIPAL DE PARTIDAS */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar partida por código o dirección..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Partida</th>
                <th className="px-6 py-4">Dirección / Descripción</th>
                <th className="px-6 py-4">Aprobado</th>
                <th className="px-6 py-4">Ejecutado</th>
                <th className="px-6 py-4">Disponible</th>
                <th className="px-6 py-4">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">Cargando partidas...</td></tr>
              ) : partidas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500">
                    <Calculator className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No hay partidas formuladas para el ejercicio actual.</p>
                  </td>
                </tr>
              ) : (
                partidas
                  .filter(p => !search || p.codigo_partida?.toLowerCase().includes(search.toLowerCase()) || p.descripcion?.toLowerCase().includes(search.toLowerCase()))
                  .map((p) => {
                  const asig = Number(p.monto_asignado);
                  const ejec = Number(p.monto_ejecutado);
                  const disp = asig - ejec;
                  const pct = asig > 0 ? ((ejec / asig) * 100).toFixed(1) : '0.0';
                  
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-700">{p.codigo_partida}</td>
                      <td className="px-6 py-4 text-slate-600 max-w-[320px] truncate">{p.descripcion}</td>
                      <td className="px-6 py-4 text-slate-600">{asig.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4 text-orange-600 font-medium">{ejec.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4 text-green-600 font-medium">{disp.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${Number(pct) > 90 ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'}`}>
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
