import { useNavigate } from "react-router";
import ProxmiLogo from "../components/ProxmiLogo";
import { Smartphone, Monitor, ArrowRight } from "lucide-react";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-full flex flex-col items-center justify-center bg-gradient-to-br from-proxmi-50 to-white p-8">
      <div className="max-w-lg w-full text-center">
        <div className="flex justify-center mb-6">
          <ProxmiLogo size={56} />
        </div>
        <h1
          className="text-4xl font-bold text-gray-900 mb-2"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Bienvenido a Proxmi
        </h1>
        <p className="text-gray-500 mb-10 text-lg">
          Camina, descubre y gana. Selecciona una experiencia para continuar.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate("/app")}
            className="group bg-white border-2 border-gray-100 rounded-2xl p-6 text-left hover:border-proxmi hover:shadow-lg transition-all"
          >
            <div className="w-12 h-12 bg-proxmi-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-proxmi-100 transition-colors">
              <Smartphone size={24} className="text-proxmi" />
            </div>
            <h2
              className="text-lg font-bold text-gray-900 mb-1"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              App Compradores
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Camina, completa retos y gana recompensas en comercios locales.
            </p>
            <div className="flex items-center gap-1 text-proxmi text-sm font-semibold">
              Ver prototipo <ArrowRight size={14} />
            </div>
          </button>

          <button
            onClick={() => navigate("/negocio/login")}
            className="group bg-white border-2 border-gray-100 rounded-2xl p-6 text-left hover:border-proxmi hover:shadow-lg transition-all"
          >
            <div className="w-12 h-12 bg-proxmi-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-proxmi-100 transition-colors">
              <Monitor size={24} className="text-proxmi" />
            </div>
            <h2
              className="text-lg font-bold text-gray-900 mb-1"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Dashboard Comercios
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Gestiona productos, retos, analítica y publicidad hiperlocal.
            </p>
            <div className="flex items-center gap-1 text-proxmi text-sm font-semibold">
              Ver prototipo <ArrowRight size={14} />
            </div>
          </button>
        </div>

        <p className="mt-8 text-xs text-gray-400">
          Prototipo académico — Proyecto de Ingeniería de Software
        </p>
      </div>
    </div>
  );
}
