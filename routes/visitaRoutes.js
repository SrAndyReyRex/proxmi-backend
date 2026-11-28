
const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    registrarVisita,
    obtenerEstadisticasVisitas
} = require('../controllers/visitaController');

// Registrar visitas de compradores autenticados
router.post(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    registrarVisita
);

// Consultar estadísticas de visitas del comercio
router.get(
    '/estadisticas',
    verificarToken,
    permitirRoles('comercio'),
    obtenerEstadisticasVisitas
);

module.exports = router;
