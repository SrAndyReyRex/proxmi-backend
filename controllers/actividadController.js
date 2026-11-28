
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

        const fechaActual = new Date().toISOString().slice(0, 10);

        if (fecha > fechaActual) {
            return res.status(400).json({
                mensaje: 'No puedes registrar actividades de fechas futuras.'
            });
        }

        if (!Number.isInteger(pasos) || pasos < 0 || pasos > 100000) {
            return res.status(400).json({
                mensaje: 'Los pasos deben ser un número entero igual o mayor que cero.'
            });
        }

        if (
            typeof distanciaKm !== 'number' ||
            !Number.isFinite(distanciaKm) ||
            distanciaKm < 0 ||
            distanciaKm > 100 ||
            Number(distanciaKm.toFixed(2)) !== distanciaKm
        ) {
            return res.status(400).json({
                mensaje: 'La distancia debe ser un número entre 0 y 100 km con máximo 2 decimales.'
            });
        }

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

        // Este registro conserva su comportamiento original:
        // reemplaza los valores del día.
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


// Registrar distancia obtenida mediante GPS
const registrarDistanciaGPS = async (req, res) => {
    let conexion;

    try {
        const { fecha, distanciaKm } = req.body;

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

        const fechaActual = new Date().toISOString().slice(0, 10);

        if (fecha > fechaActual) {
            return res.status(400).json({
                mensaje: 'No puedes registrar actividades de fechas futuras.'
            });
        }

        if (
            typeof distanciaKm !== 'number' ||
            !Number.isFinite(distanciaKm) ||
            distanciaKm < 0.01 ||
            distanciaKm > 100 ||
            Number(distanciaKm.toFixed(2)) !== distanciaKm
        ) {
            return res.status(400).json({
                mensaje: 'La distancia GPS debe estar entre 0.01 y 100 km, con máximo 2 decimales.'
            });
        }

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

        conexion = await pool.getConnection();
        await conexion.beginTransaction();

        const [actividades] = await conexion.execute(
            `SELECT idActividad, distanciaKm
             FROM ActividadDiaria
             WHERE idComprador = ? AND fecha = ?
             FOR UPDATE`,
            [idComprador, fecha]
        );

        if (actividades.length > 0) {
            const distanciaActual = Number(actividades[0].distanciaKm);
            const nuevaDistancia = Number(
                (distanciaActual + distanciaKm).toFixed(2)
            );

            if (nuevaDistancia > 100) {
                await conexion.rollback();

                return res.status(400).json({
                    mensaje: 'La distancia diaria acumulada no puede superar los 100 km.'
                });
            }

            await conexion.execute(
                `UPDATE ActividadDiaria
                 SET distanciaKm = ?
                 WHERE idActividad = ?`,
                [nuevaDistancia, actividades[0].idActividad]
            );

            await conexion.commit();

            return res.status(200).json({
                mensaje: 'Distancia GPS acumulada correctamente.',
                actividad: {
                    fecha,
                    distanciaKm: nuevaDistancia
                }
            });
        }

        await conexion.execute(
            `INSERT INTO ActividadDiaria
                (idComprador, fecha, pasos, distanciaKm)
             VALUES (?, ?, ?, ?)`,
            [idComprador, fecha, 0, distanciaKm]
        );

        await conexion.commit();

        return res.status(201).json({
            mensaje: 'Distancia GPS registrada correctamente.',
            actividad: {
                fecha,
                pasos: 0,
                distanciaKm
            }
        });

    } catch (error) {
        if (conexion) {
            await conexion.rollback();
        }

        console.error(
            'Error al registrar distancia GPS:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al registrar la distancia GPS.'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};


const obtenerHistorialActividades = async (req, res) => {
    try {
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
    registrarDistanciaGPS,
    obtenerHistorialActividades
};
