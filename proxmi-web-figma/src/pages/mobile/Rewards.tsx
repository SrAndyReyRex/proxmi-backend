
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  Gift,
  Ticket,
  Clock,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RefreshCw,
} from "lucide-react";
import { API_BASE_URL } from "../../config/api";

type Cupon = {
  idCupon: number;
  codigo: string;
  fechaEmision: string;
  fechaVencimiento: string;
  estado: "disponible" | "utilizado" | "vencido";
  nombreRecompensa: string;
  tipoRecompensa: string;
  valorDescuento: number | string | null;
  nombreReto: string;
  nombreComercio: string;
};

type Filtro = "todas" | "disponible" | "utilizado" | "vencido";

function formatearFecha(fecha: string) {
  if (!fecha) return "Sin fecha";

  const fechaLocal = new Date(fecha);

  if (Number.isNaN(fechaLocal.getTime())) return "Sin fecha";

  return fechaLocal.toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function obtenerBeneficio(cupon: Cupon) {
  if (cupon.tipoRecompensa === "descuento") {
    return `${Number(cupon.valorDescuento)}% de descuento`;
  }

  if (cupon.tipoRecompensa === "producto_gratis") {
    return "Producto gratis";
  }

  return cupon.nombreRecompensa;
}

export default function Rewards() {
  const navigate = useNavigate();

  const [cupones, setCupones] = useState<Cupon[]>([]);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [codigoCopiado, setCodigoCopiado] = useState<number | null>(null);

  const obtenerCupones = useCallback(async (esActualizacion = false) => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/app/login");
      return;
    }

    try {
      if (esActualizacion) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError("");
      setMensaje("");

      const respuesta = await fetch(`${API_BASE_URL}/api/cupones`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
        navigate("/app/login");
        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudieron consultar tus recompensas."
        );
      }

      setCupones(Array.isArray(datos.cupones) ? datos.cupones : []);

      if (esActualizacion) {
        setMensaje("Tus recompensas se actualizaron correctamente.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al consultar tus recompensas."
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, [navigate]);

  useEffect(() => {
    obtenerCupones();

    const actualizarAlVolver = () => {
      if (document.visibilityState === "visible") {
        obtenerCupones(true);
      }
    };

    document.addEventListener("visibilitychange", actualizarAlVolver);

    return () => {
      document.removeEventListener("visibilitychange", actualizarAlVolver);
    };
  }, [obtenerCupones]);

  const copiarCodigo = async (cupon: Cupon) => {
    try {
      await navigator.clipboard.writeText(cupon.codigo);
      setCodigoCopiado(cupon.idCupon);

      window.setTimeout(() => {
        setCodigoCopiado((actual) =>
          actual === cupon.idCupon ? null : actual
        );
      }, 2000);
    } catch {
      setError("No se pudo copiar el código. Puedes seleccionarlo manualmente.");
    }
  };

  const cuponesFiltrados = cupones.filter((cupon) => {
    return filtro === "todas" || cupon.estado === filtro;
  });

  const disponibles = cupones.filter(
    (cupon) => cupon.estado === "disponible"
  ).length;

  const utilizados = cupones.filter(
    (cupon) => cupon.estado === "utilizado"
  ).length;

  const vencidos = cupones.filter(
    (cupon) => cupon.estado === "vencido"
  ).length;

  const filtros: { id: Filtro; label: string }[] = [
    { id: "todas", label: "Todas" },
    { id: "disponible", label: "Activas" },
    { id: "utilizado", label: "Utilizadas" },
    { id: "vencido", label: "Vencidas" },
  ];

  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      {/* Encabezado */}
      <div className="px-5 pt-5 pb-4 bg-white border-b border-gray-100">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1
              className="text-2xl font-bold text-gray-900"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Mis recompensas
            </h1>

            <p className="text-sm text-gray-500 mt-0.5">
              <span className="text-proxmi font-semibold">
                {disponibles} activas
              </span>
              {" · "}
              {utilizados} utilizadas
              {" · "}
              {vencidos} vencidas
            </p>
          </div>

          <button
            type="button"
            onClick={() => obtenerCupones(true)}
            disabled={actualizando || cargando}
            title="Actualizar recompensas"
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-semibold disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={actualizando ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">Actualizar</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="px-4 py-3 flex gap-2 bg-white border-b border-gray-100 overflow-x-auto">
        {filtros.map((item) => (
          <button
            key={item.id}
            onClick={() => setFiltro(item.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              filtro === item.id
                ? "bg-proxmi text-white"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex-1 px-4 py-4 space-y-3">
        {mensaje && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl p-3">
            {mensaje}
          </div>
        )}

        {cargando ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
            <RefreshCw
              size={20}
              className="animate-spin mx-auto text-proxmi mb-2"
            />
            <p className="text-sm text-gray-500">
              Cargando tus recompensas...
            </p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
            <p className="text-sm text-red-500">{error}</p>

            <button
              onClick={() => obtenerCupones()}
              disabled={actualizando}
              className="mt-3 text-sm font-semibold text-proxmi"
            >
              Intentar nuevamente
            </button>
          </div>
        ) : cuponesFiltrados.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
            <div className="w-12 h-12 mx-auto bg-proxmi-50 rounded-xl flex items-center justify-center mb-3">
              <Gift size={22} className="text-proxmi" />
            </div>

            <p className="font-semibold text-gray-900">
              {filtro === "todas"
                ? "Todavía no tienes recompensas"
                : "No hay cupones en esta categoría"}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              Completa retos para obtener recompensas de los comercios.
            </p>
          </div>
        ) : (
          cuponesFiltrados.map((cupon) => {
            const disponible = cupon.estado === "disponible";
            const utilizado = cupon.estado === "utilizado";
            const copiado = codigoCopiado === cupon.idCupon;

            return (
              <div
                key={cupon.idCupon}
                className={`bg-white rounded-2xl shadow-sm overflow-hidden ${
                  !disponible ? "opacity-70" : ""
                }`}
              >
                <div
                  className={`h-1.5 ${
                    disponible
                      ? "bg-gradient-to-r from-emerald-400 to-green-500"
                      : utilizado
                        ? "bg-gray-400"
                        : "bg-orange-400"
                  }`}
                />

                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        disponible
                          ? "bg-proxmi-50 text-proxmi"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      <Ticket size={21} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 text-sm">
                        {obtenerBeneficio(cupon)}
                      </p>

                      <p className="text-xs text-gray-500 mt-0.5">
                        {cupon.nombreComercio}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        {cupon.nombreRecompensa}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap ${
                        disponible
                          ? "bg-proxmi-100 text-proxmi"
                          : utilizado
                            ? "bg-gray-100 text-gray-500"
                            : "bg-orange-50 text-orange-600"
                      }`}
                    >
                      {disponible
                        ? "Disponible"
                        : utilizado
                          ? "Utilizado"
                          : "Vencido"}
                    </span>
                  </div>

                  <div className="mt-4 bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1">
                      Código de tu cupón
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-gray-900 text-sm tracking-wider break-all min-w-0">
                        {cupon.codigo}
                      </p>

                      <button
                        type="button"
                        onClick={() => copiarCodigo(cupon)}
                        className="flex items-center gap-1.5 shrink-0 px-3 py-2 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-100"
                      >
                        {copiado ? (
                          <>
                            <Check size={14} className="text-green-600" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-3">
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={13} />
                      Vence: {formatearFecha(cupon.fechaVencimiento)}
                    </div>

                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      {disponible ? (
                        <Ticket size={13} />
                      ) : utilizado ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <XCircle size={13} />
                      )}

                      {disponible
                        ? "Listo para canjear"
                        : utilizado
                          ? "Canjeado"
                          : "Fuera de vigencia"}
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    Obtenido por completar: {cupon.nombreReto}
                  </p>

                  {disponible && (
                    <div className="mt-3 bg-proxmi-50 rounded-xl p-3">
                      <p className="text-xs text-proxmi font-medium">
                        Presenta este código en {cupon.nombreComercio} para
                        solicitar tu recompensa.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
