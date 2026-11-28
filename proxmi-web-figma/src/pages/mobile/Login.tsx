
import { useNavigate } from "react-router";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import ProxmiLogo from "../../components/ProxmiLogo";
import { API_BASE_URL } from "../../config/api";

export default function Login() {
  const navigate = useNavigate();

  const [show, setShow] = useState(false);
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const iniciarSesion = async () => {
    setError("");

    if (!correo.trim() || !password) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }

    setCargando(true);

    try {
      const respuesta = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          correo: correo.trim(),
          password,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo iniciar sesión.");
      }

      if (datos.usuario.rol !== "comprador") {
        throw new Error("Esta cuenta no pertenece a un comprador.");
      }

      sessionStorage.setItem("token", datos.token);
      sessionStorage.setItem("usuario", JSON.stringify(datos.usuario));

      navigate("/app/inicio");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al iniciar sesión."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-white px-6 py-4">
      <button
        onClick={() => navigate("/app")}
        className="self-start p-1 -ml-1 text-gray-400 mb-6"
      >
        <ChevronLeft size={24} />
      </button>

      <div className="mb-8">
        <ProxmiLogo size={36} />

        <h1
          className="text-2xl font-bold text-gray-900 mt-6 mb-1"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Iniciar sesión
        </h1>

        <p className="text-gray-500 text-sm">
          Bienvenido de nuevo. Ingresa tus datos.
        </p>
      </div>

      <div className="space-y-4 flex-1">
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
            Correo electrónico
          </label>

          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
            placeholder="tu@correo.com"
            autoComplete="email"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
            Contraseña
          </label>

          <div className="relative">
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
              placeholder="Tu contraseña"
              autoComplete="current-password"
            />

            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-500" role="alert">
            {error}
          </p>
        )}

        <div className="text-right">
          <button
            type="button"
            className="text-proxmi text-sm font-medium"
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        <button
          onClick={iniciarSesion}
          disabled={cargando}
          className="w-full bg-proxmi text-white font-semibold py-3.5 rounded-2xl text-base disabled:opacity-60"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          {cargando ? "Iniciando sesión..." : "Ingresar"}
        </button>

        <button
          onClick={() => navigate("/app/registro")}
          className="w-full text-center text-sm text-gray-500"
        >
          ¿No tienes cuenta?{" "}
          <span className="text-proxmi font-semibold">Crear una cuenta</span>
        </button>
      </div>
    </div>
  );
}
