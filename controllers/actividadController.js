const pool = require('../config/db');

const registrarActividadDiaria = async (req, res) => {
    try {
        const { fecha, pasos, distanciaKm } = req.body;

        // Validar la fecha
        if (
            typeof fecha !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
            !Number.isFinite(Date.parse(fecha)) ||
            new Date(`${fecha}T00:00:00Z`).toISOString().slice(0, 10) !== fecha
        ) {
            return res.status(400).json({
                mensaje: 'La fecha debe tener un formato válido YYYY-MM-DD.'
            });
        }

        // Validar pasos
        if (!Number.isInteger(pasos) || pasos < 0) {
            return res.status(400).json({
                mensaje: 'Los pasos deben ser un número entero igual o mayor que cero.'
            });
        }

        // Validar distancia
        if (
            typeof distanciaKm !== 'number' ||
            !Number.isFinite(distanciaKm) ||
            distanciaKm < 0
        ) {
            return res.status(400).json({
                mensaje: 'La distancia debe ser un número igual o mayor que cero.'
            });
        }

        // Obtener el comprador asociado al usuario autenticado
        const [compradores] = await pool.execute(
            `SELECT idComprador
             FROM Comprador
             WHERE idUsuario = ?`,
            [req.usuario.idUsuario]
        );

        if (compradores.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró el perfil del comprador.'
            });
        }

        const idComprador = compradores[0].idComprador;

        // Insertar o actualizar la actividad del día
        await pool.execute(
            `INSERT INTO ActividadDiaria
                (idComprador, fecha, pasos, distanciaKm)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
                pasos = VALUES(pasos),
                distanciaKm = VALUES(distanciaKm)`,
            [idComprador, fecha, pasos, distanciaKm]
        );

        return res.status(200).json({
            mensaje: 'Actividad diaria registrada correctamente.',
            actividad: {
                fecha,
                pasos,
                distanciaKm
            }
        });

    } catch (error) {
        console.error(
            'Error al registrar actividad diaria:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al registrar la actividad diaria.'
        });
    }
};


const obtenerHistorialActividades = async (req, res) => {
    try {
        // Identificar al comprador autenticado
        const [compradores] = await pool.execute(
            `SELECT idComprador
             FROM Comprador
             WHERE idUsuario = ?`,
            [req.usuario.idUsuario]
        );

        if (compradores.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró el perfil del comprador.'
            });
        }

        const idComprador = compradores[0].idComprador;

        // Consultar las actividades del comprador
        const [actividades] = await pool.execute(
            `SELECT
                idActividad,
                fecha,
                pasos,
                distanciaKm
             FROM ActividadDiaria
             WHERE idComprador = ?
             ORDER BY fecha DESC`,
            [idComprador]
        );

        return res.status(200).json({
            total: actividades.length,
            actividades
        });

    } catch (error) {
        console.error(
            'Error al obtener historial de actividades:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al consultar el historial de actividades.'
        });
    }
};


module.exports = {
    registrarActividadDiaria,
    obtenerHistorialActividades
};