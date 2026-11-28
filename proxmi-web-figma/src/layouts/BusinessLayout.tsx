import { Outlet, useNavigate, useLocation } from "react-router";
import {
  LayoutDashboard,
  Package,
  BarChart2,
  Trophy,
  Megaphone,
  Settings,
  CreditCard,
  LogOut,
} from "lucide-react";
import ProxmiLogo from "../components/ProxmiLogo";

const nav = [
  { icon: LayoutDashboard, label: "Inicio", path: "/negocio/dashboard" },
  { icon: Package, label: "Productos", path: "/negocio/productos" },
  { icon: Trophy, label: "Retos", path: "/negocio/retos" },
  { icon: BarChart2, label: "Analítica", path: "/negocio/analitica" },
  { icon: Megaphone, label: "Publicidad", path: "/negocio/publicidad" },
  { icon: CreditCard, label: "Planes", path: "/negocio/planes" },
  { icon: Settings, label: "Configuración", path: "/negocio/configuracion" },
];

export default function BusinessLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Recuperar información del comercio autenticado
  const usuarioGuardado = sessionStorage.getItem("usuario");

  let usuario: {
    nombre?: string;
    correo?: string;
  } = {};

  try {
    if (usuarioGuardado) {
      usuario = JSON.parse(usuarioGuardado);
    }
  } catch {
    usuario = {};
  }

  const nombre = usuario.nombre || "Comercio";
  const correo = usuario.correo || "Sin correo";
  const inicial = nombre.charAt(0).toUpperCase();

  // Cerrar sesión
  const cerrarSesion = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");

    navigate("/negocio/login", { replace: true });
  };

  return (
    <div className="flex h-full bg-gray-50">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-gray-100 flex flex-col shrink-0 shadow-sm">
        <div className="px-6 py-5 border-b border-gray-100">
          <ProxmiLogo size={32} />
          <p className="text-xs text-gray-500 mt-1 ml-10">
            Portal Comercios
          </p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {nav.map(({ icon: Icon, label, path }) => {
            const active = pathname.startsWith(path);

            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-proxmi-50 text-proxmi"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-gray-100">
          {/* Información del comercio */}
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg mb-2">
            <div className="w-8 h-8 rounded-full bg-proxmi-100 flex items-center justify-center text-proxmi font-bold text-sm shrink-0">
              {inicial}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 leading-none truncate">
                {nombre}
              </p>
              <p className="text-xs text-gray-400 mt-0.5 truncate">
                {correo}
              </p>
            </div>
          </div>

          {/* Cerrar sesión */}
          <button
            onClick={cerrarSesion}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
