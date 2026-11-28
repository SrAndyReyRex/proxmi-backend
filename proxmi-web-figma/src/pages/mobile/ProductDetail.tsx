
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Package,
  AlertCircle,
} from "lucide-react";

import { API_BASE_URL } from "../../config/api";

type Producto = {
  idProducto: number;
  idTienda: number;
  nombre: string;
  descripcion: string | null;
  categoria: string | null;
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

export default function ProductDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [producto, setProducto] = useState<Producto | null>(null);
  const [imagenUrl, setImagenUrl] = useState<string | null>(null);
  const [errorImagen, setErrorImagen] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [noDisponible, setNoDisponible] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelado = false;

    const cargarProducto = async () => {
      setCargando(true);
      setProducto(null);
      setImagenUrl(null);
      setErrorImagen(false);
      setNoDisponible(false);
      setError("");

      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/app/login", { replace: true });
        return;
      }

      if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        setError("El identificador del producto no es válido.");
        setCargando(false);
        return;
      }

      try {
        const respuesta = await fetch(
          `${API_BASE_URL}/api/productos/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const datos = await respuesta.json();

        if (cancelado) return;

        if (respuesta.status === 404) {
          setNoDisponible(true);
          return;
        }

        if (!respuesta.ok) {
          throw new Error(
            datos.mensaje || "No se pudo consultar el producto."
          );
        }

        const productoConsultado: Producto = datos.producto;

        // Impedimos mostrar productos inactivos.
        if (
          !productoConsultado ||
          !(
            productoConsultado.estado === true ||
            Number(productoConsultado.estado) === 1
          )
        ) {
          setNoDisponible(true);
          return;
        }

        setProducto(productoConsultado);

        // Consultamos la imagen asociada al producto.
        try {
          const respuestaImagen = await fetch(
            `${API_BASE_URL}/api/imagenes/producto/${productoConsultado.idProducto}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (cancelado) return;

          if (respuestaImagen.ok) {
            const datosImagen = await respuestaImagen.json();

            if (cancelado) return;

            const imagenes: Imagen[] = Array.isArray(datosImagen.imagenes)
              ? datosImagen.imagenes
              : [];

            if (imagenes.length > 0 && imagenes[0].url) {
              setImagenUrl(`${API_BASE_URL}${imagenes[0].url}`);
            }
          }
        } catch {
          // La imagen es opcional. Si falla su consulta,
          // seguimos mostrando la información del producto.
        }
      } catch (error) {
        if (!cancelado) {
          setError(
            error instanceof Error
              ? error.message
              : "Ocurrió un error al consultar el producto."
          );
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    };

    cargarProducto();

    return () => {
      cancelado = true;
    };
  }, [id, navigate]);

  const volverAlCatalogo = () => {
    navigate("/app/inicio");
  };

  const formatearPrecio = (precio: number | string) => {
    return Number(precio).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="min-h-full bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-proxmi px-5 pt-5 pb-6">
        <button
          onClick={volverAlCatalogo}
          className="flex items-center gap-2 text-white/90 text-sm font-medium"
        >
          <ArrowLeft size={20} />
          Volver al catálogo
        </button>

        <h1
          className="text-white text-xl font-bold mt-5"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Detalle del producto
        </h1>
      </header>

      {/* Contenido */}
      <main className="flex-1 px-4 py-5">
        {cargando ? (
          <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
            <div className="w-10 h-10 border-4 border-proxmi-100 border-t-proxmi rounded-full animate-spin mx-auto mb-4" />

            <p className="text-sm text-gray-500">
              Cargando información del producto...
            </p>
          </div>
        ) : noDisponible ? (
          <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} className="text-orange-500" />
            </div>

            <h2
              className="text-lg font-bold text-gray-900"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Producto no disponible
            </h2>

            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              Este producto ya no está disponible. Es posible que haya sido
              desactivado por el comercio.
            </p>

            <button
              onClick={volverAlCatalogo}
              className="w-full mt-6 bg-proxmi text-white font-semibold text-sm rounded-xl py-3"
            >
              Volver al catálogo
            </button>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} className="text-red-500" />
            </div>

            <h2 className="text-lg font-bold text-gray-900">
              No se pudo cargar el producto
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              {error}
            </p>

            <button
              onClick={volverAlCatalogo}
              className="w-full mt-6 bg-proxmi text-white font-semibold text-sm rounded-xl py-3"
            >
              Volver al catálogo
            </button>
          </div>
        ) : producto ? (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {/* Imagen del producto */}
            <div className="h-56 bg-gray-100 flex items-center justify-center overflow-hidden">
              {imagenUrl && !errorImagen ? (
                <img
                  src={imagenUrl}
                  alt={`Imagen de ${producto.nombre}`}
                  className="w-full h-full object-cover"
                  onError={() => setErrorImagen(true)}
                />
              ) : (
                <ShoppingBag size={64} className="text-gray-300" />
              )}
            </div>

            {/* Información */}
            <div className="p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-proxmi bg-proxmi-50 px-3 py-1.5 rounded-full">
                  {producto.categoria || "Producto"}
                </span>

                <span className="text-xs text-gray-400">
                  Código #{producto.idProducto}
                </span>
              </div>

              <h2
                className="text-xl font-bold text-gray-900 mt-4"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {producto.nombre}
              </h2>

              <p className="text-2xl font-bold text-proxmi mt-3">
                {formatearPrecio(producto.precio)}
              </p>

              <div className="border-t border-gray-100 my-5" />

              <h3 className="text-sm font-bold text-gray-900 mb-2">
                Descripción
              </h3>

              <p className="text-sm text-gray-500 leading-relaxed">
                {producto.descripcion?.trim() ||
                  "Este producto no cuenta con una descripción."}
              </p>

              <div className="border-t border-gray-100 my-5" />

              {/* Disponibilidad */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                  <Package size={20} className="text-blue-500" />
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Disponibilidad
                  </p>

                  <p className="text-sm font-semibold text-gray-900">
                    {Number(producto.stock) > 0
                      ? `${producto.stock} unidades disponibles`
                      : "Agotado"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-4">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                  <MapPin size={20} className="text-green-600" />
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Comercio
                  </p>

                  <p className="text-sm font-semibold text-gray-900">
                    Consulta su ubicación en el mapa de Proxmi.
                  </p>
                </div>
              </div>

              <button
                onClick={volverAlCatalogo}
                className="w-full mt-7 bg-proxmi text-white font-semibold text-sm rounded-xl py-3"
              >
                Volver a explorar productos
              </button>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
