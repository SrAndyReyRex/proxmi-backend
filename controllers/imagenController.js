
const path = require('path');
const pool = require('../config/db');

const {
    guardarImagen,
    eliminarImagen
} = require('../services/imageStorage');


// Comprobar que una entidad pertenece al usuario autenticado
const obtenerEntidadPropietaria = async (
    conexion,
    tipoEntidad,
    idEntidad,
    usuario
) => {
    let consulta;
    let parametros;

    if (tipoEntidad === 'usuario') {
        if (Number(idEntidad) !== Number(usuario.idUsuario)) {
            return false;
        }

        consulta = `
            SELECT idUsuario
            FROM Usuario
            WHERE idUsuario = ?
            AND estado = 1
        `;

        parametros = [idEntidad];

    } else if (tipoEntidad === 'comercio') {
        if (usuario.rol !== 'comercio') {
            return false;
        }

        consulta = `
            SELECT idTienda
            FROM Comercio
            WHERE idTienda = ?
            AND idUsuario = ?
            AND estado = 1
        `;

        parametros = [idEntidad, usuario.idUsuario];

    } else if (tipoEntidad === 'producto') {
        if (usuario.rol !== 'comercio') {
            return false;
        }

        consulta = `
            SELECT p.idProducto
            FROM Producto p
            INNER JOIN Comercio c
                ON c.idTienda = p.idTienda
            WHERE p.idProducto = ?
            AND c.idUsuario = ?
            AND c.estado = 1
        `;

        parametros = [idEntidad, usuario.idUsuario];

    } else {
        return false;
    }

    const [resultados] = await conexion.execute(
        consulta,
        parametros
    );

    return resultados.length > 0;
};


// Subir una imagen y registrar sus datos
const subirImagen = async (req, res, next) => {
    let imagenGuardada = null;
    let conexion;

    try {
        const { tipoEntidad, idEntidad } = req.body;
        const id = Number(idEntidad);

        const tiposPermitidos = [
            'producto',
            'usuario',
            'comercio'
        ];

        if (
            !tiposPermitidos.includes(tipoEntidad) ||
            !Number.isInteger(id) ||
            id <= 0
        ) {
            return res.status(400).json({
                mensaje: 'El tipo o identificador de entidad no es válido.'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                mensaje: 'Debes seleccionar una imagen.'
            });
        }

        conexion = await pool.getConnection();

        const entidadPropia = await obtenerEntidadPropietaria(
            conexion,
            tipoEntidad,
            id,
            req.usuario
        );

        if (!entidadPropia) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para modificar esta entidad.'
            });
        }

        imagenGuardada = await guardarImagen(req.file);

        const [resultado] = await conexion.execute(
            `INSERT INTO imagen
                (nombreArchivo, url, hash, tipoEntidad, idEntidad)
             VALUES (?, ?, ?, ?, ?)`,
            [
                imagenGuardada.nombreArchivo,
                imagenGuardada.url,
                imagenGuardada.hash,
                tipoEntidad,
                id
            ]
        );

        return res.status(201).json({
            mensaje: 'Imagen subida correctamente.',
            imagen: {
                idImagen: resultado.insertId,
                nombreArchivo: imagenGuardada.nombreArchivo,
                url: imagenGuardada.url,
                hash: imagenGuardada.hash,
                tipoEntidad,
                idEntidad: id
            }
        });

    } catch (error) {
        if (imagenGuardada) {
            try {
                await eliminarImagen(
                    imagenGuardada.nombreArchivo
                );
            } catch (errorArchivo) {
                console.error(
                    'Error limpiando archivo:',
                    errorArchivo.message
                );
            }
        }

        return next(error);

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};


// Consultar imágenes de una entidad
const obtenerImagenes = async (req, res, next) => {
    try {
        const { tipoEntidad, idEntidad } = req.params;
        const id = Number(idEntidad);

        const tiposPermitidos = [
            'producto',
            'usuario',
            'comercio'
        ];

        if (
            !tiposPermitidos.includes(tipoEntidad) ||
            !Number.isInteger(id) ||
            id <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Los parámetros de consulta no son válidos.'
            });
        }

        let consulta;

        if (tipoEntidad === 'producto') {
            consulta = `
                SELECT p.idProducto
                FROM Producto p
                INNER JOIN Comercio c
                    ON c.idTienda = p.idTienda
                WHERE p.idProducto = ?
                AND p.estado = 1
                AND c.estado = 1
            `;

        } else if (tipoEntidad === 'usuario') {
            consulta = `
                SELECT idUsuario
                FROM Usuario
                WHERE idUsuario = ?
                AND estado = 1
            `;

        } else {
            consulta = `
                SELECT idTienda
                FROM Comercio
                WHERE idTienda = ?
                AND estado = 1
            `;
        }

        const [entidades] = await pool.execute(
            consulta,
            [id]
        );

        if (entidades.length === 0) {
            return res.status(404).json({
                mensaje: 'La entidad no existe o está inactiva.'
            });
        }

        const [imagenes] = await pool.execute(
            `SELECT idImagen, nombreArchivo, url,
                    hash, tipoEntidad, idEntidad, fechaCreacion
             FROM imagen
             WHERE tipoEntidad = ?
             AND idEntidad = ?
             ORDER BY fechaCreacion DESC`,
            [tipoEntidad, id]
        );

        return res.json({
            total: imagenes.length,
            imagenes
        });

    } catch (error) {
        return next(error);
    }
};


// Eliminar una imagen
const borrarImagen = async (req, res, next) => {
    const idImagen = Number(req.params.idImagen);

    if (!Number.isInteger(idImagen) || idImagen <= 0) {
        return res.status(400).json({
            mensaje: 'El identificador de imagen no es válido.'
        });
    }

    let conexion;

    try {
        conexion = await pool.getConnection();

        const [imagenes] = await conexion.execute(
            `SELECT idImagen, nombreArchivo, url,
                    tipoEntidad, idEntidad
             FROM imagen
             WHERE idImagen = ?`,
            [idImagen]
        );

        if (imagenes.length === 0) {
            return res.status(404).json({
                mensaje: 'La imagen no existe.'
            });
        }

        const imagen = imagenes[0];

        const entidadPropia = await obtenerEntidadPropietaria(
            conexion,
            imagen.tipoEntidad,
            imagen.idEntidad,
            req.usuario
        );

        if (!entidadPropia) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para eliminar esta imagen.'
            });
        }

        // Eliminar el archivo físico antes de borrar su registro.
        await eliminarImagen(
            path.basename(imagen.url)
        );

        await conexion.execute(
            'DELETE FROM imagen WHERE idImagen = ?',
            [idImagen]
        );

        return res.json({
            mensaje: 'Imagen eliminada correctamente.'
        });

    } catch (error) {
        return next(error);

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};


module.exports = {
    subirImagen,
    obtenerImagenes,
    borrarImagen
};
