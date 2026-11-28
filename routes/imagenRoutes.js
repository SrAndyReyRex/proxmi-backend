const express = require('express');

const router = express.Router();

const {
    verificarToken,
    verificarTokenOpcional
} = require('../middlewares/authMiddleware');

const recibirImagen = require('../middlewares/uploadMiddleware');

const {
    subirImagen,
    obtenerImagenes,
    borrarImagen
} = require('../controllers/imagenController');


// Subir una imagen: requiere autenticación
router.post(
    '/',
    verificarToken,
    recibirImagen,
    subirImagen
);


// Consultar imágenes: permite consultas públicas
// y usuarios autenticados
router.get(
    '/:tipoEntidad/:idEntidad',
    verificarTokenOpcional,
    obtenerImagenes
);


// Eliminar una imagen: requiere autenticación
router.delete(
    '/:idImagen',
    verificarToken,
    borrarImagen
);


module.exports = router;