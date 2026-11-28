'use client';
import { Home, Radio, Search, FileText, FlaskConical, Wrench, UserPlus, Users, FileSpreadsheet, History, Award, Clock, Building2, AlertTriangle, Handshake, LayoutDashboard, Mail, User, PieChart, Truck, Inbox, Calculator, Briefcase, Landmark, BookOpen, Car, Map, Bus, TreePine, ShieldAlert, DollarSign, Wallet, FileCheck, Package, ShoppingCart, Target, BarChart3, ClipboardCheck, Smartphone, Compass, Scale, Shield, HeartPulse, Bot, MapPin } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function Sidebar() {
  const pathname = usePathname();
  const isAdminPath = pathname.startsWith('/admin') || pathname.startsWith('/audit');

  const [isSuperAdmin, setIsSuperAdmin] = require('react').useState(false);
  const [isCajero, setIsCajero] = require('react').useState(false);
  require('react').useEffect(() => {
    try {
      const userData = JSON.parse(localStorage.getItem('admin_user_data') || '{}');
      const user = localStorage.getItem('adminUser');
      if (userData.rol === 'Administrador' || userData.rol === 'SuperAdmin' || user === 'Administrador' || user === 'dzara') {
        setIsSuperAdmin(true);
      }
      if (userData.rol === 'Cajero' || userData.rol === 'Taquilla' || (userData.rol && userData.rol.includes('Taquilla')) || (userData.rol && userData.rol.includes('Cajero')) || (userData.rol && userData.rol.includes('Operador'))) {
        setIsCajero(true);
      }
    } catch(e) {}
  }, []);

  if (!isAdminPath) {
    return null;
  }

  const isRecaudacion = pathname.startsWith('/admin/recaudacion');
  const isAdministracion = pathname.startsWith('/admin/administracion');

  let baseMenuAseo = [
    { icon: Home, name: 'Inicio Aseo', href: '/admin' },
    ...(isSuperAdmin ? [{ icon: PieChart, name: 'Administrativo', href: '/admin/administrativo' }] : []),
    { icon: FileText, name: 'Tarifas / Ordenanza', href: '/admin/tarifas' },
    { icon: ClipboardCheck, name: 'Censo de Contribuyentes', href: '/admin/censo' },
    { icon: BarChart3, name: 'Control de Censos (Dptos)', href: '/admin/censo?tab=control' },
    { icon: User, name: 'Contribuyentes', href: '/admin/contribuyentes' },
    { icon: Users, name: 'Condominios COB', href: '/admin/condominios-cob' },
    { icon: FileText, name: 'Pre-registros WEB', href: '/admin/pre-registros' },

    { icon: Map, name: 'Jornadas de Campo', href: '/admin/jornadas' },
    { icon: BarChart3, name: 'Análisis de Deudas', href: '/admin/herramientas' },
    { icon: Calculator, name: 'Cálculo y Proyección', href: '/admin/calculo' },
    { icon: Briefcase, name: 'Caja / Pagos', href: '/admin/caja' },
    { icon: Landmark, name: 'Conciliacion Bancaria', href: '/admin/caja/conciliacion' },
    { icon: FileSpreadsheet, name: 'Emisión de recibos', href: '/admin/estado-cuenta' },
    { icon: Handshake, name: 'Convenios de Pago', href: '/admin/convenios-pago' },
    { icon: FileCheck, name: 'Decretos', href: '/admin/decretos' },
    { icon: Award, name: 'Certificados Emitidos', href: '/admin/certificados' },
    { icon: History, name: 'Historial Documentos', href: '/admin/historial-documentos' },
    { icon: Inbox, name: 'Buzón de Solicitudes', href: '/admin/buzon' },
    { icon: AlertTriangle, name: 'Denuncias Ciudadanas', href: '/admin/denuncias' },
    { icon: Truck, name: 'Rutas Camiones', href: '/admin/rutas' },
    { icon: Compass, name: 'Supervisor de Ruta', href: '/supervisor-ruta' },
    { icon: Radio, name: 'Sala Situacional GPS', href: '/admin/sala-situacional' },
    { icon: Wrench, name: 'Servicios Especiales', href: '/admin/servicios-especiales?tab=especial' },
    { icon: FlaskConical, name: 'Serv. Extraordinarios', href: '/admin/servicios-especiales?tab=extraordinario' },
    { icon: PieChart, name: 'Reportes Generales', href: '/admin/reportes' },
    { icon: Mail, name: 'Correos Informativos', href: '/admin/correos' },
    { icon: UserPlus, name: 'Trabajadores Aseo', href: '/admin/trabajadores' },
    { icon: Smartphone, name: 'Cobro Móvil', href: '/cobro-movil' },
    { icon: Map, name: 'Plan de Acción', href: '/admin/plan-accion' },
    { icon: ShieldAlert, name: 'Auditoría', href: '/admin/auditoria' },
    { icon: BookOpen, name: 'Manuales y Guías', href: '/admin/manuales' }
  ];

  if (isCajero) {
    const permitidos = [
      '/admin',
      '/admin/tarifas',
      '/admin/censo',
      '/admin/contribuyentes',
      '/admin/condominios-cob',
      '/admin/caja',
      '/admin/estado-cuenta',
      '/admin/certificados',
      '/admin/historial-documentos',
      '/admin/buzon',
      '/admin/denuncias',
      '/admin/rutas',
      '/admin/servicios-especiales?tab=especial',
      '/admin/servicios-especiales?tab=extraordinario',
      '/admin/reportes',
      '/admin/correos',
      '/cobro-movil',
      '/admin/plan-accion'
    ];
    baseMenuAseo = baseMenuAseo.filter(item => permitidos.some(p => item.href.startsWith(p.split('?')[0])));
  }

  const menuAseo = baseMenuAseo;

  const menuRecaudacion = [
    { icon: Landmark, name: 'Dashboard Hacienda', href: '/admin/recaudacion' },
    { icon: Briefcase, name: 'Actividades Económicas', href: '/admin/recaudacion/actividades-economicas' },
    { icon: Building2, name: 'Catastro y Propiedad', href: '/admin/recaudacion/catastro' },
    { icon: Car, name: 'Vehículos y Patentes', href: '/admin/recaudacion/vehiculos' },
    { icon: Map, name: 'Ordenamiento Territorial', href: '/admin/recaudacion/ordenamiento' },
    { icon: Truck, name: 'Vialidad y Tránsito', href: '/admin/recaudacion/vialidad' },
    { icon: Bus, name: 'Terminal de Pasajeros', href: '/admin/recaudacion/terminal' },
    { icon: Users, name: 'Servicios Públicos', href: '/admin/recaudacion/servicios' },
    { icon: TreePine, name: 'Ambiente', href: '/admin/recaudacion/ambiente' },
    { icon: ShieldAlert, name: 'Policía Municipal', href: '/admin/recaudacion/policia' },
    { icon: Handshake, name: 'Convenios y Exoneraciones', href: '/admin/recaudacion/convenios' },
    { icon: Search, name: 'Fiscalización / Auditoría', href: '/admin/recaudacion/fiscalizacion' },
    { icon: FileSpreadsheet, name: 'Pasarela de Pagos', href: '/admin/recaudacion/pagos' }
  ];

  const menuAdministracion = [
    { icon: LayoutDashboard, name: 'Despacho Alcalde (Master)', href: '/admin/administracion' },
    { icon: Scale, name: 'Sindicatura y Jurídico', href: '/admin/administracion/juridico' },
    { icon: ShieldAlert, name: 'Auditoría y Visitas', href: '/admin/administracion/auditoria-interna' },
    { icon: Target, name: 'Plan Operativo Anual (POA)', href: '/admin/administracion/poa' },
    { icon: Calculator, name: 'Presupuesto por Dirección', href: '/admin/administracion/presupuesto' },
    { icon: Wallet, name: 'Administración y Finanzas', href: '/admin/administracion/finanzas' },
    { icon: Users, name: 'Recursos Humanos (RRHH)', href: '/admin/administracion/rrhh' },
    { icon: ShoppingCart, name: 'Compras y Proveedores', href: '/admin/administracion/compras' },
    { icon: FileCheck, name: 'Contrataciones Públicas', href: '/admin/administracion/contrataciones' },
    { icon: Package, name: 'Almacén e Inventario', href: '/admin/administracion/almacen' },
    { icon: Building2, name: 'Bienes Municipales', href: '/admin/administracion/bienes' },
    { icon: MapPin, name: 'Desarrollo Social y GPS', href: '/admin/administracion/desarrollo-social' },
    { icon: Wrench, name: 'Obras, Control y Servicios', href: '/admin/administracion/obras-servicios' },
    { icon: Shield, name: 'Policía y Bomberos (GPS)', href: '/admin/administracion/seguridad-ciudadana' },
    { icon: Truck, name: 'Vialidad, Ornato y Deporte', href: '/admin/administracion/institutos' },
    { icon: HeartPulse, name: 'FUSALUD y Fundaciones', href: '/admin/administracion/fundaciones' },
    { icon: FileSpreadsheet, name: 'Catálogo de Trámites', href: '/admin/administracion/tramites' },
    { icon: Bot, name: 'Bot Telegram Municipal', href: '/admin/administracion/bot-telegram' }
  ];

  let activeMenu = menuAseo;
  let title = 'Aseo Urbano';
  
  if (isRecaudacion) {
    activeMenu = menuRecaudacion;
    title = 'Hacienda Municipal';
  } else if (isAdministracion) {
    activeMenu = menuAdministracion;
    title = 'Gobierno Municipal';
  }

  return (
    <aside className="w-64 bg-[#111827] h-screen text-slate-300 flex flex-col fixed left-0 top-0 z-50">
      <div className="flex items-center justify-center border-b border-white/10 bg-[#111827] px-4 py-4">
        <span className="text-white font-black text-sm tracking-widest uppercase">SISTEMA DE GESTIÓN</span>
      </div>
      <div className="p-3 bg-[#111827] border-b border-white/10">
        <div className="text-xs text-[#c8e64c] text-center uppercase tracking-wider font-semibold mb-2">
          {title}
        </div>
        <div className="grid grid-cols-3 gap-1 bg-slate-900/90 p-1 rounded-lg border border-white/10 text-[10px] font-bold">
          <Link
            href="/admin"
            className={`py-1.5 text-center rounded transition-colors ${!isRecaudacion && !isAdministracion ? 'bg-[#c8e64c] text-slate-900' : 'text-slate-400 hover:text-white'}`}
          >
            Aseo
          </Link>
          <Link
            href="/admin/recaudacion"
            className={`py-1.5 text-center rounded transition-colors ${isRecaudacion ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Hacienda
          </Link>
          <Link
            href="/admin/administracion"
            className={`py-1.5 text-center rounded transition-colors ${isAdministracion ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Alcaldía
          </Link>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 sidebar-scroll">
        <ul className="space-y-1">
          {activeMenu.map((item) => (
            <li key={item.name}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2 hover:bg-white/5 hover:text-[#c8e64c] transition-colors ${pathname === item.href ? 'bg-white/10 text-[#c8e64c] border-l-4 border-[#c8e64c]' : ''}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 bg-[#111827] border-t border-white/10 shrink-0">
        <Link href="/" className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors">
          <Home className="w-4 h-4" /> Volver al Inicio
        </Link>
      </div>

      <style jsx global>{`
        .sidebar-scroll::-webkit-scrollbar {
          width: 8px;
        }
        .sidebar-scroll::-webkit-scrollbar-track {
          background: #0f172a;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 10px;
          border: 2px solid #0f172a;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
      `}</style>
    </aside>
  );
}
