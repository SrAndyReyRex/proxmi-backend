
const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    inscribirseEnReto,
    obtenerMisRetos,
    actualizarProgresoReto
} = require('../controllers/participacionController');

// Consultar los retos del comprador
router.get(
    '/mis-retos',
    verificarToken,
    permitirRoles('comprador'),
    obtenerMisRetos
);

// Inscribirse en un reto
router.post(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    inscribirseEnReto
);

// Actualizar progreso de un reto
router.put(
    '/progreso',
    verificarToken,
    permitirRoles('comprador'),
    actualizarProgresoReto
);

module.exports = router;
