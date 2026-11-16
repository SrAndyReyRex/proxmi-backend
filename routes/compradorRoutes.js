
const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    obtenerPerfilComprador,
    actualizarMetaPasos
} = require('../controllers/compradorController');

// Consultar perfil del comprador
router.get(
    '/perfil',
    verificarToken,
    permitirRoles('comprador'),
    obtenerPerfilComprador
);

// Actualizar meta diaria de pasos
router.put(
    '/meta-pasos',
    verificarToken,
    permitirRoles('comprador'),
    actualizarMetaPasos
);

module.exports = router;
