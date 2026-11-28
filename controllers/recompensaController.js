const pool = require('../config/db');
const crypto = require('crypto');

const crearRecompensa = async (req, res) => {
    let conexion;
    let transaccionIniciada = false;

    try {
        const {
            idReto,
            nombre,
            tipo,
            valorDescuento,
            vigenciaDias
        } = req.body;

        // Validar ID del reto
        if (!Number.isInteger(idReto) || idReto <= 0) {
            return res.status(400).json({
                mensaje: 'El idReto debe ser un número entero positivo.'
            });
        }

        // Validar nombre
        if (
            typeof nombre !== 'string' ||
            nombre.trim().length === 0 ||
            nombre.trim().length > 150
        ) {
            return res.status(400).json({
                mensaje: 'El nombre es obligatorio y debe tener máximo 150 caracteres.'
            });
        }

        // Validar tipo de recompensa
        const tiposPermitidos = [
            'descuento',
            'producto_gratis',
            'beneficio'
        ];

        if (!tiposPermitidos.includes(tipo)) {
            return res.status(400).json({
                mensaje: 'El tipo de recompensa no es válido.'
            });
        }

        // Validar valor del descuento
        if (tipo === 'descuento') {
            if (
                typeof valorDescuento !== 'number' ||
                !Number.isFinite(valorDescuento) ||
                valorDescuento < 0 ||
                valorDescuento > 100
            ) {
                return res.status(400).json({
                    mensaje: 'El descuento debe ser un número entre 0 y 100.'
                });
            }
        } else if (
            valorDescuento !== undefined &&
            valorDescuento !== null
        ) {
            return res.status(400).json({
                mensaje: 'El valor del descuento solo se utiliza para recompensas de tipo descuento.'
            });
        }

        // Validar vigencia
        const vigencia = vigenciaDias === undefined
            ? 30
            : vigenciaDias;

        if (!Number.isInteger(vigencia) || vigencia <= 0) {
            return res.status(400).json({
                mensaje: 'La vigencia debe ser un número entero positivo.'
            });
        }

        // Obtener conexión e iniciar transacción
        conexion = await pool.getConnection();

        await conexion.beginTransaction();
        transaccionIniciada = true;

        // Verificar que el reto pertenezca al comercio autenticado
        const [retos] = await conexion.execute(
            `SELECT r.idReto
             FROM Reto r
             INNER JOIN Comercio c
                 ON r.idTienda = c.idTienda
             WHERE r.idReto = ?
               AND c.idUsuario = ?
               AND c.estado = TRUE`,
            [idReto, req.usuario.idUsuario]
        );

        if (retos.length === 0) {
            await conexion.rollback();
            transaccionIniciada = false;

            return res.status(404).json({
                mensaje: 'No se encontró el reto o no pertenece a este comercio.'
            });
        }

        // Crear la recompensa
        const [resultado] = await conexion.execute(
            `INSERT INTO Recompensa (
                idReto,
                nombre,
                tipo,
                valorDescuento,
                vigenciaDias
            )
            VALUES (?, ?, ?, ?, ?)`,
            [
                idReto,
                nombre.trim(),
                tipo,
                tipo === 'descuento' ? valorDescuento : null,
                vigencia
            ]
        );

        const idRecompensa = resultado.insertId;

        // Buscar compradores que ya completaron el reto
        // y que todavía no tienen un cupón de esta recompensa
        const [participaciones] = await conexion.execute(
            `SELECT p.idComprador
             FROM ParticipacionReto p
             WHERE p.idReto = ?
               AND p.estado = 'completado'
               AND NOT EXISTS (
                   SELECT 1
                   FROM Cupon cu
                   WHERE cu.idRecompensa = ?
                     AND cu.idComprador = p.idComprador
               )
             FOR UPDATE`,
            [idReto, idRecompensa]
        );

        let cuponesEmitidos = 0;

        // Generar un cupón para cada comprador elegible
        for (const participacion of participaciones) {
            let cuponCreado = false;

            // Reintentar si se produce una colisión de código
            for (let intento = 0; intento < 5 && !cuponCreado; intento++) {
                const codigo = `PROX-${crypto.randomBytes(8)
                    .toString('hex')
                    .toUpperCase()}`;

                try {
                    await conexion.execute(
                        `INSERT INTO Cupon (
                            idRecompensa,
                            idComprador,
                            codigo,
                            fechaVencimiento
                        )
                        VALUES (
                            ?, ?,
                            ?,
                            DATE_ADD(CURRENT_TIMESTAMP, INTERVAL ? DAY)
                        )`,
                        [
                            idRecompensa,
                            participacion.idComprador,
                            codigo,
                            vigencia
                        ]
                    );

                    cuponCreado = true;
                    cuponesEmitidos++;

                } catch (error) {
                    if (error.code !== 'ER_DUP_ENTRY') {
                        throw error;
                    }

                    // Si el código ya existe, se puede intentar otro.
                    // Si el comprador ya tiene esta recompensa,
                    // no se debe continuar generando códigos.
                    const [existentes] = await conexion.execute(
                        `SELECT idCupon
                         FROM Cupon
                         WHERE idRecompensa = ?
                           AND idComprador = ?`,
                        [
                            idRecompensa,
                            participacion.idComprador
                        ]
                    );

                    if (existentes.length > 0) {
                        cuponCreado = true;
                    } else if (intento === 4) {
                        throw new Error(
                            'No fue posible generar un código único para el cupón.'
                        );
                    }
                }
            }
        }

        // Confirmar la creación de la recompensa y sus cupones
        await conexion.commit();
        transaccionIniciada = false;

        return res.status(201).json({
            mensaje: 'Recompensa creada correctamente.',
            recompensa: {
                idRecompensa,
                idReto,
                nombre: nombre.trim(),
                tipo,
                valorDescuento: tipo === 'descuento'
                    ? valorDescuento
                    : null,
                vigenciaDias: vigencia,
                estado: true
            },
            cuponesEmitidos
        });

    } catch (error) {
        if (conexion && transaccionIniciada) {
            await conexion.rollback();
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'Este reto ya tiene una recompensa registrada.'
            });
        }

        console.error(
            'Error al crear recompensa:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al crear la recompensa.'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

const emitirCuponesPendientes = async (req, res) => {
    let conexion;
    let transaccionIniciada = false;

    try {
        const idRecompensa = Number(req.params.idRecompensa);

        // Validar ID de la recompensa
        if (!Number.isInteger(idRecompensa) || idRecompensa <= 0) {
            return res.status(400).json({
                mensaje: 'El idRecompensa debe ser un número entero positivo.'
            });
        }

        conexion = await pool.getConnection();

        await conexion.beginTransaction();
        transaccionIniciada = true;

        // Verificar que la recompensa pertenezca al comercio autenticado
        const [recompensas] = await conexion.execute(
            `SELECT
                r.idRecompensa,
                r.idReto,
                r.nombre,
                r.vigenciaDias
             FROM Recompensa r
             INNER JOIN Reto rt
                 ON r.idReto = rt.idReto
             INNER JOIN Comercio c
                 ON rt.idTienda = c.idTienda
             WHERE r.idRecompensa = ?
               AND c.idUsuario = ?
               AND c.estado = TRUE
               AND r.estado = TRUE`,
            [
                idRecompensa,
                req.usuario.idUsuario
            ]
        );

        if (recompensas.length === 0) {
            await conexion.rollback();
            transaccionIniciada = false;

            return res.status(404).json({
                mensaje: 'No se encontró la recompensa o no pertenece a este comercio.'
            });
        }

        const recompensa = recompensas[0];

        // Buscar compradores que completaron el reto
        // y todavía no tienen el cupón de esta recompensa
        const [participaciones] = await conexion.execute(
            `SELECT p.idComprador
             FROM ParticipacionReto p
             WHERE p.idReto = ?
               AND p.estado = 'completado'
               AND NOT EXISTS (
                   SELECT 1
                   FROM Cupon cu
                   WHERE cu.idRecompensa = ?
                     AND cu.idComprador = p.idComprador
               )
             FOR UPDATE`,
            [
                recompensa.idReto,
                idRecompensa
            ]
        );

        let cuponesEmitidos = 0;

        // Generar un cupón para cada comprador pendiente
        for (const participacion of participaciones) {
            let cuponCreado = false;

            // Reintentar si el código generado ya existe
            for (let intento = 0; intento < 5 && !cuponCreado; intento++) {

                const codigo = `PROX-${crypto.randomBytes(8)
                    .toString('hex')
                    .toUpperCase()}`;

                try {
                    await conexion.execute(
                        `INSERT INTO Cupon (
                            idRecompensa,
                            idComprador,
                            codigo,
                            fechaVencimiento
                        )
                        VALUES (
                            ?, ?,
                            ?,
                            DATE_ADD(CURRENT_TIMESTAMP, INTERVAL ? DAY)
                        )`,
                        [
                            idRecompensa,
                            participacion.idComprador,
                            codigo,
                            recompensa.vigenciaDias
                        ]
                    );

                    cuponCreado = true;
                    cuponesEmitidos++;

                } catch (error) {
                    if (error.code !== 'ER_DUP_ENTRY') {
                        throw error;
                    }

                    // Comprobar si el comprador ya recibió esta recompensa
                    const [cuponesExistentes] = await conexion.execute(
                        `SELECT idCupon
                         FROM Cupon
                         WHERE idRecompensa = ?
                           AND idComprador = ?`,
                        [
                            idRecompensa,
                            participacion.idComprador
                        ]
                    );

                    if (cuponesExistentes.length > 0) {
                        cuponCreado = true;
                    } else if (intento === 4) {
                        throw new Error(
                            'No fue posible generar un código único para el cupón.'
                        );
                    }
                }
            }
        }

        await conexion.commit();
        transaccionIniciada = false;

        return res.status(200).json({
            mensaje: 'Proceso de emisión de cupones finalizado.',
            recompensa: {
                idRecompensa: recompensa.idRecompensa,
                nombre: recompensa.nombre
            },
            compradoresPendientes: participaciones.length,
            cuponesEmitidos
        });

    } catch (error) {
        if (conexion && transaccionIniciada) {
            await conexion.rollback();
        }

        console.error(
            'Error al emitir cupones pendientes:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al emitir los cupones pendientes.'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

module.exports = {
    crearRecompensa,
    emitirCuponesPendientes
};