
const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    registrarActividadDiaria,
    registrarDistanciaGPS,
    obtenerHistorialActividades
} = require('../controllers/actividadController');

// Registrar o actualizar actividad diaria
router.post(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    registrarActividadDiaria
);

// Registrar distancia obtenida mediante GPS
router.post(
    '/gps',
    verificarToken,
    permitirRoles('comprador'),
    registrarDistanciaGPS
);

// Consultar historial de actividades
router.get(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    obtenerHistorialActividades
);

module.exports = router;
