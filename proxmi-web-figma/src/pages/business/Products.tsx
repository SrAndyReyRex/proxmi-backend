
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

interface Producto {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  categoria: string | null;
  precio: number | string;
  stock: number;
  estado: boolean | number | string;
}

interface Imagen {
  idImagen: number;
  nombreArchivo: string;
  url: string;
  hash: string | null;
  tipoEntidad: string;
  idEntidad: number;
}

type Filtro = "Todos" | "Bebidas" | "Panadería" | "Comida" | "Postres" | "Otros";

const categorias: Filtro[] = [
  "Todos",
  "Bebidas",
  "Panadería",
  "Comida",
  "Postres",
  "Otros",
];

const formatearPrecio = (precio: number | string) =>
  Number(precio).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  });

const esActivo = (estado: Producto["estado"]) =>
  estado === true || estado === 1 || estado === "1";

const obtenerEstado = (producto: Producto) => {
  if (!esActivo(producto.estado)) return "Inactivo";
  if (producto.stock === 0) return "Agotado";
  if (producto.stock <= 10) return "Bajo stock";
  return "Activo";
};

const statusColor: Record<string, string> = {
  Activo: "bg-proxmi-100 text-proxmi",
  "Bajo stock": "bg-reward-100 text-reward",
  Agotado: "bg-red-100 text-red-500",
  Inactivo: "bg-gray-100 text-gray-500",
};

const iconosCategoria: Record<string, string> = {
  Bebidas: "☕",
  Panadería: "🥐",
  Comida: "🥗",
  Postres: "🍰",
  Otros: "📦",
};

export default function Products() {
  const navigate = useNavigate();

  const [productos, setProductos] = useState<Producto[]>([]);
  const [imagenesPorProducto, setImagenesPorProducto] = useState<
    Record<number, string>
  >({});
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [eliminando, setEliminando] = useState<number | null>(null);

  const cargarImagenes = async (listaProductos: Producto[]) => {
    const productosActivos = listaProductos.filter((p) => esActivo(p.estado));

    const resultados = await Promise.all(
      productosActivos.map(async (producto) => {
        try {
          const respuesta = await fetch(
            `${API_BASE_URL}/api/imagenes/producto/${producto.idProducto}`
          );

          if (!respuesta.ok) return null;

          const datos = await respuesta.json();
          const imagenes: Imagen[] = Array.isArray(datos.imagenes)
            ? datos.imagenes
            : [];

          if (imagenes.length === 0) return null;

          // El backend ordena las imágenes de más reciente a más antigua.
          return {
            idProducto: producto.idProducto,
            url: imagenes[0].url,
          };
        } catch {
          // Si falla la consulta de una imagen, los demás productos siguen cargando.
          return null;
        }
      })
    );

    const nuevasImagenes: Record<number, string> = {};

    resultados.forEach((resultado) => {
      if (resultado) {
        nuevasImagenes[resultado.idProducto] = resultado.url;
      }
    });

    setImagenesPorProducto(nuevasImagenes);
  };

  const cargarProductos = async () => {
    try {
      setCargando(true);
      setError("");

      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/negocio/login");
        return;
      }

      const respuesta = await fetch(`${API_BASE_URL}/api/productos`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudieron cargar los productos.");
      }

      const listaProductos: Producto[] = Array.isArray(datos.datos)
        ? datos.datos
        : [];

      setProductos(listaProductos);

      // Cargamos las imágenes después de obtener los productos.
      await cargarImagenes(listaProductos);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al consultar los productos."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const productosFiltrados = useMemo(() => {
    return productos.filter((producto) => {
      const coincideNombre = producto.nombre
        .toLowerCase()
        .includes(busqueda.trim().toLowerCase());

      const coincideCategoria =
        filtro === "Todos" || producto.categoria === filtro;

      return coincideNombre && coincideCategoria;
    });
  }, [productos, busqueda, filtro]);

  const desactivarProducto = async (producto: Producto) => {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas desactivar "${producto.nombre}"?`
    );

    if (!confirmar) return;

    try {
      setEliminando(producto.idProducto);
      setError("");

      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/negocio/login");
        return;
      }

      const respuesta = await fetch(
        `${API_BASE_URL}/api/productos/${producto.idProducto}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo desactivar el producto.");
      }

      setProductos((actuales) =>
        actuales.map((p) =>
          p.idProducto === producto.idProducto
            ? { ...p, estado: false }
            : p
        )
      );

      // Quitamos su imagen del listado visual.
      setImagenesPorProducto((actuales) => {
        const nuevas = { ...actuales };
        delete nuevas[producto.idProducto];
        return nuevas;
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al desactivar el producto."
      );
    } finally {
      setEliminando(null);
    }
  };

  const productosActivos = productos.filter((p) => esActivo(p.estado)).length;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Productos
          </h1>
          <p className="text-sm text-gray-500">
            {productos.length} productos registrados · {productosActivos} activos
          </p>
        </div>

        <button
          onClick={() => navigate("/negocio/productos/nuevo")}
          className="flex items-center gap-2 bg-proxmi text-white font-semibold px-4 py-2.5 rounded-xl text-sm shadow-sm"
        >
          <Plus size={16} />
          Agregar producto
        </button>
      </div>

      {/* Search + filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-48 bg-gray-50 rounded-xl px-3 py-2.5">
            <Search size={15} className="text-gray-400" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"
              placeholder="Buscar productos..."
            />
          </div>

          {categorias.map((categoria) => (
            <button
              key={categoria}
              onClick={() => setFiltro(categoria)}
              className={`text-sm px-3 py-2 rounded-xl font-medium transition-colors ${
                filtro === categoria
                  ? "bg-proxmi text-white"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {categoria}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-600">
          {error}
          <button
            onClick={cargarProductos}
            className="ml-2 font-semibold underline"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["Producto", "Categoría", "Precio", "Stock", "Estado", "Acciones"].map(
                (h) => (
                  <th
                    key={h}
                    className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>

          <tbody>
            {cargando ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-500">
                  Cargando productos...
                </td>
              </tr>
            ) : productosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center">
                  <p className="text-sm font-semibold text-gray-700">
                    {productos.length === 0
                      ? "Todavía no tienes productos registrados"
                      : "No se encontraron productos"}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {productos.length === 0
                      ? "Agrega tu primer producto para comenzar."
                      : "Prueba con otro nombre o categoría."}
                  </p>
                </td>
              </tr>
            ) : (
              productosFiltrados.map((p, i) => {
                const estadoProducto = obtenerEstado(p);
                const imagen = imagenesPorProducto[p.idProducto];

                return (
                  <tr
                    key={p.idProducto}
                    className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${
                      i === productosFiltrados.length - 1 ? "border-b-0" : ""
                    }`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 shrink-0 bg-proxmi-50 rounded-xl flex items-center justify-center overflow-hidden">
                          {imagen ? (
                            <img
                              src={`${API_BASE_URL}${imagen}`}
                              alt={p.nombre}
                              className="w-full h-full object-cover"
                              onError={() => {
                                setImagenesPorProducto((actuales) => {
                                  const nuevas = { ...actuales };
                                  delete nuevas[p.idProducto];
                                  return nuevas;
                                });
                              }}
                            />
                          ) : (
                            <span className="text-xl">
                              {iconosCategoria[p.categoria || "Otros"] || "📦"}
                            </span>
                          )}
                        </div>

                        <span className="font-semibold text-gray-900 text-sm whitespace-nowrap">
                          {p.nombre}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {p.categoria || "Sin categoría"}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-900 whitespace-nowrap">
                      {formatearPrecio(p.precio)}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                      {p.stock} un.
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          statusColor[estadoProducto]
                        }`}
                      >
                        {estadoProducto}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            navigate(`/negocio/productos/${p.idProducto}/editar`)
                          }
                          title="Editar producto"
                          className="w-8 h-8 bg-gray-100 hover:bg-proxmi-50 hover:text-proxmi rounded-lg flex items-center justify-center text-gray-500 transition-colors"
                        >
                          <Edit size={14} />
                        </button>

                        <button
                          onClick={() => desactivarProducto(p)}
                          disabled={!esActivo(p.estado) || eliminando === p.idProducto}
                          title={
                            esActivo(p.estado)
                              ? "Desactivar producto"
                              : "Producto desactivado"
                          }
                          className="w-8 h-8 bg-gray-100 hover:bg-red-50 hover:text-red-500 rounded-lg flex items-center justify-center text-gray-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
