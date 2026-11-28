
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// Verificar token y comprobar que el usuario siga activo
const verificarToken = async (req, res, next) => {
    try {
        // Obtener encabezado Authorization
        const encabezado = req.headers.authorization;

        // Comprobar el formato Bearer
        const coincidencia = encabezado?.match(/^Bearer\s+(\S+)$/i);

        if (!coincidencia) {
            return res.status(401).json({
                mensaje: 'Debes proporcionar un token Bearer válido.'
            });
        }

        const token = coincidencia[1];

        // Comprobar que JWT_SECRET esté configurado
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET no está configurado.');

            return res.status(500).json({
                mensaje: 'Error interno de configuración de autenticación.'
            });
        }

        // Verificar firma, expiración y algoritmo permitido
        const datosUsuario = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        // Comprobar que el token contenga una identidad válida
        if (
            !Number.isInteger(datosUsuario.idUsuario) ||
            datosUsuario.idUsuario <= 0
        ) {
            return res.status(401).json({
                mensaje: 'El token no contiene una identidad válida.'
            });
        }

        // Consultar el estado y el rol actuales del usuario
        const [usuarios] = await pool.execute(
            `SELECT idUsuario, rol, estado
             FROM Usuario
             WHERE idUsuario = ?`,
            [datosUsuario.idUsuario]
        );

        // Rechazar usuarios inexistentes o desactivados
        if (
            usuarios.length === 0 ||
            Number(usuarios[0].estado) !== 1
        ) {
            return res.status(401).json({
                mensaje: 'La cuenta no existe o está desactivada.'
            });
        }

        // Usar la información actual de la base de datos
        req.usuario = {
            idUsuario: usuarios[0].idUsuario,
            rol: usuarios[0].rol
        };

        // Continuar con la solicitud
        return next();

    } catch (error) {

        // Errores relacionados con JWT
        if (
            error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError' ||
            error.name === 'NotBeforeError'
        ) {
            return res.status(401).json({
                mensaje: 'El token es inválido o ha expirado.'
            });
        }

        // Errores internos
        console.error(
            'Error al verificar autenticación:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'Error interno al verificar la autenticación.'
        });
    }
};


// Verificar el token solo cuando el usuario lo proporciona
const verificarTokenOpcional = (req, res, next) => {
    const encabezado = req.headers.authorization;

    // Si no existe encabezado, permitir el acceso público
    if (!encabezado) {
        return next();
    }

    // Si existe, verificarlo normalmente
    return verificarToken(req, res, next);
};


// Verificar si el usuario tiene uno de los roles permitidos
const permitirRoles = (...rolesPermitidos) => {
    return (req, res, next) => {

        if (
            !req.usuario ||
            !rolesPermitidos.includes(req.usuario.rol)
        ) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta operación.'
            });
        }

        return next();
    };
};


module.exports = {
    verificarToken,
    permitirRoles,
    verificarTokenOpcional
};
