
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { MapPin, Gift, ChevronRight } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

type Reto = {
  idReto: number;
  titulo: string;
  descripcion: string;
  distanciaKm: number;
  categoriaDistancia: string;
  fechaInicio: string;
  fechaFin: string;
  nombreComercio: string;
  estadoParticipacion?: string;
};

type Participacion = {
  idParticipacion: number;
  idReto: number;
  titulo: string;
  distanciaRecorridaKm: number | string;
  distanciaRequeridaKm: number | string;
  estado: string;
  fechaFinalizacion: string | null;
};

const categories = [
  {
    id: "easy",
    label: "Pan comido",
    emoji: "ðŸ¥–",
    subtitle: "Menos de 1 km",
    color: "from-emerald-400 to-green-500",
  },
  {
    id: "medium",
    label: "Reto",
    emoji: "ðŸƒ",
    subtitle: "Entre 1 y 3 km",
    color: "from-blue-400 to-indigo-500",
  },
  {
    id: "hard",
    label: "Lejos de casa",
    emoji: "ðŸ”ï¸",
    subtitle: "MÃ¡s de 3 km",
    color: "from-orange-400 to-rose-500",
  },
];

function obtenerCategoria(distancia: number) {
  if (distancia < 1) return "easy";
  if (distancia <= 3) return "medium";
  return "hard";
}

function formatearDistancia(distancia: number) {
  return `${distancia.toLocaleString("es-CO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} km`;
}

function obtenerEstadoTexto(estado?: string) {
  switch (estado) {
    case "en_progreso":
      return "En progreso";
    case "completado":
      return "Completado";
    default:
      return "Ver reto";
  }
}

export default function Challenges() {
  const navigate = useNavigate();

  const [retos, setRetos] = useState<Reto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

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

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [respuestaRetos, respuestaParticipaciones] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/retos`, { headers }),
            fetch(`${API_BASE_URL}/api/participaciones/mis-retos`, {
              headers,
            }),
          ]);

        const [datosRetos, datosParticipaciones] = await Promise.all([
          respuestaRetos.json(),
          respuestaParticipaciones.json(),
        ]);

        if (
          respuestaRetos.status === 401 ||
          respuestaParticipaciones.status === 401
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("usuario");
          navigate("/app/login");
          return;
        }

        if (!respuestaRetos.ok) {
          throw new Error(
            datosRetos.mensaje || "No fue posible cargar los retos."
          );
        }

        if (!respuestaParticipaciones.ok) {
          throw new Error(
            datosParticipaciones.mensaje ||
              "No fue posible consultar tus participaciones."
          );
        }

        const participaciones: Participacion[] =
          datosParticipaciones.participaciones || [];

        const estadosPorReto = new Map(
          participaciones.map((participacion) => [
            participacion.idReto,
            participacion.estado,
          ])
        );

        const retosActualizados: Reto[] = (
          datosRetos.retos || []
        ).map((reto: Reto) => ({
          ...reto,
          estadoParticipacion: estadosPorReto.get(reto.idReto),
        }));

        setRetos(retosActualizados);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "OcurriÃ³ un error al cargar los retos."
        );
      } finally {
        setCargando(false);
      }
    };

    obtenerRetos();
  }, [navigate]);

  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 bg-white border-b border-gray-100">
        <h1
          className="text-2xl font-bold text-gray-900"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Retos
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Camina y gana recompensas
        </p>
      </div>

      <div className="flex-1 px-4 py-4 space-y-5">
        {cargando ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
            <p className="text-sm text-gray-500">
              Cargando retos...
            </p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
            <p className="text-sm text-red-500">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-3 text-sm font-semibold text-proxmi"
            >
              Intentar nuevamente
            </button>
          </div>
        ) : retos.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
            <div className="w-12 h-12 mx-auto bg-proxmi-50 rounded-xl flex items-center justify-center mb-3">
              <MapPin size={22} className="text-proxmi" />
            </div>
            <p className="font-semibold text-gray-900">
              No hay retos disponibles
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Cuando los comercios publiquen nuevos retos, aparecerÃ¡n aquÃ­.
            </p>
          </div>
        ) : (
          categories.map((cat) => {
            const retosCategoria = retos.filter(
              (reto) =>
                obtenerCategoria(Number(reto.distanciaKm)) === cat.id
            );

            if (retosCategoria.length === 0) return null;

            return (
              <div key={cat.id}>
                {/* Category header */}
                <div
                  className={`bg-gradient-to-r ${cat.color} rounded-2xl p-4 mb-3 flex items-center gap-3`}
                >
                  <span className="text-3xl">{cat.emoji}</span>
                  <div>
                    <p
                      className="text-white font-bold text-base"
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                      {cat.label}
                    </p>
                    <p className="text-white/70 text-xs">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>

                {/* Challenges */}
                <div className="space-y-2">
                  {retosCategoria.map((reto) => (
                    <button
                      key={reto.idReto}
                      onClick={() =>
                        navigate(`/app/reto/${reto.idReto}`)
                      }
                      className="w-full bg-white rounded-2xl p-4 shadow-sm text-left flex items-center gap-3"
                    >
                      <div className="w-10 h-10 bg-proxmi-50 rounded-xl flex items-center justify-center shrink-0">
                        <MapPin size={18} className="text-proxmi" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm leading-snug">
                          {reto.titulo}
                        </p>

                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-400">
                            {formatearDistancia(Number(reto.distanciaKm))}
                          </span>
                          <span className="text-gray-300">Â·</span>
                          <span className="text-xs text-gray-400 truncate">
                            {reto.nombreComercio}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <div className="flex items-center gap-1 bg-reward-100 text-reward text-xs font-semibold px-2 py-0.5 rounded-lg">
                          <Gift size={10} />
                          {obtenerEstadoTexto(reto.estadoParticipacion)}
                        </div>
                        <ChevronRight size={14} className="text-gray-300" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>


    </div>
  );
}
