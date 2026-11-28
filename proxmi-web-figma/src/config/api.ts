// Producción: VITE_API_BASE_URL="" (rutas relativas al dominio de CloudFront).
// Desarrollo: si no está definida, se usa el backend local en el puerto 3000.
const urlConfigurada = import.meta.env.VITE_API_BASE_URL;

export const API_BASE_URL: string =
  typeof urlConfigurada === 'string'
    ? urlConfigurada.replace(/\/$/, '')
    : `http://${window.location.hostname}:3000`;
