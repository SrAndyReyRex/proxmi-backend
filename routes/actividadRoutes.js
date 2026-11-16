const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    registrarActividadDiaria,
    obtenerHistorialActividades
} = require('../controllers/actividadController');

// Registrar o actualizar actividad diaria
router.post(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    registrarActividadDiaria
);

// Consultar historial de actividades
router.get(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    obtenerHistorialActividades
);

module.exports = router;