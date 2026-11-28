
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

// Directorio de almacenamiento local
const DIRECTORIO_IMAGENES = path.join(
    process.cwd(),
    'uploads',
    'imagenes'
);

// Crear un nombre de archivo seguro y único
const generarNombreArchivo = (extension) => {
    return `${crypto.randomUUID()}.${extension}`;
};

// Guardar una imagen localmente
const guardarImagen = async (archivo) => {
    if (!archivo || !archivo.buffer) {
        throw new Error('No se recibió una imagen válida.');
    }

    await fs.mkdir(DIRECTORIO_IMAGENES, {
        recursive: true
    });

    const nombreArchivo = generarNombreArchivo(
        archivo.extension
    );

    const rutaArchivo = path.join(
        DIRECTORIO_IMAGENES,
        nombreArchivo
    );

    await fs.writeFile(rutaArchivo, archivo.buffer, {
        flag: 'wx'
    });

    // Calcular hash SHA-256
    const hash = crypto
        .createHash('sha256')
        .update(archivo.buffer)
        .digest('hex');

    return {
        nombreArchivo,
        url: `/uploads/imagenes/${nombreArchivo}`,
        hash
    };
};

// Eliminar una imagen almacenada localmente
const eliminarImagen = async (nombreArchivo) => {
    // Evitar rutas externas o manipulación de directorios
    if (
        typeof nombreArchivo !== 'string' ||
        path.basename(nombreArchivo) !== nombreArchivo
    ) {
        throw new Error('Nombre de archivo no válido.');
    }

    const rutaArchivo = path.join(
        DIRECTORIO_IMAGENES,
        nombreArchivo
    );

    try {
        await fs.unlink(rutaArchivo);
    } catch (error) {
        if (error.code !== 'ENOENT') {
            throw error;
        }
    }
};

module.exports = {
    guardarImagen,
    eliminarImagen
};
