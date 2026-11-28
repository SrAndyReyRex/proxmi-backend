
const express = require('express');
const router = express.Router();

const {
    obtenerCupones,
    utilizarCupon
} = require('../controllers/cuponController');

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

// Consultar los cupones del comprador autenticado
router.get(
    '/',
    verificarToken,
    permitirRoles('comprador'),
    obtenerCupones
);

// Utilizar un cupón
router.post(
    '/utilizar',
    verificarToken,
    permitirRoles('comercio'),
    utilizarCupon
);
module.exports = router;
