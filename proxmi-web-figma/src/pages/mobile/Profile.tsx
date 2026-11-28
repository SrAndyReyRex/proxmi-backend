
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import {
  ChevronRight,
  Star,
  Pencil,
  Save,
  X,
  UserRound,
  Mail,
  CalendarDays,
  Footprints,
  MapPin,
  Clock,
  Camera,
} from "lucide-react";
import { API_BASE_URL } from "../../config/api";

type Comprador = {
  idUsuario: number;
  nombre: string;
  correo: string;
  rol: string;
  estado: number;
  fechaCreacion: string;
  idComprador: number;
  esPrime: boolean | number;
  metaPasos: number;
};

type Actividad = {
  idActividad: number;
  fecha: string;
  pasos: number;
  distanciaKm: number;
};

type Cupon = {
  idCupon: number;
  codigo: string;
  estado: string;
  nombreRecompensa: string;
  nombreReto: string;
  nombreComercio: string;
};

type Imagen = {
  idImagen: number;
  nombreArchivo: string;
  url: string;
  tipoEntidad: string;
  idEntidad: number;
};

type ParticipacionesResponse = {
  total: number;
  completados: number;
  participaciones: {
    idParticipacion: number;
    idReto: number;
    titulo: string;
    distanciaRecorridaKm: number | string;
    distanciaRequeridaKm: number | string;
    estado: string;
    fechaFinalizacion: string | null;
    fechaInicio: string;
    fechaFin: string;
  }[];
};

const obtenerFechaLocal = () => {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
};

export default function Profile() {
  const navigate = useNavigate();

  const [comprador, setComprador] = useState<Comprador | null>(null);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [cupones, setCupones] = useState<Cupon[]>([]);
  const [retosCompletados, setRetosCompletados] = useState(0);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Foto de perfil
  const [imagenPerfil, setImagenPerfil] = useState("");
  const [fotoSeleccionada, setFotoSeleccionada] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState("");
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [errorFoto, setErrorFoto] = useState("");
  const [mensajeFoto, setMensajeFoto] = useState("");

  // Edición de la meta
  const [editandoMeta, setEditandoMeta] = useState(false);
  const [nuevaMeta, setNuevaMeta] = useState("10000");
  const [guardandoMeta, setGuardandoMeta] = useState(false);
  const [errorMeta, setErrorMeta] = useState("");
  const [mensajeMeta, setMensajeMeta] = useState("");

  // Edición del perfil
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [nombrePerfil, setNombrePerfil] = useState("");
  const [correoPerfil, setCorreoPerfil] = useState("");
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState("");
  const [mensajePerfil, setMensajePerfil] = useState("");

  // Historial de actividad
  const [mostrarHistorial, setMostrarHistorial] = useState(false);

  // Crear vista previa de la imagen seleccionada
  useEffect(() => {
    if (!fotoSeleccionada) {
      setVistaPrevia("");
      return;
    }

    const urlTemporal = URL.createObjectURL(fotoSeleccionada);
    setVistaPrevia(urlTemporal);

    return () => {
      URL.revokeObjectURL(urlTemporal);
    };
  }, [fotoSeleccionada]);

  // Cargar información del perfil
  useEffect(() => {
    const cargarPerfil = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/app/login", { replace: true });
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      try {
        const [
          respuestaPerfil,
          respuestaActividades,
          respuestaCupones,
          respuestaRetos,
        ] = await Promise.all([
          fetch(`${API_BASE_URL}/api/compradores/perfil`, { headers }),
          fetch(`${API_BASE_URL}/api/actividades`, { headers }),
          fetch(`${API_BASE_URL}/api/cupones`, { headers }),
          fetch(`${API_BASE_URL}/api/participaciones/mis-retos`, { headers }),
        ]);

        const [
          datosPerfil,
          datosActividades,
          datosCupones,
          datosRetos,
        ] = await Promise.all([
          respuestaPerfil.json(),
          respuestaActividades.json(),
          respuestaCupones.json(),
          respuestaRetos.json(),
        ]);

        if (
          respuestaPerfil.status === 401 ||
          respuestaActividades.status === 401 ||
          respuestaCupones.status === 401 ||
          respuestaRetos.status === 401
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("usuario");
          navigate("/app/login", { replace: true });
          return;
        }

        if (!respuestaPerfil.ok) {
          throw new Error(
            datosPerfil.mensaje || "No se pudo consultar el perfil."
          );
        }

        if (!respuestaActividades.ok) {
          throw new Error(
            datosActividades.mensaje ||
              "No se pudo consultar el historial de actividades."
          );
        }

        if (!respuestaCupones.ok) {
          throw new Error(
            datosCupones.mensaje ||
              "No se pudieron consultar las recompensas."
          );
        }

        if (!respuestaRetos.ok) {
          throw new Error(
            datosRetos.mensaje ||
              "No se pudieron consultar los retos completados."
          );
        }

        const datosComprador = datosPerfil.comprador;

        setComprador(datosComprador);
        setActividades(datosActividades.actividades || []);
        setCupones(datosCupones.cupones || []);
        setRetosCompletados(Number(datosRetos.completados) || 0);

        setNuevaMeta(String(datosComprador.metaPasos || 10000));
        setNombrePerfil(datosComprador.nombre || "");
        setCorreoPerfil(datosComprador.correo || "");

        // Consultar la foto de perfil
        try {
          const respuestaImagen = await fetch(
            `${API_BASE_URL}/api/imagenes/usuario/${datosComprador.idUsuario}`,
            { headers }
          );

          if (respuestaImagen.ok) {
            const datosImagen = await respuestaImagen.json();
            const imagenes: Imagen[] = datosImagen.imagenes || [];

            if (imagenes.length > 0) {
              setImagenPerfil(
                `${API_BASE_URL}${imagenes[0].url}`
              );
            }
          }
        } catch {
          // La foto es opcional; no bloquea la carga del perfil.
        }
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Ocurrió un error al cargar el perfil."
        );
      } finally {
        setCargando(false);
      }
    };

    cargarPerfil();
  }, [navigate]);

  // Seleccionar foto
  const seleccionarFoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = event.target.files?.[0];

    setErrorFoto("");
    setMensajeFoto("");

    if (!archivo) return;

    const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

    if (!tiposPermitidos.includes(archivo.type)) {
      setErrorFoto("Selecciona una imagen JPG, PNG o WEBP.");
      event.target.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setErrorFoto("La imagen no puede superar los 5 MB.");
      event.target.value = "";
      return;
    }

    setFotoSeleccionada(archivo);
  };

  // Subir foto de perfil
  const subirFotoPerfil = async () => {
    if (!fotoSeleccionada || !comprador) return;

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/app/login", { replace: true });
      return;
    }

    setSubiendoFoto(true);
    setErrorFoto("");
    setMensajeFoto("");

    try {
      const formulario = new FormData();

      formulario.append("tipoEntidad", "usuario");
      formulario.append("idEntidad", String(comprador.idUsuario));
      formulario.append("imagen", fotoSeleccionada);

      const respuesta = await fetch(
        `${API_BASE_URL}/api/imagenes`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formulario,
        }
      );

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
        navigate("/app/login", { replace: true });
        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo subir la foto de perfil."
        );
      }

      setImagenPerfil(`${API_BASE_URL}${datos.imagen.url}`);
      setFotoSeleccionada(null);
      setMensajeFoto("Tu foto de perfil se actualizó correctamente.");
    } catch (error) {
      setErrorFoto(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al subir la imagen."
      );
    } finally {
      setSubiendoFoto(false);
    }
  };

  // Estadísticas históricas
  const pasosTotales = actividades.reduce(
    (total, actividad) => total + Number(actividad.pasos || 0),
    0
  );

  const kilometrosTotales = actividades.reduce(
    (total, actividad) =>
      total + Number(actividad.distanciaKm || 0),
    0
  );

  // Actividad del día actual
  const actividadHoy = actividades.filter(
    (actividad) => actividad.fecha.slice(0, 10) === obtenerFechaLocal()
  );

  const pasosHoy = actividadHoy.reduce(
    (total, actividad) => total + Number(actividad.pasos || 0),
    0
  );

  const recompensasTotales = cupones.length;
  const metaPasos = Number(comprador?.metaPasos) || 10000;

  const porcentajeMeta = Math.min(
    Math.round((pasosHoy / metaPasos) * 100),
    100
  );

  const formatearNumero = (valor: number) =>
    valor.toLocaleString("es-CO");

  const formatearFecha = (fecha: string) => {
    const fechaNormalizada = fecha.slice(0, 10);
    const partes = fechaNormalizada.split("-");

    if (partes.length !== 3) {
      return fecha;
    }

    const [anio, mes, dia] = partes;

    return `${dia}/${mes}/${anio}`;
  };

  const actividadesOrdenadas = [...actividades].sort(
    (a, b) => b.fecha.localeCompare(a.fecha)
  );

  // Abrir edición de perfil
  const abrirEdicionPerfil = () => {
    setNombrePerfil(comprador?.nombre || "");
    setCorreoPerfil(comprador?.correo || "");
    setErrorPerfil("");
    setMensajePerfil("");
    setEditandoPerfil(true);
  };

  // Actualizar nombre y correo
  const actualizarPerfil = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrorPerfil("");
    setMensajePerfil("");

    const nombre = nombrePerfil.trim();
    const correo = correoPerfil.trim().toLowerCase();

    if (nombre.length < 2 || nombre.length > 100) {
      setErrorPerfil("El nombre debe tener entre 2 y 100 caracteres.");
      return;
    }

    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!expresionCorreo.test(correo) || correo.length > 150) {
      setErrorPerfil("Ingresa un correo electrónico válido.");
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/app/login", { replace: true });
      return;
    }

    setGuardandoPerfil(true);

    try {
      const respuesta = await fetch(
        `${API_BASE_URL}/api/compradores/perfil`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            nombre,
            correo,
          }),
        }
      );

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
        navigate("/app/login", { replace: true });
        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo actualizar el perfil."
        );
      }

      setComprador((anterior) =>
        anterior
          ? {
              ...anterior,
              nombre: datos.comprador.nombre,
              correo: datos.comprador.correo,
            }
          : anterior
      );

      try {
        const usuarioGuardado = sessionStorage.getItem("usuario");

        if (usuarioGuardado) {
          const usuario = JSON.parse(usuarioGuardado);

          sessionStorage.setItem(
            "usuario",
            JSON.stringify({
              ...usuario,
              nombre: datos.comprador.nombre,
              correo: datos.comprador.correo,
            })
          );
        }
      } catch {
        // La actualización del perfil ya se realizó en el backend.
      }

      setNombrePerfil(datos.comprador.nombre);
      setCorreoPerfil(datos.comprador.correo);
      setMensajePerfil("Tu perfil se actualizó correctamente.");
      setEditandoPerfil(false);
    } catch (error) {
      setErrorPerfil(
        error instanceof Error
          ? error.message
          : "Error al actualizar el perfil."
      );
    } finally {
      setGuardandoPerfil(false);
    }
  };

  // Actualizar meta diaria
  const actualizarMeta = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrorMeta("");
    setMensajeMeta("");

    const valor = Number(nuevaMeta);

    if (!Number.isInteger(valor) || valor < 1 || valor > 100000) {
      setErrorMeta(
        "La meta debe ser un número entero entre 1 y 100.000."
      );
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/app/login", { replace: true });
      return;
    }

    setGuardandoMeta(true);

    try {
      const respuesta = await fetch(
        `${API_BASE_URL}/api/compradores/meta-pasos`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            metaPasos: valor,
          }),
        }
      );

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
        navigate("/app/login", { replace: true });
        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo actualizar la meta."
        );
      }

      setComprador((anterior) =>
        anterior
          ? { ...anterior, metaPasos: datos.metaPasos }
          : anterior
      );

      setNuevaMeta(String(datos.metaPasos));
      setEditandoMeta(false);
      setMensajeMeta("Tu meta diaria se actualizó correctamente.");
    } catch (error) {
      setErrorMeta(
        error instanceof Error
          ? error.message
          : "Error al actualizar la meta."
      );
    } finally {
      setGuardandoMeta(false);
    }
  };

  // Cerrar sesión
  const cerrarSesion = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
    navigate("/app/login", { replace: true });
  };

  const opciones = [
    {
      label: "Editar perfil",
      emoji: "✏️",
      accion: abrirEdicionPerfil,
    },
    {
      label: "Historial de actividad",
      emoji: "📊",
      accion: () => setMostrarHistorial(true),
    },
    {
      label: "Proxmi Prime",
      emoji: "✦",
      accion: () => navigate("/app/prime"),
      premium: true,
    },
    {
      label: "Configuración",
      emoji: "⚙️",
      accion: undefined,
    },
  ];

  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white px-5 pt-6 pb-6 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-proxmi-100 flex items-center justify-center overflow-hidden">
              {vistaPrevia || imagenPerfil ? (
                <img
                  src={vistaPrevia || imagenPerfil}
                  alt="Foto de perfil"
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserRound size={32} className="text-proxmi" />
              )}
            </div>

            <label
              htmlFor="fotoPerfil"
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-proxmi rounded-full border-2 border-white flex items-center justify-center text-white cursor-pointer"
              title="Cambiar foto de perfil"
            >
              <Camera size={14} />
            </label>

            <input
              id="fotoPerfil"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={seleccionarFoto}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h1
              className="text-xl font-bold text-gray-900"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {cargando ? "Cargando..." : comprador?.nombre || "Comprador"}
            </h1>

            <p className="text-sm text-gray-500 truncate">
              {comprador?.correo || ""}
            </p>

            <div className="flex items-center gap-1 mt-1">
              <Star size={12} className="text-reward fill-reward" />

              <span className="text-xs font-semibold text-gray-700">
                {comprador?.esPrime ? "Miembro Prime" : "Miembro Proxmi"}
              </span>
            </div>
          </div>
        </div>

        {/* Controles de foto */}
        {(fotoSeleccionada || errorFoto || mensajeFoto) && (
          <div className="mt-3">
            {fotoSeleccionada && (
              <div className="flex items-center gap-2">
                <p className="text-xs text-gray-500 flex-1 truncate">
                  {fotoSeleccionada.name}
                </p>

                <button
                  type="button"
                  onClick={subirFotoPerfil}
                  disabled={subiendoFoto}
                  className="bg-proxmi text-white rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {subiendoFoto ? "Subiendo..." : "Guardar foto"}
                </button>

                <button
                  type="button"
                  onClick={() => setFotoSeleccionada(null)}
                  disabled={subiendoFoto}
                  className="p-2 bg-gray-100 rounded-xl text-gray-500"
                  aria-label="Cancelar selección"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {errorFoto && (
              <p className="text-xs text-red-500 mt-2">{errorFoto}</p>
            )}

            {mensajeFoto && (
              <p className="text-xs text-green-600 mt-2">{mensajeFoto}</p>
            )}
          </div>
        )}

        {/* Daily goal */}
        <div className="mt-5 bg-gray-50 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-2">
            <div>
              <p className="text-sm font-bold text-gray-900">
                Meta diaria de pasos
              </p>

              <p className="text-xs text-gray-500 mt-0.5">
                {formatearNumero(metaPasos)} pasos
              </p>
            </div>

            <button
              onClick={() => {
                setNuevaMeta(String(metaPasos));
                setErrorMeta("");
                setMensajeMeta("");
                setEditandoMeta(!editandoMeta);
              }}
              className="flex items-center gap-1 text-proxmi text-xs font-semibold"
            >
              <Pencil size={13} />
              {editandoMeta ? "Cancelar" : "Cambiar"}
            </button>
          </div>

          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-proxmi to-emerald-400 rounded-full"
              style={{ width: `${porcentajeMeta}%` }}
            />
          </div>

          <p className="text-xs text-gray-500 mt-2">
            {formatearNumero(pasosHoy)} pasos hoy · {porcentajeMeta}% de la meta
          </p>

          {editandoMeta && (
            <form onSubmit={actualizarMeta} className="mt-4">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Nueva meta diaria
              </label>

              <input
                type="number"
                min="1"
                max="100000"
                step="1"
                value={nuevaMeta}
                onChange={(event) => setNuevaMeta(event.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-proxmi"
                placeholder="Ej. 10000"
                required
              />

              {errorMeta && (
                <p className="text-xs text-red-500 mt-2">{errorMeta}</p>
              )}

              <div className="flex gap-2 mt-3">
                <button
                  type="submit"
                  disabled={guardandoMeta}
                  className="flex-1 bg-proxmi text-white rounded-xl py-2 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save size={14} />
                  {guardandoMeta ? "Guardando..." : "Guardar meta"}
                </button>

                <button
                  type="button"
                  onClick={() => setEditandoMeta(false)}
                  className="px-3 bg-gray-200 text-gray-600 rounded-xl"
                  aria-label="Cancelar"
                >
                  <X size={16} />
                </button>
              </div>
            </form>
          )}

          {errorMeta && !editandoMeta && (
            <p className="text-xs text-red-500 mt-2">{errorMeta}</p>
          )}

          {mensajeMeta && (
            <p className="text-xs text-green-600 mt-2">{mensajeMeta}</p>
          )}
        </div>
      </div>

      {/* Loading and errors */}
      {cargando && (
        <p className="text-sm text-gray-400 text-center py-5">
          Cargando información del perfil...
        </p>
      )}

      {error && (
        <div className="mx-4 mt-4 bg-red-50 rounded-xl p-3">
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {/* Stats */}
      <div className="px-4 py-4">
        <h2
          className="font-bold text-gray-900 text-sm mb-3"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Mi actividad
        </h2>

        <div className="grid grid-cols-2 gap-3">
          {[
            {
              label: "Pasos totales",
              value: formatearNumero(pasosTotales),
              emoji: "👣",
            },
            {
              label: "Km caminados",
              value: kilometrosTotales.toLocaleString("es-CO", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 2,
              }),
              emoji: "🗺️",
            },
            {
              label: "Retos completados",
              value: formatearNumero(retosCompletados),
              emoji: "🏆",
            },
            {
              label: "Recompensas",
              value: formatearNumero(recompensasTotales),
              emoji: "🎁",
            },
          ].map(({ label, value, emoji }) => (
            <div
              key={label}
              className="bg-white rounded-2xl p-4 shadow-sm"
            >
              <span className="text-2xl">{emoji}</span>

              <p
                className="text-2xl font-bold text-gray-900 mt-1"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {cargando ? "..." : value}
              </p>

              <p className="text-xs text-gray-400">{label}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-400 mt-2">
          Las estadísticas se calculan a partir de tus registros y cupones.
        </p>
      </div>

      {/* Menu options */}
      <div className="px-4 space-y-1.5 flex-1">
        {opciones.map(({ label, emoji, accion, premium }) => (
          <button
            key={label}
            onClick={accion}
            disabled={!accion}
            className="w-full bg-white rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-sm text-left disabled:opacity-60"
          >
            <span className="text-xl w-8">{emoji}</span>

            <span
              className={`flex-1 font-medium text-sm ${
                premium ? "text-reward" : "text-gray-900"
              }`}
            >
              {label}
            </span>

            {premium && (
              <span className="text-xs bg-reward-100 text-reward font-semibold px-2 py-0.5 rounded-full mr-1">
                Prime
              </span>
            )}

            <ChevronRight size={16} className="text-gray-300" />
          </button>
        ))}

        {/* Logout */}
        <button
          onClick={cerrarSesion}
          className="w-full bg-white rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-sm text-left text-red-500"
        >
          <span className="text-xl w-8">🚪</span>

          <span className="flex-1 font-medium text-sm">
            Cerrar sesión
          </span>

          <ChevronRight size={16} className="text-red-200" />
        </button>
      </div>

      <div className="py-4 text-center">
        <p className="text-xs text-gray-300">
          Proxmi v1.0 · Colombia
        </p>
      </div>

      {/* Modal: editar perfil */}
      {editandoPerfil && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-3xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Editar perfil
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Actualiza tu información personal
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditandoPerfil(false)}
                className="p-2 rounded-full bg-gray-100 text-gray-500"
                aria-label="Cerrar"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={actualizarPerfil} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Nombre
                </label>

                <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 focus-within:border-proxmi">
                  <UserRound size={17} className="text-gray-400" />

                  <input
                    type="text"
                    value={nombrePerfil}
                    onChange={(event) => setNombrePerfil(event.target.value)}
                    maxLength={100}
                    minLength={2}
                    required
                    className="w-full py-3 text-sm outline-none"
                    placeholder="Tu nombre"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Correo electrónico
                </label>

                <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 focus-within:border-proxmi">
                  <Mail size={17} className="text-gray-400" />

                  <input
                    type="email"
                    value={correoPerfil}
                    onChange={(event) => setCorreoPerfil(event.target.value)}
                    maxLength={150}
                    required
                    className="w-full py-3 text-sm outline-none"
                    placeholder="correo@ejemplo.com"
                  />
                </div>
              </div>

              {errorPerfil && (
                <p className="text-sm text-red-500 bg-red-50 rounded-xl p-3">
                  {errorPerfil}
                </p>
              )}

              {mensajePerfil && (
                <p className="text-sm text-green-600 bg-green-50 rounded-xl p-3">
                  {mensajePerfil}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditandoPerfil(false)}
                  disabled={guardandoPerfil}
                  className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-600 text-sm font-semibold disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardandoPerfil}
                  className="flex-1 py-3 rounded-xl bg-proxmi text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save size={16} />
                  {guardandoPerfil ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: historial de actividad */}
      {mostrarHistorial && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-h-[85%] rounded-3xl shadow-xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Historial de actividad
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Consulta tus registros diarios
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMostrarHistorial(false)}
                className="p-2 rounded-full bg-gray-100 text-gray-500"
                aria-label="Cerrar historial"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-proxmi-50 rounded-2xl p-3">
                  <Footprints size={19} className="text-proxmi mb-2" />
                  <p className="text-lg font-bold text-gray-900">
                    {formatearNumero(pasosTotales)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Pasos acumulados
                  </p>
                </div>

                <div className="bg-gray-50 rounded-2xl p-3">
                  <MapPin size={19} className="text-proxmi mb-2" />
                  <p className="text-lg font-bold text-gray-900">
                    {kilometrosTotales.toLocaleString("es-CO", {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 2,
                    })} km
                  </p>
                  <p className="text-xs text-gray-500">
                    Distancia acumulada
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-gray-900">
                  Registros diarios
                </h3>

                <span className="text-xs text-gray-400">
                  {actividades.length} registros
                </span>
              </div>

              {actividadesOrdenadas.length === 0 ? (
                <div className="text-center py-10">
                  <CalendarDays
                    size={35}
                    className="text-gray-300 mx-auto mb-3"
                  />
                  <p className="text-sm font-semibold text-gray-600">
                    Todavía no tienes actividades
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Cuando registres tus caminatas aparecerán aquí.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {actividadesOrdenadas.map((actividad) => (
                    <div
                      key={actividad.idActividad}
                      className="border border-gray-100 rounded-2xl p-3"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-xl bg-proxmi-50 flex items-center justify-center">
                          <Clock size={16} className="text-proxmi" />
                        </div>

                        <p className="text-sm font-semibold text-gray-800">
                          {formatearFecha(actividad.fecha)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-400">Pasos</p>
                          <p className="text-sm font-bold text-gray-900">
                            {formatearNumero(Number(actividad.pasos) || 0)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">Distancia</p>
                          <p className="text-sm font-bold text-gray-900">
                            {Number(actividad.distanciaKm || 0).toLocaleString(
                              "es-CO",
                              {
                                minimumFractionDigits: 1,
                                maximumFractionDigits: 2,
                              }
                            )} km
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setMostrarHistorial(false)}
                className="w-full bg-proxmi text-white rounded-xl py-3 text-sm font-semibold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
