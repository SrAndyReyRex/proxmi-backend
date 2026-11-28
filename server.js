require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
// Detrás de CloudFront hay 1 proxy: así req.ip es la IP real del visitante.
if (process.env.TRUST_PROXY) {
  app.set('trust proxy', Number(process.env.TRUST_PROXY));
}


const PORT = process.env.PORT || 3000;

// Permitir solicitudes desde el frontend local y desde la red local.
const origenesPermitidos = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(origen => origen.trim())
  .filter(Boolean);

app.use(cors({
  // Sin CORS_ORIGINS (desarrollo local) se mantiene el comportamiento actual.
  origin: origenesPermitidos.length > 0 ? origenesPermitidos : true
}));


// Validar configuración de autenticación
if (!process.env.JWT_SECRET) {
    throw new Error('La variable JWT_SECRET no está configurada.');
}

const productoRoutes = require('./routes/productoRoutes');
const authRoutes = require('./routes/authRoutes');
const compradorRoutes = require('./routes/compradorRoutes');
const actividadRoutes = require('./routes/actividadRoutes');
const retoRoutes = require('./routes/retoRoutes');
const participacionRoutes = require('./routes/participacionRoutes');
const recompensaRoutes = require('./routes/recompensaRoutes');
const cuponRoutes = require('./routes/cuponRoutes');
const campanaRoutes = require('./routes/campanaRoutes');
const visitaRoutes = require('./routes/visitaRoutes');
const comercioRoutes = require('./routes/comercioRoutes');
const imagenRoutes = require('./routes/imagenRoutes');

// Permite recibir datos JSON en las peticiones.
app.use(express.json());
// Rutas de productos
app.use('/api/productos', productoRoutes);
// Rutas de autenticación
app.use('/api/auth', authRoutes);
// Rutas de comercios
app.use('/api/comercios', comercioRoutes);
// Rutas de compradores
app.use('/api/compradores', compradorRoutes);
// Rutas de actividades
app.use('/api/actividades', actividadRoutes);
// Rutas de retos
app.use('/api/retos', retoRoutes);
// Rutas de participaciones
app.use('/api/participaciones', participacionRoutes);
// Rutas de recompensas
app.use('/api/recompensas', recompensaRoutes);
// Rutas de cupones
app.use('/api/cupones', cuponRoutes);
// Rutas de campañas publicitarias
app.use('/api/campanas', campanaRoutes);
// Rutas de visitas
app.use('/api/visitas', visitaRoutes);
// Rutas de imágenes
app.use('/api/imagenes', imagenRoutes);

if ((process.env.STORAGE_DRIVER || 'local').toLowerCase() === 'local') {
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
}

// Ruta principal
app.get('/', (req, res) => {
    res.send('¡Bienvenido al backend de Proxmi!');
});

// Manejo de rutas inexistentes
app.use((req, res) => {
    res.status(404).json({
        mensaje: 'La ruta solicitada no existe.'
    });
});

// Manejo centralizado de errores
app.use((err, req, res, next) => {
    console.error('Error no controlado:', err);

    if (res.headersSent) {
        return next(err);
    }

    const statusCode =
        Number.isInteger(err.status) &&
        err.status >= 400 &&
        err.status <= 599
            ? err.status
            : 500;

    res.status(statusCode).json({
        mensaje:
            statusCode === 500
                ? 'Error interno del servidor.'
                : err.message
    });
});

// Escuchar en todas las interfaces de red
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor de Proxmi ejecutándose en el puerto ${PORT}`);
});
