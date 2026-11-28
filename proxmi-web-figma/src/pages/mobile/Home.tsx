
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  Bell,
  MapPin,
  Flame,
  Trophy,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import { API_BASE_URL } from "../../config/api";

type Producto = {
  idProducto: number;
  idTienda: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number | string;
  stock: number;
  estado: number | boolean;
};

type Imagen = {
  idImagen: number;
  nombreArchivo: string;
  url: string;
  hash: string | null;
  tipoEntidad: string;
  idEntidad: number;
};

type Comprador = {
  idUsuario: number;
  nombre: string;
  correo: string;
  metaPasos: number;
};

type Actividad = {
  idActividad: number;
  fecha: string;
  pasos: number;
  distanciaKm: number;
};

type Reto = {
  idReto: number;
  titulo: string;
  descripcion: string | null;
  distanciaKm: number;
  categoriaDistancia: string;
  fechaInicio: string;
  fechaFin: string;
  nombreComercio: string;
};

const API_URL = `${API_BASE_URL}/api`;

const obtenerFechaLocal = () => {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
};

const formatearNumero = (valor: number) => {
  return valor.toLocaleString("es-CO");
};

const esProductoDisponible = (producto: Producto) => {
  return (
    (producto.estado === true || Number(producto.estado) === 1) &&
    Number(producto.stock) > 0
  );
};

export default function Home() {
  const navigate = useNavigate();

  const [comprador, setComprador] = useState<Comprador | null>(null);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [imagenesPorProducto, setImagenesPorProducto] = useState<
    Record<number, string>
  >({});
  const [retos, setRetos] = useState<Reto[]>([]);

  const [cargandoPerfil, setCargandoPerfil] = useState(true);
  const [cargandoActividad, setCargandoActividad] = useState(true);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [cargandoRetos, setCargandoRetos] = useState(true);

  const [errorPerfil, setErrorPerfil] = useState("");
  const [errorActividad, setErrorActividad] = useState("");
  const [errorProductos, setErrorProductos] = useState("");
  const [errorRetos, setErrorRetos] = useState("");

  useEffect(() => {
    let cancelado = false;

    const cargarDatos = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/app/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Consultar perfil del comprador
      const cargarPerfil = async () => {
        try {
          const respuesta = await fetch(
            `${API_URL}/compradores/perfil`,
            { headers }
          );

          const datos = await respuesta.json();

          if (!respuesta.ok) {
            throw new Error(
              datos.mensaje || "No se pudo consultar el perfil."
            );
          }

          if (!cancelado) setComprador(datos.comprador);
        } catch (error) {
          if (!cancelado) {
            setErrorPerfil(
              error instanceof Error
                ? error.message
                : "Error al consultar el perfil."
            );
          }
        } finally {
          if (!cancelado) setCargandoPerfil(false);
        }
      };

      // Consultar actividades registradas
      const cargarActividades = async () => {
        try {
          const respuesta = await fetch(
            `${API_URL}/actividades`,
            { headers }
          );

          const datos = await respuesta.json();

          if (!respuesta.ok) {
            throw new Error(
              datos.mensaje || "No se pudieron consultar las actividades."
            );
          }

          if (!cancelado) setActividades(datos.actividades || []);
        } catch (error) {
          if (!cancelado) {
            setErrorActividad(
              error instanceof Error
                ? error.message
                : "Error al consultar las actividades."
            );
          }
        } finally {
          if (!cancelado) setCargandoActividad(false);
        }
      };

      // Consultar imágenes de los productos
      const cargarImagenesProductos = async (lista: Producto[]) => {
        const resultados = await Promise.all(
          lista.map(async (producto) => {
            try {
              const respuesta = await fetch(
                `${API_URL}/imagenes/producto/${producto.idProducto}`
              );

              if (!respuesta.ok) return null;

              const datos = await respuesta.json();
              const imagenes: Imagen[] = Array.isArray(datos.imagenes)
                ? datos.imagenes
                : [];

              if (imagenes.length === 0 || !imagenes[0].url) {
                return null;
              }

              return {
                idProducto: producto.idProducto,
                url: imagenes[0].url,
              };
            } catch {
              return null;
            }
          })
        );

        if (cancelado) return;

        const nuevasImagenes: Record<number, string> = {};

        resultados.forEach((resultado) => {
          if (resultado) {
            nuevasImagenes[resultado.idProducto] = resultado.url;
          }
        });

        setImagenesPorProducto(nuevasImagenes);
      };

      // Consultar productos
      const cargarProductos = async () => {
        try {
          const respuesta = await fetch(
            `${API_URL}/productos`,
            { headers }
          );

          const datos = await respuesta.json();

          if (!respuesta.ok) {
            throw new Error(
              datos.mensaje || "No se pudieron consultar los productos."
            );
          }

          const listaProductos: Producto[] = Array.isArray(datos.datos)
            ? datos.datos
            : [];

          // Solo mostramos productos activos que tengan existencias.
          const productosDisponibles = listaProductos.filter(
            esProductoDisponible
          );

          if (cancelado) return;

          setProductos(productosDisponibles);

          // Consultamos las imágenes de los productos disponibles.
          await cargarImagenesProductos(productosDisponibles);
        } catch (error) {
          if (!cancelado) {
            setErrorProductos(
              error instanceof Error
                ? error.message
                : "Error al cargar los productos."
            );
          }
        } finally {
          if (!cancelado) setCargandoProductos(false);
        }
      };

      // Consultar retos disponibles
      const cargarRetos = async () => {
        try {
          const respuesta = await fetch(
            `${API_URL}/retos`,
            { headers }
          );

          const datos = await respuesta.json();

          if (!respuesta.ok) {
            throw new Error(
              datos.mensaje || "No se pudieron consultar los retos."
            );
          }

          if (!cancelado) setRetos(datos.retos || []);
        } catch (error) {
          if (!cancelado) {
            setErrorRetos(
              error instanceof Error
                ? error.message
                : "Error al consultar los retos."
            );
          }
        } finally {
          if (!cancelado) setCargandoRetos(false);
        }
      };

      await Promise.all([
        cargarPerfil(),
        cargarActividades(),
        cargarProductos(),
        cargarRetos(),
      ]);
    };

    cargarDatos();

    return () => {
      cancelado = true;
    };
  }, [navigate]);

  // Actividad registrada durante el día actual
  const actividadHoy = actividades.filter(
    (actividad) => actividad.fecha.slice(0, 10) === obtenerFechaLocal()
  );

  const pasosHoy = actividadHoy.reduce(
    (total, actividad) => total + Number(actividad.pasos || 0),
    0
  );

  const distanciaHoy = actividadHoy.reduce(
    (total, actividad) => total + Number(actividad.distanciaKm || 0),
    0
  );

  const metaPasos = Number(comprador?.metaPasos) || 10000;

  const porcentajeMeta = Math.min(
    Math.round((pasosHoy / metaPasos) * 100),
    100
  );

  const nombreComprador =
    comprador?.nombre?.trim().split(" ")[0] || "Comprador";

  const horaActual = new Date().getHours();

  const saludo =
    horaActual < 12
      ? "Buenos días ☀️"
      : horaActual < 18
        ? "Buenas tardes ☀️"
        : "Buenas noches 🌙";

  const retoRecomendado = retos[0];

  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      {/* Header */}
      <div className="bg-proxmi px-5 pt-4 pb-10 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white opacity-5" />
        <div className="absolute -right-4 top-12 w-24 h-24 rounded-full bg-white opacity-5" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-proxmi-100 text-xs font-medium">
              {saludo}
            </p>

            <h1
              className="text-white text-xl font-bold"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              ¡Hola, {cargandoPerfil ? "..." : nombreComprador}!
            </h1>
          </div>

          <button
            className="relative w-9 h-9 bg-white/20 rounded-full flex items-center justify-center"
            aria-label="Notificaciones"
          >
            <Bell size={16} className="text-white" />
          </button>
        </div>

        {/* Step counter */}
        <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
          <div className="flex items-end gap-1 mb-1">
            <span
              className="text-4xl font-bold text-white"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {cargandoActividad ? "..." : formatearNumero(pasosHoy)}
            </span>

            <span className="text-white/70 text-sm mb-1.5">
              pasos
            </span>
          </div>

          <div className="flex items-center gap-4 text-white/80 text-xs mb-3">
            <span>
              {cargandoActividad
                ? "Consultando actividad..."
                : `${distanciaHoy.toLocaleString("es-CO", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 2,
                  })} km recorridos`}
            </span>
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex justify-between text-white/70 text-xs mb-1.5">
              <span>
                Meta diaria: {formatearNumero(metaPasos)} pasos
              </span>

              <span className="font-semibold text-white">
                {cargandoActividad ? "..." : `${porcentajeMeta}%`}
              </span>
            </div>

            <div className="h-2 bg-white/25 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{
                  width: `${cargandoActividad ? 0 : porcentajeMeta}%`,
                }}
              />
            </div>
          </div>

          {errorActividad && (
            <p className="text-xs text-white mt-2">
              No se pudo consultar tu actividad.
            </p>
          )}

          {errorPerfil && (
            <p className="text-xs text-white mt-1">
              No se pudo consultar tu perfil.
            </p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 -mt-5 space-y-4 flex-1 pb-20">

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
            <div className="w-8 h-8 bg-orange-50 rounded-xl flex items-center justify-center mx-auto mb-1.5">
              <Flame size={16} className="text-orange-500" />
            </div>

            <p className="text-xs text-gray-400">
              Actividad
            </p>

            <p className="text-sm font-bold text-gray-900">
              {cargandoActividad ? "..." : `${actividadHoy.length} registros`}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
            <div className="w-8 h-8 bg-proxmi-50 rounded-xl flex items-center justify-center mx-auto mb-1.5">
              <Trophy size={16} className="text-proxmi" />
            </div>

            <p className="text-xs text-gray-400">
              Retos
            </p>

            <p className="text-sm font-bold text-gray-900">
              {cargandoRetos ? "..." : `${retos.length} disponibles`}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
            <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-1.5">
              <MapPin size={16} className="text-blue-500" />
            </div>

            <p className="text-xs text-gray-400">
              Explorar
            </p>

            <button
              onClick={() => navigate("/app/mapa")}
              className="text-sm font-bold text-gray-900"
            >
              Ver mapa
            </button>
          </div>
        </div>

        {/* Recommended challenge */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2
              className="font-bold text-gray-900 text-sm"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Reto recomendado
            </h2>

            <button
              onClick={() => navigate("/app/retos")}
              className="text-proxmi text-xs flex items-center gap-0.5 font-medium"
            >
              Ver todos <ChevronRight size={12} />
            </button>
          </div>

          {cargandoRetos ? (
            <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
              <p className="text-sm text-gray-400">
                Cargando retos...
              </p>
            </div>
          ) : errorRetos ? (
            <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
              <p className="text-sm text-red-500">
                {errorRetos}
              </p>
            </div>
          ) : retoRecomendado ? (
            <button
              onClick={() =>
                navigate(`/app/reto/${retoRecomendado.idReto}`)
              }
              className="w-full bg-white rounded-2xl shadow-sm overflow-hidden text-left"
            >
              <div className="h-24 bg-gradient-to-r from-proxmi to-emerald-400 relative flex items-end p-3">
                <div className="absolute inset-0 opacity-20">
                  <svg width="100%" height="100%" viewBox="0 0 300 96">
                    {[0, 30, 60, 90, 120, 150, 180, 210, 240].map(
                      (x) => (
                        <line
                          key={x}
                          x1={x}
                          y1="0"
                          x2={x}
                          y2="96"
                          stroke="white"
                          strokeWidth="0.5"
                        />
                      )
                    )}

                    {[0, 24, 48, 72, 96].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        y1={y}
                        x2="300"
                        y2={y}
                        stroke="white"
                        strokeWidth="0.5"
                      />
                    ))}
                  </svg>
                </div>

                <div className="relative">
                  <span className="text-xs font-bold bg-white/20 text-white px-2 py-0.5 rounded-full">
                    {retoRecomendado.categoriaDistancia}
                  </span>
                </div>
              </div>

              <div className="p-4">
                <p
                  className="font-bold text-gray-900 text-base"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {retoRecomendado.titulo}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  {retoRecomendado.nombreComercio}
                </p>

                {retoRecomendado.descripcion && (
                  <p className="text-xs text-gray-500 mt-2">
                    {retoRecomendado.descripcion}
                  </p>
                )}

                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-1 text-gray-500 text-xs">
                    <MapPin size={12} className="text-proxmi" />
                    {Number(retoRecomendado.distanciaKm).toLocaleString(
                      "es-CO"
                    )}{" "}
                    km
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="text-xs text-gray-400">
                    Consulta los detalles del reto
                  </div>

                  <span className="text-proxmi text-sm font-bold">
                    Ver reto →
                  </span>
                </div>
              </div>
            </button>
          ) : (
            <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
              <Trophy
                size={28}
                className="text-gray-300 mx-auto mb-2"
              />

              <p className="text-sm font-semibold text-gray-700">
                No hay retos disponibles
              </p>

              <p className="text-xs text-gray-400 mt-1">
                Cuando haya nuevos retos aparecerán aquí.
              </p>
            </div>
          )}
        </div>

        {/* Product catalog */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2
              className="font-bold text-gray-900 text-sm"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Explora productos
            </h2>

            <span className="text-xs text-gray-400">
              {productos.length} disponibles
            </span>
          </div>

          {cargandoProductos ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              Cargando productos...
            </p>
          ) : errorProductos ? (
            <p className="text-sm text-red-500 py-4 text-center">
              {errorProductos}
            </p>
          ) : productos.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              Todavía no hay productos disponibles.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {productos.map((producto) => {
                const imagen = imagenesPorProducto[producto.idProducto];

                return (
                  <button
                    key={producto.idProducto}
                    onClick={() =>
                      navigate(`/app/producto/${producto.idProducto}`)
                    }
                    className="bg-white rounded-2xl shadow-sm overflow-hidden text-left"
                  >
                    <div className="h-28 bg-gray-100 flex items-center justify-center overflow-hidden">
                      {imagen ? (
                        <img
                          src={`${API_BASE_URL}${imagen}`}
                          alt={`Imagen de ${producto.nombre}`}
                          className="w-full h-full object-cover"
                          onError={() => {
                            setImagenesPorProducto((actuales) => {
                              const nuevas = { ...actuales };
                              delete nuevas[producto.idProducto];
                              return nuevas;
                            });
                          }}
                        />
                      ) : (
                        <ShoppingBag
                          size={32}
                          className="text-gray-300"
                        />
                      )}
                    </div>

                    <div className="p-3">
                      <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                        {producto.nombre}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        {producto.categoria || "Producto"}
                      </p>

                      <p className="text-sm font-bold text-proxmi mt-2">
                        ${Number(producto.precio).toLocaleString("es-CO")}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Stock: {producto.stock}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Nearby businesses */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2
              className="font-bold text-gray-900 text-sm"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Comercios cercanos
            </h2>

            <button
              onClick={() => navigate("/app/mapa")}
              className="text-proxmi text-xs flex items-center gap-0.5 font-medium"
            >
              Ver mapa <ChevronRight size={12} />
            </button>
          </div>

          <button
            onClick={() => navigate("/app/mapa")}
            className="w-full bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3 text-left"
          >
            <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
              <MapPin size={21} className="text-blue-500" />
            </div>

            <div className="flex-1">
              <p className="font-semibold text-gray-900 text-sm">
                Descubre comercios
              </p>

              <p className="text-xs text-gray-400 mt-1">
                Explora los establecimientos disponibles en el mapa.
              </p>
            </div>

            <ChevronRight size={18} className="text-gray-400" />
          </button>
        </div>

        {/* Prime banner */}
        <button
          onClick={() => navigate("/app/prime")}
          className="w-full bg-gradient-to-r from-gray-900 to-gray-700 rounded-2xl p-4 text-left mb-2"
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-reward text-lg">✦</span>

            <span
              className="text-white font-bold text-sm"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Proxmi Prime
            </span>
          </div>

          <p className="text-gray-400 text-xs leading-relaxed">
            Desbloquea retos exclusivos y multiplica tus recompensas.
          </p>

          <span className="mt-2 inline-block text-reward text-xs font-semibold">
            Conocer beneficios →
          </span>
        </button>
      </div>
    </div>
  );
}
