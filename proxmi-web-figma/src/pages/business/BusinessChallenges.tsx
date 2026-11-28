
import { useEffect, useState } from "react";
import {
  Plus,
  Users,
  MapPin,
  TrendingUp,
  X,
  CalendarDays,
  Save,
  Gift,
  Ticket,
  RefreshCw,
} from "lucide-react";
import { API_BASE_URL } from "../../config/api";
import CouponRedemption from "./CouponRedemption";
type CategoriaDistancia =
  | "Pan comido"
  | "Reto"
  | "Lejos de casa";

type TipoRecompensa =
  | "descuento"
  | "producto_gratis"
  | "beneficio";

interface Recompensa {
  idRecompensa: number | null;
  nombreRecompensa: string | null;
  tipoRecompensa: TipoRecompensa | null;
  valorDescuento: number | string | null;
  vigenciaDias: number | null;
  estadoRecompensa: boolean | number | null;
}

interface Reto extends Recompensa {
  idReto: number;
  idTienda?: number;
  titulo: string;
  descripcion: string;
  distanciaKm: number;
  categoriaDistancia: CategoriaDistancia;
  fechaInicio: string;
  fechaFin: string;
  estado: boolean | number;
}

interface FormularioReto {
  titulo: string;
  descripcion: string;
  distanciaKm: string;
  categoriaDistancia: CategoriaDistancia;
  fechaInicio: string;
  fechaFin: string;
}

interface FormularioRecompensa {
  nombre: string;
  tipo: TipoRecompensa;
  valorDescuento: string;
  vigenciaDias: string;
}

const formularioInicial: FormularioReto = {
  titulo: "",
  descripcion: "",
  distanciaKm: "",
  categoriaDistancia: "Pan comido",
  fechaInicio: "",
  fechaFin: "",
};

const recompensaInicial: FormularioRecompensa = {
  nombre: "",
  tipo: "descuento",
  valorDescuento: "",
  vigenciaDias: "30",
};

export default function BusinessChallenges() {
  const [retos, setRetos] = useState<Reto[]>([]);
  const [cargando, setCargando] = useState(true);

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [formulario, setFormulario] =
    useState<FormularioReto>(formularioInicial);

  const [retoRecompensa, setRetoRecompensa] =
    useState<Reto | null>(null);

  const [formularioRecompensa, setFormularioRecompensa] =
    useState<FormularioRecompensa>(recompensaInicial);

  const [guardandoRecompensa, setGuardandoRecompensa] =
    useState(false);

  const [emitiendoCupones, setEmitiendoCupones] =
    useState<number | null>(null);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const token = sessionStorage.getItem("token");

  const cargarRetos = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await fetch(
        `${API_BASE_URL}/api/retos/mis-retos`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudieron cargar los retos."
        );
      }

      setRetos(Array.isArray(datos.retos) ? datos.retos : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al cargar los retos."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarRetos();
  }, []);

  const actualizarCampo = (
    campo: keyof FormularioReto,
    valor: string
  ) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  };

  const actualizarCampoRecompensa = (
    campo: keyof FormularioRecompensa,
    valor: string
  ) => {
    setFormularioRecompensa((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  };

  // Crear un reto
  const crearReto = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setMensaje("");

    const distancia = Number(formulario.distanciaKm);

    if (!formulario.titulo.trim()) {
      setError("Escribe el título del reto.");
      return;
    }

    if (
      !Number.isFinite(distancia) ||
      distancia <= 0 ||
      distancia > 9999.99
    ) {
      setError("La distancia debe ser mayor que cero y no superar 9999.99 km.");
      return;
    }

    if (!formulario.fechaInicio || !formulario.fechaFin) {
      setError("Selecciona las fechas de inicio y finalización.");
      return;
    }

    if (
      new Date(formulario.fechaFin) <=
      new Date(formulario.fechaInicio)
    ) {
      setError(
        "La fecha de finalización debe ser posterior a la de inicio."
      );
      return;
    }

    try {
      setGuardando(true);

      const cuerpo = {
        titulo: formulario.titulo.trim(),
        descripcion: formulario.descripcion.trim(),
        distanciaKm: distancia,
        categoriaDistancia: formulario.categoriaDistancia,
        fechaInicio:
          formulario.fechaInicio.replace("T", " ") + ":00",
        fechaFin:
          formulario.fechaFin.replace("T", " ") + ":00",
      };

      const respuesta = await fetch(
        `${API_BASE_URL}/api/retos`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(cuerpo),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo crear el reto."
        );
      }

      setFormulario(formularioInicial);
      setMostrarFormulario(false);
      setMensaje("El reto se creó correctamente.");

      await cargarRetos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al crear el reto."
      );
    } finally {
      setGuardando(false);
    }
  };

  // Abrir formulario de recompensa
  const abrirFormularioRecompensa = (reto: Reto) => {
    setRetoRecompensa(reto);
    setFormularioRecompensa(recompensaInicial);
    setError("");
    setMensaje("");
  };

  // Crear recompensa y emitir cupones para participantes elegibles
  const crearRecompensa = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!retoRecompensa) return;

    setError("");
    setMensaje("");

    const vigencia = Number(
      formularioRecompensa.vigenciaDias
    );

    const descuento = Number(
      formularioRecompensa.valorDescuento
    );

    if (!formularioRecompensa.nombre.trim()) {
      setError("Escribe el nombre de la recompensa.");
      return;
    }

    if (
      !Number.isInteger(vigencia) ||
      vigencia <= 0
    ) {
      setError("La vigencia debe ser un número entero mayor que cero.");
      return;
    }

    if (formularioRecompensa.tipo === "descuento") {
      if (
        formularioRecompensa.valorDescuento.trim() === "" ||
        !Number.isFinite(descuento) ||
        descuento < 0 ||
        descuento > 100
      ) {
        setError("El descuento debe estar entre 0 y 100.");
        return;
      }
    }

    try {
      setGuardandoRecompensa(true);

      const cuerpo = {
        idReto: Number(retoRecompensa.idReto),
        nombre: formularioRecompensa.nombre.trim(),
        tipo: formularioRecompensa.tipo,
        valorDescuento:
          formularioRecompensa.tipo === "descuento"
            ? descuento
            : null,
        vigenciaDias: vigencia,
      };

      const respuesta = await fetch(
        `${API_BASE_URL}/api/recompensas`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(cuerpo),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo crear la recompensa."
        );
      }

      const cantidad = Number(datos.cuponesEmitidos || 0);

      setRetoRecompensa(null);
      setFormularioRecompensa(recompensaInicial);

      setMensaje(
        `Recompensa creada correctamente. Se emitieron ${cantidad} cupón(es) para compradores que ya habían completado el reto.`
      );

      await cargarRetos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al crear la recompensa."
      );
    } finally {
      setGuardandoRecompensa(false);
    }
  };

  // Emitir cupones para compradores que todavía no tienen uno
  const emitirCuponesPendientes = async (reto: Reto) => {
    if (!reto.idRecompensa) return;

    const confirmar = window.confirm(
      `¿Deseas emitir los cupones pendientes de la recompensa "${reto.nombreRecompensa}"?`
    );

    if (!confirmar) return;

    setError("");
    setMensaje("");

    try {
      setEmitiendoCupones(reto.idRecompensa);

      const respuesta = await fetch(
        `${API_BASE_URL}/api/recompensas/${reto.idRecompensa}/emitir-pendientes`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudieron emitir los cupones."
        );
      }

      const cantidad = Number(datos.cuponesEmitidos || 0);

      setMensaje(
        `${datos.mensaje || "Proceso completado."} Cupones emitidos: ${cantidad}.`
      );

      await cargarRetos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al emitir los cupones."
      );
    } finally {
      setEmitiendoCupones(null);
    }
  };

  const esActivo = (reto: Reto) =>
    reto.estado === true || Number(reto.estado) === 1;

  const esRecompensaActiva = (reto: Reto) =>
    reto.estadoRecompensa === true ||
    Number(reto.estadoRecompensa) === 1;

  const retosActivos = retos.filter(esActivo);
  const retosInactivos = retos.filter(
    (reto) => !esActivo(reto)
  );

  const formatoFecha = (fecha: string) => {
    if (!fecha) return "No disponible";

    const fechaLimpia = fecha.replace(" ", "T");
    const valor = new Date(fechaLimpia);

    if (Number.isNaN(valor.getTime())) {
      return fecha.substring(0, 10);
    }

    return valor.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatoDistancia = (distancia: number) =>
    `${Number(distancia).toLocaleString("es-CO")} km`;

  const formatoTipoRecompensa = (
    tipo: TipoRecompensa | null
  ) => {
    switch (tipo) {
      case "descuento":
        return "Descuento";
      case "producto_gratis":
        return "Producto gratis";
      case "beneficio":
        return "Beneficio";
      default:
        return "No especificado";
    }
  };

  return (
    <div className="p-6 space-y-5">
      {/* Encabezado */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Retos y promociones
          </h1>
          <p className="text-sm text-gray-500">
            Gestiona tus retos para atraer clientes a tu comercio
          </p>
        </div>

        <button
          onClick={() => {
            setMostrarFormulario(!mostrarFormulario);
            setError("");
            setMensaje("");
          }}
          className="flex items-center gap-2 bg-proxmi text-white font-semibold px-4 py-2.5 rounded-xl text-sm shadow-sm hover:opacity-90"
        >
          {mostrarFormulario ? (
            <X size={16} />
          ) : (
            <Plus size={16} />
          )}
          {mostrarFormulario
            ? "Cerrar formulario"
            : "Crear nuevo reto"}
        </button>
      </div>

      {/* Mensajes */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl p-3">
          {mensaje}
        </div>
      )}


      {/* Formulario de reto */}
      {mostrarFormulario && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2
            className="text-lg font-bold text-gray-900 mb-5"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Crear nuevo reto
          </h2>

          <form onSubmit={crearReto} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del reto
              </label>
              <input
                type="text"
                value={formulario.titulo}
                onChange={(e) =>
                  actualizarCampo("titulo", e.target.value)
                }
                placeholder="Ej. Visita nuestra tienda"
                maxLength={150}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                value={formulario.descripcion}
                onChange={(e) =>
                  actualizarCampo("descripcion", e.target.value)
                }
                placeholder="Describe qué debe hacer el cliente para completar el reto"
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Distancia (km)
                </label>
                <input
                  type="number"
                  min="0.1"
                  max="9999.99"
                  step="0.1"
                  value={formulario.distanciaKm}
                  onChange={(e) =>
                    actualizarCampo("distanciaKm", e.target.value)
                  }
                  placeholder="Ej. 1.5"
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoría de distancia
                </label>
                <select
                  value={formulario.categoriaDistancia}
                  onChange={(e) =>
                    actualizarCampo(
                      "categoriaDistancia",
                      e.target.value as CategoriaDistancia
                    )
                  }
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi bg-white"
                >
                  <option value="Pan comido">Pan comido</option>
                  <option value="Reto">Reto</option>
                  <option value="Lejos de casa">Lejos de casa</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <CalendarDays size={14} className="inline mr-1" />
                  Fecha de inicio
                </label>
                <input
                  type="datetime-local"
                  value={formulario.fechaInicio}
                  onChange={(e) =>
                    actualizarCampo("fechaInicio", e.target.value)
                  }
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <CalendarDays size={14} className="inline mr-1" />
                  Fecha de finalización
                </label>
                <input
                  type="datetime-local"
                  value={formulario.fechaFin}
                  onChange={(e) =>
                    actualizarCampo("fechaFin", e.target.value)
                  }
                  min={formulario.fechaInicio || undefined}
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMostrarFormulario(false);
                  setFormulario(formularioInicial);
                  setError("");
                }}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={guardando}
                className="flex items-center gap-2 bg-proxmi text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <Save size={16} />
                {guardando ? "Guardando..." : "Crear reto"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="w-9 h-9 bg-proxmi-50 rounded-xl flex items-center justify-center mb-3">
            <TrendingUp size={16} className="text-proxmi" />
          </div>
          <p
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            {retosActivos.length}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Retos activos
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
            <Users size={16} className="text-blue-500" />
          </div>
          <p
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            {retos.length}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Retos registrados
          </p>
        </div>
      </div>

       {/* Canje de cupones */}
        <CouponRedemption />

      {/* Listado de retos */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2
            className="font-bold text-gray-900 text-lg"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Tus retos
          </h2>
          <span className="text-xs text-gray-500">
            {retos.length} en total
          </span>
        </div>

        {cargando ? (
          <div className="bg-white rounded-2xl p-10 text-center text-sm text-gray-500 border border-gray-100">
            Cargando retos...
          </div>
        ) : retos.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
            <div className="w-12 h-12 bg-proxmi-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <TrendingUp size={22} className="text-proxmi" />
            </div>
            <p className="font-semibold text-gray-800">
              Todavía no tienes retos
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Crea tu primer reto para comenzar a atraer clientes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {[...retosActivos, ...retosInactivos].map((reto) => {
              const activo = esActivo(reto);
              const tieneRecompensa = reto.idRecompensa !== null;
              const recompensaActiva =
                tieneRecompensa && esRecompensaActiva(reto);

              return (
                <div
                  key={reto.idReto}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                >
                  <div
                    className={`h-1.5 ${
                      activo ? "bg-proxmi" : "bg-gray-300"
                    }`}
                  />

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <p
                          className="font-bold text-gray-900 text-base"
                          style={{ fontFamily: "'Outfit', sans-serif" }}
                        >
                          {reto.titulo}
                        </p>

                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <MapPin size={12} className="text-proxmi" />
                            {formatoDistancia(reto.distanciaKm)}
                          </div>

                          <span className="text-xs font-semibold text-reward bg-reward-100 px-2 py-0.5 rounded-full">
                            {reto.categoriaDistancia}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          activo
                            ? "bg-proxmi-100 text-proxmi"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {activo ? "Activo" : "Inactivo"}
                      </span>
                    </div>

                    {reto.descripcion && (
                      <p className="text-sm text-gray-500 mb-4">
                        {reto.descripcion}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-3">
                      <div className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        Inicio: {formatoFecha(reto.fechaInicio)}
                      </div>

                      <div className="flex items-center gap-1">
                        Finaliza: {formatoFecha(reto.fechaFin)}
                      </div>
                    </div>

                    {/* Sección de recompensa */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-3">
                        <Gift size={17} className="text-proxmi" />
                        <h3 className="font-semibold text-sm text-gray-800">
                          Recompensa del reto
                        </h3>
                      </div>

                      {!tieneRecompensa ? (
                        <div className="bg-gray-50 rounded-xl p-4">
                          <p className="text-sm text-gray-500 mb-3">
                            Este reto todavía no tiene una recompensa asignada.
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              abrirFormularioRecompensa(reto)
                            }
                            className="flex items-center justify-center gap-2 bg-proxmi text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90"
                          >
                            <Plus size={15} />
                            Crear recompensa
                          </button>
                        </div>
                      ) : (
                        <div className="bg-proxmi-50 rounded-xl p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">
                                {reto.nombreRecompensa}
                              </p>

                              <p className="text-xs text-gray-600 mt-1">
                                {formatoTipoRecompensa(
                                  reto.tipoRecompensa
                                )}
                                {reto.tipoRecompensa === "descuento" &&
                                  ` · ${Number(
                                    reto.valorDescuento
                                  ).toLocaleString("es-CO")}%`}
                              </p>

                              <p className="text-xs text-gray-500 mt-1">
                                Vigencia: {reto.vigenciaDias} días
                              </p>
                            </div>

                            <span
                              className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                recompensaActiva
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-200 text-gray-600"
                              }`}
                            >
                              {recompensaActiva
                                ? "Activa"
                                : "Inactiva"}
                            </span>
                          </div>

                          {recompensaActiva && (
                            <button
                              type="button"
                              onClick={() =>
                                emitirCuponesPendientes(reto)
                              }
                              disabled={
                                emitiendoCupones ===
                                reto.idRecompensa
                              }
                              className="mt-4 flex items-center justify-center gap-2 w-full bg-white border border-proxmi text-proxmi px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-proxmi-50 disabled:opacity-50"
                            >
                              {emitiendoCupones ===
                              reto.idRecompensa ? (
                                <RefreshCw
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <Ticket size={15} />
                              )}

                              {emitiendoCupones ===
                              reto.idRecompensa
                                ? "Emitiendo cupones..."
                                : "Emitir cupones pendientes"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-400">
                      <Users size={13} />
                      Datos de participantes y conversiones no disponibles
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal para crear recompensa */}
      {retoRecompensa && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2
                  className="font-bold text-gray-900 text-lg"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  Crear recompensa
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Reto: {retoRecompensa.titulo}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRetoRecompensa(null)}
                disabled={guardandoRecompensa}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={crearRecompensa}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre de la recompensa
                </label>
                <input
                  type="text"
                  value={formularioRecompensa.nombre}
                  onChange={(e) =>
                    actualizarCampoRecompensa(
                      "nombre",
                      e.target.value
                    )
                  }
                  placeholder="Ej. Descuento especial del 10%"
                  maxLength={150}
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de recompensa
                </label>
                <select
                  value={formularioRecompensa.tipo}
                  onChange={(e) =>
                    actualizarCampoRecompensa(
                      "tipo",
                      e.target.value
                    )
                  }
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi bg-white"
                >
                  <option value="descuento">Descuento</option>
                  <option value="producto_gratis">
                    Producto gratis
                  </option>
                  <option value="beneficio">Beneficio</option>
                </select>
              </div>

              {formularioRecompensa.tipo === "descuento" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Porcentaje de descuento
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={formularioRecompensa.valorDescuento}
                      onChange={(e) =>
                        actualizarCampoRecompensa(
                          "valorDescuento",
                          e.target.value
                        )
                      }
                      placeholder="Ej. 10"
                      required
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm outline-none focus:border-proxmi"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                      %
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vigencia del cupón (días)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={formularioRecompensa.vigenciaDias}
                  onChange={(e) =>
                    actualizarCampoRecompensa(
                      "vigenciaDias",
                      e.target.value
                    )
                  }
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Tiempo durante el cual el comprador podrá utilizar el cupón.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                <p className="text-xs text-blue-800">
                  Al crear la recompensa, el sistema emitirá automáticamente
                  cupones para los compradores que ya hayan completado este
                  reto y todavía no tengan uno.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRetoRecompensa(null)}
                  disabled={guardandoRecompensa}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardandoRecompensa}
                  className="flex items-center gap-2 bg-proxmi text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  <Save size={16} />
                  {guardandoRecompensa
                    ? "Guardando..."
                    : "Guardar recompensa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
