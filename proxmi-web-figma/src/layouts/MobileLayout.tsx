
import { Outlet, useLocation } from "react-router";
import MobileNav from "../components/MobileNav";

export default function MobileLayout() {
  const location = useLocation();
  const hideBottomNav = [
  "/app",
  "/app/login",
  "/app/registro",
].includes(location.pathname);
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div
        className="relative bg-white overflow-hidden flex flex-col"
        style={{
          width: "min(390px, calc(100vw - 2rem))",
          height: "min(844px, 95vh)",
          borderRadius: 44,
          boxShadow:
            "0 0 0 1px #E5E7EB, 0 25px 60px rgba(0,0,0,0.35), 0 8px 20px rgba(0,0,0,0.15)",
        }}
      >
        {/* Status bar */}
        <div className="flex items-center justify-between px-7 pt-3 pb-1 bg-white z-10 shrink-0">
          <span className="text-xs font-semibold text-gray-900">9:41</span>

          <div className="w-28 h-6 bg-black rounded-full" />

          <div className="flex items-center gap-1">
            <div className="flex gap-px items-end h-3">
              {[3, 5, 7, 9].map((h, i) => (
                <div
                  key={i}
                  className="w-1 bg-gray-900 rounded-sm"
                  style={{ height: h }}
                />
              ))}
            </div>

            <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
              <path d="M8 2.5C10 2.5 11.8 3.3 13.1 4.6L14.5 3.2C12.8 1.5 10.5 0.5 8 0.5C5.5 0.5 3.2 1.5 1.5 3.2L2.9 4.6C4.2 3.3 6 2.5 8 2.5Z" fill="#111827"/>
              <path d="M8 5.5C9.3 5.5 10.5 6 11.4 6.9L12.8 5.5C11.5 4.2 9.8 3.5 8 3.5C6.2 3.5 4.5 4.2 3.2 5.5L4.6 6.9C5.5 6 6.7 5.5 8 5.5Z" fill="#111827"/>
              <circle cx="8" cy="10" r="1.5" fill="#111827"/>
            </svg>

            <div className="flex items-center gap-0.5">
              <div className="w-5 h-2.5 rounded-sm border border-gray-900 relative">
                <div className="absolute inset-0.5 right-1 bg-gray-900 rounded-sm" />
              </div>
            </div>
          </div>
        </div>

        {/* Contenido desplazable */}
        <main
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden"
          style={{ scrollbarWidth: "none" }}
        >
          <Outlet />
        </main>

        {/* Navegación fija dentro del teléfono */}
        {!hideBottomNav && <MobileNav />}
      </div>
    </div>
  );
}
