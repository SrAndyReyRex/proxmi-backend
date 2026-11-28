
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import ProxmiLogo from "../../components/ProxmiLogo";
import { Eye, EyeOff } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

export default function BusinessLogin() {
  const navigate = useNavigate();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const iniciarSesion = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();

    setError("");

    if (!correo.trim() || !password) {
      setError("Por favor, completa todos los campos.");
      return;
    }

    setCargando(true);

    try {
      const respuesta = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            correo: correo.trim(),
            password,
          }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo iniciar sesión."
        );
      }

      if (
        !datos.token ||
        !datos.usuario ||
        datos.usuario.rol !== "comercio"
      ) {
        throw new Error(
          "Esta cuenta no pertenece a un comercio."
        );
      }

      sessionStorage.setItem("token", datos.token);
      sessionStorage.setItem(
        "usuario",
        JSON.stringify(datos.usuario)
      );

      navigate("/negocio/dashboard");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Error al iniciar sesión."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-full flex">
      {/* Left panel */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-b from-proxmi-600 to-proxmi flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="absolute rounded-full border border-white opacity-10"
              style={{
                width: i * 300,
                height: i * 300,
                bottom: "-150px",
                right: "-150px",
              }}
            />
          ))}
        </div>

        <ProxmiLogo size={44} dark />

        <div className="relative">
          <h2
            className="text-4xl font-bold text-white mb-4 leading-tight"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Conecta tu negocio con miles de caminantes
          </h2>

          <p className="text-proxmi-100 text-lg leading-relaxed">
            Gestiona retos, productos y analítica para atraer clientes
            locales a través de Proxmi.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4">
            {[
              { value: "+2.400", label: "Usuarios activos" },
              { value: "68%", label: "Tasa de conversión" },
              { value: "850", label: "Comercios aliados" },
              { value: "12k", label: "Retos completados/mes" },
            ].map(({ value, label }) => (
              <div key={label} className="bg-white/10 rounded-2xl p-4">
                <p
                  className="text-3xl font-bold text-white"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {value}
                </p>
                <p className="text-proxmi-100 text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-proxmi-100 text-sm relative">
          © 2026 Proxmi · Bogotá, Colombia
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <ProxmiLogo size={36} />
          </div>

          <div className="mb-8">
            <h1
              className="text-2xl font-bold text-gray-900 mb-1"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Portal para comercios
            </h1>

            <p className="text-gray-500 text-sm">
              Ingresa para gestionar tu negocio en Proxmi.
            </p>
          </div>

          <form onSubmit={iniciarSesion} className="space-y-4">
            <div>
              <label
                htmlFor="correo"
                className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block"
              >
                Correo electrónico
              </label>

              <input
                id="correo"
                type="email"
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
                placeholder="correo@ejemplo.com"
                autoComplete="username"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block"
              >
                Contraseña
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={mostrarPassword ? "text" : "password"}
                  value={password}
                  onChange={(evento) => setPassword(evento.target.value)}
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-proxmi focus:ring-2 focus:ring-proxmi-100"
                />

                <button
                  type="button"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  aria-label={
                    mostrarPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {mostrarPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>

            <div className="text-right">
              <span className="text-gray-400 text-sm">
                ¿Olvidaste tu contraseña?
              </span>
            </div>

            {error && (
              <p
                role="alert"
                className="text-red-600 text-sm text-center"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full mt-2 bg-proxmi text-white font-bold py-3.5 rounded-xl text-base disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {cargando ? "Iniciando sesión..." : "Iniciar sesión"}
            </button>
          </form>

          <div className="mt-6 p-4 bg-proxmi-50 rounded-xl">
            <p className="text-xs text-proxmi-600 text-center">
              ¿Aún no tienes una cuenta comercial?{" "}
              <span className="font-semibold">
                Regístrate aquí
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
