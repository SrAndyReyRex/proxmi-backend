
const pool = require('../config/db');

// Crear una campaña publicitaria
const crearCampana = async (req, res) => {
    try {
        const {
            nombre,
            descripcion,
            radioKm,
            presupuesto,
            fechaInicio,
            fechaFin
        } = req.body;

        // Validar campos obligatorios
        if (
            !nombre ||
            typeof nombre !== 'string' ||
            nombre.trim().length > 150
        ) {
            return res.status(400).json({
                mensaje: 'El nombre es obligatorio y no debe superar 150 caracteres.'
            });
        }

        if (
            typeof radioKm !== 'number' ||
            !Number.isFinite(radioKm) ||
            radioKm <= 0
        ) {
            return res.status(400).json({
                mensaje: 'El radio de alcance debe ser un número mayor que cero.'
            });
        }

        if (
            typeof presupuesto !== 'number' ||
            !Number.isFinite(presupuesto) ||
            presupuesto <= 0
        ) {
            return res.status(400).json({
                mensaje: 'El presupuesto debe ser un número mayor que cero.'
            });
        }

        if (!fechaInicio || !fechaFin) {
            return res.status(400).json({
                mensaje: 'Las fechas de inicio y finalización son obligatorias.'
            });
        }

        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);

        if (
            Number.isNaN(inicio.getTime()) ||
            Number.isNaN(fin.getTime()) ||
            fin <= inicio
        ) {
            return res.status(400).json({
                mensaje: 'Las fechas proporcionadas no son válidas.'
            });
        }

        if (
            descripcion !== undefined &&
            descripcion !== null &&
            typeof descripcion !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'La descripción debe ser texto.'
            });
        }

        // Identificar el comercio mediante el usuario autenticado
        const [comercios] = await pool.query(
            `SELECT idTienda
             FROM Comercio
             WHERE idUsuario = ?
             AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró un comercio activo para este usuario.'
            });
        }

        const idTienda = comercios[0].idTienda;

        // Registrar la campaña
        const [resultado] = await pool.query(
            `INSERT INTO CampanaPublicitaria
            (
                idTienda,
                nombre,
                descripcion,
                radioKm,
                presupuesto,
                fechaInicio,
                fechaFin,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, 'borrador')`,
            [
                idTienda,
                nombre.trim(),
                descripcion || null,
                radioKm,
                presupuesto,
                fechaInicio,
                fechaFin
            ]
        );

        return res.status(201).json({
            mensaje: 'Campaña publicitaria creada correctamente.',
            campana: {
                idCampana: resultado.insertId,
                idTienda,
                nombre: nombre.trim(),
                descripcion: descripcion || null,
                radioKm,
                presupuesto,
                fechaInicio,
                fechaFin,
                estado: 'borrador'
            }
        });

    } catch (error) {
        console.error('Error al crear campaña:', error);

        return res.status(500).json({
            mensaje: 'Error interno al crear la campaña publicitaria.'
        });
    }
};

// Consultar las campañas del comercio autenticado
const obtenerCampanas = async (req, res) => {
    try {
        // Identificar el comercio mediante el usuario autenticado
        const [comercios] = await pool.query(
            `SELECT idTienda
             FROM Comercio
             WHERE idUsuario = ?
             AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró un comercio activo para este usuario.'
            });
        }

        const idTienda = comercios[0].idTienda;

        // Consultar únicamente las campañas del comercio
        const [campanas] = await pool.query(
            `SELECT
                idCampana,
                nombre,
                descripcion,
                radioKm,
                presupuesto,
                fechaInicio,
                fechaFin,
                estado
             FROM CampanaPublicitaria
             WHERE idTienda = ?
             ORDER BY fechaInicio DESC`,
            [idTienda]
        );

        return res.status(200).json({
            total: campanas.length,
            campanas
        });

    } catch (error) {
        console.error('Error al consultar campañas:', error);

        return res.status(500).json({
            mensaje: 'Error interno al consultar las campañas.'
        });
    }
};


const actualizarCampana = async (req, res) => {
    try {
        const { idCampana } = req.params;

        const {
            nombre,
            descripcion,
            radioKm,
            presupuesto,
            fechaInicio,
            fechaFin
        } = req.body;

        // Validar identificador
        if (!/^[1-9]\d*$/.test(idCampana)) {
            return res.status(400).json({
                mensaje: 'El identificador de la campaña no es válido.'
            });
        }

        // Validar nombre
        if (
            !nombre ||
            typeof nombre !== 'string' ||
            nombre.trim().length > 150
        ) {
            return res.status(400).json({
                mensaje: 'El nombre es obligatorio y no debe superar 150 caracteres.'
            });
        }

        // Validar descripción
        if (
            descripcion !== undefined &&
            descripcion !== null &&
            typeof descripcion !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'La descripción debe ser texto.'
            });
        }

        // Validar radio
        if (
            typeof radioKm !== 'number' ||
            !Number.isFinite(radioKm) ||
            radioKm <= 0
        ) {
            return res.status(400).json({
                mensaje: 'El radio debe ser un número mayor que cero.'
            });
        }

        // Validar presupuesto
        if (
            typeof presupuesto !== 'number' ||
            !Number.isFinite(presupuesto) ||
            presupuesto <= 0
        ) {
            return res.status(400).json({
                mensaje: 'El presupuesto debe ser un número mayor que cero.'
            });
        }

        // Validar fechas
        if (!fechaInicio || !fechaFin) {
            return res.status(400).json({
                mensaje: 'Las fechas son obligatorias.'
            });
        }

        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);

        if (
            Number.isNaN(inicio.getTime()) ||
            Number.isNaN(fin.getTime()) ||
            fin <= inicio
        ) {
            return res.status(400).json({
                mensaje: 'Las fechas no son válidas.'
            });
        }

        // Identificar el comercio autenticado
        const [comercios] = await pool.query(
            `SELECT idTienda
             FROM Comercio
             WHERE idUsuario = ?
             AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró un comercio activo.'
            });
        }

        const idTienda = comercios[0].idTienda;

        // Comprobar propiedad y estado de la campaña
        const [campanas] = await pool.query(
            `SELECT idCampana, estado
             FROM CampanaPublicitaria
             WHERE idCampana = ?
             AND idTienda = ?`,
            [idCampana, idTienda]
        );

        if (campanas.length === 0) {
            return res.status(404).json({
                mensaje: 'Campaña no encontrada para este comercio.'
            });
        }

        if (campanas[0].estado !== 'borrador') {
            return res.status(409).json({
                mensaje: 'Solo se pueden modificar campañas en estado borrador.'
            });
        }

        // Actualizar campaña
        await pool.query(
            `UPDATE CampanaPublicitaria
             SET nombre = ?,
                 descripcion = ?,
                 radioKm = ?,
                 presupuesto = ?,
                 fechaInicio = ?,
                 fechaFin = ?
             WHERE idCampana = ?
             AND idTienda = ?
             AND estado = 'borrador'`,
            [
                nombre.trim(),
                descripcion || null,
                radioKm,
                presupuesto,
                fechaInicio,
                fechaFin,
                idCampana,
                idTienda
            ]
        );

        return res.status(200).json({
            mensaje: 'Campaña actualizada correctamente.'
        });

    } catch (error) {
        console.error('Error al actualizar campaña:', error);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar la campaña.'
        });
    }
};


const activarCampana = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const { idCampana } = req.params;

        // Validar identificador
        if (!/^[1-9]\d*$/.test(idCampana)) {
            return res.status(400).json({
                mensaje: 'El identificador de la campaña no es válido.'
            });
        }

        await connection.beginTransaction();

        // Identificar el comercio autenticado
        const [comercios] = await connection.query(
            `SELECT idTienda
             FROM Comercio
             WHERE idUsuario = ?
             AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                mensaje: 'No se encontró un comercio activo.'
            });
        }

        const idTienda = comercios[0].idTienda;

        // Buscar la campaña y bloquear su registro durante la operación
        const [campanas] = await connection.query(
            `SELECT
                idCampana,
                estado,
                (fechaInicio >= CURRENT_TIMESTAMP) AS inicioValido,
                (fechaFin > CURRENT_TIMESTAMP) AS finValido
             FROM CampanaPublicitaria
             WHERE idCampana = ?
             AND idTienda = ?
             FOR UPDATE`,
            [idCampana, idTienda]
        );

        if (campanas.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                mensaje: 'Campaña no encontrada para este comercio.'
            });
        }

        const campana = campanas[0];

        // Solo se pueden activar campañas en borrador
        if (campana.estado !== 'borrador') {
            await connection.rollback();

            return res.status(409).json({
                mensaje: 'Solo se pueden activar campañas en estado borrador.'
            });
        }

        // Validar fecha de inicio
        if (!campana.inicioValido) {
            await connection.rollback();

            return res.status(409).json({
                mensaje: 'No se puede activar una campaña cuya fecha de inicio ya pasó.'
            });
        }

        // Validar fecha de finalización
        if (!campana.finValido) {
            await connection.rollback();

            return res.status(409).json({
                mensaje: 'No se puede activar una campaña cuya fecha de finalización ya pasó.'
            });
        }

        // Cambiar el estado de la campaña
        await connection.query(
            `UPDATE CampanaPublicitaria
             SET estado = 'activa'
             WHERE idCampana = ?
             AND idTienda = ?
             AND estado = 'borrador'`,
            [idCampana, idTienda]
        );

        await connection.commit();

        return res.status(200).json({
            mensaje: 'Campaña activada correctamente.',
            campana: {
                idCampana: Number(idCampana),
                estado: 'activa'
            }
        });

    } catch (error) {
        await connection.rollback();

        console.error('Error al activar campaña:', error);

        return res.status(500).json({
            mensaje: 'Error interno al activar la campaña.'
        });

    } finally {
        connection.release();
    }
};


const finalizarCampana = async (req, res) => {
    const { idCampana } = req.params;

    if (!/^\d+$/.test(idCampana) || Number(idCampana) <= 0) {
        return res.status(400).json({
            mensaje: 'El ID de la campaña no es válido.'
        });
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Identificar el comercio autenticado.
        const [comercios] = await connection.query(
            `SELECT idTienda
             FROM Comercio
             WHERE idUsuario = ? AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            await connection.rollback();
            return res.status(403).json({
                mensaje: 'No tienes un comercio activo.'
            });
        }

        const idTienda = comercios[0].idTienda;

        // Buscar y bloquear la campaña.
        const [campanas] = await connection.query(
            `SELECT idCampana, estado,
                    (fechaFin <= CURRENT_TIMESTAMP) AS fechaFinalizada
             FROM CampanaPublicitaria
             WHERE idCampana = ? AND idTienda = ?
             FOR UPDATE`,
            [idCampana, idTienda]
        );

        if (campanas.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                mensaje: 'Campaña no encontrada.'
            });
        }

        const campana = campanas[0];

        if (campana.estado !== 'activa') {
            await connection.rollback();
            return res.status(409).json({
                mensaje: 'Solo puedes finalizar campañas activas.'
            });
        }

        if (!campana.fechaFinalizada) {
            await connection.rollback();
            return res.status(409).json({
                mensaje: 'La fecha de finalización de la campaña todavía no ha llegado.'
            });
        }

        // Actualizar el estado.
        await connection.query(
            `UPDATE CampanaPublicitaria
             SET estado = 'finalizada'
             WHERE idCampana = ? AND idTienda = ? AND estado = 'activa'`,
            [idCampana, idTienda]
        );

        await connection.commit();

        return res.status(200).json({
            mensaje: 'Campaña finalizada correctamente.',
            campana: {
                idCampana: Number(idCampana),
                estado: 'finalizada'
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Error al finalizar campaña:', error);

        return res.status(500).json({
            mensaje: 'Error interno al finalizar la campaña.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


const cancelarCampana = async (req, res) => {
    const { idCampana } = req.params;

    if (!/^\d+$/.test(idCampana) || Number(idCampana) <= 0) {
        return res.status(400).json({
            mensaje: 'El ID de la campaña no es válido.'
        });
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Identificar el comercio autenticado.
        const [comercios] = await connection.query(
            `SELECT idTienda
             FROM Comercio
             WHERE idUsuario = ? AND estado = TRUE`,
            [req.usuario.idUsuario]
        );

        if (comercios.length === 0) {
            await connection.rollback();
            return res.status(403).json({
                mensaje: 'No tienes un comercio activo.'
            });
        }

        const idTienda = comercios[0].idTienda;

        // Buscar la campaña y bloquear su registro.
        const [campanas] = await connection.query(
            `SELECT idCampana, estado
             FROM CampanaPublicitaria
             WHERE idCampana = ? AND idTienda = ?
             FOR UPDATE`,
            [idCampana, idTienda]
        );

        if (campanas.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                mensaje: 'Campaña no encontrada.'
            });
        }

        const campana = campanas[0];

        // Solo se permiten campañas en borrador o activas.
        if (!['borrador', 'activa'].includes(campana.estado)) {
            await connection.rollback();
            return res.status(409).json({
                mensaje: 'No se puede cancelar una campaña finalizada o ya cancelada.'
            });
        }

        // Actualizar estado.
        await connection.query(
            `UPDATE CampanaPublicitaria
             SET estado = 'cancelada'
             WHERE idCampana = ? AND idTienda = ?`,
            [idCampana, idTienda]
        );

        await connection.commit();

        return res.status(200).json({
            mensaje: 'Campaña cancelada correctamente.',
            campana: {
                idCampana: Number(idCampana),
                estado: 'cancelada'
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Error al cancelar campaña:', error);

        return res.status(500).json({
            mensaje: 'Error interno al cancelar la campaña.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


module.exports = {
    crearCampana,
    obtenerCampanas,
    actualizarCampana,
    activarCampana,
    finalizarCampana,
    cancelarCampana
};