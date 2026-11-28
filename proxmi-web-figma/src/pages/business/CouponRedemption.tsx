
import { useState } from "react";
import { Ticket, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

interface CuponCanjeado {
  codigo?: string;
  nombreRecompensa?: string;
  nombreReto?: string;
  estado?: string;
}

export default function CouponRedemption() {
  const [codigo, setCodigo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cupon, setCupon] = useState<CuponCanjeado | null>(null);

  const canjearCupon = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setMensaje("");
    setCupon(null);

    const codigoLimpio = codigo.trim().toUpperCase();

    if (!codigoLimpio) {
      setError("Ingresa el código del cupón.");
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      setError("Tu sesión ha expirado. Inicia sesión nuevamente.");
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(
        `${API_BASE_URL}/api/cupones/utilizar`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            codigo: codigoLimpio,
          }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo canjear el cupón."
        );
      }

      setCupon(datos.cupon || null);
      setMensaje(
        datos.mensaje || "El cupón se canjeó correctamente."
      );
      setCodigo("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al canjear el cupón."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-proxmi-50 rounded-xl flex items-center justify-center">
          <Ticket size={20} className="text-proxmi" />
        </div>

        <div>
          <h2
            className="font-bold text-gray-900 text-lg"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Canjear cupón
          </h2>
          <p className="text-xs text-gray-500">
            Valida los cupones que presentan tus compradores.
          </p>
        </div>
      </div>

      <form onSubmit={canjearCupon} className="mt-5">
        <label
          htmlFor="codigo-cupon"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Código del cupón
        </label>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="codigo-cupon"
            type="text"
            value={codigo}
            onChange={(e) => {
              setCodigo(e.target.value.toUpperCase());
              setError("");
              setMensaje("");
              setCupon(null);
            }}
            placeholder="Ej. PROX-A1B2C3D4"
            maxLength={50}
            autoComplete="off"
            required
            className="flex-1 min-w-0 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-proxmi"
          />

          <button
            type="submit"
            disabled={cargando || !codigo.trim()}
            className="flex items-center justify-center gap-2 bg-proxmi text-white px-5 py-3 rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {cargando ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                Validando...
              </>
            ) : (
              <>
                <Ticket size={16} />
                Canjear cupón
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3">
          <AlertCircle size={17} className="shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {mensaje && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-green-700">
            <CheckCircle2 size={18} />
            <p className="font-semibold text-sm">{mensaje}</p>
          </div>

          {cupon && (
            <div className="mt-3 pt-3 border-t border-green-200 space-y-1">
              {cupon.codigo && (
                <p className="text-sm text-green-800">
                  <span className="font-semibold">Código:</span>{" "}
                  {cupon.codigo}
                </p>
              )}

              {cupon.nombreRecompensa && (
                <p className="text-sm text-green-800">
                  <span className="font-semibold">Recompensa:</span>{" "}
                  {cupon.nombreRecompensa}
                </p>
              )}

              {cupon.nombreReto && (
                <p className="text-sm text-green-800">
                  <span className="font-semibold">Reto:</span>{" "}
                  {cupon.nombreReto}
                </p>
              )}

              <p className="text-xs font-semibold text-green-700 uppercase pt-1">
                Estado: {cupon.estado || "utilizado"}
              </p>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-4">
        Cada cupón solamente puede utilizarse una vez y debe pertenecer a tu comercio.
      </p>
    </section>
  );
}
