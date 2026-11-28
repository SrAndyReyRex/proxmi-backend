
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ChevronLeft, Upload, X, Image as ImageIcon } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

interface Producto {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  categoria: string | null;
  precio: number;
  stock: number;
  estado: boolean | number;
}

interface ImagenProducto {
  idImagen: number;
  nombreArchivo: string;
  url: string;
}

const obtenerIdProducto = (datos: any): number => {
  return Number(
    datos.idProducto ??
    datos.producto?.idProducto ??
    datos.datos?.idProducto ??
    datos.producto?.id
  );
};

export default function AddProduct() {
  const navigate = useNavigate();
  const { id } = useParams();

  const modoEdicion = Boolean(id);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [categoria, setCategoria] = useState("");

  const [estado, setEstado] = useState(true);
  const [cargando, setCargando] = useState(modoEdicion);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [imagen, setImagen] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState("");
  const [imagenActual, setImagenActual] =
    useState<ImagenProducto | null>(null);

  // Permite reintentar la subida sin crear nuevamente el producto.
  const [productoCreadoId, setProductoCreadoId] =
    useState<number | null>(null);

  useEffect(() => {
    if (!vistaPrevia) return;

    return () => URL.revokeObjectURL(vistaPrevia);
  }, [vistaPrevia]);

  useEffect(() => {
    if (!modoEdicion || !id) return;

    const cargarProducto = async () => {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          navigate("/negocio/login");
          return;
        }

        const respuesta = await fetch(
          `${API_BASE_URL}/api/productos/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            datos.mensaje || "No se pudo consultar el producto."
          );
        }

        const producto: Producto = datos.producto;

        setNombre(producto.nombre);
        setDescripcion(producto.descripcion || "");
        setPrecio(String(producto.precio));
        setStock(String(producto.stock));
        setCategoria(producto.categoria || "");
        setEstado(
          producto.estado === true ||
          producto.estado === 1

        );

        // Consultar las imÃ¡genes asociadas al producto.
        const respuestaImagenes = await fetch(
          `${API_BASE_URL}/api/imagenes/producto/${id}`
        );

        if (respuestaImagenes.ok) {
          const datosImagenes = await respuestaImagenes.json();

          if (datosImagenes.imagenes?.length > 0) {
            setImagenActual(datosImagenes.imagenes[0]);
          }
        }

      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "OcurriÃ³ un error al cargar el producto."
        );
      } finally {
        setCargando(false);
      }
    };

    cargarProducto();
  }, [id, modoEdicion, navigate]);

  const seleccionarImagen = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const archivo = e.target.files?.[0];

    if (!archivo) return;

    setError("");
    setMensaje("");

    const formatosPermitidos = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
      setError("Solo se permiten imÃ¡genes JPG, PNG o WebP.");
      e.target.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setError("La imagen no puede superar los 5 MB.");
      e.target.value = "";
      return;
    }

    setImagen(archivo);
    setVistaPrevia(URL.createObjectURL(archivo));
  };

  const quitarImagenSeleccionada = () => {
    setImagen(null);
    setVistaPrevia("");
  };

  const subirImagenProducto = async (
    idProducto: number,
    token: string
  ) => {
    if (!imagen) return;

    const formulario = new FormData();

    formulario.append("tipoEntidad", "producto");
    formulario.append("idEntidad", String(idProducto));
    formulario.append("imagen", imagen);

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

    if (!respuesta.ok) {
      throw new Error(
        datos.mensaje || "No se pudo subir la imagen."
      );
    }

    return datos;
  };

  const guardarProducto = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    const precioNumerico = Number(precio);
    const stockNumerico = Number(stock);

    if (!nombre.trim()) {
      setError("El nombre del producto es obligatorio.");
      return;
    }

    if (
      precio.trim() === "" ||
      !Number.isFinite(precioNumerico) ||
      precioNumerico < 0 ||
      !/^\d+(\.\d{1,2})?$/.test(precio.trim())
    ) {
      setError("Ingresa un precio vÃ¡lido con mÃ¡ximo dos decimales.");
      return;
    }

    if (
      stock.trim() === "" ||
      !Number.isInteger(stockNumerico) ||
      stockNumerico < 0
    ) {
      setError(
        "El stock debe ser un nÃºmero entero igual o mayor que cero."
      );
      return;
    }

    if (!categoria) {
      setError("Selecciona una categorÃ­a.");
      return;
    }

    try {
      setGuardando(true);

      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/negocio/login");
        return;
      }

      let idProducto: number;

      // Si el producto ya se creÃ³, solo reintentamos la imagen.
      if (productoCreadoId) {
        idProducto = productoCreadoId;

      } else {
        const producto = {
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || null,
          categoria,
          precio: precioNumerico,
          stock: stockNumerico,
          ...(modoEdicion ? { estado } : {}),
        };

        const respuesta = await fetch(
          modoEdicion
            ? `${API_BASE_URL}/api/productos/${id}`
            : `${API_BASE_URL}/api/productos`,
          {
            method: modoEdicion ? "PUT" : "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(producto),
          }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            datos.mensaje || "No se pudo guardar el producto."
          );
        }

        idProducto = modoEdicion
          ? Number(id)
          : obtenerIdProducto(datos);

        if (!Number.isInteger(idProducto) || idProducto <= 0) {
          throw new Error(
            "El producto se guardÃ³, pero el servidor no devolviÃ³ su ID. No se pudo asociar la imagen."
          );
        }

        if (!modoEdicion) {
          setProductoCreadoId(idProducto);
        }
      }

      // La imagen es opcional.
      if (imagen) {
        try {
          await subirImagenProducto(idProducto, token);
        } catch (errorImagen) {
          setMensaje(
            "El producto se guardÃ³ correctamente, pero no se pudo subir la imagen. Puedes intentarlo nuevamente."
          );

          setError(
            errorImagen instanceof Error
              ? errorImagen.message
              : "Error al subir la imagen."
          );

          return;
        }
      }

      navigate("/negocio/productos");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "OcurriÃ³ un error al guardar el producto."
      );
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <div className="p-6 text-sm text-gray-500">
        Cargando informaciÃ³n del producto...
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 bg-white border border-gray-200 rounded-xl flex items-center justify-center shadow-sm text-gray-500 hover:text-gray-900"
        >
          <ChevronLeft size={18} />
        </button>

        <div>
          <h1
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            {modoEdicion ? "Editar producto" : "Agregar producto"}
          </h1>
          <p className="text-sm text-gray-500">
            {modoEdicion
              ? "Actualiza la informaciÃ³n de tu producto"
              : "Completa la informaciÃ³n del nuevo producto"}
          </p>
        </div>
      </div>

      <form
        onSubmit={guardarProducto}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5"
      >
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">
            Imagen del producto
          </label>

          <div className="border-2 border-dashed border-gray-200 rounded-2xl min-h-36 flex flex-col items-center justify-center gap-2 bg-gray-50 p-4">
            {vistaPrevia || imagenActual ? (
              <div className="relative w-full max-w-xs">
                <img
                  src={
                    vistaPrevia ||
                    `${API_BASE_URL}${imagenActual?.url}`
                  }
                  alt="Vista previa del producto"
                  className="w-full h-36 object-contain rounded-xl bg-white"
                />

                {imagen && (
                  <button
                    type="button"
                    onClick={quitarImagenSeleccionada}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white shadow flex items-center justify-center text-gray-600 hover:text-red-600"
                    aria-label="Quitar imagen seleccionada"
                  >
                    <X size={16} />
                  </button>
                )}

                <p className="text-xs text-gray-500 text-center mt-2">
                  {imagen
                    ? imagen.name
                    : "Imagen actualmente asociada"}
                </p>
              </div>
            ) : (
              <>
                <div className="w-10 h-10 bg-white rounded-xl shadow flex items-center justify-center">
                  <ImageIcon size={18} className="text-gray-400" />
                </div>

                <p className="text-sm text-gray-500">
                  Selecciona una imagen para tu producto
                </p>
              </>
            )}

            <label className="cursor-pointer inline-flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100">
              <Upload size={16} />
              {imagenActual || imagen
                ? "Seleccionar otra imagen"
                : "Elegir imagen"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={seleccionarImagen}
                className="hidden"
              />
            </label>

            <p className="text-xs text-gray-400">
              JPG, PNG o WebP Â· MÃ¡ximo 5 MB
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Nombre del producto
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              maxLength={150}
              required
              placeholder="Ej. CafÃ© americano"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
            />
          </div>

          <div className="col-span-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              DescripciÃ³n
            </label>
            <textarea
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe tu producto..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Precio (COP)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              required
              placeholder="0"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Stock disponible
            </label>
            <input
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
              placeholder="0"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
            />
          </div>

          <div className="col-span-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              CategorÃ­a
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100 bg-white"
            >
              <option value="">Seleccionar categorÃ­a</option>
              <option value="Bebidas">Bebidas</option>
              <option value="PanaderÃ­a">PanaderÃ­a</option>
              <option value="Comida">Comida</option>
              <option value="Postres">Postres</option>
              <option value="Otros">Otros</option>
            </select>
          </div>

          {modoEdicion && (
            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                Estado del producto
              </label>
              <select
                value={estado ? "activo" : "inactivo"}
                onChange={(e) => setEstado(e.target.value === "activo")}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          )}
        </div>

        {mensaje && (
          <div className="rounded-xl bg-yellow-50 border border-yellow-100 p-3 text-sm text-yellow-700">
            {mensaje}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={guardando}
            className="flex-1 bg-proxmi text-white font-bold py-3 rounded-xl text-sm disabled:opacity-60"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            {guardando
              ? "Guardando..."
              : modoEdicion
                ? "Guardar cambios"
                : productoCreadoId
                  ? "Reintentar subida"
                  : "Guardar producto"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/negocio/productos")}
            className="px-6 border border-gray-200 text-gray-600 font-semibold py-3 rounded-xl text-sm hover:bg-gray-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
