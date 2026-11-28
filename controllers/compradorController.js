
const pool = require('../config/db');

// Consultar perfil del comprador
const obtenerPerfilComprador = async (req, res) => {
    try {
        const [compradores] = await pool.execute(
            `SELECT
                u.idUsuario,
                u.nombre,
                u.correo,
                u.rol,
                u.estado,
                u.fechaCreacion,
                c.idComprador,
                c.esPrime,
                c.metaPasos
             FROM Usuario u
             INNER JOIN Comprador c
                 ON u.idUsuario = c.idUsuario
             WHERE u.idUsuario = ?
               AND u.estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (compradores.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró el perfil del comprador.'
            });
        }

        return res.status(200).json({
            comprador: compradores[0]
        });

    } catch (error) {
        console.error(
            'Error al obtener perfil del comprador:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al obtener el perfil del comprador.'
        });
    }
};


// Actualizar nombre y correo del comprador
const actualizarPerfilComprador = async (req, res) => {
    try {
        let { nombre, correo } = req.body;

        // Validar que se hayan enviado ambos campos
        if (
            typeof nombre !== 'string' ||
            typeof correo !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Debes proporcionar un nombre y un correo electrónico válidos.'
            });
        }

        nombre = nombre.trim();
        correo = correo.trim().toLowerCase();

        // Validar nombre
        if (nombre.length < 2 || nombre.length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre debe tener entre 2 y 100 caracteres.'
            });
        }

        // Validar correo
        const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            correo.length > 150 ||
            !expresionCorreo.test(correo)
        ) {
            return res.status(400).json({
                mensaje: 'Debes proporcionar un correo electrónico válido.'
            });
        }

        const idUsuario = req.usuario.idUsuario;

        // Comprobar que el comprador exista y esté activo
        const [usuarios] = await pool.execute(
            `SELECT idUsuario
             FROM Usuario
             WHERE idUsuario = ?
               AND rol = 'comprador'
               AND estado = TRUE`,
            [idUsuario]
        );

        if (usuarios.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró una cuenta de comprador activa.'
            });
        }

        // Comprobar si el correo pertenece a otra cuenta
        const [correosExistentes] = await pool.execute(
            `SELECT idUsuario
             FROM Usuario
             WHERE correo = ?
               AND idUsuario <> ?`,
            [correo, idUsuario]
        );

        if (correosExistentes.length > 0) {
            return res.status(409).json({
                mensaje: 'Este correo electrónico ya está registrado en otra cuenta.'
            });
        }

        // Actualizar únicamente nombre y correo
        await pool.execute(
            `UPDATE Usuario
             SET nombre = ?, correo = ?
             WHERE idUsuario = ?`,
            [nombre, correo, idUsuario]
        );

        return res.status(200).json({
            mensaje: 'Perfil actualizado correctamente.',
            comprador: {
                idUsuario,
                nombre,
                correo
            }
        });

    } catch (error) {
        // Protección adicional ante una colisión de correo
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'Este correo electrónico ya está registrado en otra cuenta.'
            });
        }

        console.error(
            'Error al actualizar el perfil del comprador:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el perfil.'
        });
    }
};


// Actualizar meta diaria de pasos
const actualizarMetaPasos = async (req, res) => {
    try {
        const { metaPasos } = req.body;

        if (
            !Number.isInteger(metaPasos) ||
            metaPasos <= 0 ||
            metaPasos > 100000
        ) {
            return res.status(400).json({
                mensaje: 'La meta de pasos debe ser un número entero positivo entre 1 y 100000.'
            });
        }

        const [resultado] = await pool.execute(
            `UPDATE Comprador
             SET metaPasos = ?
             WHERE idUsuario = ?`,
            [metaPasos, req.usuario.idUsuario]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró el perfil del comprador.'
            });
        }

        return res.status(200).json({
            mensaje: 'Meta diaria actualizada correctamente.',
            metaPasos
        });

    } catch (error) {
        console.error(
            'Error al actualizar la meta de pasos:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al actualizar la meta de pasos.'
        });
    }
};


module.exports = {
    obtenerPerfilComprador,
    actualizarPerfilComprador,
    actualizarMetaPasos
};
