
const multer = require('multer');

// Formatos de imagen permitidos
const tiposPermitidos = [
    'image/jpeg',
    'image/png',
    'image/webp'
];

// Almacenamiento temporal en memoria
const almacenamiento = multer.memoryStorage();

const upload = multer({
    storage: almacenamiento,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, callback) => {
        if (!tiposPermitidos.includes(file.mimetype)) {
            return callback(
                new Error('Solo se permiten imágenes JPG, PNG o WebP.')
            );
        }

        callback(null, true);
    }
});

const recibirImagen = (req, res, next) => {
    upload.single('imagen')(req, res, async (error) => {
        if (error instanceof multer.MulterError) {
            const mensaje = error.code === 'LIMIT_FILE_SIZE'
                ? 'La imagen no puede superar los 5 MB.'
                : error.code === 'LIMIT_UNEXPECTED_FILE'
                    ? 'Solo puedes enviar una imagen.'
                    : 'No se pudo procesar el archivo.';

            return res.status(400).json({ mensaje });
        }

        if (error) {
            return res.status(400).json({
                mensaje: error.message
            });
        }

        if (!req.file) {
            return res.status(400).json({
                mensaje: 'Debes seleccionar una imagen.'
            });
        }

        try {
            const { fileTypeFromBuffer } = await import('file-type');

            const tipoReal = await fileTypeFromBuffer(req.file.buffer);

            const formatosValidos = [
                'image/jpeg',
                'image/png',
                'image/webp'
            ];

            if (
                !tipoReal ||
                !formatosValidos.includes(tipoReal.mime) ||
                tipoReal.mime !== req.file.mimetype
            ) {
                return res.status(400).json({
                    mensaje: 'El contenido del archivo no corresponde a una imagen JPG, PNG o WebP válida.'
                });
            }

            // Guardamos el formato real detectado
            req.file.mimetype = tipoReal.mime;
            req.file.extension = tipoReal.ext;

            return next();

        } catch (errorValidacion) {
            console.error(
                'Error validando imagen:',
                errorValidacion.message
            );

            return res.status(500).json({
                mensaje: 'No se pudo validar la imagen.'
            });
        }
    });
};

module.exports = recibirImagen;
