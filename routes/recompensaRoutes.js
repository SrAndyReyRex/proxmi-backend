
const express = require('express');
const router = express.Router();

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const {
    crearRecompensa,
    emitirCuponesPendientes
} = require('../controllers/recompensaController');

// Crear recompensa (solo comercios)
router.post(
    '/',
    verificarToken,
    permitirRoles('comercio'),
    crearRecompensa
);

router.post(
    '/:idRecompensa/emitir-pendientes',
    verificarToken,
    permitirRoles('comercio'),
    emitirCuponesPendientes
);

module.exports = router;
