
const pool = require('../config/db');

// Consultar el perfil del comercio autenticado
const obtenerPerfil = async (req, res) => {
    try {
        const [comercios] = await pool.execute(
            `SELECT
                idTienda,
                nombre,
                descripcion,
                direccion,
                latitud,
                longitud
             FROM Comercio
             WHERE idUsuario = ? AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró un comercio activo para esta cuenta.'
            });
        }

        return res.status(200).json({
            mensaje: 'Perfil del comercio obtenido correctamente.',
            comercio: comercios[0]
        });

    } catch (error) {
        console.error('Error al obtener perfil del comercio:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar el perfil del comercio.'
        });
    }
};


// Actualizar la información del comercio autenticado

const actualizarPerfil = async (req, res) => {
    try {
        const {
            nombre,
            descripcion,
            direccion,
            latitud,
            longitud
        } = req.body;

        // Validar nombre
        if (
            typeof nombre !== 'string' ||
            nombre.trim() === '' ||
            nombre.trim().length > 120
        ) {
            return res.status(400).json({
                mensaje: 'El nombre es obligatorio y no puede superar los 120 caracteres.'
            });
        }

        // Validar descripción
        if (
            descripcion !== undefined &&
            descripcion !== null &&
            typeof descripcion !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'La descripción debe ser un texto válido.'
            });
        }

        // Validar dirección
        if (
            typeof direccion !== 'string' ||
            direccion.trim() === '' ||
            direccion.trim().length > 255
        ) {
            return res.status(400).json({
                mensaje: 'La dirección es obligatoria y no puede superar los 255 caracteres.'
            });
        }

        // Validar coordenadas cuando se proporcionen
        const latitudNumero = latitud === null || latitud === undefined
            ? null
            : Number(latitud);

        const longitudNumero = longitud === null || longitud === undefined
            ? null
            : Number(longitud);

        if (
            latitudNumero !== null &&
            (!Number.isFinite(latitudNumero) ||
             latitudNumero < -90 ||
             latitudNumero > 90)
        ) {
            return res.status(400).json({
                mensaje: 'La latitud debe estar entre -90 y 90.'
            });
        }

        if (
            longitudNumero !== null &&
            (!Number.isFinite(longitudNumero) ||
             longitudNumero < -180 ||
             longitudNumero > 180)
        ) {
            return res.status(400).json({
                mensaje: 'La longitud debe estar entre -180 y 180.'
            });
        }

        // Comprobar que el comercio exista y esté activo
        const [comercios] = await pool.execute(
            `SELECT idTienda
             FROM Comercio
             WHERE idUsuario = ? AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró un comercio activo para esta cuenta.'
            });
        }

        // Actualizar información y coordenadas
        await pool.execute(
            `UPDATE Comercio
             SET nombre = ?,
                 descripcion = ?,
                 direccion = ?,
                 latitud = ?,
                 longitud = ?
             WHERE idUsuario = ? AND estado = TRUE`,
            [
                nombre.trim(),
                descripcion?.trim() || '',
                direccion.trim(),
                latitudNumero,
                longitudNumero,
                req.usuario.idUsuario
            ]
        );

        // Obtener el perfil actualizado
        const [resultado] = await pool.execute(
            `SELECT
                idTienda,
                nombre,
                descripcion,
                direccion,
                latitud,
                longitud
             FROM Comercio
             WHERE idUsuario = ? AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        return res.status(200).json({
            mensaje: 'Información del comercio actualizada correctamente.',
            comercio: resultado[0]
        });

    } catch (error) {
        console.error('Error al actualizar perfil del comercio:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el perfil del comercio.'
        });
    }
};



module.exports = {
    obtenerPerfil,
    actualizarPerfil
};
