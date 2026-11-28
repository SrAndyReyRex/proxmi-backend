
const pool = require('../config/db');

// Obtener los cupones del comprador autenticado
const obtenerCupones = async (req, res) => {
    try {
        // Identificar al comprador a partir del usuario autenticado
        const [compradores] = await pool.query(
            'SELECT idComprador FROM Comprador WHERE idUsuario = ?',
            [req.usuario.idUsuario]
        );

        if (compradores.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró el perfil del comprador.'
            });
        }

        const idComprador = compradores[0].idComprador;

        // Marcar como vencidos los cupones cuya vigencia terminó
        await pool.query(
            `UPDATE Cupon
             SET estado = 'vencido'
             WHERE idComprador = ?
             AND estado = 'disponible'
             AND fechaVencimiento <= CURRENT_TIMESTAMP`,
            [idComprador]
        );

        // Consultar los cupones y sus recompensas asociadas
        const [cupones] = await pool.query(
            `SELECT
                c.idCupon,
                c.codigo,
                c.fechaEmision,
                c.fechaVencimiento,
                c.estado,
                r.nombre AS nombreRecompensa,
                r.tipo AS tipoRecompensa,
                r.valorDescuento,
                re.titulo AS nombreReto,
                co.nombre AS nombreComercio
             FROM Cupon c
             INNER JOIN Recompensa r
                ON c.idRecompensa = r.idRecompensa
             INNER JOIN Reto re
                ON r.idReto = re.idReto
             INNER JOIN Comercio co
                ON re.idTienda = co.idTienda
             WHERE c.idComprador = ?
             ORDER BY c.fechaEmision DESC`,
            [idComprador]
        );

        return res.status(200).json({
            total: cupones.length,
            cupones
        });

    } catch (error) {
        console.error('Error al obtener cupones:', error);

        return res.status(500).json({
            mensaje: 'Error interno al consultar los cupones.'
        });
    }
};

// Utilizar un cupón
const utilizarCupon = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const { codigo } = req.body;

        if (!codigo || typeof codigo !== 'string') {
            return res.status(400).json({
                mensaje: 'El código del cupón es obligatorio.'
            });
        }

        await connection.beginTransaction();

        // Buscar el cupón y comprobar que pertenece a una recompensa
        // asociada al comercio autenticado.
        const [cupones] = await connection.query(
            `SELECT
                c.idCupon,
                c.codigo,
                c.estado,
                c.fechaVencimiento,
                r.idRecompensa,
                r.nombre AS nombreRecompensa,
                re.idReto,
                re.titulo AS nombreReto,
                co.idTienda
             FROM Cupon c
             INNER JOIN Recompensa r
                ON c.idRecompensa = r.idRecompensa
             INNER JOIN Reto re
                ON r.idReto = re.idReto
             INNER JOIN Comercio co
                ON re.idTienda = co.idTienda
             WHERE c.codigo = ?
             AND co.idUsuario = ?
             AND co.estado = TRUE
             FOR UPDATE`,
            [codigo.trim(), req.usuario.idUsuario]
        );

        if (cupones.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                mensaje: 'Cupón no encontrado o no pertenece al comercio autenticado.'
            });
        }

        const cupon = cupones[0];

        // Comprobar si ya fue utilizado
        if (cupon.estado === 'utilizado') {
            await connection.rollback();

            return res.status(409).json({
                mensaje: 'El cupón ya fue utilizado.'
            });
        }

        // Comprobar si ya venció
        if (cupon.estado === 'vencido' ||
            new Date(cupon.fechaVencimiento) <= new Date()) {

            // Persistir el estado vencido
            await connection.query(
                `UPDATE Cupon
                 SET estado = 'vencido'
                 WHERE idCupon = ?`,
                [cupon.idCupon]
            );

            await connection.commit();

            return res.status(409).json({
                mensaje: 'El cupón está vencido.'
            });
        }

        // Marcar el cupón como utilizado
        await connection.query(
            `UPDATE Cupon
             SET estado = 'utilizado'
             WHERE idCupon = ?
             AND estado = 'disponible'`,
            [cupon.idCupon]
        );

        await connection.commit();

        return res.status(200).json({
            mensaje: 'Cupón utilizado correctamente.',
            cupon: {
                idCupon: cupon.idCupon,
                codigo: cupon.codigo,
                nombreRecompensa: cupon.nombreRecompensa,
                nombreReto: cupon.nombreReto,
                estado: 'utilizado'
            }
        });

    } catch (error) {
        await connection.rollback();

        console.error('Error al utilizar cupón:', error);

        return res.status(500).json({
            mensaje: 'Error interno al utilizar el cupón.'
        });

    } finally {
        connection.release();
    }
};

module.exports = {
    obtenerCupones,
    utilizarCupon
};
