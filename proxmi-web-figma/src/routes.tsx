
import { createBrowserRouter, Navigate, Outlet } from "react-router";

import Landing from "./pages/Landing";
import MobileLayout from "./layouts/MobileLayout";
import BusinessLayout from "./layouts/BusinessLayout";

// Mobile screens
import Welcome from "./pages/mobile/Welcome";
import Login from "./pages/mobile/Login";
import Register from "./pages/mobile/Register";
import Home from "./pages/mobile/Home";
import Map from "./pages/mobile/Map";
import Challenges from "./pages/mobile/Challenges";
import ChallengeDetail from "./pages/mobile/ChallengeDetail";
import ChallengeProgress from "./pages/mobile/ChallengeProgress";
import ChallengeCompleted from "./pages/mobile/ChallengeCompleted";
import Rewards from "./pages/mobile/Rewards";
import Profile from "./pages/mobile/Profile";
import Prime from "./pages/mobile/Prime";
import ProductDetail from "./pages/mobile/ProductDetail";

// Business screens
import BusinessLogin from "./pages/business/BusinessLogin";
import BusinessDashboard from "./pages/business/BusinessDashboard";
import Products from "./pages/business/Products";
import AddProduct from "./pages/business/AddProduct";
import BusinessChallenges from "./pages/business/BusinessChallenges";
import Analytics from "./pages/business/Analytics";
import Advertising from "./pages/business/Advertising";
import Plans from "./pages/business/Plans";
import BusinessSettings from "./pages/business/BusinessSettings";

// Protección de rutas para compradores
function BuyerProtectedRoute() {
  const token = sessionStorage.getItem("token");
  const usuarioGuardado = sessionStorage.getItem("usuario");

  if (!token || !usuarioGuardado) {
    return <Navigate to="/app/login" replace />;
  }

  try {
    const usuario = JSON.parse(usuarioGuardado);

    if (usuario.rol !== "comprador") {
      return <Navigate to="/" replace />;
    }

    return <Outlet />;
  } catch {
    return <Navigate to="/app/login" replace />;
  }
}

// Protección de rutas para comercios
function BusinessProtectedRoute() {
  const token = sessionStorage.getItem("token");
  const usuarioGuardado = sessionStorage.getItem("usuario");

  if (!token || !usuarioGuardado) {
    return <Navigate to="/negocio/login" replace />;
  }

  try {
    const usuario = JSON.parse(usuarioGuardado);

    if (usuario.rol !== "comercio") {
      return <Navigate to="/" replace />;
    }

    return <Outlet />;
  } catch {
    return <Navigate to="/negocio/login" replace />;
  }
}

export const router = createBrowserRouter([
  // Landing pública
  {
    path: "/",
    Component: Landing,
  },

  // Aplicación móvil
  {
    path: "/app",
    Component: MobileLayout,
    children: [
      // Rutas públicas
      { index: true, Component: Welcome },
      { path: "login", Component: Login },
      { path: "registro", Component: Register },

      // Rutas protegidas para compradores
      {
        Component: BuyerProtectedRoute,
        children: [
          { path: "inicio", Component: Home },
          { path: "mapa", Component: Map },
          { path: "retos", Component: Challenges },
          { path: "reto/:id", Component: ChallengeDetail },
          { path: "reto/:id/progreso", Component: ChallengeProgress },
          { path: "reto/:id/completado", Component: ChallengeCompleted },
          { path: "recompensas", Component: Rewards },
          { path: "perfil", Component: Profile },
          { path: "prime", Component: Prime },

          // Detalle de producto
          { path: "producto/:id", Component: ProductDetail },
        ],
      },
    ],
  },

  // Login público para comercios
  {
    path: "/negocio/login",
    Component: BusinessLogin,
  },

  // Portal comercial protegido
  {
    path: "/negocio",
    Component: BusinessProtectedRoute,
    children: [
      {
        Component: BusinessLayout,
        children: [
          {
            index: true,
            element: <Navigate to="/negocio/dashboard" replace />,
          },
          { path: "dashboard", Component: BusinessDashboard },
          { path: "productos", Component: Products },
          { path: "productos/nuevo", Component: AddProduct },
          { path: "productos/:id/editar", Component: AddProduct },
          { path: "retos", Component: BusinessChallenges },
          { path: "analitica", Component: Analytics },
          { path: "publicidad", Component: Advertising },
          { path: "planes", Component: Plans },
          { path: "configuracion", Component: BusinessSettings },
        ],
      },
    ],
  },
]);
