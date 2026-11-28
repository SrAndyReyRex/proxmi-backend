
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { API_BASE_URL } from "../../config/api";

type Participacion = {
  idReto: number;
  titulo: string;
  distanciaRecorridaKm: string | number;
  distanciaRequeridaKm: string | number;
  estado: string;
  fechaFinalizacion: string | null;
  fechaInicio: string;
  fechaFin: string;
};

type Cupon = {
  codigo: string;
  fechaVencimiento: string;
  estado: string;
  nombreRecompensa: string;
  tipoRecompensa: string;
  valorDescuento: string | number | null;
  nombreReto: string;
  nombreComercio: string;
};

function formatearDistancia(distancia: string | number) {
  return `${Number(distancia).toLocaleString("es-CO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} km`;
}

function formatearFecha(fecha: string | null) {
  if (!fecha) return "No disponible";

  const fechaLimpia = fecha.slice(0, 10);
  const [anio, mes, dia] = fechaLimpia.split("-");

  return `${dia}/${mes}/${anio}`;
}

export default function ChallengeCompleted() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [participacion, setParticipacion] =
    useState<Participacion | null>(null);
  const [cupon, setCupon] = useState<Cupon | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const obtenerDatos = async () => {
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

        const [respuestaRetos, respuestaCupones] = await Promise.all([
          fetch(`${API_BASE_URL}/api/participaciones/mis-retos`, {
            headers,
          }),
          fetch(`${API_BASE_URL}/api/cupones`, {
            headers,
          }),
        ]);

        if (
          respuestaRetos.status === 401 ||
          respuestaCupones.status === 401
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("usuario");
          navigate("/app/login");
          return;
        }

        if (!respuestaRetos.ok) {
          throw new Error("No fue posible consultar tu reto completado.");
        }

        const datosRetos = await respuestaRetos.json();

        const participacionEncontrada = (
          datosRetos.participaciones || []
        ).find(
          (item: Participacion) =>
            Number(item.idReto) === Number(id)
        );

        if (!participacionEncontrada) {
          throw new Error("No encontramos tu participación en este reto.");
        }

        if (participacionEncontrada.estado !== "completado") {
          throw new Error("Este reto todavía no aparece como completado.");
        }

        setParticipacion(participacionEncontrada);

        // La recompensa puede no haberse emitido todavía.
        if (respuestaCupones.ok) {
          const datosCupones = await respuestaCupones.json();

          const cuponEncontrado = (
            datosCupones.cupones || []
          ).find(
            (item: Cupon) =>
              item.nombreReto === participacionEncontrada.titulo
          );

          setCupon(cuponEncontrado || null);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar la información."
        );
      } finally {
        setCargando(false);
      }
    };

    obtenerDatos();
  }, [id, navigate]);

  if (cargando) {
    return (
      <div className="flex min-h-full items-center justify-center bg-white p-6">
        <p className="text-sm text-gray-500">
          Cargando información de tu logro...
        </p>
      </div>
    );
  }

  if (error || !participacion) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center bg-white p-6 text-center">
        <span className="mb-3 text-5xl">🏆</span>
        <h2 className="font-bold text-gray-900">
          No se pudo cargar el logro
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          {error || "No encontramos la información del reto."}
        </p>
        <button
          onClick={() => navigate("/app/retos")}
          className="mt-5 rounded-xl bg-proxmi px-5 py-3 font-semibold text-white"
        >
          Volver a los retos
        </button>
      </div>
    );
  }

  const estadisticas = [
    {
      emoji: "👣",
      label: "Distancia recorrida",
      value: formatearDistancia(participacion.distanciaRecorridaKm),
    },
    {
      emoji: "🎯",
      label: "Objetivo del reto",
      value: formatearDistancia(participacion.distanciaRequeridaKm),
    },
    {
      emoji: "🏅",
      label: "Estado",
      value: "Completado",
    },
    {
      emoji: "📅",
      label: "Fecha de finalización",
      value: formatearFecha(participacion.fechaFinalizacion),
    },
  ];

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Celebration header */}
      <div className="bg-gradient-to-b from-proxmi-50 to-white flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-6 text-center">
        {/* Trophy illustration */}
        <div className="relative mb-6">
          <div className="w-32 h-32 bg-proxmi-100 rounded-full flex items-center justify-center">
            <div className="w-24 h-24 bg-proxmi-50 rounded-full flex items-center justify-center">
              <span className="text-5xl">🏆</span>
            </div>
          </div>

          {/* Confetti dots */}
          {[
            { x: -48, y: -24, color: "#F59E0B", size: 8 },
            { x: 48, y: -32, color: "#16A34A", size: 6 },
            { x: -60, y: 20, color: "#60A5FA", size: 7 },
            { x: 60, y: 10, color: "#F43F5E", size: 5 },
            { x: -36, y: 52, color: "#A78BFA", size: 6 },
            { x: 44, y: 48, color: "#F59E0B", size: 8 },
          ].map(({ x, y, color, size }, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                width: size,
                height: size,
                background: color,
                transform: "translate(-50%, -50%)",
              }}
            />
          ))}
        </div>

        <h1
          className="text-3xl font-bold text-gray-900 mb-2"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          ¡Reto cumplido!
        </h1>

        <p className="text-gray-500 text-sm leading-relaxed mb-6">
          ¡Felicitaciones! Completaste el reto{" "}
          <strong>{participacion.titulo}</strong>.
        </p>

        {/* Real statistics */}
        <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-6">
          {estadisticas.map(({ emoji, label, value }) => (
            <div
              key={label}
              className="bg-gray-50 rounded-2xl p-3 text-center"
            >
              <span className="text-2xl">{emoji}</span>
              <p className="text-xs text-gray-400 mt-1">{label}</p>
              <p className="font-bold text-gray-900 text-sm">
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Real reward */}
        <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-5 text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full opacity-5 -translate-y-1/2 translate-x-1/2" />

          <div className="flex items-center gap-2 mb-2">
            <span className="text-reward text-lg">✦</span>
            <span className="text-gray-400 text-xs">
              Recompensa del reto
            </span>
          </div>

          {cupon ? (
            <>
              <p
                className="text-white text-xl font-bold mb-1"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {cupon.nombreRecompensa}
              </p>

              {cupon.valorDescuento !== null && (
                <p className="text-gray-300 text-sm">
                  Valor: {cupon.valorDescuento}
                </p>
              )}

              <p className="text-gray-300 text-sm mt-1">
                {cupon.nombreComercio}
              </p>

              <div className="mt-4 rounded-xl bg-white/10 p-3">
                <p className="text-gray-400 text-xs mb-1">
                  Código de tu cupón
                </p>
                <p className="text-white text-lg font-bold tracking-wider">
                  {cupon.codigo}
                </p>
              </div>

              <p className="text-gray-400 text-xs mt-3">
                Válido hasta: {formatearFecha(cupon.fechaVencimiento)}
              </p>

              <p className="text-gray-400 text-xs mt-1">
                Estado: {cupon.estado}
              </p>
            </>
          ) : (
            <>
              <p
                className="text-white text-xl font-bold mb-1"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                ¡Tu logro está registrado!
              </p>
              <p className="text-gray-300 text-sm">
                La recompensa todavía no ha sido emitida. Puedes
                consultar tus recompensas más adelante.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 pb-8 space-y-3">
        <button
          onClick={() => navigate("/app/recompensas")}
          className="w-full bg-proxmi text-white font-bold py-3.5 rounded-2xl text-base"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Ver recompensas
        </button>

        <button
          onClick={() => navigate("/app/retos")}
          className="w-full border-2 border-proxmi-100 text-proxmi font-semibold py-3.5 rounded-2xl text-base"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Explorar más retos
        </button>
      </div>
    </div>
  );
}
