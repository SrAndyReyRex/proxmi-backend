const pool = require('../config/db');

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


const actualizarMetaPasos = async (req, res) => {
    try {
        const { metaPasos } = req.body;

        // Validar que sea un entero positivo
        if (
            !Number.isInteger(metaPasos) ||
            metaPasos <= 0
        ) {
            return res.status(400).json({
                mensaje: 'La meta de pasos debe ser un número entero positivo.'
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
    actualizarMetaPasos
};
