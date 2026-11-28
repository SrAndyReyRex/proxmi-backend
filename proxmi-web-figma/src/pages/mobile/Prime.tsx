
import { useState } from "react";
import { useNavigate } from "react-router";
import { ChevronLeft } from "lucide-react";

const benefits = [
  {
    emoji: "🎯",
    title: "Ofertas exclusivas",
    desc: "Accede a retos y descuentos que no están disponibles para usuarios estándar.",
  },
  {
    emoji: "⚡",
    title: "Mayor conversión",
    desc: "Convierte tus pasos en recompensas con tasas hasta 2x mayores.",
  },
  {
    emoji: "🧠",
    title: "Recomendaciones personalizadas",
    desc: "IA que aprende tus preferencias y te sugiere los mejores retos y tiendas.",
  },
  {
    emoji: "🏆",
    title: "Retos especiales",
    desc: "Desafíos de larga distancia con premios únicos cada semana.",
  },
  {
    emoji: "💎",
    title: "Descuentos premium",
    desc: "Hasta 40% de descuento en comercios seleccionados de la red Proxmi.",
  },
];

export default function Prime() {
  const navigate = useNavigate();
  const [aviso, setAviso] = useState("");

  const iniciarSuscripcion = () => {
    setAviso(
      "La suscripción Prime todavía no está habilitada. Estamos preparando esta funcionalidad."
    );
  };

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Header */}
      <div className="bg-gradient-to-b from-gray-900 to-gray-800 px-5 pt-4 pb-10 relative overflow-hidden">
        <div className="absolute inset-0">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="absolute rounded-full border border-white opacity-5"
              style={{
                width: i * 160,
                height: i * 160,
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
              }}
            />
          ))}
        </div>

        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 relative mb-6"
          aria-label="Volver"
        >
          <ChevronLeft size={22} />
        </button>

        <div className="relative text-center">
          <span className="text-5xl mb-3 block">✦</span>

          <h1
            className="text-3xl font-bold text-white mb-2"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Proxmi Prime
          </h1>

          <p className="text-gray-400 text-sm">
            Desbloquea el máximo potencial de cada caminata
          </p>
        </div>
      </div>

      {/* Price card */}
      <div className="mx-5 -mt-6 bg-reward rounded-2xl p-5 shadow-lg relative z-10">
        <div className="flex items-end gap-2 mb-1">
          <span
            className="text-white text-4xl font-bold"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            $9.900
          </span>

          <span className="text-white/70 text-sm mb-1.5">
            /mes · COP
          </span>
        </div>

        <p className="text-white/80 text-xs">
          Cancela en cualquier momento · Sin compromisos
        </p>
      </div>

      {/* Benefits */}
      <div className="px-5 py-6 flex-1">
        <h2
          className="font-bold text-gray-900 mb-4"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Todo lo que incluye Prime:
        </h2>

        <div className="space-y-3">
          {benefits.map(({ emoji, title, desc }) => (
            <div key={title} className="flex gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0 text-xl">
                {emoji}
              </div>

              <div>
                <p className="font-semibold text-gray-900 text-sm">
                  {title}
                </p>

                <p className="text-xs text-gray-500 leading-relaxed">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison */}
        <div className="mt-6 rounded-2xl overflow-hidden border border-gray-100">
          <div className="grid grid-cols-3 bg-gray-50 text-xs font-semibold text-gray-500 py-2 px-3">
            <span>Característica</span>
            <span className="text-center">Estándar</span>
            <span className="text-center text-reward">Prime</span>
          </div>

          {[
            ["Retos disponibles", "15", "50+"],
            ["Máx. descuento", "15%", "40%"],
            ["Recompensas/mes", "5", "Ilimitadas"],
          ].map(([feat, std, prime]) => (
            <div
              key={feat}
              className="grid grid-cols-3 py-2.5 px-3 border-t border-gray-100 text-xs"
            >
              <span className="text-gray-600">{feat}</span>
              <span className="text-center text-gray-400">{std}</span>
              <span className="text-center font-semibold text-reward">
                {prime}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="px-5 pb-8 space-y-3">
        {aviso && (
          <div
            role="status"
            className="bg-amber-50 border border-amber-100 text-amber-800 rounded-xl p-3 text-xs leading-relaxed"
          >
            {aviso}
          </div>
        )}

        <button
          onClick={iniciarSuscripcion}
          className="w-full bg-gray-900 text-white font-bold py-4 rounded-2xl text-base flex items-center justify-center gap-2"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          <span className="text-reward">✦</span>
          Suscribirme · $9.900/mes
        </button>

        <button
          onClick={() => navigate(-1)}
          className="w-full text-center text-sm text-gray-400"
        >
          Continuar sin Prime
        </button>
      </div>
    </div>
  );
}
