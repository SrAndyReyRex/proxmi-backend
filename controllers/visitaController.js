
const pool = require('../config/db');

const registrarVisita = async (req, res) => {
    try {
        const { idTienda, idProducto = null } = req.body;

        // Validar identificador del comercio
        if (!Number.isInteger(idTienda) || idTienda <= 0) {
            return res.status(400).json({
                mensaje: 'Debes proporcionar un identificador de comercio válido.'
            });
        }

        // Validar identificador del producto, si se proporciona
        if (
            idProducto !== null &&
            (!Number.isInteger(idProducto) || idProducto <= 0)
        ) {
            return res.status(400).json({
                mensaje: 'El identificador del producto no es válido.'
            });
        }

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

        // Verificar que el comercio exista y esté activo
        const [comercios] = await pool.execute(
            `SELECT idTienda
             FROM Comercio
             WHERE idTienda = ?
               AND estado = TRUE`,
            [idTienda]
        );

        if (comercios.length === 0) {
            return res.status(404).json({
                mensaje: 'El comercio no existe o no está activo.'
            });
        }

        // Si es una visita a un producto, verificar su pertenencia
        if (idProducto !== null) {
            const [productos] = await pool.execute(
                `SELECT idProducto
                 FROM Producto
                 WHERE idProducto = ?
                   AND idTienda = ?
                   AND estado = TRUE`,
                [idProducto, idTienda]
            );

            if (productos.length === 0) {
                return res.status(404).json({
                    mensaje: 'El producto no existe, no pertenece al comercio o está inactivo.'
                });
            }
        }

        // Evitar visitas repetidas durante 24 horas
        let consultaDuplicada;
        let parametros;

        if (idProducto === null) {
            consultaDuplicada = `
                SELECT idVisita
                FROM Visita
                WHERE idComprador = ?
                  AND idTienda = ?
                  AND idProducto IS NULL
                  AND fechaVisita >= NOW() - INTERVAL 24 HOUR
                LIMIT 1
            `;

            parametros = [idComprador, idTienda];

        } else {
            consultaDuplicada = `
                SELECT idVisita
                FROM Visita
                WHERE idComprador = ?
                  AND idTienda = ?
                  AND idProducto = ?
                  AND fechaVisita >= NOW() - INTERVAL 24 HOUR
                LIMIT 1
            `;

            parametros = [idComprador, idTienda, idProducto];
        }

        const [visitasExistentes] = await pool.execute(
            consultaDuplicada,
            parametros
        );

        if (visitasExistentes.length > 0) {
            return res.status(200).json({
                mensaje: 'Esta visita ya fue registrada durante las últimas 24 horas.',
                registrada: false
            });
        }

        // Registrar la visita
        await pool.execute(
            `INSERT INTO Visita
                (idComprador, idTienda, idProducto)
             VALUES (?, ?, ?)`,
            [idComprador, idTienda, idProducto]
        );

        return res.status(201).json({
            mensaje: 'Visita registrada correctamente.',
            registrada: true
        });

    } catch (error) {
        console.error(
            'Error al registrar visita:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al registrar la visita.'
        });
    }
};


const obtenerEstadisticasVisitas = async (req, res) => {
    try {
        // Identificar la tienda del comercio autenticado
        const [comercios] = await pool.execute(
            `SELECT idTienda
             FROM Comercio
             WHERE idUsuario = ?
               AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            return res.status(403).json({
                mensaje: 'No tienes una tienda activa asociada a tu cuenta.'
            });
        }

        const idTienda = comercios[0].idTienda;

        // Consultar visitas de los últimos siete días
        const [estadisticas] = await pool.execute(
            `SELECT
                DATE_FORMAT(fechaVisita, '%Y-%m-%d') AS fecha,

                COUNT(*) AS totalVisitas,

                SUM(
                    CASE
                        WHEN idProducto IS NULL THEN 1
                        ELSE 0
                    END
                ) AS visitasComercio,

                SUM(
                    CASE
                        WHEN idProducto IS NOT NULL THEN 1
                        ELSE 0
                    END
                ) AS visitasProductos

             FROM Visita

             WHERE idTienda = ?
               AND fechaVisita >= CURDATE() - INTERVAL 6 DAY
               AND fechaVisita < CURDATE() + INTERVAL 1 DAY

             GROUP BY DATE_FORMAT(fechaVisita, '%Y-%m-%d')
             ORDER BY DATE_FORMAT(fechaVisita, '%Y-%m-%d') ASC`,
            [idTienda]
        );

        return res.status(200).json({
            mensaje: 'Estadísticas de visitas consultadas correctamente.',
            periodo: 'Últimos 7 días',
            totalVisitas: estadisticas.reduce(
                (total, dia) => total + Number(dia.totalVisitas),
                0
            ),
            estadisticas
        });

    } catch (error) {
        console.error(
            'Error al consultar estadísticas de visitas:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al consultar las estadísticas.'
        });
    }
};


module.exports = {
    registrarVisita,
    obtenerEstadisticasVisitas
};
