
const express = require('express');
const router = express.Router();

const {
    crearCampana,
    obtenerCampanas,
    actualizarCampana,
    activarCampana,
    finalizarCampana,
    cancelarCampana
} = require('../controllers/campanaController');

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

// Crear una campaña publicitaria
router.post(
    '/',
    verificarToken,
    permitirRoles('comercio'),
    crearCampana
);
// Consultar campañas del comercio autenticado
router.get(
    '/',
    verificarToken,
    permitirRoles('comercio'),
    obtenerCampanas
);
// Actualizar una campaña en borrador
router.put(
    '/:idCampana',
    verificarToken,
    permitirRoles('comercio'),
    actualizarCampana
);
//Activar campaña
router.put(
    '/:idCampana/activar',
    verificarToken,
    permitirRoles('comercio'),
    activarCampana
);
//Finalizar campaña
router.put(
    '/:idCampana/finalizar',
    verificarToken,
    permitirRoles('comercio'),
    finalizarCampana
);
//Cancelar campaña
router.put(
    '/:idCampana/Cancelar',
    verificarToken,
    permitirRoles('comercio'),
    cancelarCampana
);
module.exports = router;
