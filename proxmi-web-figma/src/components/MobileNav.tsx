
import { useNavigate, useLocation } from "react-router";
import { Home, Map, Trophy, Gift, User } from "lucide-react";

const items = [
  { icon: Home, label: "Inicio", path: "/app/inicio" },
  { icon: Map, label: "Mapa", path: "/app/mapa" },
  { icon: Trophy, label: "Retos", path: "/app/retos" },
  { icon: Gift, label: "Recompensas", path: "/app/recompensas" },
  { icon: User, label: "Perfil", path: "/app/perfil" },
];

export default function MobileNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="shrink-0 flex border-t border-gray-100 bg-white">
      {items.map(({ icon: Icon, label, path }) => {
        const active = pathname === path;

        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            className="flex flex-1 flex-col items-center gap-0.5 py-2 transition-colors"
          >
            <Icon
              size={20}
              className={active ? "text-proxmi" : "text-gray-400"}
            />

            <span
              className={`text-[10px] font-medium ${
                active ? "text-proxmi" : "text-gray-400"
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
