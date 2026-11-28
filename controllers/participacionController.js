
const pool = require('../config/db');
const crypto = require('crypto');

// Inscribirse en un reto
const inscribirseEnReto = async (req, res) => {
    try {
        const { idReto } = req.body;

        if (!Number.isInteger(idReto) || idReto <= 0) {
            return res.status(400).json({
                mensaje: 'El idReto debe ser un número entero positivo.'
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

        const [retos] = await pool.execute(
            `SELECT idReto, titulo, fechaInicio, fechaFin, estado
             FROM Reto
             WHERE idReto = ?
               AND estado = TRUE
               AND fechaInicio <= NOW()
               AND fechaFin >= NOW()`,
            [idReto]
        );

        if (retos.length === 0) {
            return res.status(404).json({
                mensaje: 'El reto no existe o no está activo.'
            });
        }

        const [participaciones] = await pool.execute(
            `SELECT idParticipacion, estado
             FROM ParticipacionReto
             WHERE idComprador = ?
               AND idReto = ?`,
            [idComprador, idReto]
        );

        if (participaciones.length > 0) {
            return res.status(409).json({
                mensaje: 'El comprador ya está inscrito en este reto.'
            });
        }

        const [resultado] = await pool.execute(
            `INSERT INTO ParticipacionReto (idComprador, idReto)
             VALUES (?, ?)`,
            [idComprador, idReto]
        );

        return res.status(201).json({
            mensaje: 'Inscripción al reto realizada correctamente.',
            participacion: {
                idParticipacion: resultado.insertId,
                idComprador,
                idReto,
                estado: 'en_progreso',
                distanciaRecorridaKm: 0
            }
        });

    } catch (error) {
        console.error('Error al inscribirse en reto:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al realizar la inscripción.'
        });
    }
};

// Consultar los retos del comprador autenticado
const obtenerMisRetos = async (req, res) => {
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

        const [participaciones] = await pool.execute(
            `SELECT
                p.idParticipacion,
                p.idReto,
                r.titulo,
                p.distanciaRecorridaKm,
                r.distanciaKm AS distanciaRequeridaKm,
                p.estado,
                p.fechaFinalizacion,
                r.fechaInicio,
                r.fechaFin
             FROM ParticipacionReto p
             INNER JOIN Reto r
                ON p.idReto = r.idReto
             WHERE p.idComprador = ?
             ORDER BY p.idParticipacion DESC`,
            [idComprador]
        );

        const completados = participaciones.filter(
            participacion => participacion.estado === 'completado'
        ).length;

        return res.status(200).json({
            total: participaciones.length,
            completados,
            participaciones
        });

    } catch (error) {
        console.error('Error al consultar los retos:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar los retos del comprador.'
        });
    }
};

// Actualizar progreso de un reto
const actualizarProgresoReto = async (req, res) => {
    let conexion;
    let transaccionIniciada = false;

    try {
        const { idReto } = req.body;

        if (!Number.isInteger(idReto) || idReto <= 0) {
            return res.status(400).json({
                mensaje: 'El idReto debe ser un número entero positivo.'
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
        let cuponGenerado = null;

        conexion = await pool.getConnection();

        await conexion.beginTransaction();
        transaccionIniciada = true;

        const [participaciones] = await conexion.execute(
            `SELECT
                p.idParticipacion,
                p.idReto,
                p.distanciaRecorridaKm,
                p.estado,
                r.titulo,
                r.distanciaKm,
                r.fechaInicio,
                r.fechaFin
             FROM ParticipacionReto p
             INNER JOIN Reto r ON p.idReto = r.idReto
             WHERE p.idComprador = ?
               AND p.idReto = ?
             FOR UPDATE`,
            [idComprador, idReto]
        );

        if (participaciones.length === 0) {
            await conexion.rollback();
            transaccionIniciada = false;

            return res.status(404).json({
                mensaje: 'El comprador no está inscrito en este reto.'
            });
        }

        const participacion = participaciones[0];

        if (participacion.estado !== 'en_progreso') {
            await conexion.rollback();
            transaccionIniciada = false;

            return res.status(400).json({
                mensaje: 'La participación no se encuentra en progreso.'
            });
        }

        const distanciaActual = Number(
            participacion.distanciaRecorridaKm
        );

        const distanciaRequerida = Number(
            participacion.distanciaKm
        );

        const [actividades] = await conexion.execute(
            `SELECT COALESCE(SUM(distanciaKm), 0) AS distanciaAcumulada
             FROM ActividadDiaria
             WHERE idComprador = ?
               AND fecha >= DATE(?)
               AND fecha <= DATE(?)`,
            [
                idComprador,
                participacion.fechaInicio,
                participacion.fechaFin
            ]
        );

        const distanciaRecorridaKm = Number(
            Number(actividades[0].distanciaAcumulada).toFixed(2)
        );

        if (distanciaRecorridaKm < distanciaActual) {
            await conexion.rollback();
            transaccionIniciada = false;

            return res.status(400).json({
                mensaje: 'La distancia no puede ser menor que el progreso registrado.'
            });
        }

        const completado =
            distanciaRecorridaKm >= distanciaRequerida;

        const nuevoEstado = completado
            ? 'completado'
            : 'en_progreso';

        const distanciaProgreso = Math.min(
            distanciaRecorridaKm,
            distanciaRequerida
        );

        await conexion.execute(
            `UPDATE ParticipacionReto
             SET distanciaRecorridaKm = ?,
                 estado = ?,
                 fechaFinalizacion = CASE
                     WHEN ? = 'completado' THEN CURRENT_TIMESTAMP
                     ELSE NULL
                 END
             WHERE idParticipacion = ?
               AND idComprador = ?`,
            [
                distanciaProgreso,
                nuevoEstado,
                nuevoEstado,
                participacion.idParticipacion,
                idComprador
            ]
        );

        if (completado) {
            const [recompensas] = await conexion.execute(
                `SELECT idRecompensa, nombre, vigenciaDias
                 FROM Recompensa
                 WHERE idReto = ?
                   AND estado = TRUE`,
                [idReto]
            );

            if (recompensas.length > 0) {
                const recompensa = recompensas[0];

                const codigo = `PROX-${crypto.randomBytes(6)
                    .toString('hex')
                    .toUpperCase()}`;

                const [resultadoCupon] = await conexion.execute(
                    `INSERT INTO Cupon (
                        idRecompensa,
                        idComprador,
                        codigo,
                        fechaVencimiento
                    )
                    VALUES (
                        ?, ?, ?,
                        DATE_ADD(CURRENT_TIMESTAMP, INTERVAL ? DAY)
                    )`,
                    [
                        recompensa.idRecompensa,
                        idComprador,
                        codigo,
                        recompensa.vigenciaDias
                    ]
                );

                cuponGenerado = {
                    idCupon: resultadoCupon.insertId,
                    codigo,
                    recompensa: recompensa.nombre,
                    vigenciaDias: recompensa.vigenciaDias,
                    estado: 'disponible'
                };
            }
        }

        await conexion.commit();
        transaccionIniciada = false;

        return res.status(200).json({
            mensaje: completado
                ? '¡Felicidades! Has completado el reto.'
                : 'Progreso del reto actualizado correctamente.',
            participacion: {
                idParticipacion: participacion.idParticipacion,
                idReto: participacion.idReto,
                titulo: participacion.titulo,
                distanciaRecorridaKm: distanciaProgreso,
                distanciaRequeridaKm: distanciaRequerida,
                estado: nuevoEstado,
                fechaFinalizacion: completado
                    ? new Date().toISOString()
                    : null
            },
            cupon: cuponGenerado
        });

    } catch (error) {
        if (conexion && transaccionIniciada) {
            await conexion.rollback();
        }

        console.error(
            'Error al actualizar progreso del reto:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el progreso del reto.'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

module.exports = {
    inscribirseEnReto,
    obtenerMisRetos,
    actualizarProgresoReto
};
