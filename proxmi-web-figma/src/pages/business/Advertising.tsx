
import { useEffect, useState } from "react";
import {
  Plus,
  MapPin,
  Clock,
  DollarSign,
  CalendarDays,
  Megaphone,
  X,
  Play,
  Ban,
  RefreshCw,
} from "lucide-react";
import { API_BASE_URL } from "../../config/api";

interface Campana {
  idCampana: number;
  nombre: string;
  descripcion: string | null;
  radioKm: number;
  presupuesto: number;
  fechaInicio: string;
  fechaFin: string;
  estado: "borrador" | "activa" | "finalizada" | "cancelada";
}

interface FormularioCampana {
  nombre: string;
  descripcion: string;
  radioKm: string;
  presupuesto: string;
  fechaInicio: string;
  fechaFin: string;
}

const formularioInicial: FormularioCampana = {
  nombre: "",
  descripcion: "",
  radioKm: "1",
  presupuesto: "",
  fechaInicio: "",
  fechaFin: "",
};

const formatoCOP = (valor: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);

const formatoFecha = (fecha: string) => {
  if (!fecha) return "No disponible";

  const fechaLimpia = fecha.substring(0, 10);
  const [anio, mes, dia] = fechaLimpia.split("-");

  if (!anio || !mes || !dia) return fechaLimpia;

  return `${dia}/${mes}/${anio}`;
};

const calcularDuracion = (inicio: string, fin: string) => {
  const fechaInicio = new Date(`${inicio.substring(0, 10)}T00:00:00`);
  const fechaFin = new Date(`${fin.substring(0, 10)}T00:00:00`);

  const diferencia =
    Math.round(
      (fechaFin.getTime() - fechaInicio.getTime()) /
        (1000 * 60 * 60 * 24)
    ) + 1;

  return diferencia > 0 ? `${diferencia} días` : "Por definir";
};

const estadoTexto: Record<Campana["estado"], string> = {
  borrador: "Borrador",
  activa: "Activa",
  finalizada: "Finalizada",
  cancelada: "Cancelada",
};

export default function Advertising() {
  const [campanas, setCampanas] = useState<Campana[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formulario, setFormulario] =
    useState<FormularioCampana>(formularioInicial);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [accionId, setAccionId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const obtenerToken = () => sessionStorage.getItem("token");

  const cargarCampanas = async () => {
    setCargando(true);
    setError("");

    try {
      const token = obtenerToken();

      if (!token) {
        throw new Error("No hay una sesión de comercio activa.");
      }

      const respuesta = await fetch(`${API_BASE_URL}/api/campanas`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudieron cargar las campañas.");
      }

      setCampanas(Array.isArray(datos.campanas) ? datos.campanas : []);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al cargar las campañas."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCampanas();
  }, []);

  const actualizarCampo = (
    campo: keyof FormularioCampana,
    valor: string
  ) => {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  };

  const crearCampana = async () => {
    setError("");
    setMensaje("");

    const {
      nombre,
      descripcion,
      radioKm,
      presupuesto,
      fechaInicio,
      fechaFin,
    } = formulario;

    if (
      !nombre.trim() ||
      !radioKm ||
      !presupuesto ||
      !fechaInicio ||
      !fechaFin
    ) {
      setError("Completa todos los campos obligatorios.");
      return;
    }

    const radio = Number(radioKm);
    const dinero = Number(presupuesto);

    if (!Number.isFinite(radio) || radio <= 0) {
      setError("El radio de alcance debe ser mayor que cero.");
      return;
    }

    if (!Number.isFinite(dinero) || dinero <= 0) {
      setError("El presupuesto debe ser mayor que cero.");
      return;
    }

    if (new Date(`${fechaFin}T00:00:00`) <
        new Date(`${fechaInicio}T00:00:00`)) {
      setError("La fecha final no puede ser anterior a la fecha inicial.");
      return;
    }

    setGuardando(true);

    try {
      const token = obtenerToken();

      if (!token) {
        throw new Error("No hay una sesión de comercio activa.");
      }

      const respuesta = await fetch(`${API_BASE_URL}/api/campanas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          radioKm: radio,
          presupuesto: dinero,
          fechaInicio,
          fechaFin,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo crear la campaña.");
      }

      setFormulario(formularioInicial);
      setShowForm(false);
      setMensaje(datos.mensaje || "Campaña creada correctamente.");

      await cargarCampanas();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al crear la campaña."
      );
    } finally {
      setGuardando(false);
    }
  };

  const ejecutarAccion = async (
    idCampana: number,
    accion: "activar" | "Cancelar"
  ) => {
    setError("");
    setMensaje("");

    const confirmacion =
      accion === "activar"
        ? "¿Deseas activar esta campaña?"
        : "¿Deseas cancelar esta campaña?";

    if (!window.confirm(confirmacion)) return;

    setAccionId(idCampana);

    try {
      const token = obtenerToken();

      if (!token) {
        throw new Error("No hay una sesión de comercio activa.");
      }

      const respuesta = await fetch(
        `${API_BASE_URL}/api/campanas/${idCampana}/${accion}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo realizar la operación.");
      }

      setMensaje(datos.mensaje || "Campaña actualizada correctamente.");

      await cargarCampanas();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al actualizar la campaña."
      );
    } finally {
      setAccionId(null);
    }
  };

  const campanasActivas = campanas.filter(
    (campana) => campana.estado === "activa"
  );

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Publicidad hiperlocal
          </h1>
          <p className="text-sm text-gray-500">
            Llega a usuarios que caminan cerca de tu tienda
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setMensaje("");
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 bg-proxmi text-white font-semibold px-4 py-2.5 rounded-xl text-sm shadow-sm"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? "Cerrar" : "Crear campaña"}
        </button>
      </div>

      {/* Mensajes */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-3 text-sm">
          {mensaje}
        </div>
      )}

      {/* Cómo funciona */}
      <div className="bg-gradient-to-r from-proxmi-50 to-emerald-50 rounded-2xl p-5 border border-proxmi-100">
        <h2
          className="font-bold text-gray-900 mb-3"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          ¿Cómo funciona la publicidad hiperlocal?
        </h2>

        <div className="grid grid-cols-3 gap-4">
          {[
            {
              emoji: "📍",
              title: "Define el radio",
              desc: "Elige un área alrededor de tu comercio.",
            },
            {
              emoji: "👥",
              title: "Llega a caminantes",
              desc: "Tu anuncio se orienta a usuarios de tu zona.",
            },
            {
              emoji: "🎯",
              title: "Mide resultados",
              desc: "Gestiona tus campañas desde Proxmi.",
            },
          ].map(({ emoji, title, desc }) => (
            <div key={title} className="text-center">
              <span className="text-3xl">{emoji}</span>
              <p className="font-semibold text-gray-900 text-sm mt-2 mb-1">
                {title}
              </p>
              <p className="text-xs text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Formulario */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2
            className="font-bold text-gray-900 mb-4"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Nueva campaña hiperlocal
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                Nombre de la campaña *
              </label>
              <input
                value={formulario.nombre}
                onChange={(e) => actualizarCampo("nombre", e.target.value)}
                placeholder="Ej. Promoción de café"
                maxLength={120}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
              />
            </div>

            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                Descripción
              </label>
              <textarea
                value={formulario.descripcion}
                onChange={(e) =>
                  actualizarCampo("descripcion", e.target.value)
                }
                placeholder="Describe tu campaña publicitaria..."
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                Radio de alcance (km) *
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={formulario.radioKm}
                onChange={(e) => actualizarCampo("radioKm", e.target.value)}
                placeholder="1"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                Presupuesto (COP) *
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={formulario.presupuesto}
                onChange={(e) =>
                  actualizarCampo("presupuesto", e.target.value)
                }
                placeholder="50000"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                Fecha de inicio *
              </label>
              <input
                type="date"
                value={formulario.fechaInicio}
                onChange={(e) =>
                  actualizarCampo("fechaInicio", e.target.value)
                }
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-proxmi"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                Fecha de finalización *
              </label>
              <input
                type="date"
                min={formulario.fechaInicio || undefined}
                value={formulario.fechaFin}
                onChange={(e) =>
                  actualizarCampo("fechaFin", e.target.value)
                }
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-proxmi"
              />
            </div>
          </div>

          {/* Resumen */}
          <div className="mt-4 bg-proxmi-50 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-proxmi text-white rounded-xl flex items-center justify-center">
              <Megaphone size={18} />
            </div>

            <div>
              <p className="text-xs text-gray-500">Presupuesto de campaña</p>
              <p
                className="text-xl font-bold text-proxmi"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {formulario.presupuesto && Number(formulario.presupuesto) > 0
                  ? formatoCOP(Number(formulario.presupuesto))
                  : "$0"}
              </p>
            </div>

            <div className="ml-auto">
              <button
                onClick={crearCampana}
                disabled={guardando}
                className="text-sm bg-proxmi text-white px-4 py-2 rounded-xl font-semibold disabled:opacity-60"
              >
                {guardando ? "Guardando..." : "Guardar campaña"}
              </button>
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-3">
            La campaña se crea inicialmente como borrador. Después podrás
            activarla cuando cumpla las condiciones establecidas.
          </p>
        </div>
      )}

      {/* Campañas activas */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2
            className="font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Campañas activas
          </h2>

          <button
            onClick={cargarCampanas}
            disabled={cargando}
            className="text-sm text-proxmi flex items-center gap-1"
          >
            <RefreshCw size={14} />
            Actualizar
          </button>
        </div>

        {cargando ? (
          <div className="bg-white rounded-2xl p-8 text-center text-gray-500">
            Cargando campañas...
          </div>
        ) : campanasActivas.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <Megaphone size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="font-semibold text-gray-700">
              No tienes campañas activas
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Cuando actives una campaña, aparecerá aquí.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {campanasActivas.map((campana) => (
              <div
                key={campana.idCampana}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p
                      className="font-bold text-gray-900"
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                      {campana.nombre}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {campana.descripcion || "Sin descripción"}
                    </p>
                  </div>

                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-proxmi-100 text-proxmi">
                    Activa
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {[
                    {
                      icon: MapPin,
                      label: "Radio",
                      value: `${campana.radioKm} km`,
                    },
                    {
                      icon: Clock,
                      label: "Duración",
                      value: calcularDuracion(
                        campana.fechaInicio,
                        campana.fechaFin
                      ),
                    },
                    {
                      icon: DollarSign,
                      label: "Presupuesto",
                      value: formatoCOP(Number(campana.presupuesto)),
                    },
                    {
                      icon: CalendarDays,
                      label: "Finaliza",
                      value: formatoFecha(campana.fechaFin),
                    },
                  ].map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="bg-gray-50 rounded-xl p-3 text-center"
                    >
                      <Icon size={14} className="text-gray-400 mx-auto mb-1" />
                      <p className="text-xs text-gray-400">{label}</p>
                      <p className="text-sm font-semibold text-gray-900 break-words">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    onClick={() =>
                      ejecutarAccion(campana.idCampana, "Cancelar")
                    }
                    disabled={accionId === campana.idCampana}
                    className="flex items-center gap-2 text-sm text-red-500 border border-red-100 px-3 py-2 rounded-xl hover:bg-red-50 disabled:opacity-50"
                  >
                    <Ban size={15} />
                    Cancelar campaña
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Otras campañas */}
      <div>
        <h2
          className="font-bold text-gray-900 mb-3"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Otras campañas
        </h2>

        {campanas.filter((c) => c.estado !== "activa").length === 0 ? (
          <p className="text-sm text-gray-400">
            No tienes otras campañas registradas.
          </p>
        ) : (
          <div className="space-y-3">
            {campanas
              .filter((c) => c.estado !== "activa")
              .map((campana) => (
                <div
                  key={campana.idCampana}
                  className="bg-white rounded-2xl border border-gray-100 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-gray-900">
                        {campana.nombre}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {campana.descripcion || "Sin descripción"}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        campana.estado === "borrador"
                          ? "bg-amber-100 text-amber-700"
                          : campana.estado === "finalizada"
                            ? "bg-gray-100 text-gray-600"
                            : "bg-red-100 text-red-600"
                      }`}
                    >
                      {estadoTexto[campana.estado]}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-gray-500 mt-3">
                    <span>{campana.radioKm} km</span>
                    <span>{formatoCOP(Number(campana.presupuesto))}</span>
                    <span>
                      {formatoFecha(campana.fechaInicio)} –{" "}
                      {formatoFecha(campana.fechaFin)}
                    </span>
                  </div>

                  {campana.estado === "borrador" && (
                    <div className="flex justify-end gap-2 mt-4">
                      <button
                        onClick={() =>
                          ejecutarAccion(campana.idCampana, "activar")
                        }
                        disabled={accionId === campana.idCampana}
                        className="flex items-center gap-2 text-sm bg-proxmi text-white px-3 py-2 rounded-xl font-semibold disabled:opacity-50"
                      >
                        <Play size={14} />
                        Activar
                      </button>

                      <button
                        onClick={() =>
                          ejecutarAccion(campana.idCampana, "Cancelar")
                        }
                        disabled={accionId === campana.idCampana}
                        className="flex items-center gap-2 text-sm text-red-500 border border-red-100 px-3 py-2 rounded-xl disabled:opacity-50"
                      >
                        <Ban size={14} />
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
