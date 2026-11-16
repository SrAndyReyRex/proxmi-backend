

const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    crearReto,
    obtenerRetosDisponibles
} = require('../controllers/retoController');

// Consultar retos disponibles
router.get(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    obtenerRetosDisponibles
);

// Crear un reto (solo comercios)
router.post(
    '/',
    verificarToken,
    permitirRoles('comercio'),
    crearReto
);

module.exports = router;