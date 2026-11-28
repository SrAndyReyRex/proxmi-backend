
const pool = require('../config/db');

const crearReto = async (req, res) => {
    try {
        const {
            titulo,
            descripcion,
            distanciaKm,
            categoriaDistancia,
            fechaInicio,
            fechaFin
        } = req.body;

        // Validar título
        if (
            typeof titulo !== 'string' ||
            titulo.trim().length === 0 ||
            titulo.trim().length > 150
        ) {
            return res.status(400).json({
                mensaje: 'El título es obligatorio y debe tener máximo 150 caracteres.'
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

        // Validar distancia
        if (
            typeof distanciaKm !== 'number' ||
            !Number.isFinite(distanciaKm) ||
            distanciaKm <= 0 ||
            distanciaKm > 9999.99
        ) {
            return res.status(400).json({
                mensaje: 'La distancia debe ser un número mayor que cero.'
            });
        }

        // Validar categoría
        const categoriasPermitidas = [
            'Pan comido',
            'Reto',
            'Lejos de casa'
        ];

        if (!categoriasPermitidas.includes(categoriaDistancia)) {
            return res.status(400).json({
                mensaje: 'La categoría de distancia no es válida.'
            });
        }

        // Validar fechas
        const formatoFechaValido = (fecha) => {
            return (
                typeof fecha === 'string' &&
                /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(fecha) &&
                !Number.isNaN(Date.parse(fecha.replace(' ', 'T')))
            );
        };

        if (
            !formatoFechaValido(fechaInicio) ||
            !formatoFechaValido(fechaFin)
        ) {
            return res.status(400).json({
                mensaje: 'Las fechas deben tener el formato YYYY-MM-DD HH:mm:ss.'
            });
        }

        if (new Date(fechaFin.replace(' ', 'T')) <=
            new Date(fechaInicio.replace(' ', 'T'))) {
            return res.status(400).json({
                mensaje: 'La fecha de finalización debe ser posterior a la fecha de inicio.'
            });
        }

        // Buscar el comercio del usuario autenticado
        const [comercios] = await pool.execute(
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

        // Registrar el reto
        const [resultado] = await pool.execute(
            `INSERT INTO Reto (
                idTienda,
                titulo,
                descripcion,
                distanciaKm,
                categoriaDistancia,
                fechaInicio,
                fechaFin
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                idTienda,
                titulo.trim(),
                descripcion || null,
                distanciaKm,
                categoriaDistancia,
                fechaInicio,
                fechaFin
            ]
        );

        return res.status(201).json({
            mensaje: 'Reto creado correctamente.',
            reto: {
                idReto: resultado.insertId,
                idTienda,
                titulo: titulo.trim(),
                descripcion: descripcion || null,
                distanciaKm,
                categoriaDistancia,
                fechaInicio,
                fechaFin,
                estado: true
            }
        });

    } catch (error) {
        console.error(
            'Error al crear reto:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al crear el reto.'
        });
    }
};


const obtenerRetosDisponibles = async (req, res) => {
    try {
        const [retos] = await pool.execute(
            `SELECT
                r.idReto,
                r.titulo,
                r.descripcion,
                r.distanciaKm,
                r.categoriaDistancia,
                r.fechaInicio,
                r.fechaFin,
                c.nombre AS nombreComercio
             FROM Reto r
             INNER JOIN Comercio c
                ON r.idTienda = c.idTienda
             WHERE r.estado = TRUE
               AND r.fechaFin >= NOW()
               AND c.estado = TRUE
             ORDER BY r.fechaInicio ASC`
        );

        return res.status(200).json({
            total: retos.length,
            retos
        });

    } catch (error) {
        console.error(
            'Error al consultar retos disponibles:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al consultar los retos.'
        });
    }
};


// Consultar los retos creados por el comercio autenticado
const obtenerRetosComercio = async (req, res) => {
    try {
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

        const [retos] = await pool.execute(
    `SELECT
        r.idReto,
        r.idTienda,
        r.titulo,
        r.descripcion,
        r.distanciaKm,
        r.categoriaDistancia,
        r.fechaInicio,
        r.fechaFin,
        r.estado,

        re.idRecompensa,
        re.nombre AS nombreRecompensa,
        re.tipo AS tipoRecompensa,
        re.valorDescuento,
        re.vigenciaDias,
        re.estado AS estadoRecompensa

     FROM Reto r

     LEFT JOIN Recompensa re
        ON r.idReto = re.idReto

     WHERE r.idTienda = ?

     ORDER BY r.fechaInicio DESC`,
    [idTienda]
);

        return res.status(200).json({
            mensaje: 'Retos del comercio consultados correctamente.',
            total: retos.length,
            retos
        });

    } catch (error) {
        console.error(
            'Error al consultar los retos del comercio:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al consultar los retos del comercio.'
        });
    }
};


module.exports = {
    crearReto,
    obtenerRetosDisponibles,
    obtenerRetosComercio
};