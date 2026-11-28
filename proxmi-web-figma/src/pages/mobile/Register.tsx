
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import ProxmiLogo from "../../components/ProxmiLogo";
import { API_BASE_URL } from "../../config/api";

export default function Register() {
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const registrar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setExito("");

    if (!nombre.trim() || !correo.trim() || !password || !confirmarPassword) {
      setError("Completa todos los campos.");
      return;
    }

    if (password.length < 12) {
      setError("La contraseña debe tener al menos 12 caracteres.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("La contraseña supera el máximo permitido de 72 bytes.");
      return;
    }

    if (password !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(`${API_BASE_URL}/api/auth/registro`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim().toLowerCase(),
          password,
          rol: "comprador",
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No fue posible crear la cuenta."
        );
      }

      setExito("¡Tu cuenta se creó correctamente! Ahora puedes iniciar sesión.");

      setNombre("");
      setCorreo("");
      setPassword("");
      setConfirmarPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al comunicarse con el servidor."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-white px-6 py-4">
      <button
        onClick={() => navigate("/app")}
        className="self-start p-1 -ml-1 text-gray-400 mb-4"
      >
        <ChevronLeft size={24} />
      </button>

      <div className="mb-6">
        <ProxmiLogo size={32} />

        <h1
          className="text-2xl font-bold text-gray-900 mt-5 mb-1"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Crear cuenta
        </h1>

        <p className="text-gray-500 text-sm">
          Únete y empieza a ganar recompensas caminando.
        </p>
      </div>

      <form onSubmit={registrar} className="flex flex-col flex-1">
        <div className="space-y-3 flex-1">
          {/* Nombre */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Nombre completo
            </label>

            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Carlos Rodríguez"
              autoComplete="name"
              maxLength={120}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
            />
          </div>

          {/* Correo */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Correo electrónico
            </label>

            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="carlos@ejemplo.co"
              autoComplete="email"
              maxLength={254}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
            />
          </div>

          {/* Contraseña */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Contraseña
            </label>

            <div className="relative">
              <input
                type={mostrarPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 12 caracteres"
                autoComplete="new-password"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
              />

              <button
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {mostrarPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirmar contraseña */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Confirmar contraseña
            </label>

            <div className="relative">
              <input
                type={mostrarConfirmacion ? "text" : "password"}
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                placeholder="Repite tu contraseña"
                autoComplete="new-password"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
              />

              <button
                type="button"
                onClick={() => setMostrarConfirmacion(!mostrarConfirmacion)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                aria-label={mostrarConfirmacion ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {mostrarConfirmacion ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed">
            Al crear tu cuenta aceptas nuestros{" "}
            <span className="text-proxmi">Términos de servicio</span> y{" "}
            <span className="text-proxmi">Política de privacidad</span>.
          </p>

          {/* Mensajes */}
          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-3 py-2.5 text-xs"
            >
              {error}
            </div>
          )}

          {exito && (
            <div
              role="status"
              className="bg-green-50 border border-green-100 text-green-700 rounded-xl px-3 py-2.5 text-xs"
            >
              {exito}
            </div>
          )}
        </div>

        <div className="mt-6 space-y-3">
          {exito ? (
            <button
              type="button"
              onClick={() => navigate("/app/login")}
              className="w-full bg-proxmi text-white font-semibold py-3.5 rounded-2xl text-base"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Ir a iniciar sesión
            </button>
          ) : (
            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-proxmi text-white font-semibold py-3.5 rounded-2xl text-base disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {cargando ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate("/app/login")}
            className="w-full text-center text-sm text-gray-500"
          >
            Ya tengo una cuenta{" "}
            <span className="text-proxmi font-semibold">Iniciar sesión</span>
          </button>
        </div>
      </form>
    </div>
  );
}
