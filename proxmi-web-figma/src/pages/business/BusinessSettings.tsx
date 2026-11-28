
import { useEffect, useState } from "react";
import {
  Bell,
  Lock,
  Globe,
  Palette,
  Users,
  HelpCircle,
  MapPin,
  Save,
  Loader2,
  Camera,
  ImagePlus,
  X,
} from "lucide-react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { API_BASE_URL } from "../../config/api";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface Comercio {
  idTienda: number;
  nombre: string;
  descripcion: string;
  direccion: string;
  latitud: number | null;
  longitud: number | null;
}

interface Imagen {
  idImagen: number;
  nombreArchivo: string;
  url: string;
  tipoEntidad: string;
  idEntidad: number;
}

function SelectorUbicacion({
  onSelect,
}: {
  onSelect: (latitud: number, longitud: number) => void;
}) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

const sections = [
  {
    title: "Perfil del comercio",
    items: [
      {
        icon: Palette,
        label: "Personalización",
        desc: "Logo, colores e imagen de portada",
      },
    ],
  },
  {
    title: "Cuenta y seguridad",
    items: [
      {
        icon: Lock,
        label: "Contraseña y seguridad",
        desc: "Actualiza tu contraseña y activa 2FA",
      },
      {
        icon: Users,
        label: "Equipo",
        desc: "Gestiona los usuarios con acceso al portal",
      },
    ],
  },
  {
    title: "Notificaciones",
    items: [
      {
        icon: Bell,
        label: "Alertas y notificaciones",
        desc: "Configura cuándo y cómo recibir alertas",
      },
    ],
  },
  {
    title: "Soporte",
    items: [
      {
        icon: HelpCircle,
        label: "Centro de ayuda",
        desc: "Tutoriales, FAQs y contacto con soporte",
      },
    ],
  },
];

export default function BusinessSettings() {
  const [comercio, setComercio] = useState<Comercio | null>(null);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [direccion, setDireccion] = useState("");

  const [latitud, setLatitud] = useState<number | null>(null);
  const [longitud, setLongitud] = useState<number | null>(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  // Estados de la imagen del comercio
  const [imagenComercio, setImagenComercio] = useState("");
  const [fotoSeleccionada, setFotoSeleccionada] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState("");
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [errorFoto, setErrorFoto] = useState("");
  const [mensajeFoto, setMensajeFoto] = useState("");

  const token = sessionStorage.getItem("token");

  // Crear y liberar la vista previa de la imagen seleccionada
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

  // Cargar las imágenes del comercio
  const cargarImagenComercio = async (idTienda: number) => {
    try {
      const respuesta = await fetch(
        `${API_BASE_URL}/api/imagenes/comercio/${idTienda}`,
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo cargar la imagen del comercio.",
        );
      }

      const imagenes: Imagen[] = datos.imagenes || [];

      if (imagenes.length > 0) {
        // El backend devuelve primero las imágenes más recientes
        setImagenComercio(`${API_BASE_URL}${imagenes[0].url}`);
      } else {
        setImagenComercio("");
      }
    } catch (err) {
      console.error("Error al cargar la imagen del comercio:", err);
    }
  };

  // Cargar perfil desde el backend
  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        if (!token) {
          throw new Error("No se encontró una sesión activa.");
        }

        const respuesta = await fetch(
          `${API_BASE_URL}/api/comercios/perfil`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(datos.mensaje || "No se pudo cargar el perfil.");
        }

        const perfil: Comercio = datos.comercio;

        setComercio(perfil);
        setNombre(perfil.nombre || "");
        setDescripcion(perfil.descripcion || "");
        setDireccion(perfil.direccion || "");
        setLatitud(
          perfil.latitud !== null ? Number(perfil.latitud) : null,
        );
        setLongitud(
          perfil.longitud !== null ? Number(perfil.longitud) : null,
        );

        // Cargar la imagen asociada al ID de la tienda
        if (perfil.idTienda) {
          await cargarImagenComercio(perfil.idTienda);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Error al cargar el perfil.",
        );
      } finally {
        setCargando(false);
      }
    };

    cargarPerfil();
  }, [token]);

  // Seleccionar imagen
  const seleccionarFoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = event.target.files?.[0];

    if (!archivo) return;

    setErrorFoto("");
    setMensajeFoto("");

    const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

    if (!tiposPermitidos.includes(archivo.type)) {
      setErrorFoto("Formato no permitido. Selecciona JPG, PNG o WebP.");
      event.target.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setErrorFoto("La imagen no puede superar los 5 MB.");
      event.target.value = "";
      return;
    }

    setFotoSeleccionada(archivo);
    event.target.value = "";
  };

  // Subir imagen del comercio
  const subirFoto = async () => {
    if (!comercio?.idTienda || !fotoSeleccionada) {
      setErrorFoto("Selecciona una imagen antes de continuar.");
      return;
    }

    if (!token) {
      setErrorFoto("No se encontró una sesión activa.");
      return;
    }

    try {
      setSubiendoFoto(true);
      setErrorFoto("");
      setMensajeFoto("");

      const formulario = new FormData();

      formulario.append("tipoEntidad", "comercio");
      formulario.append("idEntidad", String(comercio.idTienda));
      formulario.append("imagen", fotoSeleccionada);

      const respuesta = await fetch(`${API_BASE_URL}/api/imagenes`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formulario,
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo subir la imagen.");
      }

      // Actualizar la imagen mostrada con la respuesta del servidor
      if (datos.imagen?.url) {
        setImagenComercio(`${API_BASE_URL}${datos.imagen.url}`);
      } else {
        await cargarImagenComercio(comercio.idTienda);
      }

      setFotoSeleccionada(null);
      setMensajeFoto("Imagen del comercio actualizada correctamente.");
    } catch (err) {
      setErrorFoto(
        err instanceof Error ? err.message : "Error al subir la imagen.",
      );
    } finally {
      setSubiendoFoto(false);
    }
  };

  // Actualizar ubicación seleccionada en el mapa
  const seleccionarUbicacion = (lat: number, lng: number) => {
    setLatitud(Number(lat.toFixed(7)));
    setLongitud(Number(lng.toFixed(7)));
    setMensaje("");
  };

  // Guardar información del comercio
  const guardarPerfil = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setMensaje("");

    if (!nombre.trim() || !direccion.trim()) {
      setError("El nombre y la dirección son obligatorios.");
      return;
    }

    if ((latitud === null) !== (longitud === null)) {
      setError("Debes seleccionar una ubicación completa en el mapa.");
      return;
    }

    try {
      setGuardando(true);

      const respuesta = await fetch(
        `${API_BASE_URL}/api/comercios/perfil`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            nombre,
            descripcion,
            direccion,
            latitud,
            longitud,
          }),
        },
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo guardar el perfil.");
      }

      const perfilActualizado: Comercio = datos.comercio;

      setComercio(perfilActualizado);
      setNombre(perfilActualizado.nombre || "");
      setDescripcion(perfilActualizado.descripcion || "");
      setDireccion(perfilActualizado.direccion || "");
      setLatitud(
        perfilActualizado.latitud !== null
          ? Number(perfilActualizado.latitud)
          : null,
      );
      setLongitud(
        perfilActualizado.longitud !== null
          ? Number(perfilActualizado.longitud)
          : null,
      );

      setMensaje("Información del negocio actualizada correctamente.");
      setMostrarFormulario(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al guardar los cambios.",
      );
    } finally {
      setGuardando(false);
    }
  };

  // Centro inicial del mapa: ubicación del comercio o Cartagena
  const centroMapa: [number, number] =
    latitud !== null && longitud !== null
      ? [latitud, longitud]
      : [10.391, -75.4794];

  if (cargando) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <Loader2 className="animate-spin text-proxmi" size={28} />
        <span className="ml-3 text-sm text-gray-500">
          Cargando configuración...
        </span>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-gray-900"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Configuración
        </h1>
        <p className="text-sm text-gray-500">
          Gestiona las preferencias de tu cuenta comercial
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="p-3 rounded-xl bg-green-50 text-green-700 text-sm">
          {mensaje}
        </div>
      )}

      {/* Imagen o logo del comercio */}
      <section>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Imagen del comercio
        </p>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center shrink-0">
              {vistaPrevia || imagenComercio ? (
                <img
                  src={vistaPrevia || imagenComercio}
                  alt="Imagen del comercio"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-gray-400">
                  <ImagePlus size={30} />
                  <span className="text-xs mt-1">Sin imagen</span>
                </div>
              )}

              <div className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-white shadow flex items-center justify-center">
                <Camera size={15} className="text-proxmi" />
              </div>
            </div>

            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-sm font-semibold text-gray-900">
                Logo o fotografía del negocio
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Selecciona una imagen para identificar tu establecimiento en
                Proxmi.
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Formatos JPG, PNG o WebP. Máximo 5 MB.
              </p>

              <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-proxmi text-white text-sm font-semibold hover:opacity-90">
                  <Camera size={16} />
                  Seleccionar imagen
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={seleccionarFoto}
                    className="hidden"
                  />
                </label>

                {fotoSeleccionada && (
                  <button
                    type="button"
                    onClick={() => {
                      setFotoSeleccionada(null);
                      setErrorFoto("");
                      setMensajeFoto("");
                    }}
                    disabled={subiendoFoto}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm hover:bg-gray-50"
                  >
                    <X size={16} />
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          </div>

          {fotoSeleccionada && (
            <div className="mt-4 p-3 bg-gray-50 rounded-xl flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-700">
                  Imagen seleccionada
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {fotoSeleccionada.name}
                </p>
              </div>

              <button
                type="button"
                onClick={subirFoto}
                disabled={subiendoFoto}
                className="shrink-0 bg-proxmi text-white rounded-lg px-4 py-2 text-xs font-semibold flex items-center gap-2 hover:opacity-90 disabled:opacity-60"
              >
                {subiendoFoto ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                {subiendoFoto ? "Subiendo..." : "Guardar imagen"}
              </button>
            </div>
          )}

          {errorFoto && (
            <p className="mt-3 text-sm text-red-600">{errorFoto}</p>
          )}

          {mensajeFoto && (
            <p className="mt-3 text-sm text-green-600">{mensajeFoto}</p>
          )}
        </div>
      </section>

      {/* Información del negocio */}
      <section>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Perfil del comercio
        </p>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-proxmi-50 rounded-xl flex items-center justify-center">
                <Globe size={18} className="text-proxmi" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-900 text-sm">
                  Información del negocio
                </p>
                <p className="text-xs text-gray-400">
                  Nombre, dirección, ubicación y descripción
                </p>
              </div>

              {!mostrarFormulario && (
                <button
                  onClick={() => {
                    setError("");
                    setMensaje("");
                    setMostrarFormulario(true);
                  }}
                  className="text-sm font-semibold text-proxmi hover:underline"
                >
                  Editar
                </button>
              )}
            </div>

            {mostrarFormulario ? (
              <form onSubmit={guardarPerfil} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre del negocio
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    rows={3}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Describe tu negocio..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dirección
                  </label>
                  <input
                    type="text"
                    maxLength={255}
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={16} className="text-proxmi" />
                    <label className="text-sm font-medium text-gray-700">
                      Ubicación del establecimiento
                    </label>
                  </div>

                  <p className="text-xs text-gray-500 mb-3">
                    Haz clic en el mapa para colocar el marcador en la
                    ubicación exacta de tu negocio.
                  </p>

                  <div className="h-72 rounded-xl overflow-hidden border border-gray-200">
                    <MapContainer
                      center={centroMapa}
                      zoom={latitud !== null ? 16 : 12}
                      scrollWheelZoom
                      className="h-full w-full"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />

                      <SelectorUbicacion onSelect={seleccionarUbicacion} />

                      {latitud !== null && longitud !== null && (
                        <Marker
                          position={[latitud, longitud]}
                          icon={markerIcon}
                          draggable
                          eventHandlers={{
                            dragend: (event) => {
                              const posicion = event.target.getLatLng();
                              seleccionarUbicacion(
                                posicion.lat,
                                posicion.lng,
                              );
                            },
                          }}
                        />
                      )}
                    </MapContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        Latitud
                      </label>
                      <input
                        type="text"
                        value={latitud ?? "Sin seleccionar"}
                        readOnly
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        Longitud
                      </label>
                      <input
                        type="text"
                        value={longitud ?? "Sin seleccionar"}
                        readOnly
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-600"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (comercio) {
                        setNombre(comercio.nombre || "");
                        setDescripcion(comercio.descripcion || "");
                        setDireccion(comercio.direccion || "");
                        setLatitud(
                          comercio.latitud !== null
                            ? Number(comercio.latitud)
                            : null,
                        );
                        setLongitud(
                          comercio.longitud !== null
                            ? Number(comercio.longitud)
                            : null,
                        );
                      }

                      setMostrarFormulario(false);
                      setError("");
                    }}
                    className="flex-1 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    disabled={guardando}
                    className="flex-1 bg-proxmi text-white rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60"
                  >
                    {guardando ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    {guardando ? "Guardando..." : "Guardar cambios"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 border-t border-gray-100 pt-4">
                <div>
                  <p className="text-xs text-gray-400">Nombre</p>
                  <p className="text-sm font-medium text-gray-800">
                    {comercio?.nombre || "Sin información"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Descripción</p>
                  <p className="text-sm text-gray-700">
                    {comercio?.descripcion || "Sin descripción"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Dirección</p>
                  <p className="text-sm text-gray-700">
                    {comercio?.direccion || "Sin dirección"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Coordenadas</p>
                  <p className="text-sm text-gray-700">
                    {comercio?.latitud !== null &&
                    comercio?.latitud !== undefined &&
                    comercio?.longitud !== null &&
                    comercio?.longitud !== undefined
                      ? `${comercio.latitud}, ${comercio.longitud}`
                      : "Ubicación pendiente de configurar"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Otras opciones de configuración */}
      {sections.map(({ title, items }) => (
        <section key={title}>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            {title}
          </p>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {items.map(({ icon: Icon, label, desc }, index) => (
              <button
                key={label}
                type="button"
                disabled
                className={`w-full flex items-center gap-4 px-5 py-4 text-left opacity-60 cursor-not-allowed ${
                  index !== 0 ? "border-t border-gray-100" : ""
                }`}
                title="Esta funcionalidad todavía no está disponible"
              >
                <div className="w-10 h-10 bg-proxmi-50 rounded-xl flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-proxmi" />
                </div>

                <div>
                  <p className="font-semibold text-gray-900 text-sm">
                    {label}
                  </p>
                  <p className="text-xs text-gray-400">{desc}</p>
                </div>

                <div className="ml-auto text-gray-300">›</div>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
