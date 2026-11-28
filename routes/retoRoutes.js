const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    crearReto,
    obtenerRetosDisponibles,
    obtenerRetosComercio
} = require('../controllers/retoController');

// Consultar retos disponibles
router.get(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    obtenerRetosDisponibles
);

// Consultar los retos propios del comercio
router.get(
    '/mis-retos',
    verificarToken,
    permitirRoles('comercio'),
    obtenerRetosComercio
);

// Crear un reto (solo comercios)
router.post(
    '/',
    verificarToken,
    permitirRoles('comercio'),
    crearReto
);

module.exports = router;