import { useNavigate } from "react-router";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Hero */}
      <div className="flex-1 bg-gradient-to-b from-proxmi-50 to-white flex flex-col items-center justify-center px-8 pt-8 pb-4">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <svg width="48" height="48" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="#16A34A" />
            <path d="M20 8C14 8 9 13 9 20C9 23 10.5 25.5 12.5 27L16 23C14.8 21.8 14 20.5 14 19C14 15.7 16.7 13 20 13C23.3 13 26 15.7 26 19C26 20.5 25.2 21.8 24 23L27.5 27C29.5 25.5 31 23 31 20C31 13 26 8 20 8Z" fill="white"/>
            <circle cx="20" cy="27" r="4" fill="white" opacity="0.9"/>
          </svg>
          <span className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Proxmi
          </span>
        </div>

        {/* Illustration */}
        <svg width="240" height="200" viewBox="0 0 240 200" fill="none" className="mb-8">
          {/* Background city */}
          <rect x="0" y="130" width="240" height="70" rx="0" fill="#F0FDF4"/>
          {/* Buildings */}
          <rect x="10" y="80" width="30" height="50" rx="4" fill="#DCFCE7"/>
          <rect x="15" y="88" width="6" height="8" rx="1" fill="#86EFAC"/>
          <rect x="25" y="88" width="6" height="8" rx="1" fill="#86EFAC"/>
          <rect x="50" y="60" width="40" height="70" rx="4" fill="#BBF7D0"/>
          <rect x="56" y="70" width="8" height="10" rx="1" fill="#4ADE80"/>
          <rect x="70" y="70" width="8" height="10" rx="1" fill="#4ADE80"/>
          <rect x="56" y="86" width="8" height="10" rx="1" fill="#4ADE80"/>
          <rect x="70" y="86" width="8" height="10" rx="1" fill="#4ADE80"/>
          <rect x="100" y="90" width="25" height="40" rx="4" fill="#DCFCE7"/>
          <rect x="160" y="70" width="35" height="60" rx="4" fill="#BBF7D0"/>
          <rect x="200" y="85" width="30" height="45" rx="4" fill="#DCFCE7"/>

          {/* Road */}
          <rect x="0" y="128" width="240" height="6" fill="#E5E7EB"/>
          <rect x="40" y="130" width="20" height="2" fill="white"/>
          <rect x="110" y="130" width="20" height="2" fill="white"/>
          <rect x="180" y="130" width="20" height="2" fill="white"/>

          {/* Person walking */}
          <circle cx="80" cy="108" r="8" fill="#16A34A"/>
          <path d="M80 116 L80 128" stroke="#16A34A" strokeWidth="3" strokeLinecap="round"/>
          <path d="M80 120 L73 126" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M80 120 L87 126" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M80 128 L75 136" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M80 128 L85 136" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round"/>

          {/* Store marker */}
          <ellipse cx="150" cy="75" rx="20" ry="20" fill="#16A34A" opacity="0.15"/>
          <circle cx="150" cy="75" r="14" fill="#16A34A"/>
          <path d="M144 72 L150 66 L156 72 L154 78 H146 Z" fill="white"/>
          <rect x="148" y="74" width="4" height="4" fill="#16A34A"/>

          {/* Dotted path */}
          {[88, 96, 104, 112, 120, 128, 136].map((x, i) => (
            <circle key={i} cx={x} cy="122" r="1.5" fill="#16A34A" opacity="0.4"/>
          ))}

          {/* Stars/reward */}
          <text x="165" y="58" fontSize="12" fill="#F59E0B">✦</text>
          <text x="175" y="50" fontSize="8" fill="#F59E0B">✦</text>
          <text x="155" y="50" fontSize="8" fill="#F59E0B">✦</text>
        </svg>

        <h2
          className="text-2xl font-bold text-gray-900 text-center mb-2"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Camina, descubre y gana
        </h2>
        <p className="text-gray-500 text-center text-sm leading-relaxed">
          Completa retos caminando hacia comercios locales y obtén descuentos y recompensas exclusivas.
        </p>
      </div>

      {/* Actions */}
      <div className="px-6 pb-8 space-y-3">
        <button
          onClick={() => navigate("/app/login")}
          className="w-full bg-proxmi text-white font-semibold py-3.5 rounded-2xl text-base transition-all active:scale-98"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Iniciar sesión
        </button>

        <button
          onClick={() => navigate("/app/registro")}
          className="w-full border-2 border-proxmi-100 text-proxmi font-semibold py-3.5 rounded-2xl text-base hover:bg-proxmi-50 transition-all"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Crear cuenta
        </button>

        <p className="text-center text-xs text-gray-400 mt-2">
          Al continuar, aceptas nuestros{" "}
          <span className="text-proxmi">Términos y condiciones</span>
        </p>
      </div>
    </div>
  );
}
