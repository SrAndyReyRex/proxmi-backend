import { Check } from "lucide-react";

const plans = [
  {
    id: "analitica",
    name: "Analítica",
    price: "$49.900",
    period: "/mes",
    description: "Conoce el comportamiento de tus clientes potenciales.",
    color: "border-gray-200",
    badge: null,
    features: [
      "Analítica de clientes",
      "Vistas de productos",
      "Actividad de caminatas",
      "Mapas de calor",
      "Reportes semanales",
      "Hasta 3 productos",
    ],
    cta: "Comenzar gratis",
    ctaStyle: "border border-gray-300 text-gray-700 hover:bg-gray-50",
  },
  {
    id: "ads-interno",
    name: "Ads Interno",
    price: "$99.900",
    period: "/mes",
    description: "Atrae caminantes con anuncios dentro de la app Proxmi.",
    color: "border-proxmi ring-2 ring-proxmi ring-offset-2",
    badge: "Más popular",
    features: [
      "Todo en Analítica",
      "Banners patrocinados",
      "Notificaciones push",
      "Promociones hiperlocales",
      "Hasta 3 retos activos",
      "Hasta 20 productos",
      "Soporte prioritario",
    ],
    cta: "Suscribirme",
    ctaStyle: "bg-proxmi text-white",
  },
  {
    id: "ads-externo",
    name: "Ads Externo",
    price: "$189.900",
    period: "/mes",
    description: "Campañas avanzadas con integración publicitaria externa.",
    color: "border-gray-900 bg-gray-900",
    badge: null,
    features: [
      "Todo en Ads Interno",
      "Campañas avanzadas",
      "Integración publicitaria externa",
      "API de datos",
      "Productos ilimitados",
      "Retos ilimitados",
      "Gerente de cuenta dedicado",
      "SLA garantizado",
    ],
    cta: "Contactar ventas",
    ctaStyle: "bg-white text-gray-900",
  },
];

export default function Plans() {
  return (
    <div className="p-6">
      <div className="mb-8 text-center max-w-xl mx-auto">
        <h1
          className="text-3xl font-bold text-gray-900 mb-2"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Planes para comercios
        </h1>
        <p className="text-gray-500">
          Elige el plan que mejor se adapte a tu negocio. Cancela en cualquier momento.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((p) => {
          const isDark = p.id === "ads-externo";
          return (
            <div
              key={p.id}
              className={`rounded-2xl border-2 ${p.color} p-6 relative flex flex-col`}
            >
              {p.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-proxmi text-white text-xs font-bold px-3 py-1 rounded-full">
                  {p.badge}
                </div>
              )}

              <div className="mb-4">
                <p
                  className={`font-bold text-lg mb-0.5 ${isDark ? "text-white" : "text-gray-900"}`}
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {p.name}
                </p>
                <p className={`text-xs leading-snug ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  {p.description}
                </p>
              </div>

              <div className="flex items-end gap-1 mb-6">
                <span
                  className={`text-4xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {p.price}
                </span>
                <span className={`text-sm mb-1.5 ${isDark ? "text-gray-400" : "text-gray-400"}`}>
                  {p.period}
                </span>
              </div>

              <ul className="space-y-2.5 flex-1 mb-6">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        isDark ? "bg-white/20" : "bg-proxmi-100"
                      }`}
                    >
                      <Check size={10} className={isDark ? "text-white" : "text-proxmi"} />
                    </div>
                    <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                className={`w-full font-bold py-3 rounded-xl text-sm ${p.ctaStyle}`}
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {p.cta}
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-gray-400 mt-8">
        Todos los precios en pesos colombianos (COP). IVA no incluido.
      </p>
    </div>
  );
}
