const mysql = require('mysql2/promise');

// Variables necesarias para conectar con MySQL
const variablesRequeridas = [
    'DB_HOST',
    'DB_PORT',
    'DB_USER',
    'DB_PASSWORD',
    'DB_NAME'
];

// Comprobar que todas estén configuradas
const variablesFaltantes = variablesRequeridas.filter(
    variable => !process.env[variable]
);

if (variablesFaltantes.length > 0) {
    throw new Error(
        `Faltan variables de entorno: ${variablesFaltantes.join(', ')}`
    );
}

// Validar el puerto
const puerto = Number(process.env.DB_PORT);

if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error('DB_PORT debe ser un puerto válido.');
}

// Crear el pool de conexiones
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: puerto,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Detectar errores en conexiones del pool
pool.on('error', (error) => {
    console.error('Error inesperado en el pool MySQL:', error);
});

module.exports = pool;