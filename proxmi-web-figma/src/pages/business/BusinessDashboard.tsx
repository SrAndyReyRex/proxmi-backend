
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  TrendingUp,
  Users,
  Trophy,
  ShoppingBag,
  Bell,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Radio,
  Wallet,
  Megaphone,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { API_BASE_URL } from "../../config/api";

interface Producto {
  estado: number | string;
}

interface Reto {
  estado?: string;
}

interface Visita {
  fecha: string;
  visitasComercio: number | string;
  visitasProductos: number | string;
}

interface Campana {
  idCampana: number;
  nombre: string;
  descripcion: string | null;
  radioKm: number | string;
  presupuesto: number | string;
  fechaInicio: string;
  fechaFin: string;
  estado: "borrador" | "activa" | "finalizada" | "cancelada";
}

interface DatosUsuario {
  nombre?: string;
}

interface DiaEstadistica {
  día: string;
  visitasComercio: number;
  visitasProductos: number;
}

export default function BusinessDashboard() {
  const navigate = useNavigate();

  const [totalProductos, setTotalProductos] = useState(0);
  const [totalRetos, setTotalRetos] = useState(0);
  const [campanasActivas, setCampanasActivas] = useState<Campana[]>([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [areaData, setAreaData] = useState<DiaEstadistica[]>([]);

  const [usuario] = useState<DatosUsuario>(() => {
    try {
      return JSON.parse(sessionStorage.getItem("usuario") || "null") || {};
    } catch {
      return {};
    }
  });

  const nombreComercio = usuario.nombre || "Mi negocio";
  const inicialComercio = nombreComercio.charAt(0).toUpperCase();

  useEffect(() => {
    const cargarDatos = async () => {
      setCargando(true);
      setError("");

      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          throw new Error("No hay una sesión activa.");
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [
          respuestaProductos,
          respuestaRetos,
          respuestaVisitas,
          respuestaCampanas,
        ] = await Promise.all([
          fetch(`${API_BASE_URL}/api/productos`, { headers }),
          fetch(`${API_BASE_URL}/api/retos/mis-retos`, { headers }),
          fetch(`${API_BASE_URL}/api/visitas/estadisticas`, { headers }),
          fetch(`${API_BASE_URL}/api/campanas`, { headers }),
        ]);

        const [
          datosProductos,
          datosRetos,
          datosVisitas,
          datosCampanas,
        ] = await Promise.all([
          respuestaProductos.json(),
          respuestaRetos.json(),
          respuestaVisitas.json(),
          respuestaCampanas.json(),
        ]);

        if (!respuestaProductos.ok) {
          throw new Error(
            datosProductos.mensaje || "Error al consultar productos."
          );
        }

        if (!respuestaRetos.ok) {
          throw new Error(
            datosRetos.mensaje || "Error al consultar retos."
          );
        }

        if (!respuestaVisitas.ok) {
          throw new Error(
            datosVisitas.mensaje ||
              "Error al consultar estadísticas de visitas."
          );
        }

        if (!respuestaCampanas.ok) {
          throw new Error(
            datosCampanas.mensaje || "Error al consultar campañas."
          );
        }

        // Productos publicados y activos.
        const productos: Producto[] = datosProductos.datos || [];

        const productosActivos = productos.filter(
          (producto) => Number(producto.estado) === 1
        );

        setTotalProductos(productosActivos.length);

        // Retos registrados para el comercio.
        setTotalRetos(Number(datosRetos.total) || 0);

        // Estadísticas de visitas de los últimos siete días.
        const estadisticas: Visita[] = datosVisitas.estadisticas || [];

        const hoy = new Date();

        const ultimosSieteDias = Array.from(
          { length: 7 },
          (_, indice) => {
            const fecha = new Date(hoy);
            fecha.setHours(0, 0, 0, 0);
            fecha.setDate(hoy.getDate() - (6 - indice));

            const fechaFormato = [
              fecha.getFullYear(),
              String(fecha.getMonth() + 1).padStart(2, "0"),
              String(fecha.getDate()).padStart(2, "0"),
            ].join("-");

            const registro = estadisticas.find(
              (dia) => dia.fecha === fechaFormato
            );

            return {
              día: fecha.toLocaleDateString("es-CO", {
                weekday: "short",
                timeZone: "America/Bogota",
              }),
              visitasComercio: registro
                ? Number(registro.visitasComercio)
                : 0,
              visitasProductos: registro
                ? Number(registro.visitasProductos)
                : 0,
            };
          }
        );

        setAreaData(ultimosSieteDias);

        // Campañas reales del comercio autenticado.
        const campanas: Campana[] = datosCampanas.campanas || [];

        setCampanasActivas(
          campanas.filter((campana) => campana.estado === "activa")
        );
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar los datos."
        );
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  const fechaActual = new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Bogota",
  }).format(new Date());

  const formatearFecha = (fecha: string) => {
    const fechaLocal = new Date(fecha);

    if (Number.isNaN(fechaLocal.getTime())) {
      return "Fecha no disponible";
    }

    return fechaLocal.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "America/Bogota",
    });
  };

  const formatearDinero = (valor: number | string) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(Number(valor) || 0);
  };

  const kpis = [
    {
      label: "Productos publicados",
      value: cargando ? "..." : String(totalProductos),
      delta: "En tu tienda",
      icon: ShoppingBag,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "Clientes potenciales",
      value: "—",
      delta: "Sin datos disponibles",
      icon: Users,
      color: "text-proxmi",
      bg: "bg-proxmi-50",
    },
    {
      label: "Retos registrados",
      value: cargando ? "..." : String(totalRetos),
      delta: "Registrados",
      icon: Trophy,
      color: "text-reward",
      bg: "bg-reward-100",
    },
    {
      label: "Conversiones (mes)",
      value: "—",
      delta: "Sin datos disponibles",
      icon: TrendingUp,
      color: "text-purple-500",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Resumen del negocio
          </h1>

          <p className="text-sm text-gray-500 capitalize">
            {fechaActual}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="relative w-9 h-9 bg-white border border-gray-200 rounded-xl flex items-center justify-center shadow-sm"
            aria-label="Notificaciones"
          >
            <Bell size={16} className="text-gray-600" />
          </button>

          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
            <div className="w-7 h-7 bg-proxmi-100 rounded-lg flex items-center justify-center text-proxmi font-bold text-sm">
              {inicialComercio}
            </div>

            <span className="text-sm font-semibold text-gray-800">
              {nombreComercio}
            </span>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Campaign notification */}
      <div className="bg-proxmi-50 border border-proxmi-100 rounded-2xl px-5 py-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-proxmi text-white rounded-xl flex items-center justify-center shrink-0">
          <MapPin size={18} />
        </div>

        <div>
          <p className="font-semibold text-proxmi text-sm">
            Dale más visibilidad a tu negocio con campañas publicitarias.
          </p>

          <p className="text-proxmi-600 text-xs mt-0.5">
            Llega a más usuarios dentro de tu zona de alcance.
          </p>
        </div>

        <button
          onClick={() => navigate("/negocio/publicidad")}
          className="ml-auto bg-proxmi text-white text-xs font-semibold px-3 py-2 rounded-xl shrink-0"
        >
          Crear campaña
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(({ label, value, delta, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <div
              className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}
            >
              <Icon size={18} className={color} />
            </div>

            <p
              className="text-2xl font-bold text-gray-900"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {value}
            </p>

            <p className="text-xs text-gray-500 mt-0.5">
              {label}
            </p>

            <div className="flex items-center gap-1 mt-2">
              <ArrowUpRight size={12} className="text-proxmi" />

              <span className="text-xs font-semibold text-proxmi">
                {delta}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Area chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2
              className="font-bold text-gray-900"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Visitas al comercio y productos
            </h2>

            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">
              Últimos 7 días
            </span>
          </div>

          {areaData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={areaData}>
                <defs>
                  <linearGradient
                    id="gVisitas"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#16A34A"
                      stopOpacity={0.15}
                    />
                    <stop
                      offset="95%"
                      stopColor="#16A34A"
                      stopOpacity={0}
                    />
                  </linearGradient>

                  <linearGradient
                    id="gConv"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#F59E0B"
                      stopOpacity={0.15}
                    />
                    <stop
                      offset="95%"
                      stopColor="#F59E0B"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#F3F4F6"
                />

                <XAxis
                  dataKey="día"
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E5E7EB",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                  labelStyle={{
                    fontWeight: 600,
                    fontSize: 12,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="visitasComercio"
                  stroke="#16A34A"
                  strokeWidth={2}
                  fill="url(#gVisitas)"
                  name="Visitas al comercio"
                />

                <Area
                  type="monotone"
                  dataKey="visitasProductos"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fill="url(#gConv)"
                  name="Visitas a productos"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center text-center">
              <p className="text-sm text-gray-500">
                Todavía no hay estadísticas disponibles.
              </p>

              <p className="text-xs text-gray-400 mt-1">
                Aquí aparecerán las visitas de tu negocio.
              </p>
            </div>
          )}
        </div>

        {/* Recent activity */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2
            className="font-bold text-gray-900 mb-4"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Actividad reciente
          </h2>

          <div className="h-[200px] flex flex-col items-center justify-center text-center">
            <div className="w-11 h-11 rounded-xl bg-gray-50 flex items-center justify-center mb-3">
              <Bell size={20} className="text-gray-400" />
            </div>

            <p className="text-sm text-gray-500">
              No hay actividad reciente disponible.
            </p>

            <p className="text-xs text-gray-400 mt-1">
              Aquí aparecerán las interacciones de tus clientes.
            </p>
          </div>
        </div>
      </div>

      {/* Active campaigns */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2
              className="font-bold text-gray-900"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Campañas activas
            </h2>

            <p className="text-xs text-gray-400 mt-1">
              Campañas publicitarias de tu negocio
            </p>
          </div>

          <button
            onClick={() => navigate("/negocio/publicidad")}
            className="text-proxmi text-sm font-semibold"
          >
            Ver todas →
          </button>
        </div>

        {cargando ? (
          <div className="py-10 text-center text-sm text-gray-400">
            Cargando campañas...
          </div>
        ) : campanasActivas.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center mb-3">
              <Megaphone size={22} className="text-gray-400" />
            </div>

            <p className="text-sm font-medium text-gray-600">
              No tienes campañas activas.
            </p>

            <p className="text-xs text-gray-400 mt-1">
              Cuando actives una campaña, aparecerá aquí.
            </p>

            <button
              onClick={() => navigate("/negocio/publicidad")}
              className="mt-4 bg-proxmi text-white text-xs font-semibold px-4 py-2 rounded-xl"
            >
              Crear campaña
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {campanasActivas.map((campana) => (
              <div
                key={campana.idCampana}
                className="bg-proxmi-50 rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-2 gap-2">
                  <p className="font-semibold text-gray-900 text-sm truncate">
                    {campana.nombre}
                  </p>

                  <span className="text-xs bg-proxmi text-white px-2 py-0.5 rounded-full shrink-0">
                    Activa
                  </span>
                </div>

                {campana.descripcion && (
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                    {campana.descripcion}
                  </p>
                )}

                <div className="space-y-2 mt-3">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Wallet size={14} className="text-proxmi" />

                    <span>
                      Presupuesto:{" "}
                      <strong>
                        {formatearDinero(campana.presupuesto)}
                      </strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Radio size={14} className="text-proxmi" />

                    <span>
                      Radio de alcance:{" "}
                      <strong>{campana.radioKm} km</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CalendarDays size={14} className="text-proxmi" />

                    <span>
                      Hasta{" "}
                      <strong>
                        {formatearFecha(campana.fechaFin)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
