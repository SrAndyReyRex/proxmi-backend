
import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  TrendingUp,
  Eye,
  Store,
  Package,
} from "lucide-react";
import { API_BASE_URL } from "../../config/api";

interface EstadisticaVisita {
  fecha: string;
  totalVisitas: number;
  visitasComercio: number;
  visitasProductos: number;
}

interface RespuestaEstadisticas {
  mensaje: string;
  periodo: string;
  totalVisitas: number;
  estadisticas: EstadisticaVisita[];
}

export default function Analytics() {
  const [estadisticas, setEstadisticas] = useState<EstadisticaVisita[]>([]);
  const [totalVisitas, setTotalVisitas] = useState(0);
  const [periodo, setPeriodo] = useState("Últimos 7 días");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarEstadisticas = async () => {
      try {
        setCargando(true);
        setError("");

        const token = sessionStorage.getItem("token");

        if (!token) {
          throw new Error("No se encontró una sesión activa.");
        }

        const respuesta = await fetch(
          `${API_BASE_URL}/api/visitas/estadisticas`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const datos: RespuestaEstadisticas = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            datos.mensaje || "No se pudieron cargar las estadísticas."
          );
        }

        if (!Array.isArray(datos.estadisticas)) {
          throw new Error("La respuesta de estadísticas no es válida.");
        }

        setEstadisticas(datos.estadisticas);
        setTotalVisitas(Number(datos.totalVisitas) || 0);
        setPeriodo(datos.periodo || "Últimos 7 días");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar las estadísticas."
        );
      } finally {
        setCargando(false);
      }
    };

    cargarEstadisticas();
  }, []);

  // Preparar los datos para los gráficos
  const datosGrafica = useMemo(() => {
    return estadisticas.map((registro) => {
      const fecha = new Date(`${registro.fecha}T00:00:00`);

      const dia = Number.isNaN(fecha.getTime())
        ? registro.fecha
        : fecha.toLocaleDateString("es-CO", {
            weekday: "short",
            day: "2-digit",
          });

      return {
        dia,
        visitasComercio: Number(registro.visitasComercio) || 0,
        visitasProductos: Number(registro.visitasProductos) || 0,
        totalVisitas: Number(registro.totalVisitas) || 0,
      };
    });
  }, [estadisticas]);

  // Calcular los totales por categoría
  const totales = useMemo(() => {
    return estadisticas.reduce(
      (acumulado, registro) => ({
        visitasComercio:
          acumulado.visitasComercio +
          (Number(registro.visitasComercio) || 0),

        visitasProductos:
          acumulado.visitasProductos +
          (Number(registro.visitasProductos) || 0),
      }),
      {
        visitasComercio: 0,
        visitasProductos: 0,
      }
    );
  }, [estadisticas]);

  const tarjetas = [
    {
      label: "Visitas totales",
      value: totalVisitas,
      icon: Eye,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "Visitas al comercio",
      value: totales.visitasComercio,
      icon: Store,
      color: "text-proxmi",
      bg: "bg-proxmi-50",
    },
    {
      label: "Vistas de productos",
      value: totales.visitasProductos,
      icon: Package,
      color: "text-reward",
      bg: "bg-reward-100",
    },
  ];

  return (
    <div className="p-6 space-y-5">
      {/* Encabezado */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Analítica
          </h1>

          <p className="text-sm text-gray-500">
            Comportamiento de visitas y rendimiento de tu comercio
          </p>
        </div>

        <span className="bg-proxmi-50 text-proxmi text-xs font-semibold px-3 py-2 rounded-xl">
          {periodo}
        </span>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">
          {error}
        </div>
      )}

      {/* Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {tarjetas.map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <div
              className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}
            >
              <Icon size={16} className={color} />
            </div>

            <p
              className="text-2xl font-bold text-gray-900"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {cargando ? "..." : value.toLocaleString("es-CO")}
            </p>

            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Gráfico de barras */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2
            className="font-bold text-gray-900 mb-1"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Visitas por categoría
          </h2>

          <p className="text-xs text-gray-400 mb-4">
            Comparación de visitas al comercio y a los productos
          </p>

          {cargando ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-gray-400">
              Cargando datos...
            </div>
          ) : error ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-gray-400">
              No se pudieron cargar los datos.
            </div>
          ) : datosGrafica.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-gray-400">
              Todavía no hay visitas registradas.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={datosGrafica} barGap={4}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#F3F4F6"
                />

                <XAxis
                  dataKey="dia"
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E5E7EB",
                  }}
                />

                <Legend />

                <Bar
                  dataKey="visitasComercio"
                  fill="#16A34A"
                  radius={[4, 4, 0, 0]}
                  name="Comercio"
                />

                <Bar
                  dataKey="visitasProductos"
                  fill="#86EFAC"
                  radius={[4, 4, 0, 0]}
                  name="Productos"
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Gráfico de líneas */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2
            className="font-bold text-gray-900 mb-1"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Evolución de las visitas
          </h2>

          <p className="text-xs text-gray-400 mb-4">
            Total de visitas registradas por día
          </p>

          {cargando ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-gray-400">
              Cargando datos...
            </div>
          ) : error ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-gray-400">
              No se pudieron cargar los datos.
            </div>
          ) : datosGrafica.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-gray-400">
              No hay datos suficientes para mostrar el gráfico.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={datosGrafica}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#F3F4F6"
                />

                <XAxis
                  dataKey="dia"
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E5E7EB",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="totalVisitas"
                  stroke="#16A34A"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Visitas"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Resumen */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={18} className="text-proxmi" />

          <h2
            className="font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Resumen de actividad
          </h2>
        </div>

        {cargando ? (
          <p className="text-sm text-gray-400">
            Calculando actividad...
          </p>
        ) : error ? (
          <p className="text-sm text-gray-500">
            No fue posible calcular el resumen.
          </p>
        ) : estadisticas.length === 0 ? (
          <p className="text-sm text-gray-500">
            Aún no hay visitas registradas durante este período.
          </p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Días con visitas registradas
              </span>

              <span className="font-semibold text-gray-900">
                {estadisticas.length} de 7
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Visitas al comercio
              </span>

              <span className="font-semibold text-gray-900">
                {totales.visitasComercio.toLocaleString("es-CO")}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Vistas de productos
              </span>

              <span className="font-semibold text-gray-900">
                {totales.visitasProductos.toLocaleString("es-CO")}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm border-t border-gray-100 pt-3">
              <span className="font-semibold text-gray-700">
                Total de visitas
              </span>

              <span className="font-bold text-proxmi">
                {totalVisitas.toLocaleString("es-CO")}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
