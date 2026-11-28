
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { API_BASE_URL } from "../../config/api";
import {
  ChevronLeft,
  Zap,
  MapPin,
  Footprints,
  RefreshCw,
  Navigation,
  Square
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

type Actividad = {
  idActividad: number;
  fecha: string;
  pasos: number;
  distanciaKm: number;
};

function formatearDistancia(distancia: number) {
  return `${Number(distancia).toLocaleString("es-CO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} km`;
}

function calcularDistancia(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const radioTierra = 6371;

  const gradosARadianes = (grados: number) =>
    (grados * Math.PI) / 180;

  const diferenciaLatitud = gradosARadianes(lat2 - lat1);
  const diferenciaLongitud = gradosARadianes(lon2 - lon1);

  const a =
    Math.sin(diferenciaLatitud / 2) ** 2 +
    Math.cos(gradosARadianes(lat1)) *
      Math.cos(gradosARadianes(lat2)) *
      Math.sin(diferenciaLongitud / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return radioTierra * c;
}

function obtenerFechaLocal() {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
}

export default function ChallengeProgress() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [reto, setReto] = useState<Reto | null>(null);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [siguiendoGPS, setSiguiendoGPS] = useState(false);
  const [distanciaGPS, setDistanciaGPS] = useState(0);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const watchIdRef = useRef<number | null>(null);
  const ultimaPosicionRef = useRef<GeolocationPosition | null>(null);
  const distanciaGPSRef = useRef(0);
  const siguiendoGPSRef = useRef(false);
  const guardandoRef = useRef(false);

  const cargarActividades = async (token: string) => {
    const respuesta = await fetch(
      `${API_BASE_URL}/api/actividades`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!respuesta.ok) {
      throw new Error("No fue posible consultar las actividades.");
    }

    const datos = await respuesta.json();
    setActividades(datos.actividades || []);
  };

  useEffect(() => {
    const cargarDatos = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/app/login");
        return;
      }

      try {
        setCargando(true);
        setError("");

        const [respuestaRetos, respuestaActividades] = await Promise.all([
          fetch(`${API_BASE_URL}/api/retos`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/api/actividades`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        if (
          respuestaRetos.status === 401 ||
          respuestaActividades.status === 401
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("usuario");
          navigate("/app/login");
          return;
        }

        if (!respuestaRetos.ok || !respuestaActividades.ok) {
          throw new Error("No fue posible consultar los datos del reto.");
        }

        const datosRetos = await respuestaRetos.json();
        const datosActividades = await respuestaActividades.json();

        const retoEncontrado = (datosRetos.retos || []).find(
          (item: Reto) => String(item.idReto) === id
        );

        if (!retoEncontrado) {
          throw new Error("No se encontró el reto seleccionado.");
        }

        setReto(retoEncontrado);
        setActividades(datosActividades.actividades || []);

      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar el progreso."
        );
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();

  }, [id, navigate]);

  // Detener el GPS si el usuario abandona la pantalla.
  useEffect(() => {
    return () => {
      siguiendoGPSRef.current = false;

      if (watchIdRef.current !== null) {
        navigator.geolocation?.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  if (cargando) {
    return (
      <div className="min-h-full flex items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Cargando progreso...</p>
      </div>
    );
  }

  if (error || !reto) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
        <MapPin size={36} className="text-gray-300 mb-3" />
        <p className="font-semibold text-gray-900">
          No se pudo cargar el progreso
        </p>
        <p className="text-sm text-gray-500 mt-2">
          {error || "No se encontró el reto."}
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

  const fechaInicio = reto.fechaInicio.slice(0, 10);
  const fechaFin = reto.fechaFin.slice(0, 10);

  const actividadesDelReto = actividades.filter((actividad) => {
    const fechaActividad = actividad.fecha.slice(0, 10);
    return fechaActividad >= fechaInicio && fechaActividad <= fechaFin;
  });

  const distanciaRegistrada = actividadesDelReto.reduce(
    (total, actividad) => total + Number(actividad.distanciaKm || 0),
    0
  );

  const distanciaRecorrida = distanciaRegistrada + distanciaGPS;

  const pasosRegistrados = actividadesDelReto.reduce(
    (total, actividad) => total + Number(actividad.pasos || 0),
    0
  );

  const distanciaObjetivo = Number(reto.distanciaKm);

  const porcentaje =
    distanciaObjetivo > 0
      ? Math.min((distanciaRecorrida / distanciaObjetivo) * 100, 100)
      : 0;

  const distanciaRestante = Math.max(
    distanciaObjetivo - distanciaRecorrida,
    0
  );

  const retoCompletado = distanciaRecorrida >= distanciaObjetivo;

  // Iniciar seguimiento GPS
  const iniciarGPS = () => {
    setMensaje("");

    if (!("geolocation" in navigator)) {
      setMensaje("Este navegador no permite obtener la ubicación GPS.");
      return;
    }

    if (siguiendoGPSRef.current) {
      return;
    }

    if (
      new Date(`${obtenerFechaLocal()}T00:00:00`) < new Date(`${fechaInicio}T00:00:00`) ||
      new Date(`${obtenerFechaLocal()}T00:00:00`) > new Date(`${fechaFin}T00:00:00`)
    ) {
      setMensaje("Este reto no se encuentra dentro de sus fechas de realización.");
      return;
    }

    if (retoCompletado) {
      setMensaje("Ya alcanzaste la distancia objetivo de este reto.");
      return;
    }

    distanciaGPSRef.current = 0;
    ultimaPosicionRef.current = null;

    setDistanciaGPS(0);
    setMensaje("Esperando señal GPS...");

    siguiendoGPSRef.current = true;
    setSiguiendoGPS(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (posicion) => {
        if (!siguiendoGPSRef.current) {
          return;
        }

        // Ignorar posiciones con demasiada imprecisión.
        if (posicion.coords.accuracy > 35) {
          setMensaje("Señal GPS débil. Buscando una ubicación más precisa...");
          return;
        }

        const anterior = ultimaPosicionRef.current;

        if (anterior) {
          const distanciaSegmento = calcularDistancia(
            anterior.coords.latitude,
            anterior.coords.longitude,
            posicion.coords.latitude,
            posicion.coords.longitude
          );

          const tiempoHoras =
            (posicion.timestamp - anterior.timestamp) / 3600000;

          const velocidad =
            tiempoHoras > 0 ? distanciaSegmento / tiempoHoras : 0;

          // Evitar saltos GPS y desplazamientos físicamente improbables.
          if (distanciaSegmento > 0 && velocidad <= 25) {
            distanciaGPSRef.current += distanciaSegmento;

            setDistanciaGPS(
              distanciaGPSRef.current
            );
          }
        }

        ultimaPosicionRef.current = posicion;
        setMensaje("GPS activo. Registrando recorrido...");
      },
      (errorGPS) => {
        siguiendoGPSRef.current = false;
        setSiguiendoGPS(false);

        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }

        if (errorGPS.code === errorGPS.PERMISSION_DENIED) {
          setMensaje("Debes permitir el acceso a tu ubicación para usar el GPS.");
        } else if (errorGPS.code === errorGPS.TIMEOUT) {
          setMensaje("No se pudo obtener la ubicación a tiempo. Intenta nuevamente.");
        } else {
          setMensaje("No fue posible obtener tu ubicación GPS.");
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000,
      }
    );
  };

  // Detener GPS, guardar distancia y actualizar progreso.
  const finalizarGPS = async () => {
    if (guardandoRef.current) {
      return;
    }

    siguiendoGPSRef.current = false;
    setSiguiendoGPS(false);

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/app/login");
      return;
    }

    const distanciaFinal = Number(
      distanciaGPSRef.current.toFixed(2)
    );

    if (distanciaFinal < 0.01) {
      setMensaje("No se registró suficiente distancia GPS para guardar el recorrido.");
      return;
    }

    guardandoRef.current = true;
    setActualizando(true);
    setMensaje("Guardando recorrido GPS...");

    try {
      const respuestaGPS = await fetch(
        `${API_BASE_URL}/api/actividades/gps`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fecha: obtenerFechaLocal(),
            distanciaKm: distanciaFinal,
          }),
        }
      );

      const datosGPS = await respuestaGPS.json().catch(() => ({}));

      if (respuestaGPS.status === 401) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
        navigate("/app/login");
        return;
      }

      if (!respuestaGPS.ok) {
        throw new Error(
          datosGPS.mensaje || "No fue posible guardar el recorrido GPS."
        );
      }

      setDistanciaGPS(0);
      distanciaGPSRef.current = 0;
      ultimaPosicionRef.current = null;

      await cargarActividades(token);

      const respuestaProgreso = await fetch(
        `${API_BASE_URL}/api/participaciones/progreso`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            idReto: reto.idReto,
          }),
        }
      );

      const datosProgreso = await respuestaProgreso.json().catch(() => ({}));

      if (respuestaProgreso.status === 401) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
        navigate("/app/login");
        return;
      }

      if (!respuestaProgreso.ok) {
        throw new Error(
          datosProgreso.mensaje ||
          "El recorrido se guardó, pero no se pudo actualizar el reto."
        );
      }

      const participacion = datosProgreso.participacion;

      if (
        participacion?.estado === "completado" ||
        (
          Number(participacion?.distanciaRecorridaKm) >=
          Number(participacion?.distanciaRequeridaKm)
        )
      ) {
        navigate(`/app/reto/${reto.idReto}/completado`, {
          state: {
            participacion,
            cupon: datosProgreso.cupon,
          },
        });

        return;
      }

      setMensaje(
        `Recorrido de ${formatearDistancia(distanciaFinal)} guardado correctamente.`
      );

    } catch (err) {
      setMensaje(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al guardar el recorrido."
      );

    } finally {
      guardandoRef.current = false;
      setActualizando(false);
    }
  };

  // Actualizar el progreso sin iniciar una sesión GPS.
  const actualizarProgreso = async () => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/app/login");
      return;
    }

    try {
      setActualizando(true);
      setMensaje("");

      const respuesta = await fetch(
        `${API_BASE_URL}/api/participaciones/progreso`,
        {
          method: "PUT",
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

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje ||
          datos.error ||
          "No fue posible actualizar el progreso."
        );
      }

      if (datos.participacion?.estado === "completado") {
        navigate(`/app/reto/${reto.idReto}/completado`, {
          state: {
            participacion: datos.participacion,
            cupon: datos.cupon,
          },
        });
        return;
      }

      setMensaje("Tu progreso se actualizó correctamente.");

    } catch (err) {
      setMensaje(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al actualizar el progreso."
      );

    } finally {
      setActualizando(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-gray-50">

      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-5 pt-4 pb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400"
          disabled={siguiendoGPS || actualizando}
        >
          <ChevronLeft size={22} />
        </button>

        <div className="min-w-0">
          <h1
            className="font-bold text-gray-900 text-base"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Reto en progreso
          </h1>

          <p className="text-xs text-gray-500 truncate">
            {reto.nombreComercio} · {formatearDistancia(distanciaObjetivo)}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-1.5 bg-proxmi-50 text-proxmi text-xs font-semibold px-2.5 py-1 rounded-full shrink-0">
          <Zap size={11} className="fill-proxmi" />
          {retoCompletado ? "Completado" : siguiendoGPS ? "GPS activo" : "Activo"}
        </div>
      </div>

      {/* GPS */}
      <div
        className="relative mx-4 mt-4 rounded-2xl overflow-hidden bg-proxmi-50 flex flex-col items-center justify-center text-center px-6"
        style={{ height: 180 }}
      >
        <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center mb-3">
          <Navigation
            size={30}
            className={`text-proxmi ${siguiendoGPS ? "animate-pulse" : ""}`}
          />
        </div>

        <p className="font-semibold text-gray-800 text-sm">
          {siguiendoGPS ? "Seguimiento GPS activo" : "Seguimiento de recorrido"}
        </p>

        <p className="text-xs text-gray-500 mt-1">
          {siguiendoGPS
            ? "Mantén esta pantalla abierta mientras caminas."
            : "Utiliza tu ubicación para registrar la distancia recorrida."}
        </p>

        <p className="text-proxmi font-bold text-lg mt-2">
          {formatearDistancia(distanciaGPS)}
        </p>
      </div>

      {/* Progress card */}
      <div className="mx-4 mt-4 bg-white rounded-2xl shadow-sm p-5">

        <div className="flex items-center justify-between mb-4">
          <div>
            <p
              className="text-4xl font-bold text-gray-900"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {formatearDistancia(distanciaRestante)}
            </p>

            <p className="text-sm text-gray-500">restantes</p>
          </div>

          <div className="text-right">
            <div
              className="text-3xl font-bold text-proxmi"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {Math.round(porcentaje)}%
            </div>

            <p className="text-sm text-gray-500">completado</p>
          </div>
        </div>

        <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-proxmi-500 to-proxmi rounded-full transition-all"
            style={{ width: `${porcentaje}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "Pasos",
              value: pasosRegistrados.toLocaleString("es-CO"),
            },
            {
              label: "Recorrido",
              value: formatearDistancia(distanciaRecorrida),
            },
            {
              label: "Registros",
              value: String(actividadesDelReto.length),
            },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="text-center bg-gray-50 rounded-xl p-2.5"
            >
              <p className="text-sm font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Challenge information */}
      <div className="mx-4 mt-3 bg-proxmi-50 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-proxmi text-white rounded-xl flex items-center justify-center">
          <Footprints size={21} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm">
            {reto.nombreComercio}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            Objetivo: {formatearDistancia(distanciaObjetivo)}
          </p>
        </div>

        <div className="bg-proxmi text-white text-xs font-bold px-2.5 py-1 rounded-lg">
          {retoCompletado ? "¡Meta!" : "En curso"}
        </div>
      </div>

      {/* GPS information */}
      <div className="mx-4 mt-3 bg-white rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Navigation size={17} className="text-proxmi" />

          <p className="font-semibold text-gray-900 text-sm">
            Seguimiento de actividad
          </p>
        </div>

        <p className="text-xs text-gray-500 leading-relaxed">
          El GPS calcula la distancia recorrida utilizando tu ubicación.
          Para obtener mejores resultados, activa la ubicación de alta precisión
          y mantén esta pantalla abierta durante el recorrido.
        </p>
      </div>

      {/* Actions */}
      <div className="mt-auto px-4 pb-6 pt-4">

        {mensaje && (
          <p
            className={`text-sm text-center mb-3 ${
              mensaje.includes("correctamente") ||
              mensaje.includes("activo")
                ? "text-green-600"
                : "text-gray-600"
            }`}
          >
            {mensaje}
          </p>
        )}

        {!siguiendoGPS ? (
          <button
            onClick={iniciarGPS}
            disabled={actualizando || retoCompletado}
            className="w-full bg-proxmi text-white font-bold py-3.5 rounded-2xl text-base flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            <Navigation size={18} />
            {retoCompletado ? "Reto completado" : "Iniciar GPS"}
          </button>
        ) : (
          <button
            onClick={finalizarGPS}
            disabled={actualizando}
            className="w-full bg-red-500 text-white font-bold py-3.5 rounded-2xl text-base flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            <Square size={17} />
            Finalizar y guardar recorrido
          </button>
        )}

        <button
          onClick={actualizarProgreso}
          disabled={actualizando || siguiendoGPS}
          className="w-full bg-white border border-gray-200 text-gray-700 font-semibold py-3 rounded-2xl text-sm flex items-center justify-center gap-2 mt-3 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {actualizando ? "Actualizando..." : "Actualizar progreso"}
        </button>

        <button
          onClick={() => navigate("/app/retos")}
          disabled={siguiendoGPS || actualizando}
          className="w-full text-center text-sm text-gray-400 mt-3 disabled:opacity-50"
        >
          Volver a los retos
        </button>
      </div>
    </div>
  );
}
