
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Search, MapPin, X } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

type Reto = {
  idReto: number;
  titulo: string;
  descripcion: string;
  distanciaKm: number | string;
  categoriaDistancia: string;
  fechaInicio: string;
  fechaFin: string;
  nombreComercio: string;
};

type Business = {
  id: number;
  name: string;
  category: string;
  dist: string;
  x: number;
  y: number;
  emoji: string;
  idReto: number;
};

const emojis = ["☕", "👕", "🛒", "💻", "💊", "🏪"];

function formatearDistancia(distancia: number | string) {
  return `${Number(distancia).toLocaleString("es-CO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} km`;
}

function generarPosicion(index: number) {
  const posiciones = [
    { x: 55, y: 48 },
    { x: 72, y: 32 },
    { x: 30, y: 58 },
    { x: 80, y: 62 },
    { x: 42, y: 30 },
    { x: 65, y: 70 },
  ];

  return posiciones[index % posiciones.length];
}

export default function Map() {
  const navigate = useNavigate();

  const [retos, setRetos] = useState<Reto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [activeCategory, setActiveCategory] = useState("Todos");
  const [selected, setSelected] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const obtenerRetos = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/app/login");
        return;
      }

      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(`${API_BASE_URL}/api/retos`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (respuesta.status === 401) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("usuario");
          navigate("/app/login");
          return;
        }

        if (!respuesta.ok) {
          throw new Error("No fue posible cargar los comercios.");
        }

        const datos = await respuesta.json();
        setRetos(datos.retos || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar los comercios."
        );
      } finally {
        setCargando(false);
      }
    };

    obtenerRetos();
  }, [navigate]);

  /*
   * Convertimos los retos reales en elementos visuales
   * para conservar el diseño original del mapa.
   *
   * Las posiciones son visuales y no representan
   * coordenadas geográficas reales.
   */
  const businesses = useMemo<Business[]>(() => {
    return retos.map((reto, index) => {
      const posicion = generarPosicion(index);

      return {
        id: reto.idReto,
        name: reto.nombreComercio,
        category: reto.categoriaDistancia || "General",
        dist: formatearDistancia(reto.distanciaKm),
        x: posicion.x,
        y: posicion.y,
        emoji: emojis[index % emojis.length],
        idReto: reto.idReto,
      };
    });
  }, [retos]);

  /*
   * Las categorías salen de los datos del backend.
   */
  const categories = useMemo(() => {
    const categorias = Array.from(
      new Set(
        businesses
          .map((business) => business.category)
          .filter(Boolean)
      )
    );

    return ["Todos", ...categorias];
  }, [businesses]);

  const filtered = businesses.filter((business) => {
    const coincideCategoria =
      activeCategory === "Todos" ||
      business.category === activeCategory;

    const texto = busqueda.toLowerCase().trim();

    const coincideBusqueda =
      !texto ||
      business.name.toLowerCase().includes(texto) ||
      business.category.toLowerCase().includes(texto);

    return coincideCategoria && coincideBusqueda;
  });

  const selectedBusiness = selected
    ? businesses.find((business) => business.id === selected)
    : null;

  // Estado de carga
  if (cargando) {
    return (
      <div className="flex flex-col min-h-full bg-white">
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-500">
            Cargando comercios...
          </p>
        </div>
      </div>
    );
  }

  // Estado de error
  if (error) {
    return (
      <div className="flex flex-col min-h-full bg-white">
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <MapPin size={36} className="text-gray-300 mb-3" />

          <p className="font-semibold text-gray-900">
            No se pudo cargar el mapa
          </p>

          <p className="text-sm text-gray-500 mt-2">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 bg-proxmi text-white font-semibold px-5 py-3 rounded-xl"
          >
            Intentar nuevamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Search bar */}
      <div className="px-4 pt-3 pb-2 bg-white z-10">
        <div className="flex items-center gap-2 bg-gray-100 rounded-2xl px-4 py-2.5">
          <Search size={16} className="text-gray-400 shrink-0" />

          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"
            placeholder="Buscar tiendas o retos"
          />

          {busqueda && (
            <button
              onClick={() => setBusqueda("")}
              className="text-gray-400"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Category filters */}
      <div
        className="px-4 pb-3 overflow-x-auto"
        style={{ scrollbarWidth: "none" }}
      >
        <div className="flex gap-2 w-max">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors shrink-0 ${
                activeCategory === category
                  ? "bg-proxmi text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Map area */}
      <div className="relative mx-4 h-[340px] min-h-[280px] shrink-0 rounded-2xl overflow-hidden bg-gray-100">
        <svg
          width="100%"
          height="100%"
          className="absolute inset-0"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="100" height="100" fill="#E8F5E9" />

          {/* Streets */}
          {[20, 35, 50, 65, 80].map((x) => (
            <rect
              key={`v${x}`}
              x={x - 0.5}
              y="0"
              width="1"
              height="100"
              fill="#D1D5DB"
            />
          ))}

          {[20, 35, 50, 65, 80].map((y) => (
            <rect
              key={`h${y}`}
              x="0"
              y={y - 0.5}
              width="100"
              height="1"
              fill="#D1D5DB"
            />
          ))}

          {/* Park */}
          <rect
            x="58"
            y="38"
            width="12"
            height="12"
            rx="2"
            fill="#BBF7D0"
          />

          <text
            x="64"
            y="46"
            textAnchor="middle"
            fontSize="5"
            fill="#16A34A"
          >
            🌳
          </text>

          {/* Buildings */}
          {[
            [5, 5, 15, 15],
            [22, 6, 12, 12],
            [38, 6, 10, 12],
            [68, 6, 10, 12],
            [82, 6, 12, 14],
            [5, 22, 12, 12],
            [22, 22, 11, 11],
            [38, 22, 9, 12],
            [68, 22, 10, 11],
            [82, 22, 12, 12],
            [5, 37, 13, 12],
            [22, 37, 11, 11],
            [38, 37, 10, 12],
            [72, 37, 8, 11],
            [82, 37, 12, 12],
            [5, 52, 12, 12],
            [22, 52, 11, 11],
            [38, 52, 9, 12],
            [68, 52, 9, 11],
            [82, 52, 12, 12],
            [5, 67, 14, 12],
            [22, 67, 11, 11],
            [38, 67, 10, 12],
            [68, 67, 10, 11],
            [82, 67, 12, 12],
          ].map(([x, y, w, h], i) => (
            <rect
              key={i}
              x={x}
              y={y}
              width={w}
              height={h}
              rx="1"
              fill="#C8DFC9"
              stroke="#B0C4B0"
              strokeWidth="0.3"
            />
          ))}

          {/* User location - visual placeholder */}
          <circle cx="50" cy="55" r="3" fill="#16A34A" />
          <circle
            cx="50"
            cy="55"
            r="5"
            fill="#16A34A"
            opacity="0.2"
          />
          <circle
            cx="50"
            cy="55"
            r="7"
            fill="#16A34A"
            opacity="0.1"
          />

          {/* Challenge markers */}
          {filtered.map((business) => (
            <g
              key={business.id}
              onClick={() => setSelected(business.id)}
              className="cursor-pointer"
            >
              <circle
                cx={business.x}
                cy={business.y}
                r={selected === business.id ? 5 : 4}
                fill={
                  selected === business.id
                    ? "#16A34A"
                    : "white"
                }
                stroke="#16A34A"
                strokeWidth="1.5"
              />

              <text
                x={business.x}
                y={business.y + 1.5}
                textAnchor="middle"
                fontSize="3.5"
              >
                {business.emoji}
              </text>
            </g>
          ))}
        </svg>

        {/* Map controls */}
        <div className="absolute top-3 right-3 flex flex-col gap-1">
          {["+", "−"].map((label) => (
            <button
              key={label}
              className="w-7 h-7 bg-white rounded-lg shadow text-gray-700 font-bold text-sm flex items-center justify-center"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Location label */}
        <div className="absolute top-3 left-3 bg-white rounded-lg px-2 py-1 shadow flex items-center gap-1">
          <MapPin size={10} className="text-proxmi" />

          <span className="text-xs font-medium text-gray-700">
            Ubicación actual
          </span>
        </div>
      </div>

      {/* Business cards */}
      <div className="mt-3 px-4 space-y-2 pb-4">
        {filtered.length === 0 ? (
          <div className="bg-gray-50 rounded-2xl p-5 text-center">
            <p className="font-semibold text-gray-700 text-sm">
              No encontramos resultados
            </p>

            <p className="text-xs text-gray-400 mt-1">
              Prueba con otro nombre o categoría.
            </p>
          </div>
        ) : (
          (selectedBusiness
            ? [selectedBusiness]
            : filtered.slice(0, 2)
          ).map((business) => (
            <div
              key={business.id}
              className={`bg-white rounded-2xl border shadow-sm p-3 flex items-center gap-3 ${
                selected === business.id
                  ? "border-proxmi"
                  : "border-gray-100"
              }`}
            >
              <div className="w-10 h-10 bg-proxmi-50 rounded-xl flex items-center justify-center text-xl shrink-0">
                {business.emoji}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm">
                  {business.name}
                </p>

                <p className="text-xs text-gray-400">
                  {business.dist} · {business.category}
                </p>
              </div>

              <button
                onClick={() =>
                  navigate(`/app/reto/${business.idReto}`)
                }
                className="bg-proxmi text-white text-xs font-semibold px-3 py-1.5 rounded-xl shrink-0"
              >
                Ver reto
              </button>

              {selected === business.id && (
                <button
                  onClick={() => setSelected(null)}
                  className="text-gray-400"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
