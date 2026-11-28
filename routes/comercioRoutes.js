
const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    obtenerPerfil,
    actualizarPerfil
} = require('../controllers/comercioController');

// Todas las rutas requieren autenticación y rol comercio
router.get(
    '/perfil',
    verificarToken,
    permitirRoles('comercio'),
    obtenerPerfil
);

router.put(
    '/perfil',
    verificarToken,
    permitirRoles('comercio'),
    actualizarPerfil
);

module.exports = router;
