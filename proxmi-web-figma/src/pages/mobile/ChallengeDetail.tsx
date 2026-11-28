
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { API_BASE_URL } from "../../config/api";
import {
  ChevronLeft,
  MapPin,
  Clock,
  Gift,
  Users,
  Footprints,
} from "lucide-react";

type Reto = {
  idReto: number;
  titulo: string;
  descripcion: string;
  distanciaKm: number;
  categoriaDistancia: string;
  fechaInicio: string;
  fechaFin: string;
  nombreComercio: string;
};

type Participacion = {
  idReto: number;
  estado: string;
};

function formatearDistancia(distancia: number) {
  return `${Number(distancia).toLocaleString("es-CO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} km`;
}

function formatearFecha(fecha: string) {
  if (!fecha) return "No especificada";

  const fechaLimpia = fecha.slice(0, 10);
  const [anio, mes, dia] = fechaLimpia.split("-");

  return `${dia}/${mes}/${anio}`;
}

export default function ChallengeDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [reto, setReto] = useState<Reto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [inscribiendo, setInscribiendo] = useState(false);
  const [estadoParticipacion, setEstadoParticipacion] = useState("");
  const [error, setError] = useState("");
  const [errorInscripcion, setErrorInscripcion] = useState("");

  useEffect(() => {
    const obtenerReto = async () => {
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
          throw new Error("No fue posible cargar la información del reto.");
        }

        if (!respuestaParticipaciones.ok) {
          throw new Error("No fue posible consultar tu participación.");
        }

        const datosRetos = await respuestaRetos.json();
        const datosParticipaciones =
          await respuestaParticipaciones.json();

        const retoEncontrado = (datosRetos.retos || []).find(
          (item: Reto) => String(item.idReto) === id
        );

        if (!retoEncontrado) {
          throw new Error("Este reto no existe o ya no está disponible.");
        }

        setReto(retoEncontrado);

        const participacion = (
          datosParticipaciones.participaciones || []
        ).find(
          (item: Participacion) =>
            Number(item.idReto) === Number(retoEncontrado.idReto)
        );

        setEstadoParticipacion(participacion?.estado || "");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar el reto."
        );
      } finally {
        setCargando(false);
      }
    };

    obtenerReto();
  }, [id, navigate]);

  const abrirProgreso = () => {
    if (!reto) return;

    navigate(`/app/reto/${reto.idReto}/progreso`);
  };

  const inscribirse = async () => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/app/login");
      return;
    }

    if (!reto) return;

    // Si ya está inscrito, continuar directamente.
    if (
      estadoParticipacion === "en_progreso" ||
      estadoParticipacion === "completado"
    ) {
      abrirProgreso();
      return;
    }

    try {
      setInscribiendo(true);
      setErrorInscripcion("");

      const respuesta = await fetch(
        `${API_BASE_URL}/api/participaciones`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            idReto: reto.idReto,
          }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (respuesta.status === 401) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
        navigate("/app/login");
        return;
      }

      // Si ya existía una inscripción, abrir el seguimiento.
      if (respuesta.status === 409) {
        abrirProgreso();
        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje ||
            datos.error ||
            "No fue posible inscribirte en este reto."
        );
      }

      setEstadoParticipacion("en_progreso");
      abrirProgreso();
    } catch (err) {
      setErrorInscripcion(
        err instanceof Error
          ? err.message
          : "Ocurrió un error durante la inscripción."
      );
    } finally {
      setInscribiendo(false);
    }
  };

  if (cargando) {
    return (
      <div className="min-h-full bg-white flex items-center justify-center p-6">
        <p className="text-sm text-gray-500">
          Cargando información del reto...
        </p>
      </div>
    );
  }

  if (error || !reto) {
    return (
      <div className="min-h-full bg-white flex flex-col items-center justify-center p-6 text-center">
        <MapPin size={36} className="text-gray-300 mb-3" />
        <p className="font-semibold text-gray-900">
          No se pudo abrir el reto
        </p>
        <p className="text-sm text-gray-500 mt-2">
          {error || "El reto no está disponible."}
        </p>
        <button
          onClick={() => navigate("/app/retos")}
          className="mt-5 bg-proxmi text-white font-semibold px-5 py-3 rounded-xl"
        >
          Volver a los retos
        </button>
      </div>
    );
  }

  const yaCompletado = estadoParticipacion === "completado";
  const enProgreso = estadoParticipacion === "en_progreso";

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Business image / header */}
      <div className="relative h-48 bg-gradient-to-b from-amber-100 to-amber-50 overflow-hidden shrink-0">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-7xl opacity-80">🏪</span>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow"
        >
          <ChevronLeft size={20} className="text-gray-700" />
        </button>

        <div className="absolute bottom-4 left-5">
          <p className="text-white text-xs font-medium opacity-80">
            Comercio local
          </p>
          <h1
            className="text-white text-xl font-bold"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            {reto.nombreComercio}
          </h1>
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 px-5 py-4 space-y-4">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              icon: MapPin,
              label: "Distancia",
              value: formatearDistancia(reto.distanciaKm),
              color: "text-proxmi",
            },
            {
              icon: Footprints,
              label: "Categoría",
              value: reto.categoriaDistancia || "General",
              color: "text-blue-500",
            },
            {
              icon: Gift,
              label: "Recompensa",
              value: "Por definir",
              color: "text-reward",
            },
          ].map(({ icon: Icon, label, value, color }) => (
            <div
              key={label}
              className="bg-gray-50 rounded-2xl p-3 text-center"
            >
              <Icon size={18} className={`${color} mx-auto mb-1`} />
              <p className="text-xs text-gray-400">{label}</p>
              <p className="text-sm font-bold text-gray-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Challenge description */}
        <div>
          <h2
            className="font-bold text-gray-900 mb-2"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Sobre el reto
          </h2>

          <div className="bg-proxmi-50 rounded-2xl p-4 space-y-3">
            <div className="flex gap-2">
              <span className="text-xs font-semibold text-proxmi w-20 shrink-0">
                Objetivo:
              </span>
              <span className="text-xs text-gray-600">
                Completar una distancia de{" "}
                {formatearDistancia(reto.distanciaKm)}.
              </span>
            </div>

            <div className="flex gap-2">
              <span className="text-xs font-semibold text-proxmi w-20 shrink-0">
                Descripción:
              </span>
              <span className="text-xs text-gray-600">
                {reto.descripcion || "No hay una descripción adicional."}
              </span>
            </div>

            <div className="flex gap-2">
              <span className="text-xs font-semibold text-proxmi w-20 shrink-0">
                Inicio:
              </span>
              <span className="text-xs text-gray-600">
                {formatearFecha(reto.fechaInicio)}
              </span>
            </div>

            <div className="flex gap-2">
              <span className="text-xs font-semibold text-proxmi w-20 shrink-0">
                Finaliza:
              </span>
              <span className="text-xs text-gray-600">
                {formatearFecha(reto.fechaFin)}
              </span>
            </div>
          </div>
        </div>

        {/* Route information */}
        <div>
          <h2
            className="font-bold text-gray-900 mb-2"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Ruta sugerida
          </h2>

          <div className="relative h-32 bg-proxmi-50 rounded-2xl overflow-hidden flex flex-col items-center justify-center px-5 text-center">
            <MapPin size={25} className="text-proxmi mb-2" />
            <p className="text-sm font-semibold text-gray-700">
              {reto.nombreComercio}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              La ubicación y la ruta estarán disponibles cuando se integre el mapa.
            </p>
          </div>
        </div>

        {/* Challenge information */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="w-8 h-8 rounded-full bg-proxmi-50 flex items-center justify-center">
            <Users size={15} className="text-proxmi" />
          </div>
          <span className="text-xs">
            {yaCompletado
              ? "Ya completaste este reto. Puedes consultar tu progreso."
              : enProgreso
                ? "Ya estás participando en este reto."
                : "Inscríbete para comenzar a registrar tu progreso."}
          </span>
          <Clock size={15} className="text-gray-400 ml-auto" />
        </div>
      </div>

      {/* CTA */}
      <div className="px-5 pb-6">
        {errorInscripcion && (
          <p className="text-sm text-red-500 text-center mb-3">
            {errorInscripcion}
          </p>
        )}

        <button
          onClick={inscribirse}
          disabled={inscribiendo}
          className="w-full bg-proxmi text-white font-bold py-4 rounded-2xl text-base flex items-center justify-center gap-2 disabled:opacity-60"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          <span>{yaCompletado ? "🏆" : "🚶"}</span>
          {inscribiendo
            ? "Procesando..."
            : yaCompletado
              ? "Ver reto completado"
              : enProgreso
                ? "Continuar reto"
                : "Comenzar reto"}
        </button>
      </div>
    </div>
  );
}
